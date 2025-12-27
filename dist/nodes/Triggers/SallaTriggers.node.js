"use strict";
const { SALLA_BRAND_COLOR } = require("../../shared/constants");
const { isDuplicateEvent } = require("../../shared/eventStore");

const HEADER_KEYS = [
    { key: "x-salla-event", canonical: "X-Salla-Event" },
    { key: "x-salla-event-id", canonical: "X-Salla-Event-Id" },
    { key: "x-salla-merchant-id", canonical: "X-Salla-Merchant-Id" },
    { key: "x-forwarded-by", canonical: "X-Forwarded-By" },
];

const EVENT_GROUPS = {
    "Abandoned Cart": ["abandoned.cart", "abandoned.cart.update"],
    Brands: ["brand.created", "brand.deleted", "brand.updated"],
    Categories: ["category.created", "category.updated"],
    Customers: ["customer.created", "customer.login", "customer.otp.request", "customer.updated"],
    Invoices: ["invoice.created"],
    Orders: [
        "order.cancelled",
        "order.created",
        "order.deleted",
        "order.payment.updated",
        "order.products.updated",
        "order.refunded",
        "order.shipment.creating",
        "order.shipping.address.updated",
        "order.status.updated",
        "order.total.price.updated",
        "order.updated",
    ],
    Products: [
        "product.available",
        "product.category.updated",
        "product.channels.changed",
        "product.deleted",
        "product.image.updated",
        "product.option.updated",
        "product.price.updated",
        "product.status.updated",
        "product.tags.updated",
        "product.updated",
        "product.variant.updated",
    ],
    Shipments: ["shipment.creating"],
    Shipping: [
        "shipping.company.created",
        "shipping.company.deleted",
        "shipping.company.updated",
        "shipping.zone.created",
        "storetax.created",
    ],
    Offers: ["specialoffer.created", "specialoffer.updated"],
    "Store Branch": [
        "store.branch.activated",
        "store.branch.created",
        "store.branch.deleted",
        "store.branch.updated",
    ],
};

const EVENT_OPTIONS = Object.entries(EVENT_GROUPS).flatMap(([category, events]) =>
    events.map((event) => ({
        name: `${category} — ${event}`,
        value: event,
    })),
);

function extractHeaders(rawHeaders) {
    const collected = {};
    if (!rawHeaders) {
        return collected;
    }

    for (const entry of HEADER_KEYS) {
        const value =
            rawHeaders[entry.key] ??
            rawHeaders[entry.canonical] ??
            rawHeaders[entry.key.toLowerCase()];
        if (value !== undefined) {
            collected[entry.canonical] = Array.isArray(value) ? value.join(",") : value;
        }
    }
    return collected;
}

function normalizeEventName(value) {
    return typeof value === "string" && value.trim() !== ""
        ? value.trim().toLowerCase()
        : "";
}

function slugify(value) {
    return normalizeEventName(value).replace(/[^a-z0-9._-]/g, "-");
}

function slugifyPathSegments(path) {
    return path
        .split("/")
        .map((segment) => slugify(segment))
        .filter((segment) => segment !== "")
        .join("/");
}

function resolveEventId(headers) {
    const raw = headers["X-Salla-Event-Id"];
    if (Array.isArray(raw)) {
        return raw[0];
    }
    return raw ?? null;
}

function resolveMerchant(headers, body) {
    const headerValue = headers["X-Salla-Merchant-Id"];
    if (Array.isArray(headerValue)) {
        return headerValue[0];
    }

    if (typeof headerValue === "string" && headerValue !== "") {
        return headerValue;
    }

    if (body && typeof body === "object") {
        if (body.merchant) {
            return body.merchant;
        }
        const storeId = body.data?.store?.id;
        if (storeId) {
            return storeId;
        }
    }

    return null;
}

function stringifyData(body) {
    if (body === undefined) {
        return null;
    }

    if (body && typeof body === "object") {
        try {
            return JSON.parse(JSON.stringify(body));
        } catch {
            return body;
        }
    }

    return body;
}

class SallaTriggers {
    constructor() {
        this.description = {
            displayName: "Salla Triggers (Legacy)",
            name: "sallaTriggers",
            group: ["trigger"],
            version: 1,
            icon: "file:assets/salla-logo.svg",
            description:
                "Receive and handle Salla webhook events routed through N8N Designer with support for multi-endpoint workflows and event-based routing",
            subtitle: '={{$parameter["eventName"]}}',
            defaults: {
                name: "Salla Triggers (Legacy)",
                color: SALLA_BRAND_COLOR,
            },
            hidden: true,
            inputs: [],
            outputs: ["main"],
            credentials: [],
            webhooks: [
                {
                    name: "default",
                    httpMethod: "POST",
                    responseMode: "onReceived",
                    path: "salla",
                },
            ],
            properties: [
                {
                    displayName: "Trigger On",
                    name: "eventName",
                    type: "options",
                    options: EVENT_OPTIONS,
                    default: "order.created",
                    required: true,
                    description:
                        "Select which Salla event should trigger this workflow.",
                },
            ],
        };

        this.webhookMethods = {
            default: {
                getWebhookPath() {
                    const eventName = this.getNodeParameter("eventName");
                    return `salla/${slugify(eventName)}`;
                },
            },
        };
    }

    async webhook() {
        const request = this.getRequestObject();
        const rawHeaders = request.headers ?? {};
        const headers = extractHeaders(rawHeaders);
        const selectedEvent = normalizeEventName(this.getNodeParameter("eventName"));
        const incomingEvent =
            normalizeEventName(headers["X-Salla-Event"]) ||
            normalizeEventName(request.body?.event);

        if (!incomingEvent) {
            return {
                webhookResponse: {
                    ok: false,
                    error: "missing_event",
                },
                workflowData: [],
            };
        }

        if (incomingEvent !== selectedEvent) {
            return {
                webhookResponse: {
                    ok: true,
                    ignored: true,
                },
                workflowData: [],
            };
        }

        const eventId = resolveEventId(headers);
        if (eventId && isDuplicateEvent(eventId)) {
            return {
                webhookResponse: {
                    ok: true,
                    duplicate: true,
                },
                workflowData: [],
            };
        }

        const body = request.body ?? null;
        const payload = {
            ok: true,
            event: incomingEvent,
            merchant: resolveMerchant(headers, body),
            created_at: new Date().toISOString(),
            data: body && typeof body === "object" && Object.prototype.hasOwnProperty.call(body, "data")
                ? stringifyData(body.data)
                : stringifyData(body),
            raw: {
                headers,
                body: stringifyData(body),
                query: stringifyData(request.query ?? null),
            },
        };

        return {
            webhookResponse: {
                ok: true,
                received: true,
            },
            workflowData: [[{ json: payload }]],
        };
    }
}

module.exports = { SallaTriggers };
