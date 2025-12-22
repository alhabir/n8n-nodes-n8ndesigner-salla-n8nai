"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// nodes/Triggers/OrderStatusUpdatedTrigger.node.ts
var OrderStatusUpdatedTrigger_node_exports = {};
__export(OrderStatusUpdatedTrigger_node_exports, {
  OrderStatusUpdatedTrigger: () => OrderStatusUpdatedTrigger
});
module.exports = __toCommonJS(OrderStatusUpdatedTrigger_node_exports);

// shared/constants.ts
var SALLA_BRAND_COLOR = "#00C58E";

// shared/eventStore.ts
var TTL_MS = 10 * 60 * 1e3;
var cache = /* @__PURE__ */ new Map();
function prune() {
  const now = Date.now();
  for (const [id, expiresAt] of cache.entries()) {
    if (expiresAt <= now) {
      cache.delete(id);
    }
  }
}
function isDuplicateEvent(eventId) {
  if (!eventId) {
    return false;
  }
  prune();
  const now = Date.now();
  const expiresAt = cache.get(eventId);
  if (expiresAt && expiresAt > now) {
    return true;
  }
  cache.set(eventId, now + TTL_MS);
  return false;
}

// nodes/Triggers/OrderStatusUpdatedTrigger.node.ts
var HEADER_KEYS = [
  { key: "x-salla-event", canonical: "X-Salla-Event" },
  { key: "x-salla-event-id", canonical: "X-Salla-Event-Id" },
  { key: "x-salla-merchant-id", canonical: "X-Salla-Merchant-Id" },
  { key: "x-forwarded-by", canonical: "X-Forwarded-By" }
];
function extractHeaders(raw) {
  const collected = {};
  for (const entry of HEADER_KEYS) {
    const value = raw[entry.key] ?? raw[entry.canonical] ?? raw[entry.key.toLowerCase()];
    if (value !== void 0) {
      collected[entry.canonical] = Array.isArray(value) ? value.join(",") : value;
    }
  }
  return collected;
}
function preparePayload(body, headers) {
  const payload = body && typeof body === "object" ? { ...body } : { rawBody: body ?? null };
  payload.__sallaHeaders = headers;
  return payload;
}
var OrderStatusUpdatedTrigger = class {
  constructor() {
    this.description = {
      displayName: "Order Status Updated (Salla) [Deprecated]",
      name: "sallaOrderStatusUpdatedTrigger",
      group: ["trigger"],
      version: 1,
      icon: "file:assets/salla-logo.svg",
      description: "Deprecated. Use the “Salla Triggers” node with Trigger On = order.status.updated.",
      defaults: {
        name: "Order Status Updated (Salla)",
        color: SALLA_BRAND_COLOR
      },
      inputs: [],
      outputs: ["main"],
      credentials: [],
      webhooks: [
        {
          name: "default",
          httpMethod: "POST",
          responseMode: "onReceived",
          path: "salla/order-status-updated"
        }
      ],
      properties: [
        {
          displayName: "Webhook Secret",
          name: "secret",
          type: "string",
          default: "",
          description: "Optional shared secret reserved for future signature validation."
        }
      ]
    };
  }
  async webhook() {
    const request = this.getRequestObject();
    const rawHeaders = request.headers ?? {};
    const headers = extractHeaders(rawHeaders);
    const eventName = String(headers["X-Salla-Event"] ?? "").toLowerCase();
    if (eventName !== "order.status.updated") {
      return {
        webhookResponse: {
          message: "Ignored event"
        },
        workflowData: []
      };
    }
    const eventIdRaw = headers["X-Salla-Event-Id"];
    const eventId = Array.isArray(eventIdRaw) ? eventIdRaw[0] : eventIdRaw;
    if (eventId && isDuplicateEvent(eventId)) {
      return {
        webhookResponse: {
          message: "Duplicate event ignored"
        },
        workflowData: []
      };
    }
    const payload = preparePayload(request.body, headers);
    const item = {
      json: payload
    };
    return {
      webhookResponse: {
        message: "Event received"
      },
      workflowData: [[item]]
    };
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  OrderStatusUpdatedTrigger
});
