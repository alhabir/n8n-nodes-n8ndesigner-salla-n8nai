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

// nodes/Orders/UpdateOrderStatus.node.ts
var UpdateOrderStatus_node_exports = {};
__export(UpdateOrderStatus_node_exports, {
  UpdateOrderStatus: () => UpdateOrderStatus
});
module.exports = __toCommonJS(UpdateOrderStatus_node_exports);
var import_n8n_workflow2 = require("n8n-workflow");

// shared/constants.ts
var SALLA_CREDENTIAL_NAME = "sallaActionsApi";
var DEFAULT_BASE_URL = "https://app.n8ndesigner.com";
var SALLA_BRAND_COLOR = "#00C58E";

// shared/httpClient.ts
var import_n8n_workflow = require("n8n-workflow");
var DEFAULT_TIMEOUT = 12e3;
var RETRY_DELAYS = [1e3, 3e3];
var RETRY_ERROR_CODES = /* @__PURE__ */ new Set(["ETIMEDOUT", "ECONNRESET"]);
function trimTrailingSlash(input) {
  const value = input && input.trim() !== "" ? input : DEFAULT_BASE_URL;
  return value.replace(/\/+$/, "");
}
function ensureLeadingSlash(path) {
  if (!path.startsWith("/")) {
    return "/" + path;
  }
  return path;
}
function buildActionsUrl(baseUrl, path) {
  const normalizedBase = trimTrailingSlash(baseUrl);
  return normalizedBase + "/api/actions" + ensureLeadingSlash(path);
}
function buildProxyUrl(baseUrl) {
  const normalizedBase = trimTrailingSlash(baseUrl);
  return normalizedBase + "/api/merchant/salla";
}
function normalizeResponse(rawBody, statusCode) {
  const raw = rawBody ?? null;
  if (rawBody === void 0 || rawBody === null || rawBody === "") {
    return {
      ok: statusCode >= 200 && statusCode < 300,
      status: statusCode,
      data: null,
      error: statusCode >= 400 ? "Request failed with status " + statusCode : null,
      raw
    };
  }
  if (typeof rawBody !== "object") {
    return {
      ok: statusCode >= 200 && statusCode < 300,
      status: statusCode,
      data: rawBody,
      error: statusCode >= 400 ? String(rawBody) : null,
      raw
    };
  }
  const body = rawBody;
  const successFlag = typeof body.success === "boolean" ? body.success : void 0;
  const okFlag = typeof body.ok === "boolean" ? body.ok : void 0;
  const status = typeof body.status === "number" ? body.status : statusCode;
  const ok = okFlag ?? successFlag ?? (status >= 200 && status < 300);
  let data = null;
  if (Object.prototype.hasOwnProperty.call(body, "data")) {
    data = body.data ?? null;
  }
  const errors = body.errors;
  if (errors) {
    if (data && typeof data === "object") {
      data = {
        ...data,
        errors
      };
    } else {
      data = { errors };
    }
  }
  let error = null;
  if (typeof body.error === "string") {
    error = body.error;
  } else if (!ok) {
    if (typeof body.message === "string" && body.message.trim() !== "") {
      error = body.message;
    } else if (body.error && typeof body.error === "object") {
      error = JSON.stringify(body.error);
    }
  }
  if (!ok && !error) {
    error = "Request failed with status " + status;
  }
  return {
    ok,
    status,
    data: data ?? null,
    error,
    raw
  };
}
function shouldRetryStatus(status) {
  return status === 429 || status >= 500;
}
function shouldRetryError(error) {
  if (!error || typeof error !== "object") {
    return false;
  }
  const err = error;
  const status = err.statusCode ?? err.response?.statusCode;
  if (typeof status === "number" && shouldRetryStatus(status)) {
    return true;
  }
  const code = err.code ?? err.cause?.code;
  return code ? RETRY_ERROR_CODES.has(code) : false;
}
async function executeWithRetry(caller, requestOptions) {
  let lastError;
  for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
    try {
      const response = await caller(requestOptions);
      const normalized = normalizeResponse(response.body, response.statusCode);
      if (shouldRetryStatus(normalized.status) && attempt < RETRY_DELAYS.length) {
        await (0, import_n8n_workflow.sleep)(RETRY_DELAYS[attempt]);
        continue;
      }
      return normalized;
    } catch (error) {
      lastError = error;
      if (attempt < RETRY_DELAYS.length && shouldRetryError(error)) {
        await (0, import_n8n_workflow.sleep)(RETRY_DELAYS[attempt]);
        continue;
      }
      break;
    }
  }
  if (lastError && typeof lastError === "object") {
    const err = lastError;
    const status = err.statusCode ?? err.response?.statusCode ?? 0;
    const body = err.response?.body;
    const fallback = normalizeResponse(body, status || 0);
    if (fallback.error && err.message && !fallback.error.includes(err.message)) {
      fallback.error = fallback.error + ". " + err.message;
    } else if (!fallback.error) {
      fallback.error = err.message ?? "Request failed";
    }
    return fallback;
  }
  return {
    ok: false,
    status: 0,
    data: null,
    error: lastError instanceof Error ? lastError.message : "Request failed",
    raw: null
  };
}
function buildCaller(context, credentialType) {
  return async (options) => {
    const response = await context.helpers.requestWithAuthentication.call(
      context,
      credentialType,
      options
    );
    return {
      statusCode: response.statusCode,
      body: response.body,
      headers: response.headers
    };
  };
}
function createSallaActionsClient(context, credentials, credentialType = SALLA_CREDENTIAL_NAME) {
  const caller = buildCaller(context, credentialType);
  async function request(options) {
    const requestOptions = {
      method: options.method,
      url: buildActionsUrl(credentials.baseUrl, options.path),
      qs: options.qs,
      body: options.body,
      headers: options.headers,
      json: true,
      timeout: DEFAULT_TIMEOUT
    };
    const advanced = requestOptions;
    advanced["returnFullResponse"] = true;
    advanced["resolveWithFullResponse"] = true;
    advanced["ignoreHttpStatusErrors"] = true;
    return executeWithRetry(caller, requestOptions);
  }
  async function proxy(options) {
    const requestOptions = {
      method: "POST",
      url: buildProxyUrl(credentials.baseUrl),
      body: {
        salla_merchant_id: credentials.salla_merchant_id,
        method: options.method,
        path: options.path,
        payload: options.payload ?? null
      },
      json: true,
      timeout: DEFAULT_TIMEOUT
    };
    const advanced = requestOptions;
    advanced["returnFullResponse"] = true;
    advanced["resolveWithFullResponse"] = true;
    advanced["ignoreHttpStatusErrors"] = true;
    return executeWithRetry(caller, requestOptions);
  }
  return {
    request,
    proxy
  };
}

