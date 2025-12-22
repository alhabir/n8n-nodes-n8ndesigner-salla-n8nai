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

// shared/eventStore.ts
var eventStore_exports = {};
__export(eventStore_exports, {
  clearEventCache: () => clearEventCache,
  isDuplicateEvent: () => isDuplicateEvent
});
module.exports = __toCommonJS(eventStore_exports);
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
function clearEventCache() {
  cache.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearEventCache,
  isDuplicateEvent
});
