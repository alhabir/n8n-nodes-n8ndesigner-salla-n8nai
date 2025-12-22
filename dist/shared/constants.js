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

// shared/constants.ts
var constants_exports = {};
__export(constants_exports, {
  DEFAULT_BASE_URL: () => DEFAULT_BASE_URL,
  SALLA_BRAND_COLOR: () => SALLA_BRAND_COLOR,
  SALLA_CREDENTIAL_NAME: () => SALLA_CREDENTIAL_NAME
});
module.exports = __toCommonJS(constants_exports);
var SALLA_CREDENTIAL_NAME = "sallaActionsApi";
var DEFAULT_BASE_URL = "https://app.n8ndesigner.com";
var SALLA_BRAND_COLOR = "#00C58E";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_BASE_URL,
  SALLA_BRAND_COLOR,
  SALLA_CREDENTIAL_NAME
});