// nodes/Orders/UpdateOrderStatus.node.ts
var UpdateOrderStatus = class {
  constructor() {
    this.description = {
      displayName: "Update Order Status (Deprecated)",
      name: "sallaUpdateOrderStatus",
      group: ["transform"],
      version: 1,
      icon: "file:assets/salla-logo.svg",
      description: "Deprecated – use Salla Actions node instead.",
      defaults: {
        name: "Update Order Status (Deprecated)",
        color: SALLA_BRAND_COLOR
      },
      inputs: ["main"],
      outputs: ["main"],
      credentials: [
        {
          name: SALLA_CREDENTIAL_NAME,
          required: true
        }
      ],
      properties: [
        {
          displayName: "Order ID",
          name: "orderId",
          type: "string",
          required: true,
          default: "",
          description: "Numeric or string identifier of the order to update."
        },
        {
          displayName: "Status Slug",
          name: "slug",
          type: "string",
          default: "",
          required: false,
          placeholder: "under_review",
          description: "Workflow status slug (e.g. under_review, processing, in_progress). Provide either slug or status ID. If both are set, both will be sent."
        },
        {
          displayName: "Status ID",
          name: "status_id",
          type: "number",
          default: 0,
          required: false,
          typeOptions: {
            minValue: 0
          },
          description: "Numeric workflow status ID. Provide either slug or status ID. If both are set, both will be sent."
        },
        {
          displayName: "Note",
          name: "note",
          type: "string",
          typeOptions: {
            maxLength: 500
          },
          default: "",
          description: "Optional note that will be persisted with the status change (max 500 characters)."
        },
        {
          displayName: "Status Hint",
          name: "statusHint",
          type: "notice",
          default: "Provide either slug or status_id. If both are set, both will be sent."
        }
      ]
    };
  }
  async execute() {
    const items = this.getInputData();
    const returnItems = [];
    const credentials = await this.getCredentials(
      SALLA_CREDENTIAL_NAME
    );
    const client = createSallaActionsClient(this, credentials);
    for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
      const orderId = this.getNodeParameter("orderId", itemIndex);
      const slug = this.getNodeParameter("slug", itemIndex);
      const statusIdRaw = this.getNodeParameter("status_id", itemIndex);
      const note = this.getNodeParameter("note", itemIndex);
      if ((!slug || slug.trim() === "") && (!statusIdRaw || Number.isNaN(statusIdRaw))) {
        throw new import_n8n_workflow2.NodeOperationError(this.getNode(), "Provide either a status slug or status ID.", {
          itemIndex
        });
      }
      if (note && note.length > 500) {
        throw new import_n8n_workflow2.NodeOperationError(this.getNode(), "Note must be 500 characters or fewer.", {
          itemIndex
        });
      }
      const body = {};
      if (slug && slug.trim() !== "") {
        body.slug = slug.trim();
      }
      if (statusIdRaw && !Number.isNaN(statusIdRaw)) {
        body.status_id = Number(statusIdRaw);
      }
      if (note && note.trim() !== "") {
        body.note = note.trim();
      }
      const response = await client.request({
        method: "POST",
        path: "/orders/" + encodeURIComponent(String(orderId)) + "/status",
        body
      });
      if (!response.ok) {
        throw new import_n8n_workflow2.NodeOperationError(this.getNode(), response.error ?? "Salla Actions request failed", {
          itemIndex,
          description: response.raw ? JSON.stringify(response.raw, null, 2) : void 0
        });
      }
      returnItems.push({
        json: {
          ok: response.ok,
          status: response.status,
          data: response.data ?? null,
          raw: response.raw ?? null
        }
      });
    }
    return [returnItems];
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  UpdateOrderStatus
});


