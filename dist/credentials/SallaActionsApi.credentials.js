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

// credentials/SallaActionsApi.credentials.ts
var SallaActionsApi_credentials_exports = {};
__export(SallaActionsApi_credentials_exports, {
  SallaActionsApi: () => SallaActionsApi
});
module.exports = __toCommonJS(SallaActionsApi_credentials_exports);

// shared/constants.ts
var SALLA_CREDENTIAL_NAME = "sallaActionsApi";
var DEFAULT_BASE_URL = "https://app.n8ndesigner.com";

// credentials/SallaActionsApi.credentials.ts
var SallaActionsApi = class {
  constructor() {
    this.name = SALLA_CREDENTIAL_NAME;
    this.displayName = "Salla (N8NDesigner Actions)";
    this.documentationUrl = void 0;
    this.properties = [
      {
        displayName: "Base URL",
        name: "baseUrl",
        type: "string",
        default: DEFAULT_BASE_URL,
        placeholder: DEFAULT_BASE_URL,
        description: "Root URL for the N8NDesigner Actions API. Leave as default unless instructed otherwise."
      },
      {
        displayName: "Salla Merchant ID",
        name: "salla_merchant_id",
        type: "string",
        default: "",
        required: true,
        description: "Numeric merchant identifier from your Salla store configuration."
      },
      {
        displayName: "MAK Key",
        name: "makKey",
        type: "string",
        typeOptions: {
          password: true
        },
        default: "",
        required: true,
        description: "Backend-issued token that starts with mak_. Used for Bearer authentication."
      }
    ];
    this.authenticate = {
      type: "generic",
      properties: {
        headers: {
          Authorization: "={{'Bearer ' + $credentials.makKey}}",
          "Content-Type": "application/json"
        }
      }
    };
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SallaActionsApi
});
