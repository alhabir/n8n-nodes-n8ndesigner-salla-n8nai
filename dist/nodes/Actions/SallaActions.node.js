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

// nodes/Actions/SallaActions.node.ts
var SallaActions_node_exports = {};
__export(SallaActions_node_exports, {
  SallaActions: () => SallaActions
});
module.exports = __toCommonJS(SallaActions_node_exports);
var import_n8n_workflow = require("n8n-workflow");
var import_httpClient = require("../../shared/httpClient");
var import_fs = require("fs");
var import_sallaActionsMap = require("../../shared/sallaActionsMap");
var import_constants = require("../../shared/constants");
var resourceLookup = Object.create(null);
var operationMetaLookup = Object.create(null);
var resourceOptions = [];
var subResourceLookup = Object.create(null);
var dynamicProperties = [];
var APP_ONLY_SUBRESOURCE = "__salla_app_catalog__";
var resourceAppOperationOptions = Object.create(null);
var UPDATE_BRAND_OPERATION_KEY = "catalog_brands_updateBrand";
var UPDATE_BRAND_OPTIONAL_BODY_FIELDS = new Set([
  "name",
  "logo",
  "banner",
  "description",
  "metadata_title",
  "metadata_description",
  "metadata_url",
  "translations"
]);
var OPTIONAL_BODY_FIELD_OVERRIDES = new Map([
  [UPDATE_BRAND_OPERATION_KEY, UPDATE_BRAND_OPTIONAL_BODY_FIELDS],
  [PRODUCTS_VARIANTS_UPDATE_PRODUCT_VARIANT_OPERATION_KEY, UPDATE_PRODUCT_VARIANT_OPTIONAL_BODY_FIELDS],
  [PRODUCTS_DIGITAL_ATTACH_DIGITAL_CODE_OPERATION_KEY, ATTACH_DIGITAL_CODE_OPTIONAL_BODY_FIELDS]
]);
var ADD_CUSTOMERS_TO_GROUP_OPERATION_KEY = "customers_groups_addCustomersToGroupCustomer";
var ORDER_ITEMS_CREATE_ORDER_ITEM_OPERATION_KEY = "orders_items_createOrderItem";
var ORDER_ITEMS_UPDATE_ORDER_ITEM_OPERATION_KEY = "orders_items_updateOrderItem";
var ORDER_RESERVATIONS_SUBRESOURCE_KEY = "reservations";
var ORDER_RESERVATIONS_LIST_OPERATION_KEY = "orders_reservations_listOrderReservations";
var ORDER_RESERVATIONS_DATE_MODE_PARAM = "dateInputMode";
var ORDER_RESERVATIONS_START_SIMPLE_PARAM = "startSimple";
var ORDER_RESERVATIONS_END_SIMPLE_PARAM = "endSimple";
var ORDERS_RESOURCE_KEY = "orders";
var ORDERS_CORE_SUBRESOURCE_KEY = "core";
var ORDERS_CORE_CREATE_ORDER_OPERATION_KEY = "orders_core_createOrder";
var ORDERS_CORE_UPDATE_ORDER_OPERATION_KEY = "orders_core_updateOrder";
var CREATE_ORDER_PAYMENT_STATUSES = /* @__PURE__ */ new Set(["paid", "pending_payment"]);
var CREATE_ORDER_PAYMENT_METHODS = /* @__PURE__ */ new Set(["credit_card", "mada", "bank", "cod"]);
var CREATE_ORDER_DELIVERY_METHODS = /* @__PURE__ */ new Set(["pickup", "shipping", "null"]);
var CREATE_ORDER_PRODUCT_IDENTIFIER_TYPES = /* @__PURE__ */ new Set(["id", "sku"]);
var ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY = "orders_invoice_createInvoice";
var PRODUCTS_CORE_CREATE_PRODUCT_OPERATION_KEY = "products_core_createProduct";
var PRODUCTS_CORE_UPDATE_PRODUCT_OPERATION_KEY = "products_core_updateProduct";
var PRODUCTS_CORE_UPDATE_PRODUCT_BY_SKU_OPERATION_KEY = "products_core_updateProductBySku";
var PRODUCTS_CORE_CHANGE_PRODUCT_STATUS_OPERATION_KEY = "products_core_changeProductStatus";
var PRODUCTS_OPTIONS_CREATE_PRODUCT_OPTION_OPERATION_KEY = "products_options_createProductOption";
var PRODUCTS_OPTIONS_UPDATE_PRODUCT_OPTION_OPERATION_KEY = "products_options_updateProductOption";
var PRODUCTS_INVENTORY_UPDATE_BULK_QUANTITIES_OPERATION_KEY = "products_inventory_updateBulkQuantities";
var PRODUCTS_OPTION_VALUES_UPDATE_PRODUCT_OPTION_VALUE_OPERATION_KEY = "products_optionValues_updateProductOptionValue";
var PRODUCTS_VARIANTS_UPDATE_PRODUCT_VARIANT_OPERATION_KEY = "products_variants_updateProductVariant";
var PRODUCTS_DIGITAL_ATTACH_DIGITAL_CODE_OPERATION_KEY = "products_digital_attachDigitalCode";
var PRODUCTS_DIGITAL_ATTACH_DIGITAL_FILE_OPERATION_KEY = "products_digital_attachDigitalFile";
var SHIPPING_SHIPMENTS_RETURN_SHIPMENT_OPERATION_KEY = "shipping_shipments_returnShipment";
var UPDATE_PRODUCT_VARIANT_OPTIONAL_BODY_FIELDS = new Set(["stock_quantity"]);
var ATTACH_DIGITAL_CODE_OPTIONAL_BODY_FIELDS = new Set(["codes"]);
var BULK_QUANTITY_IDENTIFIER_TYPES = /* @__PURE__ */ new Set(["id", "variant_id", "sku"]);
var BULK_QUANTITY_MODES = /* @__PURE__ */ new Set(["overwrite", "increment", "decrement"]);
function capitalizeWords(value) {
  if (!value) {
    return "";
  }
  return value.split(/[_\-]/).map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1)).join(" ");
}
function createDisplayOptions(resourceKey, subResourceKey, operationKey) {
  return {
    show: {
      resource: [resourceKey],
      subResource: [subResourceKey],
      operation: [operationKey]
    }
  };
}
function matchesDisplayValue(value, expected) {
  if (Array.isArray(value)) {
    return value.includes(expected);
  }
  if (typeof value === "string") {
    return value === expected;
  }
  return false;
}
function isDisplayForOperation(displayOptions, operationKey) {
  if (!displayOptions?.show) {
    return false;
  }
  const show = displayOptions.show;
  return matchesDisplayValue(show.operation, operationKey);
}
function isCreateOrderDisplayContext(displayOptions) {
  if (!displayOptions?.show) {
    return false;
  }
  const show = displayOptions.show;
  return matchesDisplayValue(show.resource, ORDERS_RESOURCE_KEY) && matchesDisplayValue(show.subResource, ORDERS_CORE_SUBRESOURCE_KEY) && matchesDisplayValue(show.operation, ORDERS_CORE_CREATE_ORDER_OPERATION_KEY);
}
function mapUiTypeToProperty(param) {
  if (param.uiType === "number") {
    return "number";
  }
  if (param.uiType === "boolean") {
    return "boolean";
  }
  if (param.uiType === "options") {
    return "options";
  }
  if (param.uiType === "dateTime") {
    return "dateTime";
  }
  if (param.uiType === "json" || param.uiType === "stringList") {
    return "json";
  }
  return "string";
}
function getDefaultValueForType(type) {
  if (type === "number") {
    return 0;
  }
  if (type === "boolean") {
    return false;
  }
  if (type === "json") {
    return "";
  }
  if (type === "dateTime") {
    return "";
  }
  return "";
}
function buildFieldProperty(param, uiName, displayOptions, required) {
  const type = mapUiTypeToProperty(param);
  const property = {
    displayName: param.displayName || capitalizeWords(param.name),
    name: uiName,
    type,
    default: getDefaultValueForType(type),
    description: param.description || "",
    required,
    displayOptions
  };
  if (type === "options" && Array.isArray(param.enum) && param.enum.length > 0) {
    property.options = param.enum.map((entry) => ({
      name: typeof entry === "string" ? entry : JSON.stringify(entry),
      value: entry
    }));
  }
  return property;
}
function buildAdditionalFieldOption(param, location) {
  const type = mapUiTypeToProperty(param);
  const note = location === "query" ? "Query parameter" : "Body field";
  const option = {
    displayName: param.displayName || capitalizeWords(param.name),
    name: param.name,
    type,
    default: getDefaultValueForType(type),
    description: [param.description || "", note].filter((part) => part).join(" ")
  };
  if (type === "options" && Array.isArray(param.enum) && param.enum.length > 0) {
    option.options = param.enum.map((entry) => ({
      name: typeof entry === "string" ? entry : JSON.stringify(entry),
      value: entry
    }));
  }
  return option;
}
function registerAddCustomersCustomFields(operationKey, displayOptions) {
  const groupIdName = `${operationKey}__custom__group_id`;
  dynamicProperties.push({
    displayName: "Group ID",
    name: groupIdName,
    type: "string",
    default: "",
    description: "Customer group ID returned by Salla. Accepts numeric strings or numbers.",
    required: true,
    displayOptions
  });
  const customersFieldName = `${operationKey}__custom__customers`;
  dynamicProperties.push({
    displayName: "Customers",
    name: customersFieldName,
    type: "string",
    default: "",
    description: "Comma/newline separated IDs or a JSON array (e.g. 123,456 or [123,456]).",
    required: true,
    typeOptions: {
      rows: 4
    },
    displayOptions
  });
  return {
    groupIdName,
    customersFieldName
  };
}
function patchUpdateOrderItemAdditionalFields() {
  const additionalFields = dynamicProperties.find((property) => property?.name === `${ORDER_ITEMS_UPDATE_ORDER_ITEM_OPERATION_KEY}AdditionalFields`);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const updateFieldSelector = {
    displayName: "Update Field",
    name: "updateField",
    type: "options",
    default: "quantity",
    options: [
      {
        name: "Quantity",
        value: "quantity"
      },
      {
        name: "Branch Id",
        value: "branch_id"
      },
      {
        name: "Price",
        value: "price"
      },
      {
        name: "Weight",
        value: "weight"
      },
      {
        name: "Weight Type",
        value: "weight_type"
      },
      {
        name: "Options",
        value: "options"
      }
    ],
    description: "Select which field of the order item you want to update. Salla applies only one field per request."
  };
  const optionsModeField = {
    displayName: "Options Mode",
    name: "optionsMode",
    type: "options",
    default: "builder",
    options: [
      {
        name: "Builder (recommended)",
        value: "builder"
      },
      {
        name: "Advanced JSON",
        value: "json"
      }
    ],
    description: "Choose how to define item options. Salla expects an array of { id, value: string[] }."
  };
  const optionsBuilderField = {
    displayName: "Options (builder)",
    name: "optionsBuilder",
    type: "fixedCollection",
    placeholder: "Add option",
    default: {},
    typeOptions: {
      multipleValues: true
    },
    displayOptions: {
      show: {
        updateField: ["options"],
        optionsMode: ["builder"]
      }
    },
    options: [
      {
        displayName: "Option",
        name: "option",
        values: [
          {
            displayName: "Option ID",
            name: "optionId",
            type: "number",
            default: 0,
            description: "Salla product option ID."
          },
          {
            displayName: "Value",
            name: "values",
            type: "string",
            default: "",
            description: "Single option value ID (string)."
          }
        ]
      }
    ],
    description: "Build Salla options in a friendly way."
  };
  const optionsJsonField = additionalFields.options.find((entry) => entry?.name === "options");
  if (optionsJsonField) {
    optionsJsonField.displayName = "Options (JSON, advanced)";
    optionsJsonField.description = "Raw JSON array of { id, value: string[] }. Use only if you know the Salla API format.";
    optionsJsonField.displayOptions = {
      show: {
        updateField: ["options"],
        optionsMode: ["json"]
      }
    };
  }
  additionalFields.options.unshift(updateFieldSelector, optionsModeField, optionsBuilderField);
  const fieldShows = new Map([
    ["quantity", "quantity"],
    ["branch_id", "branch_id"],
    ["price", "price"],
    ["weight", "weight"],
    ["weight_type", "weight_type"]
  ]);
  additionalFields.options.forEach((entry) => {
    if (!entry || !entry.name) {
      return;
    }
    if (fieldShows.has(entry.name)) {
      const val = fieldShows.get(entry.name);
      entry.displayOptions = {
        show: {
          updateField: [val]
        }
      };
    }
    if (entry.name === "optionsMode") {
      entry.displayOptions = {
        show: {
          updateField: ["options"]
        }
      };
    }
  });
}
function patchCreateOrderItemAdditionalFields() {
  const additionalFields = dynamicProperties.find((property) => property?.name === `${ORDER_ITEMS_CREATE_ORDER_ITEM_OPERATION_KEY}AdditionalFields`);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const optionsModeField = {
    displayName: "Options Mode",
    name: "optionsMode",
    type: "options",
    default: "builder",
    options: [
      {
        name: "Builder (recommended)",
        value: "builder"
      },
      {
        name: "Advanced JSON",
        value: "json"
      }
    ],
    description: "Choose how to define item options. Salla expects an array of { id, value: string[] }."
  };
  const optionsBuilderField = {
    displayName: "Options (builder)",
    name: "optionsBuilder",
    type: "fixedCollection",
    placeholder: "Add option",
    default: {},
    typeOptions: {
      multipleValues: true
    },
    displayOptions: {
      show: {
        optionsMode: ["builder"]
      }
    },
    options: [
      {
        displayName: "Option",
        name: "option",
        values: [
          {
            displayName: "Option ID",
            name: "optionId",
            type: "number",
            default: 0,
            description: "Salla product option ID."
          },
          {
            displayName: "Value",
            name: "values",
            type: "string",
            default: "",
            description: "Single option value ID (string)."
          }
        ]
      }
    ],
    description: "Build Salla options in a friendly way."
  };
  const optionsJsonField = additionalFields.options.find((entry) => entry?.name === "options");
  if (optionsJsonField) {
    optionsJsonField.displayName = "Options (JSON, advanced)";
    optionsJsonField.description = "Raw JSON array of { id, value: string[] }. Use only if you know the Salla API format.";
    optionsJsonField.displayOptions = {
      show: {
        optionsMode: ["json"]
      }
    };
  }
  additionalFields.options.unshift(optionsModeField, optionsBuilderField);
}
function patchOrderReservationsListDateFilters() {
  const startFieldName = `${ORDER_RESERVATIONS_LIST_OPERATION_KEY}__query__start`;
  const endFieldName = `${ORDER_RESERVATIONS_LIST_OPERATION_KEY}__query__end`;
  const startFieldIndex = dynamicProperties.findIndex((property) => property?.name === startFieldName);
  const startField = dynamicProperties.find((property) => property?.name === startFieldName);
  const endField = dynamicProperties.find((property) => property?.name === endFieldName);
  if (startFieldIndex === -1 || !startField || !endField) {
    return;
  }
  const baseDisplayOptions = createDisplayOptions(ORDERS_RESOURCE_KEY, ORDER_RESERVATIONS_SUBRESOURCE_KEY, ORDER_RESERVATIONS_LIST_OPERATION_KEY);
  const baseShow = baseDisplayOptions.show || {};
  const buildDisplayOptionsForMode = (mode) => ({
    show: {
      ...baseShow,
      dateInputMode: [mode]
    }
  });
  const dateModeProperty = {
    displayName: "Date Input Mode",
    name: ORDER_RESERVATIONS_DATE_MODE_PARAM,
    type: "options",
    default: "advanced",
    options: [
      {
        name: "Simple (date/time picker)",
        value: "simple"
      },
      {
        name: "Advanced (raw string / JSON)",
        value: "advanced"
      }
    ],
    description: "Choose how to provide the Start/End filters.",
    displayOptions: baseDisplayOptions
  };
  const startSimpleProperty = {
    displayName: "Start (simple)",
    name: ORDER_RESERVATIONS_START_SIMPLE_PARAM,
    type: "dateTime",
    default: "",
    description: "Start date/time for filtering order reservations.",
    displayOptions: buildDisplayOptionsForMode("simple")
  };
  const endSimpleProperty = {
    displayName: "End (simple)",
    name: ORDER_RESERVATIONS_END_SIMPLE_PARAM,
    type: "dateTime",
    default: "",
    description: "End date/time for filtering order reservations.",
    displayOptions: buildDisplayOptionsForMode("simple")
  };
  dynamicProperties.splice(startFieldIndex, 0, dateModeProperty, startSimpleProperty, endSimpleProperty);
  startField.displayName = "Start (advanced)";
  startField.required = false;
  startField.description = "Raw start value as expected by Salla (advanced users / expressions).";
  startField.displayOptions = buildDisplayOptionsForMode("advanced");
  endField.displayName = "End (advanced)";
  endField.required = false;
  endField.description = "Raw end value as expected by Salla (advanced users / expressions).";
  endField.displayOptions = buildDisplayOptionsForMode("advanced");
}
function patchCreateInvoiceUI() {
  const dataTypeFieldName = `${ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY}__body__data_type`;
  const dataTypeField = dynamicProperties.find((property) => property?.name === dataTypeFieldName);
  if (dataTypeField) {
    dataTypeField.default = "order";
    dataTypeField.options = [
      {
        name: "Order (recommended)",
        value: "order",
        description: "Use the existing order totals to build the invoice automatically."
      },
      {
        name: "Custom Data",
        value: "data",
        description: "Manually provide all invoice totals (advanced)."
      },
      {
        name: "URL",
        value: "url",
        description: "Provide a link to a hosted PDF invoice."
      },
      {
        name: "File",
        value: "file",
        description: "Upload or reference an invoice file handled by Salla."
      }
    ];
    dataTypeField.description = "Choose how Salla should build the invoice payload.";
  }
  const additionalFieldsName = `${ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (additionalFields && Array.isArray(additionalFields.options)) {
    const removableNames = new Set([
      "invoice_number",
      "total",
      "sub_total",
      "shipping_cost",
      "cash_on_delivery_cost",
      "tax",
      "tax_value",
      "url",
      "file"
    ]);
    additionalFields.options = additionalFields.options.filter((option) => !(option && removableNames.has(option.name)));
  }
  const dataCollectionName = `${ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY}DataSettings`;
  const urlCollectionName = `${ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY}UrlSettings`;
  const fileCollectionName = `${ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY}FileSettings`;
  if (!dynamicProperties.find((property) => property?.name === dataCollectionName)) {
    dynamicProperties.push({
      displayName: "Custom Data Settings",
      name: dataCollectionName,
      type: "collection",
      default: {},
      placeholder: "Add field",
      description: 'Fill these when Data Type is set to "Custom Data". Salla will use these values to create the invoice.',
      displayOptions: {
        show: {
          [dataTypeFieldName]: ["data"]
        }
      },
      options: [
        {
          displayName: "Invoice Number",
          name: "invoice_number",
          type: "string",
          default: ""
        },
        {
          displayName: "Sub Total",
          name: "sub_total",
          type: "number",
          default: 0
        },
        {
          displayName: "Total",
          name: "total",
          type: "number",
          default: 0
        },
        {
          displayName: "Shipping Cost",
          name: "shipping_cost",
          type: "number",
          default: 0
        },
        {
          displayName: "Cash On Delivery Cost",
          name: "cash_on_delivery_cost",
          type: "number",
          default: 0
        },
        {
          displayName: "Tax",
          name: "tax",
          type: "number",
          default: 0
        },
        {
          displayName: "Tax Value",
          name: "tax_value",
          type: "number",
          default: 0
        }
      ]
    });
  }
  if (!dynamicProperties.find((property) => property?.name === urlCollectionName)) {
    dynamicProperties.push({
      displayName: "URL Settings",
      name: urlCollectionName,
      type: "collection",
      default: {},
      placeholder: "Add field",
      description: 'Fill this when Data Type is set to "URL". Salla will use the given URL to fetch the invoice PDF.',
      displayOptions: {
        show: {
          [dataTypeFieldName]: ["url"]
        }
      },
      options: [
        {
          displayName: "Invoice URL",
          name: "url",
          type: "string",
          default: ""
        }
      ]
    });
  }
  if (!dynamicProperties.find((property) => property?.name === fileCollectionName)) {
    dynamicProperties.push({
      displayName: "File Settings",
      name: fileCollectionName,
      type: "collection",
      default: {},
      placeholder: "Add field",
      description: 'Fill this when Data Type is set to "File". Salla will use the file reference according to your integration.',
      displayOptions: {
        show: {
          [dataTypeFieldName]: ["file"]
        }
      },
      options: [
        {
          displayName: "File",
          name: "file",
          type: "string",
          default: ""
        }
      ]
    });
  }
}
function patchCreateProductPhase1() {
  try {
    const additionalFieldsName = `${PRODUCTS_CORE_CREATE_PRODUCT_OPERATION_KEY}AdditionalFields`;
    const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
    if (!additionalFields || !Array.isArray(additionalFields.options)) {
      return;
    }
    const productTypeFieldName = "products_core_createProduct__body__product_type";
    const createProductDisplayOptions = additionalFields.displayOptions ?? createDisplayOptions("products", "core", PRODUCTS_CORE_CREATE_PRODUCT_OPERATION_KEY);
    const promoteFieldToTopLevel = (fieldName, productTypeValues) => {
      const field = additionalFields.options.find((opt) => opt?.name === fieldName);
      if (!field) {
        return;
      }
      const promoted = {
        ...field,
        displayOptions: {
          show: {
            ...(createProductDisplayOptions?.show ?? {}),
            [productTypeFieldName]: productTypeValues
          }
        }
      };
      dynamicProperties.push(promoted);
    };
    promoteFieldToTopLevel("min_amount_donating", ["donating"]);
    promoteFieldToTopLevel("max_amount_donating", ["donating"]);
    promoteFieldToTopLevel("calories", ["food"]);
    promoteFieldToTopLevel("consistedProductsUi", ["group_products"]);
    const legacyNamesToRemove = ["categories", "video", "videos", "images", "scoped_prices", "tags", "consisted_products", "min_amount_donating", "max_amount_donating", "calories", "consistedProductsUi", "options", "booking_details"];
    additionalFields.options = additionalFields.options.filter((opt) => !legacyNamesToRemove.includes(opt?.name));
    const ensureField = (definition) => {
      const existing = additionalFields.options.find((opt) => opt?.name === definition.name);
      if (existing) {
        Object.assign(existing, definition);
      } else {
        additionalFields.options.push(definition);
      }
    };
    const configureOptionsHelper = () => {
      const helper = additionalFields.options.find((opt) => opt?.name === "optionsUi");
      if (!helper || !Array.isArray(helper.options)) {
        return;
      }
      helper.description = "إعداد خيارات المنتج (مثل اللون، المقاس، الحجم). يمكنك إضافة أكثر من خيار، ولكل خيار قيم متعددة، وسيتم إنشاء معرفات للقيم تلقائيًا من منصة سلة بعد إنشاء المنتج.";
      const optionGroup = helper.options.find((o) => o?.name === "option");
      if (!optionGroup || !Array.isArray(optionGroup.values)) {
        return;
      }
      const getField = (name) => optionGroup.values.find((v) => v?.name === name);
      const displayTypeField = getField("displayType");
      if (displayTypeField) {
        displayTypeField.description = "How this option is displayed (text, image, or color) as supported by Salla.";
        displayTypeField.options = [
          { name: "Text", value: "text" },
          { name: "Image", value: "image" },
          { name: "Color", value: "color" }
        ];
        displayTypeField.default = "text";
      }
      const visibilityField = getField("visibility");
      if (visibilityField) {
        visibilityField.description = 'Controls when this option is shown. "Always": option is always visible. "On condition": option is visible only when specific conditions are met.';
        visibilityField.options = [
          { name: "Always", value: "always" },
          { name: "On condition", value: "on_condition" }
        ];
        visibilityField.default = "always";
      }
      const conditionTypeField = getField("visibilityConditionType");
      if (conditionTypeField) {
        conditionTypeField.description = 'Comparison operator used when Visibility is "On condition".';
        conditionTypeField.options = [
          { name: "= (equals)", value: "eq" },
          { name: "≠ (not equal)", value: "ne" },
          { name: "> (greater than)", value: "gt" },
          { name: "< (less than)", value: "lt" }
        ];
        if (!conditionTypeField.default || conditionTypeField.default === "") {
          conditionTypeField.default = "eq";
        }
      }
      const nameField = getField("name");
      if (nameField) {
        nameField.description = "Option name as it appears to the customer (for example: Color, Size).";
      }
      const requiredField = getField("required");
      if (requiredField) {
        requiredField.description = "Whether the customer must choose a value for this option before adding the product to the cart.";
      }
      const condOptField = getField("visibilityConditionOption");
      if (condOptField) {
        condOptField.description = 'Used only when Visibility is "On condition". The ID of the option this visibility depends on.';
      }
      const condValField = getField("visibilityConditionValue");
      if (condValField) {
        condValField.description = 'Used only when Visibility is "On condition". The ID of the option value that must match the condition.';
      }
      const valuesCollection = getField("values");
      if (valuesCollection && Array.isArray(valuesCollection.options)) {
        valuesCollection.description = "Child values for this option (for example: Red, Blue, Green for a Color option).";
        const valueGroup = valuesCollection.options.find((o) => o?.name === "value");
        if (valueGroup && Array.isArray(valueGroup.values)) {
          const setDesc = (fieldName, desc) => {
            const f = valueGroup.values.find((v) => v?.name === fieldName);
            if (f) f.description = desc;
          };
          setDesc("name", "Value name as shown to the customer (for example: Red, XL).");
          setDesc("price", "Additional price added to the product price when this value is selected (can be 0).");
          setDesc("quantity", "Available stock for this value (can be used for per-variant inventory).");
          setDesc("displayValue", "Visual representation used when display type is color or image (for example: HEX color code or image URL).");
          setDesc("isDefault", "Whether this value should be preselected by default when the product page is opened.");
        }
      }
    };
    const findOption = (name) => additionalFields.options.find((opt) => opt?.name === name);
    const descriptionField = findOption("description");
    if (descriptionField) {
      const base = descriptionField.description || "";
      descriptionField.description = `${base} اكتب الوصف بصيغة HTML للحصول على وصف جميل وسهل القراءة.`.trim();
    }
    const setDateField = (fieldName) => {
      const field = findOption(fieldName);
      if (field) {
        field.type = "dateTime";
        field.typeOptions = { displayFormat: "yyyy-MM-dd" };
      }
    };
    setDateField("sale_end");
    setDateField("sale_start");
    const taxField = findOption("tax_reason_code");
    if (taxField) {
      taxField.type = "options";
      taxField.default = "";
      taxField.options = [
        { name: "الخدمات المالية", value: "VATEX-SA-29" },
        { name: "عقد تأمين على الحياة", value: "VATEX-SA-29-7" },
        { name: "التوريدات العقارية المعفاة من الضريبة", value: "VATEX-SA-30" },
        { name: "صادرات السلع من المملكة", value: "VATEX-SA-32" },
        { name: "صادرات الخدمات من المملكة", value: "VATEX-SA-33" },
        { name: "النقل الدولي للسلع", value: "VATEX-SA-34-1" },
        { name: "النقل الدولي للركاب", value: "VATEX-SA-34-2" },
        { name: "الخدمات المرتبطة بالنقل الدولي للركاب", value: "VATEX-SA-34-3" },
        { name: "توريد وسائل النقل المؤهلة", value: "VATEX-SA-34-4" },
        { name: "خدمات مرتبطة بنقل السلع أو الركاب", value: "VATEX-SA-34-5" },
        { name: "الأدوية والمعدات الطبية", value: "VATEX-SA-35" },
        { name: "المعادن المؤهلة", value: "VATEX-SA-36" },
        { name: "الخدمات التعليمية الخاصة", value: "VATEX-SA-EDU" },
        { name: "الخدمات الصحية الخاصة", value: "VATEX-SA-HEA" },
        { name: "السلع العسكرية المؤهلة", value: "VATEX-SA-MLTRY" },
        { name: "سبب يحدده المكلف", value: "VATEX-SA-OOS" }
      ];
    }
    const channelsField = findOption("channels");
    const channelsDefinition = {
      displayName: "Channels",
      name: "channels",
      type: "multiOptions",
      default: [],
      options: [
        { name: "المتجر (الويب)", value: "web" },
        { name: "تطبيق الجوال", value: "app" }
      ],
      description: "Select the sales channels where this product will be visible."
    };
    if (channelsField) {
      Object.assign(channelsField, channelsDefinition);
    } else {
      additionalFields.options.push(channelsDefinition);
    }
    ensureField({
      displayName: "Category IDs",
      name: "categoriesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Category",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "category",
          displayName: "Category",
          values: [
            {
              displayName: "Category ID",
              name: "categoryId",
              type: "number",
              default: 0,
              description: "Salla category ID to attach this product to."
            }
          ]
        }
      ]
    });
    ensureField({
      displayName: "Videos",
      name: "videosUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Video",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "video",
          displayName: "Video",
          values: [
            { displayName: "Video URL", name: "url", type: "string", default: "", description: "Video URL (e.g., YouTube)." },
            { displayName: "Sort Order", name: "sort", type: "number", default: 1 }
          ]
        }
      ]
    });
    const updateBookingHelper = additionalFields.options.find((opt) => opt?.name === "bookingDetailsUi");
    if (updateBookingHelper && Array.isArray(updateBookingHelper.options)) {
      const bookingGroup = updateBookingHelper.options.find((o) => o?.name === "booking");
      if (bookingGroup && Array.isArray(bookingGroup.values)) {
        const setDesc = (name, desc) => {
          const field = bookingGroup.values.find((v) => v?.name === name);
          if (field) field.description = desc;
        };
        setDesc("location", "Where the service or booking takes place (for example: main branch, online, full address).");
        setDesc("type", "Booking mode: date only or date with time (values: date, date_time).");
        setDesc("sessionsCount", "Number of sessions or appointments covered by this booking.");
        setDesc("sessionDuration", "Duration of each session in minutes.");
        setDesc("sessionGap", "Gap between sessions in minutes (if any).");
        setDesc("timeStrictValue", "Time window used to restrict booking before the session start time.");
        setDesc("timeStrictType", "Unit for the time restriction (minutes, hours, or days before the session).");
        const availability = bookingGroup.values.find((v) => v?.name === "availabilities");
        if (availability && Array.isArray(availability.options)) {
          availability.description = "Days of the week and time ranges when booking is available.";
          const availGroup = availability.options.find((o) => o?.name === "availability");
          if (availGroup && Array.isArray(availGroup.values)) {
            const setAvailDesc = (name, desc) => {
              const field = availGroup.values.find((v) => v?.name === name);
              if (field) field.description = desc;
            };
            setAvailDesc("day", "Weekday for this availability entry (Sunday to Saturday).");
            setAvailDesc("isAvailable", "Whether this day is available for booking.");
            const timesField = availGroup.values.find((v) => v?.name === "times");
            if (timesField && Array.isArray(timesField.options)) {
              timesField.description = "Time ranges within this day when booking is allowed (from–to).";
              const timeGroup = timesField.options.find((o) => o?.name === "time");
              if (timeGroup && Array.isArray(timeGroup.values)) {
                const fromField = timeGroup.values.find((v) => v?.name === "from");
                if (fromField) {
                  fromField.displayName = "From Time (HH:mm)";
                  fromField.placeholder = "Example: 09:00";
                  fromField.description = "Start time of the slot in HH:mm 24-hour format (for example: 09:00 or 14:30).";
                }
                const toField = timeGroup.values.find((v) => v?.name === "to");
                if (toField) {
                  toField.displayName = "To Time (HH:mm)";
                  toField.placeholder = "Example: 13:00";
                  toField.description = "End time of the slot in HH:mm 24-hour format (for example: 13:00 or 18:00).";
                }
              }
            }
          }
        }
      }
    }
    ensureField({
      displayName: "Tag IDs",
      name: "tagsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Tag",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "tag",
          displayName: "Tag",
          values: [
            {
              displayName: "Tag ID",
              name: "tagId",
              type: "number",
              default: 0,
              description: "يمكنك الحصول على معرفات الوسوم من عقدة \"Products / Product Tags: List Product Tags\"."
            }
          ]
        }
      ]
    });
    ensureField({
      displayName: "Images",
      name: "imagesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Image",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "image",
          displayName: "Image",
          values: [
            { displayName: "Original URL", name: "original", type: "string", default: "", description: "Full-size image URL." },
            { displayName: "Thumbnail URL", name: "thumbnail", type: "string", default: "", description: "Thumbnail image URL (optional)." },
            { displayName: "Alt Text", name: "alt", type: "string", default: "" },
            { displayName: "Default", name: "isDefault", type: "boolean", default: false },
            { displayName: "Sort Order", name: "sort", type: "number", default: 1 }
          ]
        }
      ]
    });
    ensureField({
      displayName: "Options",
      name: "optionsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Option",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "option",
          displayName: "Option",
          values: [
            { displayName: "Name", name: "name", type: "string", default: "", description: "Option name as it appears to the customer (for example: Color, Size)." },
            { displayName: "Required", name: "required", type: "boolean", default: false, description: "Whether the customer must choose a value for this option before adding the product to the cart." },
            {
              displayName: "Display Type",
              name: "displayType",
              type: "options",
              default: "text",
              description: "How this option is presented to the customer (text, image, or color).",
              options: [
                { name: "Text", value: "text" },
                { name: "Image", value: "image" },
                { name: "Color", value: "color" }
              ]
            },
            {
              displayName: "Visibility",
              name: "visibility",
              type: "options",
              default: "always",
              description: "Controls when this option is shown. \"Always\" = option is always visible. \"On condition\" = option is only visible when a condition is met.",
              options: [
                { name: "Always", value: "always" },
                { name: "On condition", value: "on_condition" }
              ]
            },
            {
              displayName: "Condition Type",
              name: "visibilityConditionType",
              type: "options",
              default: "=",
              description: "Used only when Visibility is \\\"On condition\\\". Select how to compare the other option value. If the UI misbehaves with \\\"=\\\", switch to Expression and type '=' manually.",
              options: [
                { name: "= (equals)", value: "=" },
                { name: "? (not equals)", value: "!=" },
                { name: "> (greater than)", value: ">" },
                { name: "< (less than)", value: "<" }
              ]
            },
            { displayName: "Condition Option ID", name: "visibilityConditionOption", type: "string", default: "", description: "Used only when Visibility is \\\"On condition\\\". Paste the ID of the option this condition depends on." },
            { displayName: "Condition Value ID", name: "visibilityConditionValue", type: "string", default: "", description: "Used only when Visibility is \\\"On condition\\\". Paste the ID of the option value this condition depends on." },
            {
              displayName: "Values",
              name: "values",
              type: "fixedCollection",
              default: {},
              placeholder: "Add Value",
              typeOptions: { multipleValues: true },
              description: "Child values for this option (for example: Red, Blue, Green for a Color option).",
              options: [
                {
                  name: "value",
                  displayName: "Value",
                  values: [
                    { displayName: "Name", name: "name", type: "string", default: "", description: "Value name as shown to the customer (for example: Red, XL)." },
                    { displayName: "Extra Price", name: "price", type: "number", default: 0, description: "Additional price added to the product price when this value is selected (can be 0)." },
                    { displayName: "Quantity", name: "quantity", type: "number", default: 0, description: "Available stock for this value (can be used for per-variant inventory)." },
                    { displayName: "Display Value (for color/image)", name: "displayValue", type: "string", default: "", description: "Visual representation used when display type is color or image (for example: HEX color code or image URL)." },
                    { displayName: "Is Default", name: "isDefault", type: "boolean", default: false, description: "Whether this value should be preselected by default when the product page is opened." }
                  ]
                }
              ]
            }
          ]
        }
      ]
    });

    dynamicProperties.push({
      displayName: "Booking Details",
      name: "bookingDetailsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Booking Details",
      displayOptions: {
        show: {
          ...createProductDisplayOptions.show,
          [productTypeFieldName]: ["booking"]
        }
      },
      options: [
        {
          name: "booking",
          displayName: "Booking",
          values: [
            { displayName: "Location", name: "location", type: "string", default: "" },
            {
              displayName: "Type",
              name: "type",
              type: "options",
              default: "date",
              options: [
                { name: "Date only", value: "date" },
                { name: "Date & time", value: "date_time" }
              ]
            },
            { displayName: "Sessions Count", name: "sessionsCount", type: "number", default: 1 },
            { displayName: "Session Duration (minutes)", name: "sessionDuration", type: "number", default: 30 },
            { displayName: "Session Gap (minutes)", name: "sessionGap", type: "number", default: 0 },
            { displayName: "Time Strict Value", name: "timeStrictValue", type: "number", default: 0 },
            {
              displayName: "Time Strict Type",
              name: "timeStrictType",
              type: "options",
              default: "days",
              options: [
                { name: "Minutes", value: "minutes" },
                { name: "Hours", value: "hours" },
                { name: "Days", value: "days" }
              ]
            },
            {
              displayName: "Availabilities",
              name: "availabilities",
              type: "fixedCollection",
              default: {},
              placeholder: "Add Availability",
              typeOptions: { multipleValues: true },
              options: [
                {
                  name: "availability",
                  displayName: "Availability",
                  values: [
                    {
                      displayName: "Day",
                      name: "day",
                      type: "options",
                      default: "sunday",
                      options: [
                        { name: "Sunday", value: "sunday" },
                        { name: "Monday", value: "monday" },
                        { name: "Tuesday", value: "tuesday" },
                        { name: "Wednesday", value: "wednesday" },
                        { name: "Thursday", value: "thursday" },
                        { name: "Friday", value: "friday" },
                        { name: "Saturday", value: "saturday" }
                      ]
                    },
                    { displayName: "Is Available", name: "isAvailable", type: "boolean", default: true },
                    {
                      displayName: "Times",
                      name: "times",
                      type: "fixedCollection",
                      default: {},
                      placeholder: "Add Time Range",
                      typeOptions: { multipleValues: true },
                      options: [
                        {
                          name: "time",
                          displayName: "Time Range",
                          values: [
                            { displayName: "From (HH:mm)", name: "from", type: "string", default: "" },
                            { displayName: "To (HH:mm)", name: "to", type: "string", default: "" }
                          ]
                        }
                      ]
                    }
                  ]
                }
              ]
            },
            {
              displayName: "Overrides",
              name: "overrides",
              type: "fixedCollection",
              default: {},
              placeholder: "Add Override Date",
              typeOptions: { multipleValues: true },
              options: [
                {
                  name: "override",
                  displayName: "Override",
                  values: [
                    {
                      displayName: "Day",
                      name: "day",
                      type: "options",
                      default: "sunday",
                      options: [
                        { name: "Sunday", value: "sunday" },
                        { name: "Monday", value: "monday" },
                        { name: "Tuesday", value: "tuesday" },
                        { name: "Wednesday", value: "wednesday" },
                        { name: "Thursday", value: "thursday" },
                        { name: "Friday", value: "friday" },
                        { name: "Saturday", value: "saturday" }
                      ]
                    },
                    { displayName: "Date", name: "date", type: "dateTime", default: "", typeOptions: { displayFormat: "yyyy-MM-dd" } }
                  ]
                }
              ]
            }
          ]
        }
      ]
    });

    ensureField({
      displayName: "Options",
      name: "optionsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Option",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "option",
          displayName: "Option",
          values: [
            { displayName: "Name", name: "name", type: "string", default: "", description: "Option name as it appears to the customer (for example: Color, Size)." },
            { displayName: "Required", name: "required", type: "boolean", default: false, description: "Whether the customer must choose a value for this option before adding the product to the cart." },
            {
              displayName: "Display Type",
              name: "displayType",
              type: "options",
              default: "text",
              description: "How this option is presented to the customer (text, image, or color).",
              options: [
                { name: "Text", value: "text" },
                { name: "Image", value: "image" },
                { name: "Color", value: "color" }
              ]
            },
            {
              displayName: "Visibility",
              name: "visibility",
              type: "options",
              default: "always",
              description: "Controls when this option is shown. \"Always\" = option is always visible. \"On condition\" = option is only visible when a condition is met.",
              options: [
                { name: "Always", value: "always" },
                { name: "On condition", value: "on_condition" }
              ]
            },
            {
              displayName: "Condition Type",
              name: "visibilityConditionType",
              type: "options",
              default: "=",
              description: "Used only when Visibility is \\\"On condition\\\". Select how to compare the other option value. If the UI misbehaves with \\\"=\\\", switch to Expression and type '=' manually.",
              options: [
                { name: "= (equals)", value: "=" },
                { name: "? (not equals)", value: "!=" },
                { name: "> (greater than)", value: ">" },
                { name: "< (less than)", value: "<" }
              ]
            },
            { displayName: "Condition Option ID", name: "visibilityConditionOption", type: "string", default: "", description: "Used only when Visibility is \\\"On condition\\\". Paste the ID of the option this condition depends on." },
            { displayName: "Condition Value ID", name: "visibilityConditionValue", type: "string", default: "", description: "Used only when Visibility is \\\"On condition\\\". Paste the ID of the option value this condition depends on." },
            {
              displayName: "Values",
              name: "values",
              type: "fixedCollection",
              default: {},
              placeholder: "Add Value",
              typeOptions: { multipleValues: true },
              description: "Child values for this option (for example: Red, Blue, Green for a Color option).",
              options: [
                {
                  name: "value",
                  displayName: "Value",
                  values: [
                    { displayName: "Name", name: "name", type: "string", default: "", description: "Value name as shown to the customer (for example: Red, XL)." },
                    { displayName: "Extra Price", name: "price", type: "number", default: 0, description: "Additional price added to the product price when this value is selected (can be 0)." },
                    { displayName: "Quantity", name: "quantity", type: "number", default: 0, description: "Available stock for this value (can be used for per-variant inventory)." },
                    { displayName: "Display Value (for color/image)", name: "displayValue", type: "string", default: "", description: "Visual representation used when display type is color or image (for example: HEX color code or image URL)." },
                    { displayName: "Is Default", name: "isDefault", type: "boolean", default: false, description: "Whether this value should be preselected by default when the product page is opened." }
                  ]
                }
              ]
            }
          ]
        }
      ]
    });
    ensureField({
      displayName: "Scoped Prices",
      name: "scopedPricesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Scope",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "scope",
          displayName: "Scope Price",
          values: [
            { displayName: "Scope ID", name: "scopeId", type: "number", default: 0, description: "Salla scope ID (e.g. branch or channel scope)." },
            { displayName: "Price", name: "price", type: "number", default: 0 },
            { displayName: "Cost Price", name: "costPrice", type: "number", default: 0 },
            { displayName: "Sale Price", name: "salePrice", type: "number", default: 0 },
            { displayName: "Sale Start", name: "saleStart", type: "dateTime", default: "", typeOptions: { displayFormat: "yyyy-MM-dd" } },
            { displayName: "Sale End", name: "saleEnd", type: "dateTime", default: "", typeOptions: { displayFormat: "yyyy-MM-dd" } }
          ]
        }
      ]
    });
    ensureField({
      displayName: "Consisted Products",
      name: "consistedProductsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Product",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "product",
          displayName: "Product",
          values: [
            { displayName: "Product ID", name: "id", type: "number", default: 0, description: "ID of the product included in this group product." },
            { displayName: "Quantity", name: "quantity", type: "number", default: 1 }
          ]
        }
      ]
    });
    const bookingHelper = dynamicProperties.find((opt) => opt?.name === "bookingDetailsUi");
    if (bookingHelper && Array.isArray(bookingHelper.options)) {
      const bookingGroup = bookingHelper.options.find((o) => o?.name === "booking");
      if (bookingGroup && Array.isArray(bookingGroup.values)) {
        const setDesc = (name, desc) => {
          const field = bookingGroup.values.find((v) => v?.name === name);
          if (field) field.description = desc;
        };
        setDesc("location", "Where the service or booking takes place (for example: main branch, online, full address).");
        setDesc("type", "Booking mode: date only or date with time (values: date, date_time).");
        setDesc("sessionsCount", "Number of sessions or appointments covered by this booking.");
        setDesc("sessionDuration", "Duration of each session in minutes.");
        setDesc("sessionGap", "Gap between sessions in minutes (if any).");
        setDesc("timeStrictValue", "Time window used to restrict booking before the session start time.");
        setDesc("timeStrictType", "Unit for the time restriction (minutes, hours, or days before the session).");
        const availability = bookingGroup.values.find((v) => v?.name === "availabilities");
        if (availability && Array.isArray(availability.options)) {
          availability.description = "Days of the week and time ranges when booking is available.";
          const availGroup = availability.options.find((o) => o?.name === "availability");
          if (availGroup && Array.isArray(availGroup.values)) {
            const setAvailDesc = (name, desc) => {
              const field = availGroup.values.find((v) => v?.name === name);
              if (field) field.description = desc;
            };
            setAvailDesc("day", "Weekday for this availability entry (Sunday to Saturday).");
            setAvailDesc("isAvailable", "Whether this day is available for booking.");
            const timesField = availGroup.values.find((v) => v?.name === "times");
            if (timesField && Array.isArray(timesField.options)) {
              timesField.description = "Time ranges within this day when booking is allowed (from–to).";
              const timeGroup = timesField.options.find((o) => o?.name === "time");
              if (timeGroup && Array.isArray(timeGroup.values)) {
                const fromField = timeGroup.values.find((v) => v?.name === "from");
                if (fromField) {
                  fromField.displayName = "From Time (HH:mm)";
                  fromField.placeholder = "Example: 09:00";
                  fromField.description = "Start time of the slot in HH:mm 24-hour format (for example: 09:00 or 14:30).";
                }
                const toField = timeGroup.values.find((v) => v?.name === "to");
                if (toField) {
                  toField.displayName = "To Time (HH:mm)";
                  toField.placeholder = "Example: 13:00";
                  toField.description = "End time of the slot in HH:mm 24-hour format (for example: 13:00 or 18:00).";
                }
              }
            }
          }
        }
        const overridesField = bookingGroup.values.find((v) => v?.name === "overrides");
        if (overridesField && Array.isArray(overridesField.options)) {
          overridesField.description = "Exceptions to normal availability (special dates such as holidays or very busy days).";
          const overrideGroup = overridesField.options.find((o) => o?.name === "override");
          if (overrideGroup && Array.isArray(overrideGroup.values)) {
            const setOverrideDesc = (name, desc) => {
              const field = overrideGroup.values.find((v) => v?.name === name);
              if (field) field.description = desc;
            };
            setOverrideDesc("day", "Weekday associated with this override (for reference).");
            setOverrideDesc("date", "Override date (for example, a holiday or special day) as a calendar date.");
          }
        }
      }
    }
    configureOptionsHelper();
  } catch (error) {
    console.error("Create Product phase1 patch failed", error);
  }
}
function registerCreateOrderCustomFields(displayOptions) {
  const operationKey = ORDERS_CORE_CREATE_ORDER_OPERATION_KEY;
  const isCreateOrderContext = isCreateOrderDisplayContext(displayOptions);
  const customerFieldName = `${operationKey}__custom__customer`;
  dynamicProperties.push({
    displayName: "Customer",
    name: customerFieldName,
    type: "collection",
    placeholder: "Provide customer details",
    default: {},
    options: [
      {
        displayName: "Provide Customer by ID",
        name: "provideById",
        type: "boolean",
        default: false,
        description: "Enable when you want to reference an existing customer ID."
      },
      {
        displayName: "Customer ID",
        name: "id",
        type: "number",
        default: 0,
        description: "Existing Salla customer ID.",
        displayOptions: {
          show: {
            provideById: [true]
          }
        }
      },
      {
        displayName: "Mobile",
        name: "mobile",
        type: "string",
        default: "",
        description: "Customer mobile number with country code.",
        displayOptions: {
          show: {
            provideById: [false]
          }
        }
      },
      {
        displayName: "Name",
        name: "name",
        type: "string",
        default: "",
        description: "Customer full name.",
        displayOptions: {
          show: {
            provideById: [false]
          }
        }
      },
      {
        displayName: "Email",
        name: "email",
        type: "string",
        default: "",
        description: "Optional customer email address.",
        displayOptions: {
          show: {
            provideById: [false]
          }
        }
      }
    ],
    displayOptions
  });
  const paymentFieldName = `${operationKey}__custom__payment`;
  if (isCreateOrderContext) {
    dynamicProperties.push({
      displayName: "Payment",
      name: paymentFieldName,
      type: "collection",
      placeholder: "Configure payment status and method",
      default: {},
      options: [
        {
          displayName: "Status",
          name: "status",
          type: "options",
          required: false,
          default: "pending_payment",
          description: "Order payment status.",
          options: [
            {
              name: "Paid",
              value: "paid"
            },
            {
              name: "Pending Payment",
              value: "pending_payment"
            }
          ]
        },
        {
          displayName: "Method",
          name: "method",
          type: "options",
          default: "credit_card",
          description: "Payment method required when status is paid.",
          displayOptions: {
            show: {
              status: ["paid"]
            }
          },
          options: [
            {
              name: "Credit Card",
              value: "credit_card"
            },
            {
              name: "Mada",
              value: "mada"
            },
            {
              name: "Bank Transfer",
              value: "bank"
            },
            {
              name: "Cash on Delivery",
              value: "cod"
            }
          ]
        },
        {
          displayName: "Store Bank ID",
          name: "store_bank_id",
          type: "number",
          default: 0,
          required: true,
          description: "Required when the payment method is bank transfer.",
          displayOptions: {
            show: {
              method: ["bank"],
              status: ["paid"]
            }
          }
        },
        {
          displayName: "Receipt Image URL",
          name: "receipt_image_path",
          type: "string",
          default: "",
          required: true,
          description: "HTTPS URL of the deposit receipt (required for bank transfers).",
          displayOptions: {
            show: {
              method: ["bank"],
              status: ["paid"]
            }
          }
        },
        {
          displayName: "Accepted Methods",
          name: "accepted_methods",
          type: "multiOptions",
          default: [],
          description: "Allowed payment methods when the status is pending_payment.",
          displayOptions: {
            show: {
              status: ["pending_payment"]
            }
          },
          options: [
            {
              name: "Credit Card",
              value: "credit_card"
            },
            {
              name: "Mada",
              value: "mada"
            },
            {
              name: "Bank Transfer",
              value: "bank"
            },
            {
              name: "Cash on Delivery",
              value: "cod"
            }
          ]
        },
        {
          displayName: "Cash on Delivery",
          name: "cash_on_delivery",
          type: "collection",
          default: {},
          displayOptions: {
            show: {
              method: ["cod"],
              status: ["paid"]
            }
          },
          options: [
            {
              displayName: "Amount",
              name: "amount",
              type: "number",
              default: 0,
              description: "Optional COD charge amount."
            },
            {
              displayName: "Currency",
              name: "currency",
              type: "string",
              default: "",
              description: "Currency code for the COD charge."
            }
          ]
        }
      ],
      displayOptions
    });
  }
  const productsFieldName = `${operationKey}__custom__products`;
  dynamicProperties.push({
    displayName: "Products",
    name: productsFieldName,
    type: "fixedCollection",
    placeholder: "Add product",
    default: {},
    typeOptions: {
      multipleValues: true
    },
    description: "Add at least one product to include in the order.",
    options: [
      {
        displayName: "Product",
        name: "product",
        values: [
          {
            displayName: "Identifier Type",
            name: "identifier_type",
            type: "options",
            default: "id",
            options: [
              {
                name: "ID",
                value: "id"
              },
              {
                name: "SKU",
                value: "sku"
              }
            ]
          },
          {
            displayName: "Identifier",
            name: "identifier",
            type: "string",
            default: "",
            description: "Product ID (number) or SKU (text) depending on the identifier type."
          },
          {
            displayName: "Quantity",
            name: "quantity",
            type: "number",
            default: 1,
            description: "Number of units to add to the order."
          },
          {
            displayName: "Options",
            name: "options",
            type: "fixedCollection",
            placeholder: "Add option",
            default: {},
            typeOptions: {
              multipleValues: true
            },
            options: [
              {
                displayName: "Option",
                name: "option",
                values: [
                  {
                    displayName: "Option ID",
                    name: "id",
                    type: "number",
                    default: 0,
                    description: "Variant/option ID if applicable."
                  },
                  {
                    displayName: "Values",
                    name: "value",
                    type: "string",
                    default: "",
                    typeOptions: {
                      rows: 2
                    },
                    description: "Comma/newline separated values or a JSON array of strings."
                  }
                ]
              }
            ]
          },
          {
            displayName: "Donating Amount",
            name: "donating_amount",
            type: "number",
            default: 0,
            description: "Optional donation amount (integer)."
          }
        ]
      }
    ],
    displayOptions
  });
  const deliveryFieldName = `${operationKey}__custom__delivery`;
  dynamicProperties.push({
    displayName: "Delivery",
    name: deliveryFieldName,
    type: "collection",
    default: {},
    placeholder: "Configure shipping or pickup",
    options: [
      {
        displayName: "Delivery Method",
        name: "delivery_method",
        type: "options",
        default: "",
        description: "Required when any product needs fulfillment. Choose pickup, shipping, or explicit null.",
        options: [
          {
            name: "Pickup",
            value: "pickup"
          },
          {
            name: "Shipping",
            value: "shipping"
          },
          {
            name: "Null (not specified)",
            value: "null"
          }
        ]
      },
      {
        displayName: "Branch ID",
        name: "branch_id",
        type: "number",
        default: 0,
        description: "Required when delivery method is pickup. IDs are available via Salla branches endpoint.",
        displayOptions: {
          show: {
            delivery_method: ["pickup"]
          }
        }
      },
      {
        displayName: "Courier ID",
        name: "courier_id",
        type: "string",
        default: "",
        description: "Required when delivery method is shipping (see Salla shipping partners list).",
        displayOptions: {
          show: {
            delivery_method: ["shipping"]
          }
        }
      },
      {
        displayName: "Ship To",
        name: "ship_to",
        type: "collection",
        default: {},
        placeholder: "Destination details",
        description: "Provide destination codes and address components. Required when shipping.",
        displayOptions: {
          show: {
            delivery_method: ["shipping"]
          }
        },
        options: [
          {
            displayName: "Country ID",
            name: "country",
            type: "number",
            default: 0,
            description: "Required Salla country ID (numeric)."
          },
          {
            displayName: "City ID",
            name: "city",
            type: "number",
            default: 0,
            description: "Required Salla city ID (numeric)."
          },
          {
            displayName: "District ID",
            name: "district",
            type: "number",
            default: 0,
            description: "Required Salla district ID (numeric)."
          },
          {
            displayName: "Building Number or Near Place",
            name: "block",
            type: "string",
            default: "",
            description: "Optional building number or nearby landmark."
          },
          {
            displayName: "Street",
            name: "street_number",
            type: "string",
            default: "",
            description: "Street name or details (required)."
          },
          {
            displayName: "Address Line",
            name: "address_line",
            type: "string",
            default: "",
            description: "Optional additional address description."
          },
          {
            displayName: "Postal Code",
            name: "postal_code",
            type: "string",
            default: "",
            description: "Optional postal/ZIP code (text or numbers)."
          },
          {
            displayName: "Geo Coordinates",
            name: "geo_coordinates",
            type: "collection",
            default: {},
            options: [
              {
                displayName: "Latitude",
                name: "lat",
                type: "number",
                default: 0
              },
              {
                displayName: "Longitude",
                name: "lang",
                type: "number",
                default: 0
              }
            ]
          }
        ]
      }
    ],
    displayOptions
  });
  const receiverFieldName = `${operationKey}__custom__receiver`;
  dynamicProperties.push({
    displayName: "Receiver",
    name: receiverFieldName,
    type: "collection",
    default: {},
    placeholder: "Optional receiver override",
    options: [
      {
        displayName: "Name",
        name: "name",
        type: "string",
        default: ""
      },
      {
        displayName: "Country",
        name: "country",
        type: "string",
        default: ""
      },
      {
        displayName: "Phone",
        name: "phone",
        type: "string",
        default: ""
      },
      {
        displayName: "Email",
        name: "email",
        type: "string",
        default: ""
      },
      {
        displayName: "Notify Receiver",
        name: "notify",
        type: "boolean",
        default: false,
        description: "Enable to notify the receiver directly."
      },
      {
        displayName: "Country Code",
        name: "country_code",
        type: "string",
        default: ""
      }
    ],
    displayOptions
  });
  const couponCodeFieldName = `${operationKey}__custom__coupon_code`;
  dynamicProperties.push({
    displayName: "Coupon Code",
    name: couponCodeFieldName,
    type: "string",
    default: "",
    description: "Optional coupon/voucher code.",
    displayOptions
  });
  return {
    customerFieldName,
    paymentFieldName,
    productsFieldName,
    productsItemsFieldName: `${productsFieldName}.product`,
    deliveryFieldName,
    receiverFieldName,
    couponCodeFieldName
  };
}
function registerUpdateOrderCustomFields(displayOptions) {
  const additionalFieldsName = `${ORDERS_CORE_UPDATE_ORDER_OPERATION_KEY}AdditionalFields`;
  dynamicProperties.push({
    displayName: "Update Fields",
    name: additionalFieldsName,
    type: "collection",
    placeholder: "Add field",
    default: {},
    description: "Choose which parts of the order you want to update (all optional unless you are only updating that block).",
    options: [
      {
        displayName: "Update Section",
        name: "update_section",
        type: "options",
        default: "payment",
        description: "Salla allows updating only one section per request. Choose the section you want to update.",
        options: [
          {
            name: "Receiver",
            value: "receiver"
          },
          {
            name: "Delivery",
            value: "delivery"
          },
          {
            name: "Payment",
            value: "payment"
          },
          {
            name: "Coupon Code",
            value: "coupon"
          },
          {
            name: "Employees",
            value: "employees"
          }
        ]
      },
      {
        displayName: "Receiver",
        name: "receiver",
        type: "collection",
        placeholder: "Override receiver details",
        default: {},
        description: "Required if you are updating the receiver only.",
        displayOptions: {
          show: {
            update_section: ["receiver"]
          }
        },
        options: [
          {
            displayName: "Name",
            name: "name",
            type: "string",
            default: ""
          },
          {
            displayName: "Country",
            name: "country",
            type: "string",
            default: ""
          },
          {
            displayName: "Phone",
            name: "phone",
            type: "string",
            default: ""
          },
          {
            displayName: "Email",
            name: "email",
            type: "string",
            default: ""
          },
          {
            displayName: "Notify Receiver",
            name: "notify",
            type: "boolean",
            default: false,
            description: "Enable to notify the receiver directly."
          },
          {
            displayName: "Country Code",
            name: "country_code",
            type: "string",
            default: ""
          }
        ]
      },
      {
        displayName: "Delivery",
        name: "delivery",
        type: "collection",
        placeholder: "Shipping or pickup details",
        default: {},
        description: "Required if you are updating delivery/shipping only.",
        displayOptions: {
          show: {
            update_section: ["delivery"]
          }
        },
        options: [
          {
            displayName: "Delivery Method",
            name: "delivery_method",
            type: "options",
            default: "",
            description: "Choose pickup, shipping, or leave null.",
            options: [
              {
                name: "Pickup",
                value: "pickup"
              },
              {
                name: "Shipping",
                value: "shipping"
              },
              {
                name: "Null (not specified)",
                value: "null"
              }
            ]
          },
          {
            displayName: "Branch ID",
            name: "branch_id",
            type: "number",
            default: 0,
            description: "Required when delivery method is pickup."
          },
          {
            displayName: "Courier ID",
            name: "courier_id",
            type: "string",
            default: "",
            description: "Required when delivery method is shipping."
          },
          {
            displayName: "Ship To",
            name: "ship_to",
            type: "collection",
            default: {},
            placeholder: "Destination details",
            options: [
              {
                displayName: "Country ID",
                name: "country",
                type: "number",
                default: 0,
                description: "Salla country ID."
              },
              {
                displayName: "City ID",
                name: "city",
                type: "number",
                default: 0,
                description: "Salla city ID."
              },
              {
                displayName: "District ID",
                name: "district",
                type: "number",
                default: 0,
                description: "Salla district ID."
              },
              {
                displayName: "Building Number or Near Place",
                name: "block",
                type: "string",
                default: "",
                description: "Optional building number or nearby landmark."
              },
              {
                displayName: "Street",
                name: "street_number",
                type: "string",
                default: "",
                description: "Street name or details."
              },
              {
                displayName: "Address Line",
                name: "address_line",
                type: "string",
                default: "",
                description: "Optional additional address description."
              },
              {
                displayName: "Postal Code",
                name: "postal_code",
                type: "string",
                default: "",
                description: "Postal/ZIP code."
              },
              {
                displayName: "Geo Coordinates",
                name: "geo_coordinates",
                type: "collection",
                default: {},
                options: [
                  {
                    displayName: "Latitude",
                    name: "lat",
                    type: "number",
                    default: 0
                  },
                  {
                    displayName: "Longitude (lng)",
                    name: "lng",
                    type: "number",
                    default: 0
                  }
                ]
              }
            ]
          },
          {
            displayName: "Shipping Cost",
            name: "shipping_cost",
            type: "collection",
            default: {},
            placeholder: "Add shipping cost",
            description: "Required by Salla when updating shipping addresses.",
            displayOptions: {
              show: {
                delivery_method: ["shipping"]
              }
            },
            options: [
              {
                displayName: "Amount",
                name: "amount",
                type: "number",
                default: 0,
                description: "Shipping cost amount.",
                typeOptions: {
                  numberPrecision: 2
                }
              },
              {
                displayName: "Currency",
                name: "currency",
                type: "string",
                default: "SAR",
                description: "Currency code for the shipping cost."
              }
            ]
          }
        ]
      },
      {
        displayName: "Payment",
        name: "payment",
        type: "collection",
        placeholder: "Payment updates",
        default: {},
        description: "Required if you are updating the payment details only.",
        displayOptions: {
          show: {
            update_section: ["payment"]
          }
        },
        options: [
          {
            displayName: "Payment Status",
            name: "status",
            type: "options",
            default: "pending_payment",
            description: "Order payment status.",
            options: [
              {
                name: "Paid",
                value: "paid"
              },
              {
                name: "Pending Payment",
                value: "pending_payment"
              }
            ]
          },
          {
            displayName: "Payment Method",
            name: "method",
            type: "options",
            default: "credit_card",
            description: "Payment method (shown when status is Paid).",
            displayOptions: {
              show: {
                status: ["paid"]
              }
            },
            options: [
              {
                name: "Credit Card",
                value: "credit_card"
              },
              {
                name: "Mada",
                value: "mada"
              },
              {
                name: "Bank Transfer",
                value: "bank"
              },
              {
                name: "Cash on Delivery",
                value: "cod"
              }
            ]
          },
          {
            displayName: "Store Bank ID",
            name: "store_bank_id",
            type: "number",
            default: 0,
            description: "Required when the payment method is bank transfer.",
            displayOptions: {
              show: {
                method: ["bank"],
                status: ["paid"]
              }
            }
          },
          {
            displayName: "Receipt Image URL",
            name: "receipt_image_path",
            type: "string",
            default: "",
            description: "HTTPS URL of the deposit receipt (required for bank transfers).",
            displayOptions: {
              show: {
                method: ["bank"],
                status: ["paid"]
              }
            }
          },
          {
            displayName: "Accepted Methods",
            name: "accepted_methods",
            type: "multiOptions",
            default: [],
            description: "Allowed payment methods when the status is pending_payment.",
            displayOptions: {
              show: {
                status: ["pending_payment"]
              }
            },
            options: [
              {
                name: "Credit Card",
                value: "credit_card"
              },
              {
                name: "Mada",
                value: "mada"
              },
              {
                name: "Bank Transfer",
                value: "bank"
              },
              {
                name: "Cash on Delivery",
                value: "cod"
              }
            ]
          },
          {
            displayName: "Cash on Delivery",
            name: "cash_on_delivery",
            type: "collection",
            default: {},
            displayOptions: {
              show: {
                method: ["cod"],
                status: ["paid"]
              }
            },
            options: [
              {
                displayName: "Amount",
                name: "amount",
                type: "number",
                default: 0,
                description: "Optional COD charge amount."
              },
              {
                displayName: "Currency",
                name: "currency",
                type: "string",
                default: "",
                description: "Currency code for COD charge."
              }
            ]
          }
        ]
      },
      {
        displayName: "Coupon Code",
        name: "coupon_code",
        type: "string",
        default: "",
        description: "Coupon code to apply. Required if you are updating the coupon only.",
        displayOptions: {
          show: {
            update_section: ["coupon"]
          }
        }
      },
      {
        displayName: "Employees",
        name: "employees",
        type: "string",
        default: "",
        description: "Comma-separated employee IDs or a JSON array (example: 123,456).",
        typeOptions: {
          rows: 2
        },
        displayOptions: {
          show: {
            update_section: ["employees"]
          }
        }
      }
    ],
    displayOptions
  });
  return {
    additionalFieldsName
  };
}
function patchUpdateProductOperations() {
  const applyProductFieldShape = (operationKey) => {
    const additionalFieldsName = `${operationKey}AdditionalFields`;
    const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
    if (!additionalFields || !Array.isArray(additionalFields.options)) {
      return;
    }
    const ensureField = (definition) => {
      const existing = additionalFields.options.find((opt) => opt?.name === definition.name);
      if (existing) {
        Object.assign(existing, definition);
      } else {
        additionalFields.options.push(definition);
      }
    };
    const legacyNamesToRemove = ["categories", "video", "videos", "images", "scoped_prices", "tags", "consisted_products", "consistedProductsUi", "options", "quantity", "booking_details", "bookingDetails"];
    additionalFields.options = additionalFields.options.filter((opt) => !legacyNamesToRemove.includes(opt?.name));
    const channelsDefinition = {
      displayName: "Channels",
      name: "channels",
      type: "multiOptions",
      default: [],
      options: [
        { name: "المتجر (الويب)", value: "web" },
        { name: "تطبيق الجوال", value: "app" }
      ],
      description: "Select the sales channels where this product will be visible."
    };
    const existingChannels = additionalFields.options.find((opt) => opt?.name === "channels");
    if (existingChannels) {
      Object.assign(existingChannels, channelsDefinition);
    } else {
      additionalFields.options.push(channelsDefinition);
    }
    const statusField = additionalFields.options.find((opt) => opt?.name === "status");
    if (statusField) {
      statusField.type = "options";
      statusField.options = [
        { name: "On sale", value: "sale" },
        { name: "Out of stock", value: "out" },
        { name: "Hidden", value: "hidden" },
        { name: "Deleted", value: "deleted" }
      ];
      statusField.default = "";
    }
    const findOption = (name) => additionalFields.options.find((opt) => opt?.name === name);
    const descriptionField = findOption("description");
    if (descriptionField) {
      const base = descriptionField.description || "";
      descriptionField.description = `${base} اكتب الوصف بصيغة HTML للحصول على وصف جميل وسهل القراءة.`.trim();
    }
    const setDateField = (fieldName) => {
      const field = findOption(fieldName);
      if (field) {
        field.type = "dateTime";
        field.typeOptions = { displayFormat: "yyyy-MM-dd" };
      }
    };
    setDateField("sale_end");
    setDateField("sale_start");
    const taxField = findOption("tax_reason_code");
    if (taxField) {
      taxField.type = "options";
      taxField.default = "";
      taxField.options = [
        { name: "الخدمات المالية", value: "VATEX-SA-29" },
        { name: "عقد تأمين على الحياة", value: "VATEX-SA-29-7" },
        { name: "التوريدات العقارية المعفاة من الضريبة", value: "VATEX-SA-30" },
        { name: "صادرات السلع من المملكة", value: "VATEX-SA-32" },
        { name: "صادرات الخدمات من المملكة", value: "VATEX-SA-33" },
        { name: "النقل الدولي للسلع", value: "VATEX-SA-34-1" },
        { name: "النقل الدولي للركاب", value: "VATEX-SA-34-2" },
        { name: "الخدمات المرتبطة بالنقل الدولي للركاب", value: "VATEX-SA-34-3" },
        { name: "توريد وسائل النقل المؤهلة", value: "VATEX-SA-34-4" },
        { name: "خدمات مرتبطة بنقل السلع أو الركاب", value: "VATEX-SA-34-5" },
        { name: "الأدوية والمعدات الطبية", value: "VATEX-SA-35" },
        { name: "المعادن المؤهلة", value: "VATEX-SA-36" },
        { name: "الخدمات التعليمية الخاصة", value: "VATEX-SA-EDU" },
        { name: "الخدمات الصحية الخاصة", value: "VATEX-SA-HEA" },
        { name: "السلع العسكرية المؤهلة", value: "VATEX-SA-MLTRY" },
        { name: "سبب يحدده المكلف", value: "VATEX-SA-OOS" }
      ];
      taxField.displayOptions = {
        show: {
          with_tax: [false]
        }
      };
    }
    const addOrUpdateField = (definition) => {
      const existing = additionalFields.options.find((opt) => opt?.name === definition.name);
      if (existing) {
        Object.assign(existing, definition);
      } else {
        additionalFields.options.push(definition);
      }
    };
    addOrUpdateField({
      displayName: "Minimum Donation Amount",
      name: "min_amount_donating",
      type: "number",
      default: 0
    });
    addOrUpdateField({
      displayName: "Maximum Donation Amount",
      name: "max_amount_donating",
      type: "number",
      default: 0
    });
    addOrUpdateField({
      displayName: "Calories",
      name: "calories",
      type: "number",
      default: 0
    });
    addOrUpdateField({
      displayName: "Booking Details",
      name: "bookingDetailsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Booking Details",
      options: [
        {
          name: "booking",
          displayName: "Booking",
          values: [
            { displayName: "Location", name: "location", type: "string", default: "", description: "Booking location shown to customers (city, branch, or venue name)." },
            {
              displayName: "Type",
              name: "type",
              type: "options",
              default: "date",
              description: "Booking type: 'date_time' for date + time slots, or 'date' for full-day bookings. Required when booking details are enabled.",
              options: [
                { name: "Date", value: "date" },
                { name: "Date & Time", value: "date_time" }
              ]
            },
            { displayName: "Sessions Count", name: "sessionsCount", type: "number", default: 0, description: "Number of sessions allowed per customer when booking details are enabled." },
            { displayName: "Session Duration (minutes)", name: "sessionDuration", type: "number", default: 0, description: "Length of each booking session in minutes. Required when type = 'date_time'." },
            { displayName: "Session Gap (minutes)", name: "sessionGap", type: "number", default: 0, description: "Gap between consecutive booking sessions in minutes. Required when type = 'date_time'." },
            { displayName: "Time Strict Value", name: "timeStrictValue", type: "number", default: 0, description: "How long before the booking start time customers can no longer book (numeric value used with Time Strict Type)." },
            {
              displayName: "Time Strict Type",
              name: "timeStrictType",
              type: "options",
              default: "minutes",
              description: "Unit for Time Strict Value: minutes, hours, or days.",
              options: [
                { name: "Minutes", value: "minutes" },
                { name: "Hours", value: "hours" },
                { name: "Days", value: "days" }
              ]
            },
            {
              displayName: "Availabilities",
              name: "availabilities",
              type: "fixedCollection",
              default: {},
              placeholder: "Add Availability",
              typeOptions: { multipleValues: true },
              options: [
                {
                  name: "availability",
                  displayName: "Availability",
                  values: [
                    {
                      displayName: "Day",
                      name: "day",
                      type: "options",
                      default: "sunday",
                      description: "Day of the week that is available for booking (sunday–saturday).",
                      options: [
                        { name: "Sunday", value: "sunday" },
                        { name: "Monday", value: "monday" },
                        { name: "Tuesday", value: "tuesday" },
                        { name: "Wednesday", value: "wednesday" },
                        { name: "Thursday", value: "thursday" },
                        { name: "Friday", value: "friday" },
                        { name: "Saturday", value: "saturday" }
                      ]
                    },
                    { displayName: "Is Available", name: "isAvailable", type: "boolean", default: false, description: "Enables or disables booking for this day." },
                    {
                      displayName: "Times",
                      name: "times",
                      type: "fixedCollection",
                      default: {},
                      placeholder: "Add Time",
                      typeOptions: { multipleValues: true },
                      description: "List of time ranges (from/to in 24-hour format) when bookings are allowed for this day. Required when type = 'date_time'.",
                      options: [
                        {
                          name: "time",
                          displayName: "Time",
                          values: [
                            { displayName: "From Time (HH:mm)", name: "from", type: "string", default: "", placeholder: "Example: 09:00", description: "Start time of the slot in HH:mm 24-hour format (for example: 09:00 or 14:30)." },
                            { displayName: "To Time (HH:mm)", name: "to", type: "string", default: "", placeholder: "Example: 13:00", description: "End time of the slot in HH:mm 24-hour format (for example: 13:00 or 18:00)." }
                          ]
                        }
                      ]
                    }
                  ]
                }
              ]
            },
            {
              displayName: "Overrides",
              name: "overrides",
              type: "fixedCollection",
              default: {},
              placeholder: "Add Override Date",
              typeOptions: { multipleValues: true },
              options: [
                {
                  name: "override",
                  displayName: "Override",
                  values: [
                    {
                      displayName: "Day",
                      name: "day",
                      type: "options",
                      default: "sunday",
                      description: "Day of the week for this override entry.",
                      options: [
                        { name: "Sunday", value: "sunday" },
                        { name: "Monday", value: "monday" },
                        { name: "Tuesday", value: "tuesday" },
                        { name: "Wednesday", value: "wednesday" },
                        { name: "Thursday", value: "thursday" },
                        { name: "Friday", value: "friday" },
                        { name: "Saturday", value: "saturday" }
                      ]
                    },
                    { displayName: "Date", name: "date", type: "dateTime", default: "", typeOptions: { displayFormat: "yyyy-MM-dd" }, description: "Specific calendar date (YYYY-MM-DD) whose availability is being overridden." }
                  ]
                }
              ]
            }
          ]
        }
      ]
    });
    ensureField({
      displayName: "Category IDs",
      name: "categoriesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Category",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "category",
          displayName: "Category",
          values: [
            {
              displayName: "Category ID",
              name: "categoryId",
              type: "number",
              default: 0,
              description: "Salla category ID to attach this product to."
            }
          ]
        }
      ]
    });
    ensureField({
      displayName: "Tag IDs",
      name: "tagsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Tag",
      typeOptions: { multipleValues: true },
      options: [
        {
          name: "tag",
          displayName: "Tag",
          values: [
            {
              displayName: "Tag ID",
              name: "tagId",
              type: "number",
              default: 0,
              description: "يمكنك الحصول على معرفات الوسوم من عقدة \"Products / Product Tags: List Product Tags\"."
            }
          ]
        }
      ]
    });
  };
  [PRODUCTS_CORE_UPDATE_PRODUCT_OPERATION_KEY, PRODUCTS_CORE_UPDATE_PRODUCT_BY_SKU_OPERATION_KEY].forEach(applyProductFieldShape);
}
function patchUpdateProductOptionUI() {
  const operationKey = PRODUCTS_OPTIONS_UPDATE_PRODUCT_OPTION_OPERATION_KEY;
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const displayOptions = createDisplayOptions("products", "options", operationKey);
  const optionFieldName = `${operationKey}__path__option`;
  const optionField = dynamicProperties.find((property) => property?.name === optionFieldName);
  if (optionField) {
    optionField.description = "The Option ID you want to update. You can get it from the product options list.";
  }
  const nameFieldName = `${operationKey}__body__name`;
  const nameFieldDefinition = {
    displayName: "Option Name",
    name: nameFieldName,
    type: "string",
    default: "",
    description: "The option title shown to customers, e.g. \"Size\" or \"Color\". Leave empty if you do not want to change it.",
    displayOptions
  };
  const existingNameField = dynamicProperties.find((property) => property?.name === nameFieldName);
  if (existingNameField) {
    Object.assign(existingNameField, nameFieldDefinition);
  } else {
    dynamicProperties.push(nameFieldDefinition);
  }
  const requiredFieldName = `${operationKey}__body__required`;
  const requiredFieldDefinition = {
    displayName: "Required",
    name: requiredFieldName,
    type: "boolean",
    default: false,
    description: "If enabled, the customer must select a value for this option before adding the product to cart. Leave empty to keep current setting.",
    displayOptions
  };
  const existingRequiredField = dynamicProperties.find((property) => property?.name === requiredFieldName);
  if (existingRequiredField) {
    Object.assign(existingRequiredField, requiredFieldDefinition);
  } else {
    const nameFieldIndex = dynamicProperties.findIndex((property) => property?.name === nameFieldName);
    if (nameFieldIndex >= 0) {
      dynamicProperties.splice(nameFieldIndex + 1, 0, requiredFieldDefinition);
    } else {
      dynamicProperties.push(requiredFieldDefinition);
    }
  }
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const conditionDisplayOptions = {
    show: {
      visibility: ["on_condition"]
    }
  };
  additionalFields.options = [
    {
      displayName: "Display Type",
      name: "display_type",
      type: "options",
      default: "text",
      description: "How option values are displayed: text labels, images (using image IDs), or color codes like #000000.",
      options: [
        { name: "Text", value: "text" },
        { name: "Image", value: "image" },
        { name: "Color", value: "color" }
      ]
    },
    {
      displayName: "Visibility",
      name: "visibility",
      type: "options",
      default: "always",
      description: "Controls when the option is visible: always, or only when a condition is met.",
      options: [
        { name: "Always", value: "always" },
        { name: "On condition", value: "on_condition" }
      ]
    },
    {
      displayName: "Condition Type",
      name: "visibility_condition_type",
      type: "options",
      default: "=",
      description: "Comparison operator used for the visibility condition (>, <, =, !=). Only used when visibility = on_condition.",
      displayOptions: conditionDisplayOptions,
      options: [
        { name: "= (equals)", value: "=" },
        { name: "!= (not equal)", value: "!=" },
        { name: "> (greater than)", value: ">" },
        { name: "< (less than)", value: "<" }
      ]
    },
    {
      displayName: "Condition Option ID",
      name: "visibility_condition_option",
      type: "string",
      default: "",
      description: "ID of another product option that this condition depends on.",
      displayOptions: conditionDisplayOptions
    },
    {
      displayName: "Condition Value ID",
      name: "visibility_condition_value",
      type: "string",
      default: "",
      description: "ID of the option value that must match the condition for this option to be shown.",
      displayOptions: conditionDisplayOptions
    },
    {
      displayName: "Sort Order",
      name: "sort",
      type: "number",
      default: 0,
      description: "Controls the order of this option in the product options list (lower = higher priority)."
    },
    {
      displayName: "Advance",
      name: "advance",
      type: "boolean",
      default: false,
      description: "Marks this option as advanced (for more complex configuration/visibility)."
    },
    {
      displayName: "Associated with Order Time",
      name: "associated_with_order_time",
      type: "boolean",
      default: false,
      description: "Use this when the option is related to order receiving time (ONLY for date/time options)."
    },
    {
      displayName: "Not Same Day Order",
      name: "not_same_day_order",
      type: "boolean",
      default: false,
      description: "If enabled, this option prevents selecting same-day orders."
    },
    {
      displayName: "Availability Range",
      name: "availability_range",
      type: "boolean",
      default: false,
      description: "If enabled, this option is only available within a specific date/time range."
    },
    {
      displayName: "Values",
      name: "valuesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Value",
      typeOptions: { multipleValues: true },
      description: "Edit option values. Only send values you want to update; leave empty to keep existing ones.",
      options: [
        {
          name: "value",
          displayName: "Value",
          values: [
            {
              displayName: "Name",
              name: "name",
              type: "string",
              default: "",
              description: "Label for this option value (e.g. \"Small\", \"Red\"). Required."
            },
            {
              displayName: "Price",
              name: "price",
              type: "number",
              default: 0,
              description: "Salla currently rejects value prices in Update Product Option in this environment. Leave this empty to avoid 422 errors. Price is usually handled at SKU/product level."
            },
            {
              displayName: "Quantity",
              name: "quantity",
              type: "number",
              default: 0,
              description: "Available quantity for this value (per option value)."
            },
            {
              displayName: "Display Value",
              name: "displayValue",
              type: "string",
              default: "",
              description: "What is stored for this value: image ID when display type = image, or a color like #FF0000 when display type = color. For text, it can match the value name."
            },
            {
              displayName: "Is Default",
              name: "isDefault",
              type: "boolean",
              default: false,
              description: "Mark this value as default when the option is first shown."
            }
          ]
        }
      ]
    },
    {
      displayName: "Values (JSON, advanced)",
      name: "values",
      type: "json",
      default: "",
      description: "Provide raw values array as JSON if you prefer advanced control. Most users should use the Values builder instead."
    }
  ];
}
function patchCreateProductOptionUI() {
  const operationKey = PRODUCTS_OPTIONS_CREATE_PRODUCT_OPTION_OPERATION_KEY;
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const displayOptions = createDisplayOptions("products", "options", operationKey);
  const productFieldName = `${operationKey}__path__product`;
  const productField = dynamicProperties.find((property) => property?.name === productFieldName);
  if (productField) {
    productField.description = "Product ID to attach this option to (see Salla products list).";
  }
  const nameFieldName = `${operationKey}__body__name`;
  const nameField = dynamicProperties.find((property) => property?.name === nameFieldName);
  if (nameField) {
    nameField.displayName = "Option Name";
    nameField.description = "The option title shown to customers, e.g. \"Size\" or \"Color\". Required.";
  }
  const typeFieldName = `${operationKey}__body__type`;
  const typeField = dynamicProperties.find((property) => property?.name === typeFieldName);
  if (typeField) {
    typeField.displayName = "Option Type";
    typeField.type = "options";
    typeField.description = "Controls the input type (radio, checkbox, text area, date, file, etc.). Some behaviors like order-time flags apply only to date types.";
    typeField.options = [
      { name: "Radio", value: "radio" },
      { name: "Textarea", value: "textarea" },
      { name: "Number", value: "number" },
      { name: "Checkbox", value: "checkbox" },
      { name: "Image", value: "image" },
      { name: "Date", value: "date" },
      { name: "Time", value: "time" },
      { name: "Date & Time", value: "datetime" },
      { name: "Map", value: "map" },
      { name: "File", value: "file" },
      { name: "Color Picker", value: "color_picker" },
      { name: "Splitter", value: "splitter" }
    ];
  }
  const requiredFieldName = `${operationKey}__body__required`;
  const existingRequiredField = dynamicProperties.find((property) => property?.name === requiredFieldName);
  const requiredFieldDefinition = {
    displayName: "Required",
    name: requiredFieldName,
    type: "boolean",
    default: false,
    description: "If enabled, the customer must select a value for this option before adding the product to cart.",
    displayOptions
  };
  if (existingRequiredField) {
    Object.assign(existingRequiredField, requiredFieldDefinition);
  } else {
    const typeFieldIndex = dynamicProperties.findIndex((property) => property?.name === typeFieldName);
    if (typeFieldIndex >= 0) {
      dynamicProperties.splice(typeFieldIndex + 1, 0, requiredFieldDefinition);
    } else {
      dynamicProperties.push(requiredFieldDefinition);
    }
  }
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const conditionDisplayOptions = {
    show: {
      visibility: ["on_condition"]
    }
  };
  additionalFields.options = [
    {
      displayName: "Display Type",
      name: "display_type",
      type: "options",
      default: "text",
      description: "How option values appear to customers: plain text, an image (by ID), or a color swatch (hex code like #000).",
      options: [
        { name: "Text", value: "text" },
        { name: "Image", value: "image" },
        { name: "Color", value: "color" }
      ]
    },
    {
      displayName: "Visibility",
      name: "visibility",
      type: "options",
      default: "always",
      description: "\"Always\": option is always shown. \"On condition\": show only when another option/value matches a condition.",
      options: [
        { name: "Always", value: "always" },
        { name: "On condition", value: "on_condition" }
      ]
    },
    {
      displayName: "Condition Type",
      name: "visibility_condition_type",
      type: "options",
      default: "=",
      description: "Comparison operator for the visibility rule (e.g. =, !=, >, <). Only used when visibility is \"On condition\".",
      displayOptions: conditionDisplayOptions,
      options: [
        { name: "= (equals)", value: "=" },
        { name: "!= (not equal)", value: "!=" },
        { name: "> (greater than)", value: ">" },
        { name: "< (less than)", value: "<" }
      ]
    },
    {
      displayName: "Condition Option ID",
      name: "visibility_condition_option",
      type: "string",
      default: "",
      description: "ID of the option to base this condition on. Use the product option ID from Salla.",
      displayOptions: conditionDisplayOptions
    },
    {
      displayName: "Condition Value ID",
      name: "visibility_condition_value",
      type: "string",
      default: "",
      description: "ID of the option value that must match the condition for this option to appear.",
      displayOptions: conditionDisplayOptions
    },
    {
      displayName: "Sort Order",
      name: "sort",
      type: "number",
      default: 0,
      description: "Controls the display order of this option among other options (lower numbers appear first)."
    },
    {
      displayName: "Advance Variants",
      name: "advance",
      type: "boolean",
      default: false,
      description: "When enabled on \"product\" type items, this option will move the product to advanced variants mode."
    },
    {
      displayName: "Associated with Order Time",
      name: "associated_with_order_time",
      type: "boolean",
      default: false,
      description: "Only for date/date-time options. When enabled, the option value is tied to the order receiving time."
    },
    {
      displayName: "Not Same Day Order",
      name: "not_same_day_order",
      type: "boolean",
      default: false,
      description: "Only for date options. Prevents customers from selecting the current day for this option."
    },
    {
      displayName: "Values",
      name: "valuesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Value",
      typeOptions: { multipleValues: true },
      description: "Product option values. Required when type is radio, file, or checkbox.",
      options: [
        {
          name: "value",
          displayName: "Value",
          values: [
            {
              displayName: "Name",
              name: "name",
              type: "string",
              default: "",
              description: "Label for this option value (e.g. \"Small\", \"Red\"). Required."
            },
            {
              displayName: "Price",
              name: "price",
              type: "number",
              default: 0,
              description: "Extra amount added to the product price when this value is selected. Use 0 for no extra charge."
            },
            {
              displayName: "Display Value",
              name: "displayValue",
              type: "string",
              default: "",
              description: "What is stored for this value: image ID when display type = image, or a color like #FF0000 when display type = color. For text, it can match the value name."
            },
            {
              displayName: "Is Default",
              name: "isDefault",
              type: "boolean",
              default: false,
              description: "Mark this value as default when the option is first shown."
            }
          ]
        }
      ]
    },
    {
      displayName: "Values (JSON, advanced)",
      name: "values",
      type: "json",
      default: "",
      description: "Provide raw values array as JSON if you prefer advanced control. Most users should use the Values builder instead."
    }
  ];
}
function patchUpdateBulkQuantitiesUI() {
  const operationKey = PRODUCTS_INVENTORY_UPDATE_BULK_QUANTITIES_OPERATION_KEY;
  const displayOptions = createDisplayOptions("products", "inventory", operationKey);
  const rawProductsFieldName = `${operationKey}__body__products`;
  const rawIndex = dynamicProperties.findIndex((property) => property?.name === rawProductsFieldName);
  if (rawIndex >= 0) {
    dynamicProperties.splice(rawIndex, 1);
  }
  if (!dynamicProperties.find((property) => property?.name === "productsUi" && isDisplayForOperation(property.displayOptions, operationKey))) {
    dynamicProperties.push({
      displayName: "Products",
      name: "productsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Product",
      typeOptions: { multipleValues: true },
      description: "List of products (and optionally branches) to update in bulk. Each entry becomes one item inside products[].",
      displayOptions,
      options: [
        {
          name: "product",
          displayName: "Product",
          values: [
            {
              displayName: "Identifier Type",
              name: "identifierType",
              type: "options",
              default: "id",
              description: "Choose how you identify this item: product ID, variant ID, or SKU.",
              options: [
                { name: "Product ID", value: "id" },
                { name: "Variant ID", value: "variant_id" },
                { name: "SKU", value: "sku" }
              ]
            },
            {
              displayName: "Identifier",
              name: "identifier",
              type: "string",
              default: "",
              description: "Product/variant ID or SKU that matches the Identifier Type. Required."
            },
            {
              displayName: "Quantity",
              name: "quantity",
              type: "number",
              default: 0,
              description: "Quantity value to apply with the selected mode (overwrite/increment/decrement)."
            },
            {
              displayName: "Mode",
              name: "mode",
              type: "options",
              default: "overwrite",
              description: "How to apply the quantity: overwrite current stock, increment (add), or decrement (subtract).",
              options: [
                { name: "Overwrite", value: "overwrite" },
                { name: "Increment", value: "increment" },
                { name: "Decrement", value: "decrement" }
              ]
            },
            {
              displayName: "Unlimited Quantity",
              name: "unlimitedQuantity",
              type: "boolean",
              default: false,
              description: "Set to true to mark this product as unlimited stock."
            },
            {
              displayName: "Branch ID",
              name: "branch",
              type: "number",
              default: 0,
              description: "Optional branch ID to update this quantity for a specific branch."
            },
            {
              displayName: "Reason ID",
              name: "reasonId",
              type: "number",
              default: 0,
              description: "Optional reason ID describing why this quantity change is made."
            }
          ]
        }
      ]
    });
  }
}
function patchCreateAffiliateUI() {
  const operationKey = "marketing_affiliates_createAffiliate";
  const displayOptions = createDisplayOptions("marketing", "affiliates", operationKey);
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  let insertIndex = dynamicProperties.findIndex((property) => isDisplayForOperation(property.displayOptions, operationKey));
  if (insertIndex === -1) {
    insertIndex = dynamicProperties.length;
  }
  for (let i = dynamicProperties.length - 1; i >= 0; i--) {
    const property = dynamicProperties[i];
    if (!property) {
      continue;
    }
    if (property.name === additionalFieldsName || isDisplayForOperation(property.displayOptions, operationKey)) {
      dynamicProperties.splice(i, 1);
      if (i < insertIndex) {
        insertIndex = i;
      }
    }
  }
  const customFields = [
    {
      displayName: "Title",
      name: `${operationKey}__body__title`,
      type: "string",
      default: "",
      required: true,
      description: "Affiliate program title shown in Salla (e.g. \"NanoSupps Affiliate Program\").",
      displayOptions
    },
    {
      displayName: "Type",
      name: `${operationKey}__body__type`,
      type: "options",
      options: [
        { name: "Public", value: "public" },
        { name: "Private", value: "private" }
      ],
      default: "public",
      required: true,
      description: "Public: any customer can use this affiliate link. Private: restricted to specific affiliates only.",
      displayOptions
    },
    {
      displayName: "Apply To",
      name: `${operationKey}__body__apply_to`,
      type: "options",
      options: [
        { name: "First order only", value: "first-order" },
        { name: "First and second order", value: "first-second-order" }
      ],
      default: "first-order",
      required: true,
      description: "Where to apply the commission: the customer's first order only, or first & second order.",
      displayOptions
    },
    {
      displayName: "Commission",
      name: "commissionUi",
      type: "fixedCollection",
      typeOptions: {
        multipleValues: false
      },
      default: {},
      required: true,
      options: [
        {
          name: "commission",
          displayName: "Commission",
          values: [
            {
              displayName: "Commission Type",
              name: "type",
              type: "options",
              default: "percent",
              options: [
                { name: "Percent", value: "percent" },
                { name: "Fixed amount", value: "fixed" }
              ],
              description: "How the affiliate earns: percentage of order total or fixed amount per order."
            },
            {
              displayName: "Commission Value",
              name: "value",
              type: "number",
              default: 0,
              description: "Commission value. For percentage use 0-100, for fixed use your store currency."
            },
            {
              displayName: "Minimum Order Amount (optional)",
              name: "minimum_apply",
              type: "number",
              default: 0,
              description: "Optional. Minimum order subtotal required before commission applies. Leave 0 to apply to all orders."
            }
          ]
        }
      ],
      description: "How much the affiliate earns per order.",
      displayOptions
    },
    {
      displayName: "Discount",
      name: "discountUi",
      type: "fixedCollection",
      typeOptions: {
        multipleValues: false
      },
      default: {},
      required: true,
      options: [
        {
          name: "discount",
          displayName: "Discount",
          values: [
            {
              displayName: "Discount Type",
              name: "type",
              type: "options",
              default: "percent",
              options: [
                { name: "Percent", value: "percent" },
                { name: "Fixed amount", value: "fixed" }
              ],
              description: "Discount given to the customer when they use this affiliate. If you do not want a discount, set value to 0."
            },
            {
              displayName: "Discount Value",
              name: "value",
              type: "number",
              default: 0,
              description: "Discount value. For percentage use 0-100, for fixed use your store currency. Use 0 for \"no discount\"."
            },
            {
              displayName: "Minimum Order Amount (optional)",
              name: "minimum_apply",
              type: "number",
              default: 0,
              description: "Optional. Minimum order subtotal required before discount applies. Leave 0 to apply to all orders."
            }
          ]
        }
      ],
      description: "Discount applied to customer orders from this affiliate link.",
      displayOptions
    },
    {
      displayName: "Scopes",
      name: "affiliateScopesUi",
      type: "fixedCollection",
      typeOptions: {
        multipleValues: true
      },
      default: {},
      required: true,
      options: [
        {
          name: "scope",
          displayName: "Scope",
          values: [
            {
              displayName: "Scope Type",
              name: "type",
              type: "options",
              default: "store",
              options: [
                { name: "Store", value: "store" },
                { name: "Product", value: "product" },
                { name: "Category", value: "category" }
              ],
              description: "Where this affiliate applies: whole store, specific products, or specific categories."
            },
            {
              displayName: "ID",
              name: "id",
              type: "number",
              default: 0,
              description: "Store/Product/Category ID from Salla. Use your store ID for a store-wide affiliate."
            },
            {
              displayName: "Operation",
              name: "operation",
              type: "options",
              default: "include",
              options: [
                { name: "Include", value: "include" },
                { name: "Exclude", value: "exclude" }
              ],
              description: "Include or exclude this scope from the affiliate coverage."
            }
          ]
        }
      ],
      description: "Define which products/categories/store this affiliate applies to.",
      displayOptions
    },
    {
      displayName: "Start Date",
      name: `${operationKey}__body__start_date`,
      type: "dateTime",
      default: "",
      required: true,
      description: "When this affiliate program becomes active. Accepted formats: YYYY-MM-DD or full date-time.",
      displayOptions
    },
    {
      displayName: "End Date",
      name: `${operationKey}__body__end_date`,
      type: "dateTime",
      default: "",
      required: true,
      description: "When this affiliate program stops. Must be after the start date.",
      displayOptions
    },
    {
      displayName: "Status",
      name: `${operationKey}__body__status`,
      type: "options",
      default: "active",
      required: false,
      options: [
        { name: "Active", value: "active" },
        { name: "Inactive", value: "inactive" }
      ],
      description: "Initial status of the affiliate program.",
      displayOptions
    },
    {
      displayName: "Hide Total Stats",
      name: `${operationKey}__body__hide_total_stats`,
      type: "boolean",
      default: false,
      required: false,
      description: "Enable to hide the affiliate's total statistics from them.",
      displayOptions
    }
  ];
  customFields.slice().reverse().forEach((field) => {
    dynamicProperties.splice(insertIndex, 0, field);
  });
}
function patchListAffiliatesUI() {
  const operationKey = "marketing_affiliates_listAffiliates";
  const displayOptions = createDisplayOptions("marketing", "affiliates", operationKey);
  const noticeName = `${operationKey}__info`;
  const definition = {
    displayName: "Info",
    name: noticeName,
    type: "notice",
    default: "",
    noDataExpression: true,
    description: "Fetches the list of marketing affiliates from Salla. Requires marketing.read scope. Response includes affiliates and pagination. Schema updates after 2025-11-01 per Salla docs.",
    displayOptions
  };
  const existingIndex = dynamicProperties.findIndex((property) => property?.name === noticeName);
  if (existingIndex >= 0) {
    Object.assign(dynamicProperties[existingIndex], definition);
  } else {
    dynamicProperties.push(definition);
  }
}
function patchListAffiliateLinksUI() {
  const operationKey = "marketing_affiliates_listAffiliateLinks";
  const displayOptions = createDisplayOptions("marketing", "affiliates", operationKey);
  const fieldName = `${operationKey}__path__affiliates_id`;
  const definition = {
    displayName: "Affiliate ID",
    name: fieldName,
    type: "string",
    default: "",
    required: true,
    placeholder: "e.g. 611208326",
    description: "Affiliate unique ID. You can copy it from the Affiliates list in your Salla dashboard or from the List Affiliates node output.",
    displayOptions
  };
  const existingIndex = dynamicProperties.findIndex((property) => property?.name === fieldName);
  if (existingIndex >= 0) {
    Object.assign(dynamicProperties[existingIndex], definition);
  } else {
    dynamicProperties.push(definition);
  }
}
function patchListCitiesAdditionalFields() {
  const operationKey = "locations_cities_listCities";
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const internalOptions = [
    {
      displayName: "Return All",
      name: "returnAll",
      type: "boolean",
      default: false,
      description: "Internal: fetch all pages up to Limit when Page is empty (not sent to Salla)."
    },
    {
      displayName: "Limit",
      name: "limit",
      type: "number",
      default: 1000,
      description: "Internal: max total items when Return All is enabled (hard cap 3000). Not sent to Salla.",
      typeOptions: {
        minValue: 1,
        maxValue: 3e3
      }
    }
  ];
  internalOptions.forEach((definition) => {
    const existingIndex = additionalFields.options.findIndex((opt) => opt?.name === definition.name);
    if (existingIndex >= 0) {
      additionalFields.options[existingIndex] = { ...additionalFields.options[existingIndex], ...definition };
    } else {
      additionalFields.options.push(definition);
    }
  });
}
function patchListAbandonedCartsAdditionalFields() {
  const operationKey = "carts_abandonedCarts_listAbandonedCarts";
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const internalOptions = [
    {
      displayName: "Return All",
      name: "returnAll",
      type: "boolean",
      default: false,
      description: "Fetch multiple pages automatically. For large datasets, use Limit to avoid heavy requests."
    },
    {
      displayName: "Limit",
      name: "limit",
      type: "number",
      default: 1000,
      description: "Internal: max total items when Return All is enabled (hard cap 3000). Not sent to Salla.",
      typeOptions: {
        minValue: 1,
        maxValue: 3e3
      }
    }
  ];
  internalOptions.forEach((definition) => {
    const existingIndex = additionalFields.options.findIndex((opt) => opt?.name === definition.name);
    if (existingIndex >= 0) {
      additionalFields.options[existingIndex] = { ...additionalFields.options[existingIndex], ...definition };
    } else {
      additionalFields.options.push(definition);
    }
  });
}
function patchListProductsAdditionalFields() {
  const operationKey = "products_core_listProducts";
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const internalOptions = [
    {
      displayName: "Return All",
      name: "returnAll",
      type: "boolean",
      default: false,
      description: "Internal: fetch multiple pages safely when Page is empty. Not sent to Salla."
    },
    {
      displayName: "Limit",
      name: "limit",
      type: "number",
      default: 1000,
      description: "Internal: max total items when Return All is enabled (hard cap 3000). Not sent to Salla.",
      typeOptions: {
        minValue: 1,
        maxValue: 3e3
      }
    }
  ];
  internalOptions.forEach((definition) => {
    const existingIndex = additionalFields.options.findIndex((opt) => opt?.name === definition.name);
    if (existingIndex >= 0) {
      additionalFields.options[existingIndex] = { ...additionalFields.options[existingIndex], ...definition };
    } else {
      additionalFields.options.push(definition);
    }
  });
}
function patchListCustomersAdditionalFields() {
  const operationKey = "customers_core_listCustomers";
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const internalOptions = [
    {
      displayName: "Return All",
      name: "returnAll",
      type: "boolean",
      default: false,
      description: "Internal: fetch multiple pages safely when Page is empty. Not sent to Salla."
    },
    {
      displayName: "Limit",
      name: "limit",
      type: "number",
      default: 1000,
      description: "Internal: max total items when Return All is enabled (hard cap 3000). Not sent to Salla.",
      typeOptions: {
        minValue: 1,
        maxValue: 3e3
      }
    }
  ];
  internalOptions.forEach((definition) => {
    const existingIndex = additionalFields.options.findIndex((opt) => opt?.name === definition.name);
    if (existingIndex >= 0) {
      additionalFields.options[existingIndex] = { ...additionalFields.options[existingIndex], ...definition };
    } else {
      additionalFields.options.push(definition);
    }
  });
}
function patchListOrdersAdditionalFields() {
  const operationKey = "orders_core_listOrders";
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const internalOptions = [
    {
      displayName: "Return All",
      name: "returnAll",
      type: "boolean",
      default: false,
      description: "Internal: fetch multiple pages safely when Page is empty. Not sent to Salla."
    },
    {
      displayName: "Limit",
      name: "limit",
      type: "number",
      default: 1000,
      description: "Internal: max total items when Return All is enabled (hard cap 3000). Not sent to Salla.",
      typeOptions: {
        minValue: 1,
        maxValue: 3e3
      }
    }
  ];
  internalOptions.forEach((definition) => {
    const existingIndex = additionalFields.options.findIndex((opt) => opt?.name === definition.name);
    if (existingIndex >= 0) {
      additionalFields.options[existingIndex] = { ...additionalFields.options[existingIndex], ...definition };
    } else {
      additionalFields.options.push(definition);
    }
  });
}
function patchListPagedAdditionalFieldsForOps(operationKeys) {
  const internalOptions = [
    {
      displayName: "Return All",
      name: "returnAll",
      type: "boolean",
      default: false,
      description: "Internal: when enabled, the node will auto-fetch pages until Limit/hard cap. Not sent to Salla."
    },
    {
      displayName: "Limit",
      name: "limit",
      type: "number",
      default: 1000,
      description: "Internal: max total items when Return All is enabled (hard cap 3000). Not sent to Salla.",
      typeOptions: {
        minValue: 1,
        maxValue: 3e3
      }
    }
  ];
  operationKeys.forEach((operationKey) => {
    const additionalFieldsName = `${operationKey}AdditionalFields`;
    const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
    if (!additionalFields || !Array.isArray(additionalFields.options)) {
      return;
    }
    internalOptions.forEach((definition) => {
      const existingIndex = additionalFields.options.findIndex((opt) => opt?.name === definition.name);
      if (existingIndex >= 0) {
        additionalFields.options[existingIndex] = { ...additionalFields.options[existingIndex], ...definition };
      } else {
        additionalFields.options.push(definition);
      }
    });
  });
}
function patchCreateSpecialOfferUI() {
  const operationKey = "marketing_specialOffers_createSpecialOffer";
  const displayOptions = createDisplayOptions("marketing", "specialOffers", operationKey);
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  additionalFields.options = additionalFields.options.filter((opt) => !["buy", "get", "discounts_table", "start_date", "message"].includes(opt?.name));
  const upsertAdditional = (definition) => {
    const idx = additionalFields.options.findIndex((opt) => opt?.name === definition.name);
    if (idx >= 0) {
      additionalFields.options[idx] = { ...additionalFields.options[idx], ...definition };
    } else {
      additionalFields.options.push(definition);
    }
  };
  const addBuilderIfMissing = (definition) => {
    const exists = additionalFields.options.find((opt) => opt?.name === definition.name);
    if (!exists) {
      additionalFields.options.push(definition);
    }
  };
  const buyBuilder = {
    displayName: "Buy Conditions",
    name: "buyUi",
    type: "fixedCollection",
    default: {},
    description: "Define how the customer qualifies for the offer (products or categories to buy, quantities, and minimums).",
    options: [
      {
        name: "buy",
        displayName: "Buy",
        values: [
          {
            displayName: "Buy Type",
            name: "type",
            type: "options",
            options: [
              { name: "Product", value: "product" },
              { name: "Category", value: "category" }
            ],
            default: "",
            description: "How the customer qualifies: target specific products or categories. Required for buy X get Y offers."
          },
          {
            displayName: "Buy Quantity",
            name: "quantity",
            type: "number",
            default: 1,
            description: "Units the customer must buy to qualify."
          },
          {
            displayName: "Minimum Order Amount",
            name: "min_amount",
            type: "number",
            default: 0,
            description: "Minimum cart/order amount required before this offer applies."
          },
          {
            displayName: "Minimum Items",
            name: "min_items",
            type: "number",
            default: 0,
            description: "Minimum number of items required before this offer applies."
          },
          {
            displayName: "Product IDs to Buy",
            name: "products",
            type: "string",
            typeOptions: { multipleValues: true },
            default: [],
            description: "Product IDs the customer must buy. Used when Buy Type = Product."
          },
          {
            displayName: "Category IDs to Buy",
            name: "categories",
            type: "string",
            typeOptions: { multipleValues: true },
            default: [],
            description: "Category IDs the customer must buy from. Used when Buy Type = Category."
          }
        ]
      }
    ]
  };
  const getBuilder = {
    displayName: "Get Reward",
    name: "getUi",
    type: "fixedCollection",
    default: {},
    description: "Define what the customer receives when they qualify (products/categories, discount type, quantity).",
    options: [
      {
        name: "get",
        displayName: "Get",
        values: [
          {
            displayName: "Get Type",
            name: "type",
            type: "options",
            options: [
              { name: "Product", value: "product" },
              { name: "Category", value: "category" }
            ],
            default: "",
            description: "What the customer gets: specific products or categories."
          },
          {
            displayName: "Discount Type",
            name: "discount_type",
            type: "options",
            options: [
              { name: "Percentage", value: "percentage" },
              { name: "Free Product", value: "free-product" }
            ],
            default: "percentage",
            description: "Percentage discount or free product reward."
          },
          {
            displayName: "Discount Amount",
            name: "discount_amount",
            type: "number",
            default: 0,
            description: "Discount amount. For percentage offers use 0-100; for fixed amount offers use currency value."
          },
          {
            displayName: "Reward Quantity",
            name: "quantity",
            type: "number",
            default: 1,
            description: "Number of units the customer receives when qualified."
          },
          {
            displayName: "Product IDs to Get",
            name: "products",
            type: "string",
            typeOptions: { multipleValues: true },
            default: [],
            description: "Reward product IDs (when Get Type = Product)."
          },
          {
            displayName: "Category IDs to Get",
            name: "categories",
            type: "string",
            typeOptions: { multipleValues: true },
            default: [],
            description: "Reward categories (when Get Type = Category)."
          }
        ]
      }
    ]
  };
  const discountsTableBuilder = {
    displayName: "Discounts Table",
    name: "discountsTableUi",
    type: "fixedCollection",
    default: {},
    description: "Add one or more quantity/discount rows to build a discount table offer.",
    typeOptions: { multipleValues: true },
    options: [
      {
        name: "rows",
        displayName: "Row",
        values: [
          {
            displayName: "Quantity",
            name: "quantity",
            type: "number",
            default: 1,
            description: "Minimum quantity the customer must buy for this row to apply."
          },
          {
            displayName: "Discount Amount",
            name: "discount_amount",
            type: "number",
            default: 0,
            description: "Discount amount for this quantity tier."
          }
        ]
      }
    ]
  };
  addBuilderIfMissing(buyBuilder);
  addBuilderIfMissing(getBuilder);
  addBuilderIfMissing(discountsTableBuilder);
  upsertAdditional({
    name: "min_items",
    displayName: "Min Items",
    type: "number",
    default: 0,
    description: "Minimum number of items required in the order to apply this special offer (used with some percentage/fixed and discounts table offers)."
  });
  upsertAdditional({
    name: "show_price_after_discount",
    displayName: "Show Price After Discount",
    type: "boolean",
    default: false,
    description: "Show the price after discount instead of the original price on storefront."
  });
  upsertAdditional({
    name: "show_discounts_table_message",
    displayName: "Show Discounts Table Message",
    type: "boolean",
    default: false,
    description: "Show a message/table describing the discount tiers to customers."
  });
  const upsertTopLevel = (definition, orderIndex) => {
    for (let i = dynamicProperties.length - 1; i >= 0; i--) {
      const prop = dynamicProperties[i];
      if (prop?.name === definition.name && isDisplayForOperation(prop.displayOptions, operationKey)) {
        dynamicProperties.splice(i, 1);
      }
    }
    dynamicProperties.splice(orderIndex, 0, definition);
  };
  const findInsertIndex = () => {
    const idx = dynamicProperties.findIndex((prop) => prop?.name === additionalFieldsName);
    return idx >= 0 ? idx : dynamicProperties.length;
  };
  const insertIndex = findInsertIndex();
  const topLevelDefinitions = [
    {
      displayName: "Name",
      name: `${operationKey}__body__name`,
      type: "string",
      default: "",
      required: true,
      description: "Short title for the special offer shown in admin/storefront.",
      displayOptions
    },
    {
      displayName: "Message",
      name: `${operationKey}__body__message`,
      type: "string",
      default: "",
      required: false,
      description: "Optional customer-facing message describing the offer.",
      displayOptions
    },
    {
      displayName: "Applied Channel",
      name: `${operationKey}__body__applied_channel`,
      type: "options",
      options: [
        { name: "Browser", value: "browser" },
        { name: "Application", value: "application" },
        { name: "Browser and Application", value: "browser_and_application" }
      ],
      default: "",
      required: true,
      description: "Where this offer applies: website, mobile app, or both.",
      displayOptions
    },
    {
      displayName: "Offer Type",
      name: `${operationKey}__body__offer_type`,
      type: "options",
      options: [
        { name: "Buy X Get Y", value: "buy_x_get_y" },
        { name: "Fixed Amount", value: "fixed_amount" },
        { name: "Percentage", value: "percentage" },
        { name: "Discounts Table", value: "discounts_table" }
      ],
      default: "",
      required: true,
      description: "Offer logic: buy X get Y, fixed discount, percentage discount, or tiered discounts table.",
      displayOptions
    },
    {
      displayName: "Applied To",
      name: `${operationKey}__body__applied_to`,
      type: "options",
      options: [
        { name: "Order", value: "order" },
        { name: "Product", value: "product" },
        { name: "Category", value: "category" },
        { name: "Payment method", value: "paymentMethod" }
      ],
      default: "",
      required: true,
      description: "What the offer targets: entire order, specific products, categories, or payment methods.",
      displayOptions
    },
    {
      displayName: "Start Date",
      name: `${operationKey}__body__start_date`,
      type: "dateTime",
      default: "",
      required: false,
      description: "When this special offer becomes active. Use YYYY-MM-DD HH:MM:SS or ISO date-time.",
      displayOptions
    },
    {
      displayName: "Expiry Date",
      name: `${operationKey}__body__expiry_date`,
      type: "dateTime",
      default: "",
      required: true,
      description: "When this special offer expires. Use YYYY-MM-DD HH:MM:SS or ISO date-time.",
      displayOptions
    }
  ];
  topLevelDefinitions.slice().reverse().forEach((def, idx) => {
    upsertTopLevel(def, insertIndex);
  });
  const ensureExistingField = (name, updater) => {
    const field = dynamicProperties.find((prop) => prop?.name === name && isDisplayForOperation(prop.displayOptions, operationKey));
    if (field) {
      updater(field);
    }
  };
  ensureExistingField(`${operationKey}__body__offer_type`, (field) => {
    field.type = "options";
    field.options = [
      { name: "Buy X Get Y", value: "buy_x_get_y" },
      { name: "Fixed Amount", value: "fixed_amount" },
      { name: "Percentage", value: "percentage" },
      { name: "Discounts Table", value: "discounts_table" }
    ];
    field.description = "Offer logic: buy X get Y, fixed discount, percentage discount, or tiered discounts table.";
  });
  ensureExistingField(`${operationKey}__body__applied_channel`, (field) => {
    field.type = "options";
    field.options = [
      { name: "Browser", value: "browser" },
      { name: "Application", value: "application" },
      { name: "Browser and Application", value: "browser_and_application" }
    ];
    field.description = "Where this offer applies: website, mobile app, or both.";
  });
  ensureExistingField(`${operationKey}__body__expiry_date`, (field) => {
    field.type = "dateTime";
    field.description = "When this special offer expires. Use YYYY-MM-DD HH:MM:SS or ISO date-time.";
  });
  ensureExistingField(`${operationKey}__body__start_date`, (field) => {
    field.type = "dateTime";
    field.description = "When this special offer becomes active. Use YYYY-MM-DD HH:MM:SS or ISO date-time.";
  });
}
function patchUpdateAffiliateUI() {
  const operationKey = "marketing_affiliates_updateAffiliate";
  const displayOptions = createDisplayOptions("marketing", "affiliates", operationKey);
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  for (let i = dynamicProperties.length - 1; i >= 0; i--) {
    const property = dynamicProperties[i];
    if (!property) continue;
    if (property.name === additionalFieldsName || isDisplayForOperation(property.displayOptions, operationKey)) {
      dynamicProperties.splice(i, 1);
    }
  }
  const pathField = {
    displayName: "Affiliate ID",
    name: `${operationKey}__path__affiliates_id`,
    type: "string",
    default: "",
    required: true,
    description: "Unique ID of the affiliate to update. You can find Affiliate IDs using the Marketing / Affiliates: List Affiliates node.",
    displayOptions
  };
  const topLevelFields = [
    pathField,
    {
      displayName: "Title",
      name: `${operationKey}__body__title`,
      type: "string",
      default: "",
      required: false,
      description: "Optional. Title of the affiliate link. Leave empty if you do not want to change it.",
      displayOptions
    },
    {
      displayName: "Affiliate Type",
      name: `${operationKey}__body__type`,
      type: "options",
      options: [
        { name: "Public", value: "public" },
        { name: "Private", value: "private" }
      ],
      default: "",
      required: false,
      description: "Optional. Choose public or private. Leave empty to keep current value.",
      displayOptions
    },
    {
      displayName: "Apply To",
      name: `${operationKey}__body__apply_to`,
      type: "options",
      options: [
        { name: "First order only", value: "first-order" },
        { name: "First and second order", value: "first-second-order" }
      ],
      default: "",
      required: false,
      description: "Optional. Where this affiliate applies – first order only, or all orders. Leave empty to keep current value.",
      displayOptions
    },
    {
      displayName: "Commission",
      name: "commissionUi",
      type: "fixedCollection",
      placeholder: "Add Commission",
      typeOptions: { multipleValues: false },
      default: {},
      required: false,
      description: "Optional. Affiliate commission details. Leave empty to keep existing commission untouched.",
      displayOptions,
      options: [
        {
          name: "commission",
          displayName: "Commission",
          values: [
            {
              displayName: "Commission Type",
              name: "type",
              type: "options",
              options: [
                { name: "Fixed amount", value: "fixed" },
                { name: "Percent", value: "percent" }
              ],
              default: "fixed",
              description: "Choose whether this commission is a fixed amount or a percentage."
            },
            {
              displayName: "Value",
              name: "value",
              type: "number",
              default: 0,
              description: "Commission value. For fixed, enter a currency amount. For percent, use 0-100."
            },
            {
              displayName: "Minimum Order Amount",
              name: "minimum_apply",
              type: "number",
              default: 0,
              description: "Optional. The minimum order amount required for the commission to apply."
            }
          ]
        }
      ]
    },
    {
      displayName: "Discount",
      name: "discountUi",
      type: "fixedCollection",
      placeholder: "Add Discount",
      typeOptions: { multipleValues: false },
      default: {},
      required: false,
      description: "Optional. Affiliate discount details. Leave empty to keep or remove the current discount via backend defaults.",
      displayOptions,
      options: [
        {
          name: "discount",
          displayName: "Discount",
          values: [
            {
              displayName: "Discount Type",
              name: "type",
              type: "options",
              options: [
                { name: "Fixed amount", value: "fixed" },
                { name: "Percent", value: "percent" }
              ],
              default: "fixed",
              description: "Optional. Choose fixed amount or percent. Leave empty to keep current type."
            },
            {
              displayName: "Value",
              name: "value",
              type: "number",
              default: 0,
              description: "Optional. Discount value. For fixed, enter a currency amount. For percent, use 0-100."
            }
          ]
        }
      ]
    },
    {
      displayName: "Scopes",
      name: "scopesUi",
      type: "fixedCollection",
      placeholder: "Add Scope",
      typeOptions: { multipleValues: true },
      default: {},
      required: false,
      description: "Optional. Define where this affiliate should apply (store, product, category). Leave empty to keep existing scopes.",
      displayOptions,
      options: [
        {
          name: "scopes",
          displayName: "Scopes",
          values: [
            {
              displayName: "Scope Type",
              name: "type",
              type: "options",
              options: [
                { name: "Store", value: "store" },
                { name: "Product", value: "product" },
                { name: "Category", value: "category" }
              ],
              default: "store",
              description: "Choose where this affiliate applies: full store, specific products, or categories."
            },
            {
              displayName: "Scope ID",
              name: "id",
              type: "number",
              default: 0,
              description: "The ID of the store, product, or category – depending on the selected type."
            },
            {
              displayName: "Operation",
              name: "operation",
              type: "options",
              options: [
                { name: "Include", value: "include" },
                { name: "Exclude", value: "exclude" }
              ],
              default: "include",
              description: "Include or exclude this scope from the affiliate program."
            }
          ]
        }
      ]
    },
    {
      displayName: "Start Date",
      name: `${operationKey}__body__start_date`,
      type: "dateTime",
      default: "",
      required: false,
      description: "Optional. Date when the affiliate becomes active. Leave empty to keep the current start date.",
      displayOptions
    },
    {
      displayName: "End Date",
      name: `${operationKey}__body__end_date`,
      type: "dateTime",
      default: "",
      required: false,
      description: "Optional. Date when the affiliate stops being active. Leave empty to keep the current end date.",
      displayOptions
    },
    {
      displayName: "Status",
      name: `${operationKey}__body__status`,
      type: "options",
      options: [
        { name: "Active", value: "active" },
        { name: "Inactive", value: "inactive" }
      ],
      default: "",
      required: false,
      description: "Optional. Affiliate status. Leave empty to keep current value.",
      displayOptions
    },
    {
      displayName: "Hide Total Statistics",
      name: `${operationKey}__body__hide_total_stats`,
      type: "boolean",
      default: false,
      required: false,
      description: "Optionally hide totals in affiliate statistics.",
      displayOptions
    }
  ];
  topLevelFields.forEach((field) => dynamicProperties.push(field));
  dynamicProperties.push({
    displayName: "Additional Fields",
    name: additionalFieldsName,
    type: "collection",
    placeholder: "Add Field",
    default: {},
    displayOptions,
    options: [
      {
        displayName: "Code (Legacy)",
        name: "code",
        type: "string",
        default: "",
        description: "Legacy field – old affiliate model code. Use only if you still rely on the old code."
      },
      {
        displayName: "Marketer Name (Legacy)",
        name: "marketer_name",
        type: "string",
        default: "",
        description: "Legacy field – marketer name for old affiliate model."
      },
      {
        displayName: "Marketer City (Legacy)",
        name: "marketer_city",
        type: "string",
        default: "",
        description: "Legacy field – marketer city for old affiliate model."
      },
      {
        displayName: "Commission Type (Legacy)",
        name: "commission_type",
        type: "options",
        options: [
          { name: "Fixed", value: "fixed" },
          { name: "Percentage", value: "percentage" }
        ],
        default: "fixed",
        description: "Legacy field – commission type for the old affiliate model."
      },
      {
        displayName: "Amount (Legacy)",
        name: "amount",
        type: "number",
        default: 0,
        description: "Legacy field – commission amount for the old affiliate model."
      },
      {
        displayName: "Notes (Legacy)",
        name: "notes",
        type: "string",
        default: "",
        description: "Legacy field – additional notes for the old affiliate model."
      }
    ]
  });
}
function patchAffiliateDetailsUI() {
  const operationKey = "marketing_affiliates_affiliateDetails";
  const displayOptions = createDisplayOptions("marketing", "affiliates", operationKey);
  const fieldName = `${operationKey}__path__affiliates_id`;
  const definition = {
    displayName: "Affiliate ID",
    name: fieldName,
    type: "string",
    default: "",
    required: true,
    description: "The ID of the affiliate you want to fetch. You can get this ID from the Marketing / Affiliates: List Affiliates node or from your Salla dashboard.",
    displayOptions
  };
  const existingIndex = dynamicProperties.findIndex((property) => property?.name === fieldName);
  if (existingIndex >= 0) {
    Object.assign(dynamicProperties[existingIndex], definition);
  } else {
    dynamicProperties.push(definition);
  }
}
function patchDeleteAffiliateUI() {
  const operationKey = "marketing_affiliates_deleteAffiliate";
  const displayOptions = createDisplayOptions("marketing", "affiliates", operationKey);
  const fieldName = `${operationKey}__path__affiliates_id`;
  const definition = {
    displayName: "Affiliate ID",
    name: fieldName,
    type: "string",
    default: "",
    required: true,
    description: "Unique ID of the affiliate to delete. You can find affiliate IDs using the List Affiliates endpoint in Salla.",
    displayOptions
  };
  const existingIndex = dynamicProperties.findIndex((property) => property?.name === fieldName);
  if (existingIndex >= 0) {
    Object.assign(dynamicProperties[existingIndex], definition);
  } else {
    dynamicProperties.push(definition);
  }
}
function patchCreateCouponUI() {
  const operationKey = "marketing_coupons_createCoupon";
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const displayOptions = createDisplayOptions("marketing", "coupons", operationKey);
  const legacyScopeNames = /* @__PURE__ */ new Set([
    "products_include",
    "products_exclude",
    "list_include_categories",
    "list_exclude_categories",
    "list_exclude_brands",
    "list_include_groups",
    "list_exclude_groups",
    "list_exclude_shipping",
    "payment_methods"
  ]);
  additionalFields.options = additionalFields.options.filter((opt) => !legacyScopeNames.has(opt?.name));
  const startDateIndex = additionalFields.options.findIndex((opt) => opt?.name === "start_date");
  if (startDateIndex >= 0) {
    additionalFields.options.splice(startDateIndex, 1);
  }
  const promotedNames = /* @__PURE__ */ new Set([
    "code",
    "type",
    "amount",
    "free_shipping",
    "exclude_sale_products",
    "expiry_date"
  ]);
  additionalFields.options = additionalFields.options.filter((opt) => !promotedNames.has(opt?.name));
  const upsertFieldAtTop = (definition) => {
    const existingIndex = additionalFields.options.findIndex((opt) => opt?.name === definition.name);
    if (existingIndex >= 0) {
      additionalFields.options.splice(existingIndex, 1);
    }
    additionalFields.options.unshift(definition);
  };
  const builderFields = [
    {
      displayName: "Products Include (IDs)",
      name: "productsIncludeUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Product",
      typeOptions: { multipleValues: true },
      description: "Leave empty to apply to all products. If you add product IDs here, the coupon will only apply to those products.",
      options: [
        {
          name: "item",
          displayName: "Product",
          values: [
            {
              displayName: "Product ID",
              name: "product_id",
              type: "number",
              default: 0,
              description: "Salla product ID that this coupon applies to. List of products can be found in the Products API."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Include Categories (IDs)",
      name: "listIncludeCategoriesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Category",
      typeOptions: { multipleValues: true },
      description: "Limit this coupon to specific categories. Leave empty to allow all categories.",
      options: [
        {
          name: "item",
          displayName: "Category",
          values: [
            {
              displayName: "Category ID",
              name: "category_id",
              type: "number",
              default: 0,
              description: "Salla category ID from the Categories API."
            }
          ]
        }
      ]
    },
    {
      displayName: "Products Exclude (IDs)",
      name: "productsExcludeUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Product",
      typeOptions: { multipleValues: true },
      description: "Exclude these product IDs from the coupon. Leave empty if no products should be excluded.",
      options: [
        {
          name: "item",
          displayName: "Product",
          values: [
            {
              displayName: "Product ID",
              name: "product_id",
              type: "number",
              default: 0,
              description: "Product ID to exclude. List of products can be found in the Products API."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Exclude Categories (IDs)",
      name: "listExcludeCategoriesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Category",
      typeOptions: { multipleValues: true },
      description: "Category IDs to exclude from this coupon. Leave empty if none.",
      options: [
        {
          name: "item",
          displayName: "Category",
          values: [
            {
              displayName: "Category ID",
              name: "category_id",
              type: "number",
              default: 0,
              description: "Salla category ID from the Categories API."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Exclude Brands (IDs)",
      name: "listExcludeBrandsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Brand",
      typeOptions: { multipleValues: true },
      description: "Brand IDs to exclude from the coupon scope.",
      options: [
        {
          name: "item",
          displayName: "Brand",
          values: [
            {
              displayName: "Brand ID",
              name: "brand_id",
              type: "number",
              default: 0,
              description: "Brand ID to exclude. You can fetch IDs from the Brands API."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Include Groups (IDs)",
      name: "listIncludeGroupsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Customer Group",
      typeOptions: { multipleValues: true },
      description: "Limit this coupon to specific customer groups. Leave empty to include all groups.",
      options: [
        {
          name: "item",
          displayName: "Group",
          values: [
            {
              displayName: "Customer Group ID",
              name: "group_id",
              type: "number",
              default: 0,
              description: "Customer group ID from the Customers API."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Exclude Groups (IDs)",
      name: "listExcludeGroupsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Customer Group",
      typeOptions: { multipleValues: true },
      description: "Customer group IDs to exclude from this coupon.",
      options: [
        {
          name: "item",
          displayName: "Group",
          values: [
            {
              displayName: "Customer Group ID",
              name: "group_id",
              type: "number",
              default: 0,
              description: "Customer group ID from the Customers API."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Exclude Shipping (IDs)",
      name: "listExcludeShippingUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Shipping Company",
      typeOptions: { multipleValues: true },
      description: "Exclude these shipping companies from using this coupon.",
      options: [
        {
          name: "item",
          displayName: "Shipping Company",
          values: [
            {
              displayName: "Shipping Company ID",
              name: "shipping_id",
              type: "number",
              default: 0,
              description: "Shipping company ID to exclude. IDs are available via the Shipping Companies API."
            }
          ]
        }
      ]
    },
    {
      displayName: "Payment Methods",
      name: "paymentMethodsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Payment Method",
      typeOptions: { multipleValues: true },
      description: "Limit this coupon to specific payment methods. Leave empty to allow all payment methods.",
      options: [
        {
          name: "item",
          displayName: "Payment Method",
          values: [
            {
              displayName: "Payment Method",
              name: "code",
              type: "options",
              options: [
                { name: "All", value: "all" },
                { name: "Apple Pay", value: "apple_pay" },
                { name: "Bank", value: "bank" },
                { name: "Cash on Delivery (COD)", value: "cod" },
                { name: "Credit Card", value: "credit_card" },
                { name: "KNET", value: "knet" },
                { name: "Mada", value: "mada" },
                { name: "PayPal", value: "paypal" },
                { name: "Spotii Pay", value: "spotii_pay" },
                { name: "STC Pay", value: "stc_pay" },
                { name: "Tabby Installment", value: "tabby_installment" },
                { name: "Tamara Installment", value: "tamara_installment" }
              ],
              default: "all",
              description: "Choose one payment method per row. Add multiple rows to allow this coupon with several payment methods."
            }
          ]
        }
      ]
    }
  ];
  builderFields.slice().reverse().forEach((definition) => upsertFieldAtTop(definition));
  const typeFieldName = `${operationKey}__body__type`;
  const typeField = dynamicProperties.find((property) => property?.name === typeFieldName);
  if (typeField) {
    typeField.type = "options";
    typeField.options = [
      { name: "Percentage Discount", value: "percentage" },
      { name: "Fixed Amount Discount", value: "fixed" }
    ];
    typeField.default = "percentage";
    typeField.description = "Coupon type. Percentage or fixed amount discount.";
    typeField.required = true;
    typeField.displayOptions = displayOptions;
  }
  const expiryFieldName = `${operationKey}__body__expiry_date`;
  const expiryField = dynamicProperties.find((property) => property?.name === expiryFieldName);
  if (expiryField) {
    expiryField.type = "dateTime";
    expiryField.default = "";
    expiryField.description = "Required. The last date/time when this coupon can be used.";
    expiryField.required = true;
    expiryField.displayOptions = displayOptions;
  }
  const startDateField = {
    displayName: "Start Date",
    name: `${operationKey}__body__start_date`,
    type: "dateTime",
    default: "",
    description: "When the coupon becomes active. Leave empty to make it active immediately.",
    displayOptions
  };
  const marketingTypeField = additionalFields.options.find((opt) => opt?.name === "marketing_type");
  if (marketingTypeField) {
    marketingTypeField.type = "options";
    marketingTypeField.options = [
      { name: "Percentage", value: "percentage" },
      { name: "Fixed Amount", value: "fixed" }
    ];
    marketingTypeField.default = "percentage";
    marketingTypeField.description = "Marketing commission type for this coupon.";
    marketingTypeField.displayOptions = {
      show: {
        marketing_active: [true]
      }
    };
  }
  const marketingActiveField = additionalFields.options.find((opt) => opt?.name === "marketing_active");
  if (marketingActiveField) {
    marketingActiveField.default = false;
    marketingActiveField.description = "Enable this if you want to attach marketing tracking info (name, type, amount, visibility) to this coupon. When off, all marketing fields are hidden.";
  }
  const marketingFieldsToHide = [
    "marketing_name",
    "marketing_type",
    "marketing_amount",
    "marketing_hide_total_sales",
    "marketing_info",
    "marketing_maximum_amount",
    "marketing_show_maximum_amount"
  ];
  additionalFields.options.forEach((opt) => {
    if (!opt || !opt.name) return;
    if (marketingFieldsToHide.includes(opt.name)) {
      opt.displayOptions = {
        show: {
          marketing_active: [true]
        }
      };
    }
  });
  const topLevelFieldOrder = [
    {
      displayName: "Code",
      name: `${operationKey}__body__code`,
      type: "string",
      default: "",
      description: "Required. The coupon code customers will enter at checkout.",
      required: true,
      displayOptions
    },
    {
      displayName: "Type",
      name: `${operationKey}__body__type`,
      type: "options",
      options: [
        { name: "Percentage Discount", value: "percentage" },
        { name: "Fixed Amount Discount", value: "fixed" }
      ],
      default: "percentage",
      description: "Required. Discount type: percentage or fixed. Must match Salla API values.",
      required: true,
      displayOptions
    },
    {
      displayName: "Amount",
      name: `${operationKey}__body__amount`,
      type: "number",
      default: 0,
      description: "Required. Discount value. For percentage use 0-100; for fixed use the currency amount.",
      required: true,
      displayOptions
    },
    {
      displayName: "Free Shipping",
      name: `${operationKey}__body__free_shipping`,
      type: "boolean",
      default: false,
      description: "Required. Enable to give free shipping when this coupon is applied.",
      required: true,
      displayOptions
    },
    {
      displayName: "Exclude Sale Products",
      name: `${operationKey}__body__exclude_sale_products`,
      type: "boolean",
      default: false,
      description: "Required. Enable to prevent the coupon from being used on products already on sale.",
      required: true,
      displayOptions
    },
    startDateField,
    {
      displayName: "Expiry Date",
      name: `${operationKey}__body__expiry_date`,
      type: "dateTime",
      default: "",
      description: "Required. The last date/time when this coupon can be used.",
      required: true,
      displayOptions
    }
  ];
  const additionalIndex = dynamicProperties.findIndex((property) => property?.name === additionalFieldsName);
  const insertIndex = additionalIndex >= 0 ? additionalIndex : dynamicProperties.length;
  const topLevelNames = new Set(topLevelFieldOrder.map((f) => f.name));
  for (let i = dynamicProperties.length - 1; i >= 0; i--) {
    const name = dynamicProperties[i]?.name;
    if (topLevelNames.has(name)) {
      dynamicProperties.splice(i, 1);
    }
  }
  topLevelFieldOrder.slice().reverse().forEach((field) => {
    dynamicProperties.splice(insertIndex, 0, field);
  });
  const descriptionsMap = {
    code: "Required. The coupon code customers will enter at checkout.",
    applied_in: "Where the coupon can be used (all/web/app).",
    is_apply_with_offer: "Apply the coupon alongside offers that allow it.",
    status: "Coupon status (active/inactive).",
    minimum_amount: "Optional minimum cart total required to use this coupon.",
    maximum_amount: "Optional maximum cart total allowed when using this coupon.",
    usage_limit: "Optional total number of times this coupon can be used across all customers.",
    usage_limit_per_user: "Optional number of times a single customer can use this coupon.",
    show_maximum_amount: "Whether to show the maximum amount of the coupon.",
    marketing_show_maximum_amount: "Whether to show the marketing maximum amount of the coupon to the marketer.",
    marketing_active: "Enable marketing/affiliate commission for this coupon (marks marketing fields as required).",
    marketing_name: "Marketer name. Required if marketing is active.",
    marketing_type: "Marketing commission type for this coupon.",
    marketing_amount: "Marketing commission amount. Required if marketing is active.",
    marketing_maximum_amount: "Maximum marketing commission amount. Required if marketing is active.",
    marketing_hide_total_sales: "Hide total sales from the marketer.",
    marketing_info: "Additional notes for the marketer.",
    beneficiary_domain: "Optional email domain filter for the coupon beneficiary (for example: example.com)."
  };
  additionalFields.options.forEach((opt) => {
    if (!opt || !opt.name) return;
    if (descriptionsMap[opt.name]) {
      opt.description = descriptionsMap[opt.name];
    }
  });
}
function patchUpdateCouponUI() {
  const operationKey = "marketing_coupons_updateCoupon";
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const displayOptions = createDisplayOptions("marketing", "coupons", operationKey);
  const legacyScopeNames = /* @__PURE__ */ new Set([
    "products_include",
    "products_exclude",
    "list_include_categories",
    "list_exclude_categories",
    "list_exclude_brands",
    "list_include_groups",
    "list_exclude_groups",
    "list_exclude_shipping",
    "payment_methods"
  ]);
  additionalFields.options = additionalFields.options.filter((opt) => !legacyScopeNames.has(opt?.name));
  const ensureField = (definition) => {
    const existing = additionalFields.options.find((opt) => opt?.name === definition.name);
    if (existing) {
      Object.assign(existing, definition);
    } else {
      additionalFields.options.unshift(definition);
    }
  };
  const builderFields = [
    {
      displayName: "Products Include (IDs)",
      name: "productsIncludeUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Product",
      typeOptions: { multipleValues: true },
      description: "Update scope: limit this coupon to these product IDs. Leave empty to keep current scope.",
      options: [
        {
          name: "item",
          displayName: "Product",
          values: [
            {
              displayName: "Product ID",
              name: "product_id",
              type: "number",
              default: 0,
              description: "Salla product ID to include."
            }
          ]
        }
      ]
    },
    {
      displayName: "Products Exclude (IDs)",
      name: "productsExcludeUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Product",
      typeOptions: { multipleValues: true },
      description: "Update scope: exclude these product IDs from this coupon.",
      options: [
        {
          name: "item",
          displayName: "Product",
          values: [
            {
              displayName: "Product ID",
              name: "product_id",
              type: "number",
              default: 0,
              description: "Salla product ID to exclude."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Include Categories (IDs)",
      name: "listIncludeCategoriesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Category",
      typeOptions: { multipleValues: true },
      description: "Restrict this coupon to these category IDs.",
      options: [
        {
          name: "item",
          displayName: "Category",
          values: [
            {
              displayName: "Category ID",
              name: "category_id",
              type: "number",
              default: 0,
              description: "Salla category ID to include."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Exclude Categories (IDs)",
      name: "listExcludeCategoriesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Category",
      typeOptions: { multipleValues: true },
      description: "Exclude these category IDs from this coupon.",
      options: [
        {
          name: "item",
          displayName: "Category",
          values: [
            {
              displayName: "Category ID",
              name: "category_id",
              type: "number",
              default: 0,
              description: "Salla category ID to exclude."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Exclude Brands (IDs)",
      name: "listExcludeBrandsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Brand",
      typeOptions: { multipleValues: true },
      description: "Exclude these brand IDs from this coupon.",
      options: [
        {
          name: "item",
          displayName: "Brand",
          values: [
            {
              displayName: "Brand ID",
              name: "brand_id",
              type: "number",
              default: 0,
              description: "Salla brand ID to exclude."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Include Groups (IDs)",
      name: "listIncludeGroupsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Customer Group",
      typeOptions: { multipleValues: true },
      description: "Limit this coupon to these customer group IDs.",
      options: [
        {
          name: "item",
          displayName: "Group",
          values: [
            {
              displayName: "Customer Group ID",
              name: "group_id",
              type: "number",
              default: 0,
              description: "Customer group ID to include."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Exclude Groups (IDs)",
      name: "listExcludeGroupsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Customer Group",
      typeOptions: { multipleValues: true },
      description: "Exclude these customer group IDs from this coupon.",
      options: [
        {
          name: "item",
          displayName: "Group",
          values: [
            {
              displayName: "Customer Group ID",
              name: "group_id",
              type: "number",
              default: 0,
              description: "Customer group ID to exclude."
            }
          ]
        }
      ]
    },
    {
      displayName: "List Exclude Shipping (IDs)",
      name: "listExcludeShippingUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Shipping Company",
      typeOptions: { multipleValues: true },
      description: "Exclude these shipping companies from this coupon.",
      options: [
        {
          name: "item",
          displayName: "Shipping Company",
          values: [
            {
              displayName: "Shipping Company ID",
              name: "shipping_id",
              type: "number",
              default: 0,
              description: "Shipping company ID to exclude."
            }
          ]
        }
      ]
    },
    {
      displayName: "Payment Methods",
      name: "paymentMethodsUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Payment Method",
      typeOptions: { multipleValues: true },
      description: "Limit this coupon to specific payment methods. Leave empty to allow all payment methods.",
      options: [
        {
          name: "item",
          displayName: "Payment Method",
          values: [
            {
              displayName: "Payment Method",
              name: "code",
              type: "options",
              options: [
                { name: "All", value: "all" },
                { name: "Apple Pay", value: "apple_pay" },
                { name: "Bank", value: "bank" },
                { name: "Cash on Delivery (COD)", value: "cod" },
                { name: "Credit Card", value: "credit_card" },
                { name: "KNET", value: "knet" },
                { name: "Mada", value: "mada" },
                { name: "PayPal", value: "paypal" },
                { name: "Spotii Pay", value: "spotii_pay" },
                { name: "STC Pay", value: "stc_pay" },
                { name: "Tabby Installment", value: "tabby_installment" },
                { name: "Tamara Installment", value: "tamara_installment" }
              ],
              default: "all",
              description: "Choose one payment method per row. Add multiple rows to allow this coupon with several payment methods."
            }
          ]
        }
      ]
    }
  ];
  builderFields.slice().reverse().forEach((definition) => ensureField(definition));
  const rawNames = [
    "products_include",
    "products_exclude",
    "list_include_categories",
    "list_exclude_categories",
    "list_exclude_brands",
    "list_include_groups",
    "list_exclude_groups",
    "list_exclude_shipping",
    "payment_methods"
  ];
  additionalFields.options.forEach((opt) => {
    if (!opt || !opt.name) return;
    if (rawNames.includes(opt.name)) {
      const base = typeof opt.description === "string" ? opt.description : "";
      opt.description = `${base ? `${base} ` : ""}Advanced: raw IDs list. Usually you can use the builder above instead.`.trim();
    }
  });
  const typeField = dynamicProperties.find((property) => property?.name === `${operationKey}__body__type`);
  if (typeField) {
    typeField.type = "options";
    typeField.options = [
      { name: "Percentage Discount", value: "percentage" },
      { name: "Fixed Amount Discount", value: "fixed" }
    ];
    typeField.default = "";
    typeField.description = "Coupon type. Percentage or fixed amount discount.";
    typeField.displayOptions = displayOptions;
  }
  const startDateField = dynamicProperties.find((property) => property?.name === `${operationKey}__body__start_date`);
  if (startDateField) {
    startDateField.type = "dateTime";
    startDateField.default = "";
    startDateField.description = "Optional coupon start date. Leave empty to keep the current value.";
    startDateField.displayOptions = displayOptions;
  }
  const expiryDateField = dynamicProperties.find((property) => property?.name === `${operationKey}__body__expiry_date`);
  if (expiryDateField) {
    expiryDateField.type = "dateTime";
    expiryDateField.default = "";
    expiryDateField.description = "New expiry date. Leave empty to keep the existing expiry date.";
    expiryDateField.displayOptions = displayOptions;
  }
}
function patchUpdateProductOptionValueUI() {
  const operationKey = PRODUCTS_OPTION_VALUES_UPDATE_PRODUCT_OPTION_VALUE_OPERATION_KEY;
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const displayOptions = createDisplayOptions("products", "optionValues", operationKey);
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  const fieldToUpdateName = `${operationKey}FieldToUpdate`;
  if (!additionalFields.options.find((opt) => opt?.name === fieldToUpdateName)) {
    additionalFields.options.unshift({
      displayName: "Field To Update",
      name: fieldToUpdateName,
      type: "options",
      default: "price",
      description: "Choose which single field you want to update. Only one optional field may be sent per request.",
      options: [
        { name: "Name Only", value: "name" },
        { name: "Price", value: "price" },
        { name: "Quantity", value: "quantity" },
        { name: "Display Value", value: "display_value" },
        { name: "Is Default", value: "is_default" }
      ]
    });
  }
  const setDisplay = (fieldName, targetValue, description) => {
    const field = additionalFields.options.find((opt) => opt?.name === fieldName);
    if (field) {
      field.displayOptions = {
        show: {
          [fieldToUpdateName]: [targetValue]
        }
      };
      if (description) {
        field.description = description;
      }
    }
  };
  setDisplay("price", "price", "Additional amount added on top of the product price when this value is selected.");
  setDisplay("quantity", "quantity", "Available stock units for this specific option value.");
  setDisplay("display_value", "display_value", "What the customer sees based on the option display type: text label, image ID, or color code like #000000.");
  setDisplay("is_default", "is_default", "If enabled, this value will be selected by default for this option.");
  additionalFields.displayOptions = displayOptions;
}
function patchUpdateProductVariantUI() {
  const operationKey = PRODUCTS_VARIANTS_UPDATE_PRODUCT_VARIANT_OPERATION_KEY;
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const displayOptions = createDisplayOptions("products", "variants", operationKey);
  const stockQuantityField = dynamicProperties.find((property) => property?.name === `${operationKey}__body__stock_quantity`);
  if (stockQuantityField) {
    stockQuantityField.description = "Total stock quantity for the default branch. When you provide Quantities (branch-level stock), this field is ignored and will not be sent.";
    stockQuantityField.required = false;
    stockQuantityField.default = "";
  }
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (!additionalFields || !Array.isArray(additionalFields.options)) {
    return;
  }
  additionalFields.options = additionalFields.options.filter((opt) => opt?.name !== "quantities");
  if (!additionalFields.options.find((opt) => opt?.name === "quantitiesUi")) {
    additionalFields.options.push({
      displayName: "Quantities",
      name: "quantitiesUi",
      type: "fixedCollection",
      default: {},
      placeholder: "Add Quantity",
      typeOptions: { multipleValues: true },
      description: "Optional multi-branch quantities. Each item updates this variant’s stock in one branch.",
      options: [
        {
          name: "quantity",
          displayName: "Quantity Entry",
          values: [
            {
              displayName: "Branch ID",
              name: "branch",
              type: "number",
              default: 0,
              description: "Branch ID to update this variant’s stock for. Use the ID from Products / Branches List."
            },
            {
              displayName: "Quantity",
              name: "quantity",
              type: "number",
              default: 0,
              description: "New stock quantity for this variant in the selected branch."
            },
            {
              displayName: "Reason ID",
              name: "reason_id",
              type: "number",
              default: 0,
              description: "Optional inventory change reason ID. You can get the IDs from Products / Product Inventory: List Quantity Change Reasons."
            }
          ]
        }
      ]
    });
  }
  additionalFields.displayOptions = displayOptions;
}
function patchAttachDigitalCodeUI() {
  const operationKey = PRODUCTS_DIGITAL_ATTACH_DIGITAL_CODE_OPERATION_KEY;
  const displayOptions = createDisplayOptions("products", "digital", operationKey);
  const rawCodesFieldName = `${operationKey}__body__codes`;
  const rawIndex = dynamicProperties.findIndex((property) => property?.name === rawCodesFieldName);
  if (rawIndex >= 0) {
    dynamicProperties.splice(rawIndex, 1);
  }
  if (!dynamicProperties.find((property) => property?.name === "codesUi" && isDisplayForOperation(property.displayOptions, operationKey))) {
    dynamicProperties.push({
      displayName: "Digital Codes",
      name: "codesUi",
      type: "string",
      default: [],
      required: true,
      typeOptions: { multipleValues: true },
      placeholder: "ABC-123-XYZ",
      description: "Add one digital code per item; we will send them as a codes[] array to Salla.",
      displayOptions
    });
  }
  const meta = operationMetaLookup[operationKey];
  if (meta) {
    meta.requiredBodyParams = [];
    meta.optionalBodyParams = [];
  }
}
function patchAttachDigitalFileUI() {
  const operationKey = PRODUCTS_DIGITAL_ATTACH_DIGITAL_FILE_OPERATION_KEY;
  const displayOptions = createDisplayOptions("products", "digital", operationKey);
  const fileFieldName = `${operationKey}__body__file`;
  const existingTopLevel = dynamicProperties.find((property) => property?.name === fileFieldName);
  const topLevelDefinition = {
    displayName: "File URL",
    name: fileFieldName,
    type: "string",
    default: "",
    required: true,
    description: "Direct URL to the digital file. The backend will fetch and attach this file to the chosen digital product.",
    placeholder: "https://example.com/files/myfile.pdf",
    displayOptions
  };
  if (existingTopLevel) {
    Object.assign(existingTopLevel, topLevelDefinition);
  } else {
    dynamicProperties.push(topLevelDefinition);
  }
  const additionalFieldsName = `${operationKey}AdditionalFields`;
  const additionalFields = dynamicProperties.find((property) => property?.name === additionalFieldsName);
  if (additionalFields && Array.isArray(additionalFields.options)) {
    additionalFields.options = additionalFields.options.filter((opt) => opt?.name !== "file");
    additionalFields.displayOptions = displayOptions;
  }
  const meta = operationMetaLookup[operationKey];
  if (meta) {
    meta.requiredBodyParams = [
      {
        name: "file",
        displayName: "File URL",
        uiName: fileFieldName,
        uiType: "string",
        omitWhenEmpty: false
      }
    ];
    meta.optionalBodyParams = (meta.optionalBodyParams || []).filter((param) => param.name !== "file");
  }
}
function sanitizeStatusFieldRegistrations() {
  const allowedStatusOperations = /* @__PURE__ */ new Set([
    PRODUCTS_CORE_CHANGE_PRODUCT_STATUS_OPERATION_KEY,
    "marketing_specialOffers_changeSpecialOfferStatus"
  ]);
  for (let i = dynamicProperties.length - 1; i >= 0; i--) {
    const property = dynamicProperties[i];
    if (!property) {
      continue;
    }
    const isAllowedOperation = Array.from(allowedStatusOperations).some((op) => isDisplayForOperation(property.displayOptions, op));
    if (property.displayName === "Status" && !isCreateOrderDisplayContext(property.displayOptions) && !isAllowedOperation) {
      dynamicProperties.splice(i, 1);
      continue;
    }
    if (Array.isArray(property.options)) {
      property.options = property.options.filter((option) => {
        if (!option || option.displayName !== "Status") {
          return true;
        }
        return isCreateOrderDisplayContext(property.displayOptions) || isAllowedOperation;
      });
    }
  }
}
(import_sallaActionsMap.sallaActionsMap.resources || []).forEach((resource) => {
  resourceLookup[resource.key] = resource;
  resourceOptions.push({
    name: resource.label,
    value: resource.key
  });
  subResourceLookup[resource.key] = resource.subResources || [];
  const appOperationBucket = resourceAppOperationOptions[resource.key] = [];
  (resource.subResources || []).forEach((subResource) => {
    const resourceLabel = resource.label || resource.key;
    const subResourceLabel = subResource.label || subResource.key;
    (subResource.operations || []).forEach((operation) => {
      const operationLabel = operation.label || operation.uiKey;
      const appOption = {
        name: operationLabel,
        value: operation.uiKey,
        description: `${operation.method} ${operation.sallaPath}`,
        action: `${resourceLabel} / ${subResourceLabel}: ${operationLabel}`
      };
      appOperationBucket.push(appOption);
      const displayOptions = createDisplayOptions(resource.key, subResource.key, operation.uiKey);
      const pathParams = (operation.pathParams || []).map((param) => {
        const shouldUseBodyField = operation.uiKey === "orders_invoice_sendOrderInvoice" && param.name === "order_id";
        const uiName = shouldUseBodyField ? `${operation.uiKey}__body__${param.name}` : `${operation.uiKey}__path__${param.name}`;
        if (!shouldUseBodyField) {
          dynamicProperties.push(buildFieldProperty(param, uiName, displayOptions, true));
        }
        return {
          ...param,
          uiName
        };
      });
      const requiredQueryParams = (operation.queryParams?.required || []).map((param) => {
        const uiName = `${operation.uiKey}__query__${param.name}`;
        dynamicProperties.push(buildFieldProperty(param, uiName, displayOptions, true));
        return {
          ...param,
          uiName
        };
      });
      const optionalOverride = OPTIONAL_BODY_FIELD_OVERRIDES.get(operation.uiKey);
      const requiredBodyParams = (operation.bodyParams?.required || []).map((param) => {
        const uiName = `${operation.uiKey}__body__${param.name}`;
        const isOmittableBodyField = optionalOverride?.has(param.name) ?? false;
        dynamicProperties.push(buildFieldProperty(param, uiName, displayOptions, !isOmittableBodyField));
        return {
          ...param,
          uiName,
          omitWhenEmpty: isOmittableBodyField
        };
      });
      let optionalBodyParams = (operation.bodyParams?.optional || []).map((param) => ({
        ...param,
        location: "body"
      }));
      let optionalQueryParams = (operation.queryParams?.optional || []).map((param) => ({
        ...param,
        location: "query"
      }));
      let additionalFieldsName = null;
      let createOrderCustomFields = null;
      let updateOrderCustomFields = null;
      if (operation.uiKey === ORDERS_CORE_CREATE_ORDER_OPERATION_KEY) {
        optionalBodyParams = [];
        optionalQueryParams = [];
      }
      if (operation.uiKey === ORDERS_CORE_UPDATE_ORDER_OPERATION_KEY) {
        optionalBodyParams = [];
        optionalQueryParams = [];
      }
      if (optionalBodyParams.length > 0 || optionalQueryParams.length > 0) {
        additionalFieldsName = `${operation.uiKey}AdditionalFields`;
        const additionalOptions = [];
        optionalBodyParams.forEach((param) => {
          additionalOptions.push(buildAdditionalFieldOption(param, "body"));
        });
        optionalQueryParams.forEach((param) => {
          additionalOptions.push(buildAdditionalFieldOption(param, "query"));
        });
        dynamicProperties.push({
          displayName: "Additional Fields",
          name: additionalFieldsName,
          type: "collection",
          placeholder: "Add Field",
          default: {},
          options: additionalOptions,
          displayOptions
        });
      }
      let customFields = null;
      if (operation.uiKey === ADD_CUSTOMERS_TO_GROUP_OPERATION_KEY) {
        customFields = registerAddCustomersCustomFields(operation.uiKey, displayOptions);
      }
      if (operation.uiKey === ORDERS_CORE_CREATE_ORDER_OPERATION_KEY) {
        createOrderCustomFields = registerCreateOrderCustomFields(displayOptions);
      }
      if (operation.uiKey === ORDERS_CORE_UPDATE_ORDER_OPERATION_KEY) {
        updateOrderCustomFields = registerUpdateOrderCustomFields(displayOptions);
        additionalFieldsName = updateOrderCustomFields.additionalFieldsName;
      }
      operationMetaLookup[operation.uiKey] = {
        method: operation.method,
        backendPath: operation.backendPath,
        operationKey: operation.uiKey,
        resourceKey: resource.key,
        subResourceKey: subResource.key,
        pathParams,
        requiredQueryParams,
        requiredBodyParams,
        optionalBodyParams,
        optionalQueryParams,
        additionalFieldsName,
        customFields,
        createOrderCustomFields,
        updateOrderCustomFields
      };
    });
  });
});
sanitizeStatusFieldRegistrations();
patchUpdateOrderItemAdditionalFields();
patchCreateOrderItemAdditionalFields();
patchOrderReservationsListDateFilters();
patchCreateInvoiceUI();
patchCreateProductPhase1();
patchUpdateProductOperations();
patchCreateProductOptionUI();
patchUpdateProductOptionUI();
patchUpdateBulkQuantitiesUI();
patchCreateAffiliateUI();
patchListAffiliatesUI();
patchListAffiliateLinksUI();
patchListCitiesAdditionalFields();
patchListAbandonedCartsAdditionalFields();
patchListProductsAdditionalFields();
patchListCustomersAdditionalFields();
patchListOrdersAdditionalFields();
patchListPagedAdditionalFieldsForOps([
  "catalog_brands_listBrands",
  "catalog_categories_listCategories",
  "customers_groups_listCustomerGroups",
  "customers_reviews_listReviews",
  "finance_payments_listBanks",
  "finance_taxes_listTaxes",
  "marketing_specialOffers_listSpecialOffers",
  "orders_histories_listOrderHistories"
]);
patchUpdateAffiliateUI();
patchCreateSpecialOfferUI();
patchAffiliateDetailsUI();
patchDeleteAffiliateUI();
patchCreateCouponUI();
patchUpdateCouponUI();
patchUpdateProductOptionValueUI();
patchUpdateProductVariantUI();
patchAttachDigitalCodeUI();
patchAttachDigitalFileUI();
var RESOURCE_PROPERTY = {
  displayName: "Resource",
  name: "resource",
  type: "options",
  options: resourceOptions,
  default: resourceOptions[0]?.value || "",
  description: "Top-level Salla Actions resource category.",
  required: true
};
var SUBRESOURCE_PROPERTY = {
  displayName: "Sub-resource",
  name: "subResource",
  type: "options",
  typeOptions: {
    loadOptionsMethod: "getSallaSubResources",
    loadOptionsDependsOn: ["resource"]
  },
  default: "",
  description: "Select a sub-resource within the chosen category.",
  required: true
};
var OPERATION_PROPERTY = {
  displayName: "Operation",
  name: "operation",
  type: "options",
  typeOptions: {
    loadOptionsMethod: "getSallaOperations",
    loadOptionsDependsOn: ["resource", "subResource"]
  },
  default: "",
  description: "Salla Merchant API operation exposed via Actions backend.",
  required: true
};
var RETURN_MODE_PROPERTY = {
  displayName: "Return Mode",
  name: "returnMode",
  type: "options",
  options: [
    {
      name: "Data Only",
      value: "dataOnly",
      description: "Return only the Salla data payload (arrays may emit multiple items)."
    },
    {
      name: "Full Envelope",
      value: "fullEnvelope",
      description: "Return the full backend response envelope, including status and raw data."
    }
  ],
  default: "dataOnly",
  description: "Choose how the node should emit responses."
};
var appOperationProperties = Object.entries(resourceAppOperationOptions).map(([resourceKey, options]) => {
  if (!options || options.length === 0) {
    return null;
  }
  return {
    displayName: "Operation",
    name: "operation",
    type: "options",
    options,
    default: options[0]?.value || "",
    description: "Salla Merchant API operation catalog for Apps grouping.",
    required: true,
    displayOptions: {
      show: {
        resource: [resourceKey],
        subResource: [APP_ONLY_SUBRESOURCE]
      }
    }
  };
}).filter(Boolean);
var PROPERTIES = [RESOURCE_PROPERTY, SUBRESOURCE_PROPERTY, ...appOperationProperties, OPERATION_PROPERTY, RETURN_MODE_PROPERTY, ...dynamicProperties];
function isEmptyValue(value) {
  return value === undefined || value === null || typeof value === "string" && value.trim() === "";
}
function coerceJsonValue(node, value, param, itemIndex) {
  if (value === null || value === void 0 || value === "") {
    return value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      return void 0;
    }
    try {
      return JSON.parse(trimmed);
    } catch (error) {
      throw new import_n8n_workflow.NodeOperationError(node, `Invalid JSON supplied for ${param.displayName || param.name}`, {
        itemIndex
      });
    }
  }
  return value;
}
function normalizeGroupIdValue(value, node, itemIndex) {
  if (isEmptyValue(value)) {
    throw new import_n8n_workflow.NodeOperationError(node, "Group ID is required", {
      itemIndex
    });
  }
  const numericValue = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isFinite(numericValue)) {
    throw new import_n8n_workflow.NodeOperationError(node, "Group ID must be a valid number", {
      itemIndex
    });
  }
  const normalized = Math.trunc(numericValue);
  if (normalized <= 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "Group ID must be greater than zero", {
      itemIndex
    });
  }
  return normalized;
}
function sanitizeCustomerIdsList(values, node, itemIndex) {
  if (!Array.isArray(values)) {
    throw new import_n8n_workflow.NodeOperationError(node, "Customers payload must be an array of IDs", {
      itemIndex
    });
  }
  const normalized = [];
  const seen = new Set();
  values.forEach((entry) => {
    if (entry === null || entry === void 0) {
      return;
    }
    let candidate = entry;
    if (typeof candidate === "string") {
      const trimmed = candidate.trim();
      if (trimmed === "") {
        return;
      }
      candidate = Number(trimmed);
    } else if (typeof candidate !== "number") {
      const coerced = String(candidate).trim();
      if (coerced === "") {
        return;
      }
      candidate = Number(coerced);
    }
    if (!Number.isFinite(candidate)) {
      throw new import_n8n_workflow.NodeOperationError(node, `Invalid customer ID value: ${entry}`, {
        itemIndex
      });
    }
    const normalizedId = Math.trunc(candidate);
    if (normalizedId <= 0) {
      throw new import_n8n_workflow.NodeOperationError(node, `Customer ID must be greater than zero (received ${normalizedId})`, {
        itemIndex
      });
    }
    if (!seen.has(normalizedId)) {
      seen.add(normalizedId);
      normalized.push(normalizedId);
    }
  });
  return normalized;
}
function normalizeCustomersValue(value, node, itemIndex) {
  if (value === null || value === void 0) {
    return [];
  }
  if (Array.isArray(value)) {
    return sanitizeCustomerIdsList(value, node, itemIndex);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      return [];
    }
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        return sanitizeCustomerIdsList(parsed, node, itemIndex);
      } catch (error) {
        throw new import_n8n_workflow.NodeOperationError(node, "Customers JSON array is invalid", {
          itemIndex
        });
      }
    }
    const segments = trimmed.split(/[\n,]/).map((entry) => entry.trim()).filter((entry) => entry !== "");
    return sanitizeCustomerIdsList(segments, node, itemIndex);
  }
  throw new import_n8n_workflow.NodeOperationError(node, "Customers must be provided as comma/newline text or a JSON array.", {
    itemIndex
  });
}
function mapProductAdditionalFields(node, meta, body, itemIndex) {
  const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
  const operationKey = meta.operationKey;
  const isUpdateOperation = operationKey === PRODUCTS_CORE_UPDATE_PRODUCT_OPERATION_KEY || operationKey === PRODUCTS_CORE_UPDATE_PRODUCT_BY_SKU_OPERATION_KEY;
  if (isUpdateOperation) {
    const statusValue = getOptionalNodeParameter(node, "status", itemIndex, additionalFields?.status ?? void 0);
    if (statusValue !== void 0 && statusValue !== null && statusValue !== "") {
      body.status = statusValue;
    }
  }
  const productTypeParamName = `${operationKey}__body__product_type`;
  const productType = getOptionalNodeParameter(node, productTypeParamName, itemIndex, additionalFields?.product_type ?? null);
  if (isUpdateOperation) {
    const minAmountDonating = getOptionalNodeParameter(node, "min_amount_donating", itemIndex, additionalFields?.min_amount_donating ?? void 0);
    if (minAmountDonating !== void 0 && minAmountDonating !== null && minAmountDonating !== "") {
      body.min_amount_donating = minAmountDonating;
    }
    const maxAmountDonating = getOptionalNodeParameter(node, "max_amount_donating", itemIndex, additionalFields?.max_amount_donating ?? void 0);
    if (maxAmountDonating !== void 0 && maxAmountDonating !== null && maxAmountDonating !== "") {
      body.max_amount_donating = maxAmountDonating;
    }
  } else if (productType === "donating") {
    const minAmountDonating = getOptionalNodeParameter(node, "min_amount_donating", itemIndex, additionalFields?.min_amount_donating ?? void 0);
    if (minAmountDonating !== void 0 && minAmountDonating !== null && minAmountDonating !== "") {
      body.min_amount_donating = minAmountDonating;
    }
    const maxAmountDonating = getOptionalNodeParameter(node, "max_amount_donating", itemIndex, additionalFields?.max_amount_donating ?? void 0);
    if (maxAmountDonating !== void 0 && maxAmountDonating !== null && maxAmountDonating !== "") {
      body.max_amount_donating = maxAmountDonating;
    }
  }
  if (isUpdateOperation) {
    const caloriesValue = getOptionalNodeParameter(node, "calories", itemIndex, additionalFields?.calories ?? void 0);
    if (caloriesValue !== void 0 && caloriesValue !== null && caloriesValue !== "") {
      body.calories = caloriesValue;
    }
  } else if (productType === "food") {
    const caloriesValue = getOptionalNodeParameter(node, "calories", itemIndex, additionalFields?.calories ?? void 0);
    if (caloriesValue !== void 0 && caloriesValue !== null && caloriesValue !== "") {
      body.calories = caloriesValue;
    }
  }
  if (additionalFields && additionalFields.categoriesUi && Array.isArray(additionalFields.categoriesUi.category) && additionalFields.categoriesUi.category.length) {
    const categories = additionalFields.categoriesUi.category.map((entry) => entry.categoryId).filter((id) => typeof id === "number" && !Number.isNaN(id));
    if (categories.length) {
      body.categories = categories;
    }
  }
  const videosUi = getOptionalNodeParameter(node, `${operationKey}AdditionalFields.videosUi`, itemIndex, additionalFields?.videosUi ?? void 0);
  if (videosUi && Array.isArray(videosUi.video) && videosUi.video.length) {
    const videoArray = videosUi.video.map((entry) => {
      const url = typeof entry?.url === "string" ? entry.url.trim() : "";
      if (!url) {
        return null;
      }
      const mapped = { url };
      if (entry.sort !== void 0 && entry.sort !== null && entry.sort !== "") {
        mapped.sort = entry.sort;
      }
      return mapped;
    }).filter((entry) => entry !== null);
    if (videoArray.length) {
      body.videos = videoArray;
    }
  }
  if (additionalFields && additionalFields.tagsUi && Array.isArray(additionalFields.tagsUi.tag) && additionalFields.tagsUi.tag.length) {
    const tags = additionalFields.tagsUi.tag.map((entry) => entry.tagId).filter((id) => typeof id === "number" && !Number.isNaN(id));
    if (tags.length) {
      body.tags = tags;
    }
  }
  if (!isUpdateOperation && additionalFields && additionalFields.imagesUi && Array.isArray(additionalFields.imagesUi.image) && additionalFields.imagesUi.image.length) {
    const images = additionalFields.imagesUi.image.map((entry) => ({
      original: entry.original,
      thumbnail: entry.thumbnail,
      alt: entry.alt,
      default: entry.isDefault,
      sort: entry.sort
    })).filter((entry) => typeof entry.original === "string" && entry.original.trim() !== "");
    if (images.length) {
      body.images = images;
    }
  }
  const optionsUi = getOptionalNodeParameter(node, "optionsUi", itemIndex, additionalFields?.optionsUi ?? void 0);
  if (!isUpdateOperation && optionsUi && Array.isArray(optionsUi.option) && optionsUi.option.length) {
    const normalizedOptions = optionsUi.option.map((entry) => {
      const values = entry.values && Array.isArray(entry.values.value) ? entry.values.value.map((valueEntry) => ({
        name: valueEntry.name,
        price: valueEntry.price,
        quantity: valueEntry.quantity,
        display_value: valueEntry.displayValue,
        is_default: valueEntry.isDefault
      })) : [];
      const visibility = entry.visibility || "always";
      const normalizeConditionType = (value) => {
        if (!value) return void 0;
        if (value === "=" || value === "!=" || value === ">" || value === "<") {
          return value;
        }
        if (value === "eq") return "=";
        if (value === "ne") return "!=";
        if (value === "gt") return ">";
        if (value === "lt") return "<";
        return void 0;
      };
      const conditionTypeApi = normalizeConditionType(entry.visibilityConditionType);
      const mapped = {
        name: entry.name,
        required: entry.required,
        display_type: entry.displayType,
        visibility,
        values
      };
      if (visibility === "on_condition") {
        if (conditionTypeApi) {
          mapped.visibility_condition_type = conditionTypeApi;
        }
        if (entry.visibilityConditionOption) {
          mapped.visibility_condition_option = entry.visibilityConditionOption;
        }
        if (entry.visibilityConditionValue) {
          mapped.visibility_condition_value = entry.visibilityConditionValue;
        }
      }
      return mapped;
    });
    if (normalizedOptions.length) {
      body.options = normalizedOptions;
    }
  }
  if (productType === "booking" || isUpdateOperation) {
    const bookingDetailsUi = getOptionalNodeParameter(node, "bookingDetailsUi", itemIndex, additionalFields?.bookingDetailsUi ?? void 0);
    const bookingEntry = bookingDetailsUi && bookingDetailsUi.booking ? Array.isArray(bookingDetailsUi.booking) ? bookingDetailsUi.booking[0] : bookingDetailsUi.booking : void 0;
    if (bookingEntry) {
      const booking = {};
      if (bookingEntry.location) {
        booking.location = bookingEntry.location;
      }
      if (bookingEntry.type) {
        booking.type = bookingEntry.type;
      }
      if (bookingEntry.sessionsCount !== void 0 && bookingEntry.sessionsCount !== null && bookingEntry.sessionsCount !== "") {
        booking.sessions_count = bookingEntry.sessionsCount;
      }
      if (bookingEntry.sessionDuration !== void 0 && bookingEntry.sessionDuration !== null && bookingEntry.sessionDuration !== "") {
        booking.session_duration = bookingEntry.sessionDuration;
      }
      if (bookingEntry.sessionGap !== void 0 && bookingEntry.sessionGap !== null && bookingEntry.sessionGap !== "") {
        booking.session_gap = bookingEntry.sessionGap;
      }
      if (bookingEntry.timeStrictValue !== void 0 && bookingEntry.timeStrictValue !== null && bookingEntry.timeStrictValue !== "") {
        booking.time_strict_value = bookingEntry.timeStrictValue;
      }
      if (bookingEntry.timeStrictType) {
        booking.time_strict_type = bookingEntry.timeStrictType;
      }
      if (bookingEntry.availabilities && Array.isArray(bookingEntry.availabilities.availability) && bookingEntry.availabilities.availability.length) {
        booking.availabilities = bookingEntry.availabilities.availability.map((entry) => {
          const availability = {};
          if (entry.day) {
            availability.day = entry.day;
          }
          if (typeof entry.isAvailable === "boolean") {
            availability.is_available = entry.isAvailable;
          }
          if (entry.times && Array.isArray(entry.times.time) && entry.times.time.length) {
            availability.times = entry.times.time.map((timeEntry) => ({
              from: timeEntry.from,
              to: timeEntry.to
            }));
          }
          return availability;
        });
      }
      if (bookingEntry.overrides && Array.isArray(bookingEntry.overrides.override) && bookingEntry.overrides.override.length) {
        booking.overrides = bookingEntry.overrides.override.map((entry) => ({
          day: entry.day,
          date: entry.date
        }));
      }
      if (Object.keys(booking).length > 0) {
        body.booking_details = booking;
      }
    }
  }
  const scopedPricesUi = getOptionalNodeParameter(node, `${operationKey}AdditionalFields.scopedPricesUi`, itemIndex, additionalFields?.scopedPricesUi ?? void 0);
  if (scopedPricesUi && Array.isArray(scopedPricesUi.scope) && scopedPricesUi.scope.length) {
    const scopedPrices = scopedPricesUi.scope.map((entry) => ({
      scope_id: entry.scopeId,
      price: entry.price,
      cost_price: entry.costPrice,
      sale_price: entry.salePrice,
      sale_start: entry.saleStart,
      sale_end: entry.saleEnd
    })).filter((entry) => typeof entry.scope_id === "number" && !Number.isNaN(entry.scope_id));
    if (scopedPrices.length) {
      body.scoped_prices = scopedPrices;
    }
  }
  if (!isUpdateOperation && productType === "group_products") {
    const consistedProductsUi = getOptionalNodeParameter(node, "consistedProductsUi", itemIndex, additionalFields?.consistedProductsUi ?? void 0);
    if (consistedProductsUi && Array.isArray(consistedProductsUi.product) && consistedProductsUi.product.length) {
      const consistedProducts = consistedProductsUi.product.map((entry) => ({
        id: entry.id,
        quantity: entry.quantity
      })).filter((entry) => typeof entry.id === "number" && !Number.isNaN(entry.id) && typeof entry.quantity === "number" && !Number.isNaN(entry.quantity));
      if (consistedProducts.length) {
        body.consisted_products = consistedProducts;
      }
    }
  }
}
function normalizeCreateProductOptionValues(valuesUi, node, itemIndex, options = {}) {
  const includePrice = options.includePrice !== false;
  if (!valuesUi || !Array.isArray(valuesUi.value)) {
    return void 0;
  }
  const normalized = valuesUi.value.map((entry) => {
    const name = typeof entry?.name === "string" ? entry.name.trim() : "";
    if (!name) {
      return null;
    }
    const mapped = { name };
    if (includePrice) {
      const priceValue = coerceNumberValue(entry.price, "Value Price", node, itemIndex, { allowFloat: true });
      if (priceValue !== void 0) {
        mapped.price = priceValue;
      }
    }
    const quantityValue = coerceNumberValue(entry.quantity, "Value Quantity", node, itemIndex);
    if (quantityValue !== void 0) {
      mapped.quantity = quantityValue;
    }
    const displayValue = normalizeStringValue(entry.displayValue);
    if (displayValue) {
      mapped.display_value = displayValue;
    }
    if (entry.isDefault !== void 0) {
      mapped.is_default = !!entry.isDefault;
    }
    return mapped;
  }).filter((entry) => entry !== null);
  return normalized.length ? normalized : void 0;
}
function normalizeVisibilityConditionTypeForOption(value) {
  if (!value) {
    return void 0;
  }
  if (value === "=" || value === "!=" || value === ">" || value === "<") {
    return value;
  }
  if (value === "eq") return "=";
  if (value === "ne") return "!=";
  if (value === "gt") return ">";
  if (value === "lt") return "<";
  return void 0;
}
function buildCreateProductOptionBody(node, meta, itemIndex) {
  const payload = {};
  const nameField = `${meta.operationKey}__body__name`;
  const typeField = `${meta.operationKey}__body__type`;
  const requiredField = `${meta.operationKey}__body__required`;
  const nameValue = node.getNodeParameter(nameField, itemIndex);
  if (!isEmptyValue(nameValue)) {
    payload.name = nameValue;
  }
  const typeValue = node.getNodeParameter(typeField, itemIndex);
  if (!isEmptyValue(typeValue)) {
    payload.type = typeValue;
  }
  const requiredValue = getOptionalNodeParameter(node, requiredField, itemIndex, void 0);
  if (requiredValue !== void 0) {
    payload.required = !!requiredValue;
  }
  const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
  const displayType = normalizeStringValue(getOptionalNodeParameter(node, "display_type", itemIndex, additionalFields?.display_type ?? void 0));
  if (displayType) {
    payload.display_type = displayType;
  }
  const visibility = normalizeStringValue(getOptionalNodeParameter(node, "visibility", itemIndex, additionalFields?.visibility ?? void 0));
  if (visibility) {
    payload.visibility = visibility;
  }
  const rawConditionType = getOptionalNodeParameter(node, "visibility_condition_type", itemIndex, additionalFields?.visibility_condition_type ?? void 0);
  const visibilityConditionOption = normalizeStringValue(getOptionalNodeParameter(node, "visibility_condition_option", itemIndex, additionalFields?.visibility_condition_option ?? void 0));
  const visibilityConditionValue = normalizeStringValue(getOptionalNodeParameter(node, "visibility_condition_value", itemIndex, additionalFields?.visibility_condition_value ?? void 0));
  if (visibility === "on_condition") {
    const normalizedConditionType = normalizeVisibilityConditionTypeForOption(rawConditionType);
    if (normalizedConditionType) {
      payload.visibility_condition_type = normalizedConditionType;
    }
    if (visibilityConditionOption) {
      payload.visibility_condition_option = visibilityConditionOption;
    }
    if (visibilityConditionValue) {
      payload.visibility_condition_value = visibilityConditionValue;
    }
  }
  const sortValue = coerceNumberValue(getOptionalNodeParameter(node, "sort", itemIndex, additionalFields?.sort ?? void 0), "Sort Order", node, itemIndex);
  if (sortValue !== void 0) {
    payload.sort = sortValue;
  }
  const normalizeOptionalBoolean = (value) => {
    if (value === void 0 || value === null) {
      return void 0;
    }
    if (typeof value === "boolean") {
      return value;
    }
    if (typeof value === "string") {
      const trimmed = value.trim().toLowerCase();
      if (trimmed === "") {
        return void 0;
      }
      if (trimmed === "true") {
        return true;
      }
      if (trimmed === "false") {
        return false;
      }
    }
    if (typeof value === "number") {
      if (value === 1) return true;
      if (value === 0) return false;
    }
    return !!value;
  };
  if (Object.prototype.hasOwnProperty.call(additionalFields, "advance")) {
    const advanceValue = normalizeOptionalBoolean(additionalFields.advance);
    if (advanceValue !== void 0) {
      payload.advance = advanceValue;
    }
  }
  if (Object.prototype.hasOwnProperty.call(additionalFields, "associated_with_order_time")) {
    const associatedValue = normalizeOptionalBoolean(additionalFields.associated_with_order_time);
    if (associatedValue !== void 0) {
      payload.associated_with_order_time = associatedValue;
    }
  }
  if (Object.prototype.hasOwnProperty.call(additionalFields, "not_same_day_order")) {
    const notSameDay = normalizeOptionalBoolean(additionalFields.not_same_day_order);
    if (notSameDay !== void 0) {
      payload.not_same_day_order = notSameDay;
    }
  }
  const valuesUi = getOptionalNodeParameter(node, "valuesUi", itemIndex, additionalFields?.valuesUi ?? void 0);
  const normalizedValues = normalizeCreateProductOptionValues(valuesUi, node, itemIndex, { includePrice: false });
  if (normalizedValues && normalizedValues.length) {
    payload.values = normalizedValues;
  } else if (Object.prototype.hasOwnProperty.call(additionalFields, "values")) {
    const param = {
      name: "values",
      displayName: "Values",
      uiType: "json"
    };
    const parsedValues = coerceJsonValue(node, additionalFields.values, param, itemIndex);
    if (Array.isArray(parsedValues) && parsedValues.length > 0) {
      payload.values = parsedValues.map((entry) => {
        if (!entry || typeof entry !== "object") {
          return entry;
        }
        const { price, ...rest } = entry;
        return rest;
      });
    }
  }
  return payload;
}
function buildVariantQuantities(node, meta, itemIndex) {
  const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
  const quantitiesUi = getOptionalNodeParameter(node, "quantitiesUi", itemIndex, additionalFields?.quantitiesUi ?? void 0);
  if (!quantitiesUi || !Array.isArray(quantitiesUi.quantity) || quantitiesUi.quantity.length === 0) {
    return void 0;
  }
  const normalized = quantitiesUi.quantity.map((entry, index) => {
    const branch = coerceNumberValue(entry.branch, `Quantities[${index + 1}] Branch ID`, node, itemIndex, { min: 1 });
    const quantity = coerceNumberValue(entry.quantity, `Quantities[${index + 1}] quantity`, node, itemIndex);
    if (branch === void 0 || quantity === void 0) {
      return null;
    }
    const mapped = { branch, quantity };
    const reason = coerceNumberValue(entry.reason_id, `Quantities[${index + 1}] reason id`, node, itemIndex);
    if (reason !== void 0) {
      mapped.reason_id = reason;
    }
    return mapped;
  }).filter((entry) => entry !== null);
  return normalized.length ? normalized : void 0;
}
function buildAttachDigitalCodesBody(node, meta, itemIndex) {
  const codesInput = getOptionalNodeParameter(node, "codesUi", itemIndex, []);
  let codesArray = Array.isArray(codesInput) ? codesInput : [];
  codesArray = codesArray.map((entry) => normalizeStringValue(entry)).filter((entry) => entry !== void 0);
  if (!codesArray.length) {
    throw new import_n8n_workflow.NodeOperationError(node, "At least one digital code is required for Attach Digital Code.", {
      itemIndex
    });
  }
  return {
    codes: codesArray
  };
}
function buildUpdateProductOptionBody(node, meta, itemIndex) {
  const payload = {};
  const nameField = `${meta.operationKey}__body__name`;
  const requiredField = `${meta.operationKey}__body__required`;
  const nameValue = getOptionalNodeParameter(node, nameField, itemIndex, void 0);
  if (!isEmptyValue(nameValue)) {
    payload.name = nameValue;
  }
  const requiredValue = getOptionalNodeParameter(node, requiredField, itemIndex, void 0);
  if (requiredValue !== void 0) {
    payload.required = !!requiredValue;
  }
  const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
  const displayType = normalizeStringValue(getOptionalNodeParameter(node, "display_type", itemIndex, additionalFields?.display_type ?? void 0));
  if (displayType) {
    payload.display_type = displayType;
  }
  const visibility = normalizeStringValue(getOptionalNodeParameter(node, "visibility", itemIndex, additionalFields?.visibility ?? void 0));
  if (visibility) {
    payload.visibility = visibility;
  }
  const rawConditionType = getOptionalNodeParameter(node, "visibility_condition_type", itemIndex, additionalFields?.visibility_condition_type ?? void 0);
  const visibilityConditionOption = normalizeStringValue(getOptionalNodeParameter(node, "visibility_condition_option", itemIndex, additionalFields?.visibility_condition_option ?? void 0));
  const visibilityConditionValue = normalizeStringValue(getOptionalNodeParameter(node, "visibility_condition_value", itemIndex, additionalFields?.visibility_condition_value ?? void 0));
  if (visibility === "on_condition") {
    const normalizedConditionType = normalizeVisibilityConditionTypeForOption(rawConditionType);
    if (normalizedConditionType) {
      payload.visibility_condition_type = normalizedConditionType;
    }
    if (visibilityConditionOption) {
      payload.visibility_condition_option = visibilityConditionOption;
    }
    if (visibilityConditionValue) {
      payload.visibility_condition_value = visibilityConditionValue;
    }
  }
  const sortValue = coerceNumberValue(getOptionalNodeParameter(node, "sort", itemIndex, additionalFields?.sort ?? void 0), "Sort Order", node, itemIndex);
  if (sortValue !== void 0) {
    payload.sort = sortValue;
  }
  const normalizeOptionalBoolean = (value) => {
    if (value === void 0 || value === null) {
      return void 0;
    }
    if (typeof value === "boolean") {
      return value;
    }
    if (typeof value === "string") {
      const trimmed = value.trim().toLowerCase();
      if (trimmed === "") {
        return void 0;
      }
      if (trimmed === "true") {
        return true;
      }
      if (trimmed === "false") {
        return false;
      }
    }
    if (typeof value === "number") {
      if (value === 1) return true;
      if (value === 0) return false;
    }
    return !!value;
  };
  if (Object.prototype.hasOwnProperty.call(additionalFields, "advance")) {
    const advanceValue = normalizeOptionalBoolean(additionalFields.advance);
    if (advanceValue !== void 0) {
      payload.advance = advanceValue;
    }
  }
  if (Object.prototype.hasOwnProperty.call(additionalFields, "associated_with_order_time")) {
    const associatedValue = normalizeOptionalBoolean(additionalFields.associated_with_order_time);
    if (associatedValue !== void 0) {
      payload.associated_with_order_time = associatedValue;
    }
  }
  if (Object.prototype.hasOwnProperty.call(additionalFields, "not_same_day_order")) {
    const notSameDay = normalizeOptionalBoolean(additionalFields.not_same_day_order);
    if (notSameDay !== void 0) {
      payload.not_same_day_order = notSameDay;
    }
  }
  if (Object.prototype.hasOwnProperty.call(additionalFields, "availability_range")) {
    const availabilityRange = normalizeOptionalBoolean(additionalFields.availability_range);
    if (availabilityRange !== void 0) {
      payload.availability_range = availabilityRange;
    }
  }
  const valuesUi = getOptionalNodeParameter(node, "valuesUi", itemIndex, additionalFields?.valuesUi ?? void 0);
  const normalizedValues = normalizeCreateProductOptionValues(valuesUi, node, itemIndex);
  if (normalizedValues && normalizedValues.length) {
    payload.values = normalizedValues;
  } else if (Object.prototype.hasOwnProperty.call(additionalFields, "values")) {
    const param = {
      name: "values",
      displayName: "Values",
      uiType: "json"
    };
    const parsedValues = coerceJsonValue(node, additionalFields.values, param, itemIndex);
    if (Array.isArray(parsedValues) && parsedValues.length > 0) {
      payload.values = parsedValues;
    }
  }
  return payload;
}
function buildUpdateOptionValueBody(node, meta, itemIndex) {
  const payload = {};
  const nameField = `${meta.operationKey}__body__name`;
  const nameValue = node.getNodeParameter(nameField, itemIndex);
  if (isEmptyValue(nameValue)) {
    throw new import_n8n_workflow.NodeOperationError(node, "Name is required for Update Product Option Value.", {
      itemIndex
    });
  }
  payload.name = nameValue;
  const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
  const fieldToUpdateName = `${meta.operationKey}FieldToUpdate`;
  const fieldToUpdate = normalizeStringValue(getOptionalNodeParameter(node, fieldToUpdateName, itemIndex, additionalFields?.[fieldToUpdateName] ?? "name")) || "name";
  const price = coerceNumberValue(additionalFields?.price, "Price", node, itemIndex, { allowFloat: true });
  const quantity = coerceNumberValue(additionalFields?.quantity, "Quantity", node, itemIndex);
  const displayValue = normalizeStringValue(additionalFields?.display_value);
  const isDefaultRaw = additionalFields?.is_default;
  const isDefault = typeof isDefaultRaw === "boolean" ? isDefaultRaw : void 0;
  const providedFields = [];
  if (price !== void 0) providedFields.push("price");
  if (quantity !== void 0) providedFields.push("quantity");
  if (displayValue !== void 0) providedFields.push("display_value");
  if (isDefault !== void 0) providedFields.push("is_default");
  if (providedFields.length > 1) {
    throw new import_n8n_workflow.NodeOperationError(node, "Update Product Option Value: only one optional field may be updated at a time. Please choose a single field (Price, Quantity, Display Value, or Is Default) in Additional Fields.", {
      itemIndex
    });
  }
  if (fieldToUpdate !== "name") {
    if (fieldToUpdate === "price") {
      if (price === void 0) {
        throw new import_n8n_workflow.NodeOperationError(node, "Field To Update is set to Price, but Price is empty.", {
          itemIndex
        });
      }
      payload.price = price;
    } else if (fieldToUpdate === "quantity") {
      if (quantity === void 0) {
        throw new import_n8n_workflow.NodeOperationError(node, "Field To Update is set to Quantity, but Quantity is empty.", {
          itemIndex
        });
      }
      payload.quantity = quantity;
    } else if (fieldToUpdate === "display_value") {
      if (displayValue === void 0) {
        throw new import_n8n_workflow.NodeOperationError(node, "Field To Update is set to Display Value, but Display Value is empty.", {
          itemIndex
        });
      }
      payload.display_value = displayValue;
    } else if (fieldToUpdate === "is_default") {
      if (isDefault === void 0) {
        throw new import_n8n_workflow.NodeOperationError(node, "Field To Update is set to Is Default, but Is Default is empty.", {
          itemIndex
        });
      }
      payload.is_default = isDefault;
    }
  } else if (providedFields.length > 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "Field To Update is set to Name Only, but an optional field value is also provided. Please select a single field to update.", {
      itemIndex
    });
  }
  return payload;
}
function buildBulkQuantityProducts(node, itemIndex) {
  const productsUi = getOptionalNodeParameter(node, "productsUi", itemIndex, void 0);
  const productEntries = productsUi?.product;
  if (!Array.isArray(productEntries) || productEntries.length === 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "Please add at least one product entry to update quantities.", {
      itemIndex
    });
  }
  const normalized = productEntries.map((entry, productIndex) => {
    const identifierType = normalizeStringValue(entry?.identifierType);
    if (!identifierType || !BULK_QUANTITY_IDENTIFIER_TYPES.has(identifierType)) {
      throw new import_n8n_workflow.NodeOperationError(node, `Products[${productIndex + 1}] identifier type must be one of id, variant_id, or sku.`, {
        itemIndex
      });
    }
    const identifierValue = normalizeStringValue(entry?.identifier);
    if (!identifierValue) {
      throw new import_n8n_workflow.NodeOperationError(node, `Products[${productIndex + 1}] identifier is required.`, {
        itemIndex
      });
    }
    const payload = {
      identifer_type: identifierType,
      identifer: identifierValue
    };
    const quantityValue = coerceNumberValue(entry?.quantity, `Products[${productIndex + 1}] quantity`, node, itemIndex);
    if (quantityValue !== void 0) {
      payload.quantity = quantityValue;
    }
    const modeValue = normalizeStringValue(entry?.mode);
    if (modeValue) {
      if (!BULK_QUANTITY_MODES.has(modeValue)) {
        throw new import_n8n_workflow.NodeOperationError(node, `Products[${productIndex + 1}] mode must be overwrite, increment, or decrement.`, {
          itemIndex
        });
      }
      payload.mode = modeValue;
    }
    if (entry?.unlimitedQuantity !== void 0) {
      payload.unlimited_quantity = !!entry.unlimitedQuantity;
    }
    const branchValue = coerceNumberValue(entry?.branch, `Products[${productIndex + 1}] branch id`, node, itemIndex);
    if (branchValue !== void 0) {
      payload.branch = branchValue;
    }
    const reasonValue = coerceNumberValue(entry?.reasonId, `Products[${productIndex + 1}] reason id`, node, itemIndex);
    if (reasonValue !== void 0) {
      payload.reason_id = reasonValue;
    }
    return payload;
  }).filter((entry) => entry && Object.keys(entry).length > 0);
  if (normalized.length === 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "No valid product entries were provided for bulk quantity update.", {
      itemIndex
    });
  }
  return normalized;
}
function applyCustomOperationOverrides(node, meta, body, itemIndex) {
  if (meta.operationKey !== ADD_CUSTOMERS_TO_GROUP_OPERATION_KEY || !meta.customFields) {
    if (meta.operationKey === ORDER_ITEMS_UPDATE_ORDER_ITEM_OPERATION_KEY) {
      const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
      let updateField = additionalFields.updateField;
      const candidates = [];
      const hasValue = (val) => !isEmptyValue(val);
      if (!updateField) {
        if (hasValue(additionalFields.quantity)) {
          candidates.push("quantity");
        }
        if (hasValue(additionalFields.branch_id)) {
          candidates.push("branch_id");
        }
        if (hasValue(additionalFields.price)) {
          candidates.push("price");
        }
        if (hasValue(additionalFields.weight)) {
          candidates.push("weight");
        }
        if (hasValue(additionalFields.weight_type)) {
          candidates.push("weight_type");
        }
        const hasOptionsBuilder = additionalFields.optionsBuilder?.option?.length > 0;
        const hasOptionsJson = hasValue(additionalFields.options);
        if (hasOptionsBuilder || hasOptionsJson) {
          candidates.push("options");
        }
        if (candidates.length > 1) {
          throw new import_n8n_workflow.NodeOperationError(node, "Salla only accepts updating one order item field per request. Please use separate Update Order Item nodes for each field (quantity, branch, price, weight, weight type, or options).", {
            itemIndex
          });
        }
        if (candidates.length === 1) {
          updateField = candidates[0];
        }
      }
      if (!updateField) {
        throw new import_n8n_workflow.NodeOperationError(node, "Select the field to update. Salla applies only one field per request.", {
          itemIndex
        });
      }
      const resetKeys = ["quantity", "branch_id", "price", "weight", "weight_type", "options"];
      resetKeys.forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(body, key)) {
          delete body[key];
        }
      });
      const newBody = {};
      if (updateField === "quantity") {
        const quantity = coerceNumberValue(additionalFields.quantity, "Quantity", node, itemIndex, { min: 1 });
        if (quantity === void 0) {
          throw new import_n8n_workflow.NodeOperationError(node, "Quantity is required when Update Field is set to Quantity.", {
            itemIndex
          });
        }
        newBody.quantity = quantity;
      } else if (updateField === "branch_id") {
        const branchId = coerceNumberValue(additionalFields.branch_id, "Branch Id", node, itemIndex, { min: 1 });
        if (branchId === void 0) {
          throw new import_n8n_workflow.NodeOperationError(node, "Branch Id is required when Update Field is set to Branch Id.", {
            itemIndex
          });
        }
        newBody.branch_id = branchId;
      } else if (updateField === "price") {
        const price = coerceNumberValue(additionalFields.price, "Price", node, itemIndex, { allowFloat: true });
        if (price === void 0) {
          throw new import_n8n_workflow.NodeOperationError(node, "Price is required when Update Field is set to Price.", {
            itemIndex
          });
        }
        newBody.price = price;
      } else if (updateField === "weight") {
        const weight = coerceNumberValue(additionalFields.weight, "Weight", node, itemIndex, { allowFloat: true });
        if (weight === void 0) {
          throw new import_n8n_workflow.NodeOperationError(node, "Weight is required when Update Field is set to Weight.", {
            itemIndex
          });
        }
        newBody.weight = weight;
      } else if (updateField === "weight_type") {
        const weightType = normalizeStringValue(additionalFields.weight_type);
        if (!weightType) {
          throw new import_n8n_workflow.NodeOperationError(node, "Weight Type is required when Update Field is set to Weight Type.", {
            itemIndex
          });
        }
        newBody.weight_type = weightType;
      } else if (updateField === "options") {
        const optionsMode = additionalFields.optionsMode || (additionalFields.options ? "json" : "builder");
        let finalOptions = void 0;
        if (optionsMode === "builder") {
          finalOptions = normalizeOrderItemOptionsFromBuilder(additionalFields.optionsBuilder, node, itemIndex);
        } else if (optionsMode === "json" && Object.prototype.hasOwnProperty.call(additionalFields, "options")) {
          const param = {
            name: "options",
            displayName: "Options (JSON, advanced)"
          };
          finalOptions = coerceJsonValue(node, additionalFields.options, param, itemIndex);
        }
        if (finalOptions === void 0 || finalOptions === null || finalOptions.length === 0) {
          throw new import_n8n_workflow.NodeOperationError(node, "Options are required when Update Field is set to Options.", {
            itemIndex
          });
        }
        newBody.options = finalOptions;
      }
      Object.assign(body, newBody);
      return;
    }
    if (meta.operationKey === "marketing_specialOffers_createSpecialOffer") {
      const operationKey = "marketing_specialOffers_createSpecialOffer";
      const newBody = {};
      const name = node.getNodeParameter(`${operationKey}__body__name`, itemIndex);
      const appliedChannel = node.getNodeParameter(`${operationKey}__body__applied_channel`, itemIndex);
      const offerType = node.getNodeParameter(`${operationKey}__body__offer_type`, itemIndex);
      const appliedTo = node.getNodeParameter(`${operationKey}__body__applied_to`, itemIndex);
      const expiryDate = node.getNodeParameter(`${operationKey}__body__expiry_date`, itemIndex);
      newBody.name = name;
      newBody.applied_channel = appliedChannel;
      newBody.offer_type = offerType;
      newBody.applied_to = appliedTo;
      newBody.expiry_date = expiryDate;
      const message = getOptionalNodeParameter(node, `${operationKey}__body__message`, itemIndex, void 0);
      if (!isEmptyValue(message)) {
        newBody.message = message;
      }
      const startDate = getOptionalNodeParameter(node, `${operationKey}__body__start_date`, itemIndex, void 0);
      if (!isEmptyValue(startDate)) {
        newBody.start_date = startDate;
      }
      const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
      const optionalKeys = [
        "min_purchase_amount",
        "min_items_count",
        "min_items",
        "status",
        "applied_with_coupon",
        "show_price_after_discount",
        "show_discounts_table_message"
      ];
      optionalKeys.forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(additionalFields, key)) {
          const value = additionalFields[key];
          if (!isEmptyValue(value)) {
            newBody[key] = value;
          }
          if (typeof value === "boolean") {
            newBody[key] = value;
          }
        }
      });
      const normalizeStringArray = (val) => {
        if (!Array.isArray(val)) return void 0;
        const normalized = val.map((entry) => {
          if (entry === void 0 || entry === null) return "";
          return String(entry).trim();
        }).filter((entry) => entry !== "");
        return normalized.length > 0 ? normalized : void 0;
      };
      const buyGroup = additionalFields?.buyUi?.buy || {};
      const hasBuyValues = Object.values(buyGroup || {}).some((v) => !isEmptyValue(v));
      if (hasBuyValues) {
        const buy = {};
        if (!isEmptyValue(buyGroup.type)) buy.type = buyGroup.type;
        if (!isEmptyValue(buyGroup.quantity)) buy.quantity = buyGroup.quantity;
        if (!isEmptyValue(buyGroup.min_amount)) buy.min_amount = buyGroup.min_amount;
        if (!isEmptyValue(buyGroup.min_items)) buy.min_items = buyGroup.min_items;
        const buyProducts = normalizeStringArray(buyGroup.products);
        const buyCategories = normalizeStringArray(buyGroup.categories);
        if (buyProducts) buy.products = buyProducts;
        if (buyCategories) buy.categories = buyCategories;
        if (Object.keys(buy).length > 0) {
          newBody.buy = buy;
        }
      }
      const getGroup = additionalFields?.getUi?.get || {};
      const hasGetValues = Object.values(getGroup || {}).some((v) => !isEmptyValue(v));
      if (hasGetValues) {
        const get = {};
        if (!isEmptyValue(getGroup.type)) get.type = getGroup.type;
        if (!isEmptyValue(getGroup.discount_type)) get.discount_type = getGroup.discount_type;
        if (!isEmptyValue(getGroup.discount_amount)) get.discount_amount = getGroup.discount_amount;
        if (!isEmptyValue(getGroup.quantity)) get.quantity = getGroup.quantity;
        const getProducts = normalizeStringArray(getGroup.products);
        const getCategories = normalizeStringArray(getGroup.categories);
        if (getProducts) get.products = getProducts;
        if (getCategories) get.categories = getCategories;
        if (Object.keys(get).length > 0) {
          newBody.get = get;
        }
      }
      const discountsTable = [];
      const rows = additionalFields?.discountsTableUi?.rows;
      if (Array.isArray(rows)) {
        rows.forEach((row) => {
          if (!row) return;
          const entry = {};
          if (!isEmptyValue(row.quantity)) entry.quantity = row.quantity;
          if (!isEmptyValue(row.discount_amount)) entry.discount_amount = row.discount_amount;
          if (Object.keys(entry).length > 0) {
            discountsTable.push(entry);
          }
        });
      }
      if (discountsTable.length > 0) {
        newBody.discounts_table = discountsTable;
      }
      Object.keys(body).forEach((key) => delete body[key]);
      Object.assign(body, newBody);
      return;
    }
    if (meta.operationKey === ORDER_ITEMS_CREATE_ORDER_ITEM_OPERATION_KEY) {
      const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
      const optionsMode = additionalFields.optionsMode || (additionalFields.options ? "json" : "builder");
      let finalOptions = void 0;
      if (optionsMode === "builder") {
        finalOptions = normalizeOrderItemOptionsFromBuilder(additionalFields.optionsBuilder, node, itemIndex);
      } else if (optionsMode === "json" && Object.prototype.hasOwnProperty.call(additionalFields, "options")) {
        const param = {
          name: "options",
          displayName: "Options (JSON, advanced)"
        };
        finalOptions = coerceJsonValue(node, additionalFields.options, param, itemIndex);
      }
    if (finalOptions === void 0 || finalOptions === null || finalOptions.length === 0) {
      delete body.options;
    } else {
      body.options = finalOptions;
    }
      return;
    }
    if (meta.operationKey === "orders_invoice_createOrderInvoice") {
      if (Object.keys(body).length === 0) {
        const orderIdValue = node.getNodeParameter("orders_invoice_createOrderInvoice__path__order_id", itemIndex, void 0);
        const minimalPayload = {
          meta: {
            source: "n8n-salla-actions"
          }
        };
        if (orderIdValue !== void 0 && orderIdValue !== null && orderIdValue !== "") {
          minimalPayload.order_id = orderIdValue;
        }
        Object.assign(body, minimalPayload);
      }
      return;
    }
    if (meta.operationKey === PRODUCTS_OPTIONS_UPDATE_PRODUCT_OPTION_OPERATION_KEY) {
      const normalizedBody = buildUpdateProductOptionBody(node, meta, itemIndex);
      Object.keys(body).forEach((key) => {
        delete body[key];
      });
      Object.assign(body, normalizedBody);
      return;
    }
    if (meta.operationKey === PRODUCTS_OPTION_VALUES_UPDATE_PRODUCT_OPTION_VALUE_OPERATION_KEY) {
      const normalizedBody = buildUpdateOptionValueBody(node, meta, itemIndex);
      Object.keys(body).forEach((key) => {
        delete body[key];
      });
      Object.assign(body, normalizedBody);
      return;
    }
    if (meta.operationKey === PRODUCTS_VARIANTS_UPDATE_PRODUCT_VARIANT_OPERATION_KEY) {
      const quantities = buildVariantQuantities(node, meta, itemIndex);
      if (quantities && Array.isArray(quantities) && quantities.length > 0) {
        body.quantities = quantities;
        if (Object.prototype.hasOwnProperty.call(body, "stock_quantity")) {
          delete body.stock_quantity;
        }
      } else {
        const stockFieldName = `${meta.operationKey}__body__stock_quantity`;
        const stockQuantityRaw = getOptionalNodeParameter(node, stockFieldName, itemIndex, void 0);
        const stockQuantity = coerceNumberValue(stockQuantityRaw, "Stock Quantity", node, itemIndex);
        if (stockQuantity !== void 0) {
          body.stock_quantity = stockQuantity;
        } else if (Object.prototype.hasOwnProperty.call(body, "stock_quantity")) {
          delete body.stock_quantity;
        }
      }
      console.log("[SallaActions] UpdateProductVariant final body:", JSON.stringify(body));
      return;
    }
    if (meta.operationKey === PRODUCTS_DIGITAL_ATTACH_DIGITAL_CODE_OPERATION_KEY) {
      const normalizedBody = buildAttachDigitalCodesBody(node, meta, itemIndex);
      Object.keys(body).forEach((key) => {
        delete body[key];
      });
      Object.assign(body, normalizedBody);
      console.log("[SallaActions] AttachDigitalCode final body:", JSON.stringify(body));
      return;
    }
    if (meta.operationKey === PRODUCTS_INVENTORY_UPDATE_BULK_QUANTITIES_OPERATION_KEY) {
      const products = buildBulkQuantityProducts(node, itemIndex);
      Object.keys(body).forEach((key) => {
        delete body[key];
      });
      body.products = products;
      return;
    }
    if (meta.operationKey === "marketing_coupons_createCoupon") {
      const normalizeDateField = (fieldName) => {
        const rawFromBody = body[fieldName];
        const rawFromParam = getOptionalNodeParameter(node, `${meta.operationKey}__body__${fieldName}`, itemIndex, rawFromBody ?? "");
        if (rawFromParam === void 0 || rawFromParam === null || rawFromParam === "") {
          if (Object.prototype.hasOwnProperty.call(body, fieldName)) {
            delete body[fieldName];
          }
          return;
        }
        const normalized = normalizeToSallaDate(String(rawFromParam));
        if (normalized === "") {
          delete body[fieldName];
          return;
        }
        body[fieldName] = normalized;
      };
      normalizeDateField("start_date");
      normalizeDateField("expiry_date");
      const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
      const mapIdList = (collection, key) => {
        if (!collection || !Array.isArray(collection.item) || collection.item.length === 0) {
          return [];
        }
        return collection.item.map((entry) => entry?.[key]).filter((value) => typeof value === "number" && Number.isFinite(value) && value > 0);
      };
      const setIfAny = (targetKey, values) => {
        if (Array.isArray(values) && values.length > 0) {
          body[targetKey] = values;
        }
      };
      setIfAny("products_include", mapIdList(additionalFields.productsIncludeUi, "product_id"));
      setIfAny("products_exclude", mapIdList(additionalFields.productsExcludeUi, "product_id"));
      setIfAny("list_include_categories", mapIdList(additionalFields.listIncludeCategoriesUi, "category_id"));
      setIfAny("list_exclude_categories", mapIdList(additionalFields.listExcludeCategoriesUi, "category_id"));
      setIfAny("list_exclude_brands", mapIdList(additionalFields.listExcludeBrandsUi, "brand_id"));
      setIfAny("list_include_groups", mapIdList(additionalFields.listIncludeGroupsUi, "group_id"));
      setIfAny("list_exclude_groups", mapIdList(additionalFields.listExcludeGroupsUi, "group_id"));
      setIfAny("list_exclude_shipping", mapIdList(additionalFields.listExcludeShippingUi, "shipping_id"));
      const paymentMethodsUi = additionalFields.paymentMethodsUi;
      if (paymentMethodsUi?.item?.length) {
        const paymentMethods = paymentMethodsUi.item.map((entry) => typeof entry?.code === "string" ? entry.code.trim() : "").filter((code) => code !== "");
        if (paymentMethods.length) {
          body.payment_methods = paymentMethods;
        }
      }
      body.is_group = false;
      delete body.group_coupons_count;
      delete body.group_suffix;
      delete body.group_name;
      return;
    }
    if (meta.operationKey === "marketing_coupons_updateCoupon") {
      const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
      const mapIdList = (collection, key) => {
        if (!collection || !Array.isArray(collection.item) || collection.item.length === 0) {
          return [];
        }
        return collection.item.map((entry) => entry?.[key]).filter((value) => typeof value === "number" && Number.isFinite(value) && value > 0);
      };
      const setIfAny = (targetKey, values) => {
        if (Array.isArray(values) && values.length > 0) {
          body[targetKey] = values;
        }
      };
      setIfAny("products_include", mapIdList(additionalFields.productsIncludeUi, "product_id"));
      setIfAny("products_exclude", mapIdList(additionalFields.productsExcludeUi, "product_id"));
      setIfAny("list_include_categories", mapIdList(additionalFields.listIncludeCategoriesUi, "category_id"));
      setIfAny("list_exclude_categories", mapIdList(additionalFields.listExcludeCategoriesUi, "category_id"));
      setIfAny("list_exclude_brands", mapIdList(additionalFields.listExcludeBrandsUi, "brand_id"));
      setIfAny("list_include_groups", mapIdList(additionalFields.listIncludeGroupsUi, "group_id"));
      setIfAny("list_exclude_groups", mapIdList(additionalFields.listExcludeGroupsUi, "group_id"));
      setIfAny("list_exclude_shipping", mapIdList(additionalFields.listExcludeShippingUi, "shipping_id"));
      const paymentMethodsUi = additionalFields.paymentMethodsUi;
      if (paymentMethodsUi?.item?.length) {
        const paymentMethods = paymentMethodsUi.item.map((entry) => typeof entry?.code === "string" ? entry.code.trim() : "").filter((code) => code !== "");
        if (paymentMethods.length) {
          body.payment_methods = paymentMethods;
        }
      }
      return;
    }
    if (meta.operationKey === PRODUCTS_OPTIONS_CREATE_PRODUCT_OPTION_OPERATION_KEY) {
      const normalizedBody = buildCreateProductOptionBody(node, meta, itemIndex);
      Object.keys(body).forEach((key) => {
        delete body[key];
      });
      Object.assign(body, normalizedBody);
      return;
    }
    if (meta.operationKey === PRODUCTS_CORE_CREATE_PRODUCT_OPERATION_KEY) {
      mapProductAdditionalFields(node, meta, body, itemIndex);
      return;
    }
    if (meta.operationKey === "products_core_updateProduct" || meta.operationKey === "products_core_updateProductBySku") {
      mapProductAdditionalFields(node, meta, body, itemIndex);
      return;
    }
    return;
  }
  const groupIdValue = node.getNodeParameter(meta.customFields.groupIdName, itemIndex);
  const customersValue = node.getNodeParameter(meta.customFields.customersFieldName, itemIndex);
  const normalizedGroupId = normalizeGroupIdValue(groupIdValue, node, itemIndex);
  const normalizedCustomers = normalizeCustomersValue(customersValue, node, itemIndex);
  if (normalizedCustomers.length === 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "Customers list cannot be empty", {
      itemIndex
    });
  }
  body.group_id = normalizedGroupId;
  body.customers = normalizedCustomers;
}
function normalizeStringValue(value) {
  if (value === void 0 || value === null) {
    return void 0;
  }
  const trimmed = String(value).trim();
  return trimmed === "" ? void 0 : trimmed;
}
function coerceNumberValue(value, label, node, itemIndex, options = {}) {
  if (value === void 0 || value === null || value === "") {
    return void 0;
  }
  let numericValue;
  if (typeof value === "number") {
    numericValue = value;
  } else if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      return void 0;
    }
    numericValue = Number(trimmed);
  } else {
    numericValue = Number(value);
  }
  if (!Number.isFinite(numericValue)) {
    throw new import_n8n_workflow.NodeOperationError(node, `${label} must be a valid number`, {
      itemIndex
    });
  }
  const finalValue = options.allowFloat ? numericValue : Math.trunc(numericValue);
  if (options.min !== void 0 && finalValue < options.min) {
    throw new import_n8n_workflow.NodeOperationError(node, `${label} must be greater than or equal to ${options.min}`, {
      itemIndex
    });
  }
  return finalValue;
}
function normalizeStringArrayValue(value, label, node, itemIndex) {
  if (value === void 0 || value === null || value === "") {
    return void 0;
  }
  if (Array.isArray(value)) {
    const normalized = value.map((entry) => normalizeStringValue(entry)).filter((entry) => entry !== void 0);
    return normalized.length > 0 ? normalized : void 0;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      return void 0;
    }
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (!Array.isArray(parsed)) {
          throw new Error("Expected array");
        }
        const normalized = parsed.map((entry) => normalizeStringValue(entry)).filter((entry) => entry !== void 0);
        return normalized.length > 0 ? normalized : void 0;
      } catch (error) {
        throw new import_n8n_workflow.NodeOperationError(node, `${label} must be a valid JSON array of strings.`, {
          itemIndex
        });
      }
    }
    const normalized = trimmed.split(/[\n,]/).map((entry) => entry.trim()).filter((entry) => entry !== "");
    return normalized.length > 0 ? normalized : void 0;
  }
  throw new import_n8n_workflow.NodeOperationError(node, `${label} must be provided as text or a string array.`, {
    itemIndex
  });
}
function normalizeToSallaDate(value) {
  if (typeof value !== "string") {
    return value;
  }
  const trimmed = value.trim();
  if (trimmed === "") {
    return "";
  }
  if (/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}:\d{2})?$/.test(trimmed)) {
    return trimmed;
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    return trimmed;
  }
  const pad = (n) => String(n).padStart(2, "0");
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const mi = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}
function normalizeCreateOrderOptionValues(value, label, node, itemIndex) {
  if (value === void 0 || value === null || value === "") {
    return {
      values: void 0
    };
  }
  if (typeof value === "number") {
    return {
      values: [String(value)]
    };
  }
  if (Array.isArray(value)) {
    const normalized = value.map((entry) => {
      if (entry === void 0 || entry === null || entry === "") {
        return void 0;
      }
      const normalizedEntry = String(entry).trim();
      return normalizedEntry === "" ? void 0 : normalizedEntry;
    }).filter((entry) => entry !== void 0);
    return {
      values: normalized.length > 0 ? normalized : void 0
    };
  }
  if (typeof value === "string") {
    const normalized = normalizeStringArrayValue(value, label, node, itemIndex);
    return {
      values: normalized
    };
  }
  return {
    errorType: typeof value
  };
}
function normalizeCreateOrderCourierId(value) {
  if (value === void 0 || value === null) {
    return void 0;
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? void 0 : trimmed;
  }
  return void 0;
}
function normalizeCreateOrderPostalCode(value) {
  if (value === void 0 || value === null || value === "") {
    return void 0;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : void 0;
  }
  const stringified = String(value).trim();
  return stringified === "" ? void 0 : stringified;
}
function pruneEmptyValues(value) {
  if (value === void 0 || value === null) {
    return void 0;
  }
  if (Array.isArray(value)) {
    const pruned = value.map((entry) => pruneEmptyValues(entry)).filter((entry) => entry !== void 0);
    return pruned.length > 0 ? pruned : void 0;
  }
  if (typeof value === "object") {
    const result = {};
    Object.entries(value).forEach(([key, val]) => {
      const normalized = pruneEmptyValues(val);
      if (normalized !== void 0) {
        result[key] = normalized;
      }
    });
    return Object.keys(result).length > 0 ? result : void 0;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? void 0 : trimmed;
  }
  return value;
}
function parseUpdateOrderJsonObject(value, label, node, itemIndex) {
  if (value === void 0 || value === null || value === "") {
    return void 0;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      return void 0;
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed === null || typeof parsed !== "object") {
        throw new Error("Expected object");
      }
      return parsed;
    } catch (error) {
      throw new import_n8n_workflow.NodeOperationError(node, `${label} must be a valid JSON object.`, {
        itemIndex
      });
    }
  }
  if (typeof value === "object") {
    return {
      ...value
    };
  }
  throw new import_n8n_workflow.NodeOperationError(node, `${label} must be provided as text or an object.`, {
    itemIndex
  });
}
function normalizeUpdateOrderEmployees(value, node, itemIndex) {
  if (value === void 0 || value === null || value === "") {
    return void 0;
  }
  let entries = [];
  if (Array.isArray(value)) {
    entries = value;
  } else if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      return void 0;
    }
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (!Array.isArray(parsed)) {
          throw new Error("Expected array");
        }
        entries = parsed;
      } catch (error) {
        throw new import_n8n_workflow.NodeOperationError(node, "Employees must be a comma/newline list or JSON array of IDs.", {
          itemIndex
        });
      }
    } else {
      entries = trimmed.split(/[\n,]/).map((entry) => entry.trim()).filter((entry) => entry !== "");
    }
  } else {
    entries = [value];
  }
  const normalized = [];
  const seen = new Set();
  entries.forEach((entry) => {
    const employeeId = coerceNumberValue(entry, "Employee ID", node, itemIndex, { min: 1 });
    if (employeeId !== void 0) {
      const finalId = Math.trunc(employeeId);
      if (!seen.has(finalId)) {
        seen.add(finalId);
        normalized.push(finalId);
      }
    }
  });
  return normalized.length > 0 ? normalized : void 0;
}
function normalizeOrderItemOptionsFromBuilder(builderValue, node, itemIndex) {
  if (!builderValue || typeof builderValue !== "object") {
    return void 0;
  }
  const options = builderValue.option || [];
  if (!Array.isArray(options)) {
    return void 0;
  }
  const normalized = options.map((entry, optionIndex) => {
    const optionId = coerceNumberValue(entry?.optionId, "Option ID", node, itemIndex, { min: 1 });
    if (optionId === void 0) {
      return null;
    }
    let valuesArray;
    if (Array.isArray(entry?.values)) {
      valuesArray = entry.values.map((v) => normalizeStringValue(v)).filter((v) => v !== void 0);
    } else if (typeof entry?.values === "number") {
      const normalizedValue = normalizeStringValue(entry.values);
      valuesArray = normalizedValue ? [normalizedValue] : [];
    } else if (typeof entry?.values === "string") {
      valuesArray = normalizeStringArrayValue(entry.values, "Option values", node, itemIndex);
    }
    if (!valuesArray || valuesArray.length === 0) {
      throw new import_n8n_workflow.NodeOperationError(node, `Option ${optionIndex + 1}: please provide at least one value.`, {
        itemIndex
      });
    }
    return {
      id: optionId,
      value: valuesArray
    };
  }).filter((entry) => entry !== null);
  return normalized.length > 0 ? normalized : void 0;
}
function getOptionalNodeParameter(node, parameterName, itemIndex, defaultValue, options = {}) {
  try {
    return node.getNodeParameter(parameterName, itemIndex, defaultValue, options);
  } catch (error) {
    const message = typeof (error?.message) === "string" ? error.message : error?.description;
    if (typeof message === "string" && (message.includes("Could not find property") || message.includes("Could not get parameter"))) {
      return defaultValue;
    }
    throw error;
  }
}
function resolveOrderReservationsDateFilters(node, itemIndex) {
  const advancedStartField = `${ORDER_RESERVATIONS_LIST_OPERATION_KEY}__query__start`;
  const advancedEndField = `${ORDER_RESERVATIONS_LIST_OPERATION_KEY}__query__end`;
  let dateInputMode = getOptionalNodeParameter(node, ORDER_RESERVATIONS_DATE_MODE_PARAM, itemIndex, "simple");
  const startSimpleRaw = getOptionalNodeParameter(node, ORDER_RESERVATIONS_START_SIMPLE_PARAM, itemIndex, "", { extractValue: true });
  const endSimpleRaw = getOptionalNodeParameter(node, ORDER_RESERVATIONS_END_SIMPLE_PARAM, itemIndex, "", { extractValue: true });
  const startSimple = normalizeStringValue(startSimpleRaw);
  const endSimple = normalizeStringValue(endSimpleRaw);
  let startAdvanced = normalizeStringValue(getOptionalNodeParameter(node, advancedStartField, itemIndex, ""));
  let endAdvanced = normalizeStringValue(getOptionalNodeParameter(node, advancedEndField, itemIndex, ""));
  const rawParameters = node.getNode()?.parameters ?? {};
  const maybeEvaluateRawValue = (rawValue) => {
    if (rawValue === void 0) {
      return void 0;
    }
    if (typeof rawValue === "string" && rawValue.trim().startsWith("=") && typeof node.evaluateExpression === "function") {
      return node.evaluateExpression(rawValue, itemIndex);
    }
    return rawValue;
  };
  if (!startAdvanced) {
    const evaluatedRawStart = maybeEvaluateRawValue(rawParameters[advancedStartField]);
    startAdvanced = normalizeStringValue(evaluatedRawStart);
  }
  if (!endAdvanced) {
    const evaluatedRawEnd = maybeEvaluateRawValue(rawParameters[advancedEndField]);
    endAdvanced = normalizeStringValue(evaluatedRawEnd);
  }
  const hasSimpleValues = Boolean(startSimple || endSimple);
  const hasAdvancedValues = Boolean(startAdvanced || endAdvanced);
  if (dateInputMode === "simple" && !hasSimpleValues && hasAdvancedValues) {
    dateInputMode = "advanced";
  }
  if (dateInputMode !== "simple" && dateInputMode !== "advanced") {
    dateInputMode = "advanced";
  }
  const resolvedStart = dateInputMode === "advanced" ? startAdvanced : startSimple;
  const resolvedEnd = dateInputMode === "advanced" ? endAdvanced : endSimple;
  if (!resolvedStart) {
    throw new import_n8n_workflow.NodeOperationError(node.getNode(), "Start date/time is required for List Order Reservations.", {
      itemIndex
    });
  }
  if (!resolvedEnd) {
    throw new import_n8n_workflow.NodeOperationError(node.getNode(), "End date/time is required for List Order Reservations.", {
      itemIndex
    });
  }
  return {
    start: resolvedStart,
    end: resolvedEnd
  };
}
function normalizeUpdateOrderCustomer(rawCustomer, node, itemIndex) {
  const customer = parseUpdateOrderJsonObject(rawCustomer, "Customer", node, itemIndex);
  if (!customer) {
    return void 0;
  }
  const parsedCustomer = {
    ...customer
  };
  const provideById = Boolean(parsedCustomer.provideById);
  delete parsedCustomer.provideById;
  if (provideById) {
    const customerId = coerceNumberValue(parsedCustomer.id, "Customer ID", node, itemIndex, { min: 1 });
    if (customerId === void 0) {
      throw new import_n8n_workflow.NodeOperationError(node, "Customer ID is required when Provide Customer by ID is enabled.", {
        itemIndex
      });
    }
    return { id: customerId };
  }
  const id = coerceNumberValue(parsedCustomer.id, "Customer ID", node, itemIndex, { min: 1 });
  const mobile = normalizeStringValue(parsedCustomer.mobile);
  const name = normalizeStringValue(parsedCustomer.name);
  const email = normalizeStringValue(parsedCustomer.email);
  const merged = pruneEmptyValues({
    ...parsedCustomer,
    id: id ?? parsedCustomer.id,
    mobile,
    name,
    email
  });
  return merged && Object.keys(merged).length > 0 ? merged : void 0;
}
function normalizeUpdateOrderReceiver(rawReceiver, node, itemIndex) {
  const receiver = parseUpdateOrderJsonObject(rawReceiver, "Receiver", node, itemIndex);
  if (!receiver) {
    return void 0;
  }
  const normalized = pruneEmptyValues(receiver);
  return normalized && Object.keys(normalized).length > 0 ? normalized : void 0;
}
function normalizeUpdateOrderGeoCoordinates(rawGeo, node, itemIndex) {
  if (rawGeo === void 0 || rawGeo === null) {
    return void 0;
  }
  const geo = typeof rawGeo === "string" ? parseUpdateOrderJsonObject(rawGeo, "Geo coordinates", node, itemIndex) : rawGeo;
  if (!geo || typeof geo !== "object") {
    return void 0;
  }
  const lat = coerceNumberValue(geo.lat, "Latitude", node, itemIndex, { allowFloat: true });
  const lng = coerceNumberValue(geo.lng, "Longitude", node, itemIndex, { allowFloat: true });
  const normalized = pruneEmptyValues({
    ...geo,
    lat,
    lng
  });
  return normalized && Object.keys(normalized).length > 0 ? normalized : void 0;
}
function normalizeUpdateOrderShippingCost(rawShippingCost, node, itemIndex) {
  if (rawShippingCost === void 0 || rawShippingCost === null || rawShippingCost === "") {
    return void 0;
  }
  const shippingCost = typeof rawShippingCost === "string" ? parseUpdateOrderJsonObject(rawShippingCost, "Shipping cost", node, itemIndex) : rawShippingCost;
  if (!shippingCost || typeof shippingCost !== "object") {
    return void 0;
  }
  const amount = coerceNumberValue(shippingCost.amount, "Shipping cost amount", node, itemIndex, { allowFloat: true });
  if (amount === void 0) {
    return void 0;
  }
  return amount;
}
function normalizeUpdateOrderShipTo(rawShipTo, node, itemIndex) {
  const shipTo = parseUpdateOrderJsonObject(rawShipTo, "Ship To", node, itemIndex);
  if (!shipTo) {
    return void 0;
  }
  const country = coerceNumberValue(shipTo.country, "Country ID", node, itemIndex);
  const city = coerceNumberValue(shipTo.city, "City ID", node, itemIndex);
  const district = coerceNumberValue(shipTo.district, "District ID", node, itemIndex);
  const postalCode = normalizeCreateOrderPostalCode(shipTo.postal_code);
  const geoCoordinates = normalizeUpdateOrderGeoCoordinates(shipTo.geo_coordinates, node, itemIndex);
  const normalized = pruneEmptyValues({
    ...shipTo,
    country,
    city,
    district,
    postal_code: postalCode,
    geo_coordinates: geoCoordinates
  });
  return normalized && Object.keys(normalized).length > 0 ? normalized : void 0;
}
function normalizeUpdateOrderPayment(rawPayment, node, itemIndex) {
  const payment = parseUpdateOrderJsonObject(rawPayment, "Payment", node, itemIndex);
  if (!payment) {
    return void 0;
  }
  const status = normalizeStringValue(payment.status);
  const method = normalizeStringValue(payment.method);
  const storeBankId = coerceNumberValue(payment.store_bank_id, "Store Bank ID", node, itemIndex, { min: 1 });
  const receiptImagePath = normalizeStringValue(payment.receipt_image_path);
  const acceptedMethods = normalizeStringArrayValue(payment.accepted_methods, "Accepted Methods", node, itemIndex);
  const cashOnDelivery = payment.cash_on_delivery ? parseUpdateOrderJsonObject(payment.cash_on_delivery, "Cash on Delivery", node, itemIndex) : void 0;
  const codAmount = coerceNumberValue(cashOnDelivery?.amount, "Cash on Delivery Amount", node, itemIndex, {
    allowFloat: true
  });
  const codCurrency = normalizeStringValue(cashOnDelivery?.currency);
  const normalized = pruneEmptyValues({
    ...payment,
    status,
    method,
    store_bank_id: storeBankId ?? payment.store_bank_id,
    receipt_image_path: receiptImagePath ?? payment.receipt_image_path,
    accepted_methods: acceptedMethods ?? payment.accepted_methods,
    cash_on_delivery: pruneEmptyValues({
      ...cashOnDelivery,
      amount: codAmount ?? cashOnDelivery?.amount,
      currency: codCurrency ?? cashOnDelivery?.currency
    })
  });
  return normalized && Object.keys(normalized).length > 0 ? normalized : void 0;
}
function normalizeUpdateOrderDelivery(additionalFields, node, itemIndex) {
  const deliveryInput = typeof additionalFields.delivery === "object" && additionalFields.delivery !== null ? additionalFields.delivery : {};
  const rawDeliveryMethod = normalizeStringValue(deliveryInput.delivery_method ?? additionalFields.delivery_method);
  const deliveryMethod = rawDeliveryMethod === "null" ? void 0 : rawDeliveryMethod;
  const branchId = coerceNumberValue(deliveryInput.branch_id ?? additionalFields.branch_id, "Branch ID", node, itemIndex);
  const courierId = normalizeCreateOrderCourierId(deliveryInput.courier_id ?? additionalFields.courier_id);
  const shipTo = normalizeUpdateOrderShipTo(deliveryInput.ship_to ?? additionalFields.ship_to, node, itemIndex);
  const shippingCost = normalizeUpdateOrderShippingCost(deliveryInput.shipping_cost ?? additionalFields.shipping_cost, node, itemIndex);
  const normalized = pruneEmptyValues({
    delivery_method: deliveryMethod,
    branch_id: branchId,
    courier_id: courierId,
    ship_to: shipTo,
    shipping_cost: shippingCost
  });
  if (deliveryMethod === "shipping" && shipTo && !shippingCost) {
    throw new import_n8n_workflow.NodeOperationError(node, "Salla requires shipping_cost when updating shipping. Please set Shipping Cost amount and currency.", {
      itemIndex
    });
  }
  return normalized && Object.keys(normalized).length > 0 ? normalized : void 0;
}
function buildUpdateOrderPayload(node, meta, itemIndex) {
  const fields = meta.updateOrderCustomFields;
  const additionalFields = fields?.additionalFieldsName ? node.getNodeParameter(fields.additionalFieldsName, itemIndex, {}) : {};
  const receiver = normalizeUpdateOrderReceiver(additionalFields.receiver, node, itemIndex);
  const payment = normalizeUpdateOrderPayment(additionalFields.payment, node, itemIndex);
  const couponCode = normalizeStringValue(additionalFields.coupon_code);
  const employees = normalizeUpdateOrderEmployees(additionalFields.employees, node, itemIndex);
  const delivery = normalizeUpdateOrderDelivery(additionalFields, node, itemIndex);
  const sections = [];
  if (receiver) {
    sections.push({
      key: "receiver",
      payload: { receiver }
    });
  }
  if (delivery && Object.keys(delivery).length > 0) {
    sections.push({
      key: "shipping",
      payload: pruneEmptyValues({
        delivery_method: delivery.delivery_method,
        branch_id: delivery.branch_id,
        courier_id: delivery.courier_id,
        ship_to: delivery.ship_to,
        shipping_cost: delivery.shipping_cost
      })
    });
  }
  if (payment) {
    sections.push({
      key: "payment",
      payload: { payment }
    });
  }
  if (couponCode) {
    sections.push({
      key: "coupon",
      payload: { coupon_code: couponCode }
    });
  }
  if (employees && employees.length > 0) {
    sections.push({
      key: "employees",
      payload: { employees }
    });
  }
  if (sections.length === 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "Select at least one field to update.", {
      itemIndex
    });
  }
  if (sections.length > 1) {
    throw new import_n8n_workflow.NodeOperationError(node, "Salla Update Order: Salla API supports updating one section per request (Receiver, Shipping, Payment, Coupon, Employees). Please use separate Update Order nodes for each section you want to change.", {
      itemIndex
    });
  }
  return sections[0].payload;
}
function buildCreateOrderCustomer(node, fields, itemIndex) {
  if (!fields?.customerFieldName) {
    return void 0;
  }
  const rawCustomer = node.getNodeParameter(fields.customerFieldName, itemIndex, {});
  const provideById = Boolean(rawCustomer?.provideById);
  if (provideById) {
    const customerId = coerceNumberValue(rawCustomer?.id, "Customer ID", node, itemIndex, { min: 1 });
    if (customerId === void 0) {
      throw new import_n8n_workflow.NodeOperationError(node, "Customer ID is required when Provide Customer by ID is enabled.", {
        itemIndex
      });
    }
    return { id: customerId };
  }
  const mobile = normalizeStringValue(rawCustomer?.mobile);
  const name = normalizeStringValue(rawCustomer?.name);
  if (!mobile) {
    throw new import_n8n_workflow.NodeOperationError(node, "Customer mobile number is required when no customer ID is supplied.", {
      itemIndex
    });
  }
  if (!name) {
    throw new import_n8n_workflow.NodeOperationError(node, "Customer name is required when no customer ID is supplied.", {
      itemIndex
    });
  }
  const email = normalizeStringValue(rawCustomer?.email);
  const customer = {
    mobile,
    name
  };
  if (email) {
    customer.email = email;
  }
  return customer;
}
function buildCreateOrderPayment(node, fields, itemIndex) {
  if (!fields?.paymentFieldName) {
    return void 0;
  }
  const paymentInput = node.getNodeParameter(fields.paymentFieldName, itemIndex, {});
  const status = normalizeStringValue(paymentInput?.status);
  if (!status || !CREATE_ORDER_PAYMENT_STATUSES.has(status)) {
    throw new import_n8n_workflow.NodeOperationError(node, "Payment status must be either paid or pending_payment.", {
      itemIndex
    });
  }
  const paymentPayload = {
    status
  };
  if (status === "paid") {
    const method = normalizeStringValue(paymentInput?.method);
    if (!method || !CREATE_ORDER_PAYMENT_METHODS.has(method)) {
      throw new import_n8n_workflow.NodeOperationError(node, "Payment method is required when status is paid.", {
        itemIndex
      });
    }
    paymentPayload.method = method;
    if (method === "bank") {
      const storeBankId = coerceNumberValue(paymentInput?.store_bank_id, "Store Bank ID", node, itemIndex, { min: 1 });
      if (storeBankId === void 0) {
        throw new import_n8n_workflow.NodeOperationError(node, "payment.store_bank_id is required when payment.method = bank", {
          itemIndex
        });
      }
      const receiptPath = normalizeStringValue(paymentInput?.receipt_image_path);
      if (!receiptPath) {
        throw new import_n8n_workflow.NodeOperationError(node, "payment.receipt_image_path is required when payment.method = bank", {
          itemIndex
        });
      }
      paymentPayload.store_bank_id = storeBankId;
      paymentPayload.receipt_image_path = receiptPath;
    } else if (method === "cod") {
      const codInput = paymentInput?.cash_on_delivery || {};
      const amount = coerceNumberValue(codInput?.amount, "Cash on delivery amount", node, itemIndex, {
        min: 0,
        allowFloat: true
      });
      const currency = normalizeStringValue(codInput?.currency);
      const codPayload = {};
      if (amount !== void 0) {
        codPayload.amount = amount;
      }
      if (currency) {
        codPayload.currency = currency;
      }
      if (Object.keys(codPayload).length > 0) {
        paymentPayload.cash_on_delivery = codPayload;
      }
    }
  } else {
    const accepted = Array.isArray(paymentInput?.accepted_methods) ? paymentInput.accepted_methods : [];
    const normalized = [];
    const seen = /* @__PURE__ */ new Set();
    accepted.forEach((entry) => {
      const method = normalizeStringValue(entry);
      if (!method) {
        return;
      }
      if (!CREATE_ORDER_PAYMENT_METHODS.has(method)) {
        throw new import_n8n_workflow.NodeOperationError(node, `Unsupported accepted payment method: ${method}`, {
          itemIndex
        });
      }
      if (!seen.has(method)) {
        seen.add(method);
        normalized.push(method);
      }
    });
    if (normalized.length === 0) {
      throw new import_n8n_workflow.NodeOperationError(node, "Accepted payment methods must include at least one entry when the status is pending_payment.", {
        itemIndex
      });
    }
    paymentPayload.accepted_methods = normalized;
  }
  return paymentPayload;
}
function buildCreateOrderProducts(node, fields, itemIndex) {
  if (!fields?.productsItemsFieldName) {
    return [];
  }
  const rawProducts = node.getNodeParameter(fields.productsItemsFieldName, itemIndex, []);
  if (!Array.isArray(rawProducts) || rawProducts.length === 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "At least one product is required to create an order.", {
      itemIndex
    });
  }
  return rawProducts.map((productInput, productIndex) => {
    const identifierType = normalizeStringValue(productInput?.identifier_type);
    if (!identifierType || !CREATE_ORDER_PRODUCT_IDENTIFIER_TYPES.has(identifierType)) {
      throw new import_n8n_workflow.NodeOperationError(node, `Products[${productIndex + 1}] identifier type must be either id or sku.`, {
        itemIndex
      });
    }
    const quantity = coerceNumberValue(productInput?.quantity, `Products[${productIndex + 1}] quantity`, node, itemIndex, { min: 1 });
    if (quantity === void 0) {
      throw new import_n8n_workflow.NodeOperationError(node, `Products[${productIndex + 1}] quantity is required.`, {
        itemIndex
      });
    }
    const productPayload = {
      identifier_type: identifierType,
      quantity
    };
    if (identifierType === "id") {
      const identifier = coerceNumberValue(productInput?.identifier, `Products[${productIndex + 1}] identifier`, node, itemIndex, { min: 1 });
      if (identifier === void 0) {
        throw new import_n8n_workflow.NodeOperationError(node, `Products[${productIndex + 1}] identifier is required when identifier type is id.`, {
          itemIndex
        });
      }
      productPayload.identifier = identifier;
    } else {
      const identifier = normalizeStringValue(productInput?.identifier);
      if (!identifier) {
        throw new import_n8n_workflow.NodeOperationError(node, `Products[${productIndex + 1}] identifier is required when identifier type is sku.`, {
          itemIndex
        });
      }
      productPayload.identifier = identifier;
    }
    const donatingAmount = coerceNumberValue(productInput?.donating_amount, `Products[${productIndex + 1}] donating amount`, node, itemIndex, {
      min: 0
    });
    if (donatingAmount !== void 0) {
      productPayload.donating_amount = donatingAmount;
    }
    const optionEntries = productInput?.options?.option ?? [];
    if (Array.isArray(optionEntries) && optionEntries.length > 0) {
      const normalizedOptions = [];
      optionEntries.forEach((optionEntry, optionIndex) => {
        const optionPayload = {};
        const optionId = coerceNumberValue(optionEntry?.id, `Products[${productIndex + 1}] options[${optionIndex + 1}] id`, node, itemIndex, {
          min: 1
        });
        if (optionId !== void 0) {
          optionPayload.id = optionId;
        }
        const valueLabel = `Products[${productIndex + 1}] options[${optionIndex + 1}] values`;
        const optionValues = normalizeCreateOrderOptionValues(optionEntry?.value, valueLabel, node, itemIndex);
        if (optionValues.errorType) {
          const fieldPath = `products[${productIndex}].options[${optionIndex}].value`;
          const optionError = new import_n8n_workflow.NodeOperationError(node, `Products[${productIndex + 1}] options[${optionIndex + 1}] value must be provided as text, a number, or an array of text entries (for example: [\"123\"]). Received type ${optionValues.errorType}.`, {
            itemIndex
          });
          optionError.createOrderFieldPath = fieldPath;
          optionError.createOrderGotType = optionValues.errorType;
          throw optionError;
        }
        if (optionValues.values !== void 0) {
          optionPayload.value = optionValues.values;
        }
        if (Object.keys(optionPayload).length > 0) {
          normalizedOptions.push(optionPayload);
        }
      });
      if (normalizedOptions.length > 0) {
        productPayload.options = normalizedOptions;
      }
    }
    return productPayload;
  });
}
function buildCreateOrderShipTo(rawShipTo, node, itemIndex) {
  if (!rawShipTo || typeof rawShipTo !== "object") {
    return void 0;
  }
  const hasShipToValues = Object.values(rawShipTo).some((value) => {
    if (value === void 0 || value === null) {
      return false;
    }
    if (typeof value === "object") {
      return Object.keys(value).length > 0;
    }
    if (typeof value === "string") {
      return value.trim() !== "";
    }
    return true;
  });
  if (!hasShipToValues) {
    return void 0;
  }
  const country = coerceNumberValue(rawShipTo?.country, "Ship to country ID", node, itemIndex, { min: 1 });
  if (country === void 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "Country ID is required when delivery method is shipping.", {
      itemIndex
    });
  }
  const city = coerceNumberValue(rawShipTo?.city, "Ship to city ID", node, itemIndex, { min: 1 });
  if (city === void 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "City ID is required when delivery method is shipping.", {
      itemIndex
    });
  }
  const district = coerceNumberValue(rawShipTo?.district, "Ship to district ID", node, itemIndex, { min: 1 });
  if (district === void 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "District ID is required when delivery method is shipping.", {
      itemIndex
    });
  }
  const street = normalizeStringValue(rawShipTo?.street_number);
  if (!street) {
    throw new import_n8n_workflow.NodeOperationError(node, "Street is required when delivery method is shipping.", {
      itemIndex
    });
  }
  const shipTo = {
    country,
    city,
    district,
    block: normalizeStringValue(rawShipTo?.block),
    street_number: street,
    address_line: normalizeStringValue(rawShipTo?.address_line)
  };
  const postalCode = normalizeCreateOrderPostalCode(rawShipTo?.postal_code);
  if (postalCode !== void 0) {
    shipTo.postal_code = postalCode;
  }
  const geoInput = rawShipTo?.geo_coordinates || {};
  const lat = coerceNumberValue(geoInput?.lat, "Ship to latitude", node, itemIndex, {
    allowFloat: true
  });
  const lang = coerceNumberValue(geoInput?.lang, "Ship to longitude", node, itemIndex, {
    allowFloat: true
  });
  if (lat !== void 0 && lang !== void 0) {
    shipTo.geo_coordinates = {
      lat,
      lang
    };
  }
  return pruneEmptyValues(shipTo);
}
function buildCreateOrderDelivery(node, fields, itemIndex) {
  if (!fields?.deliveryFieldName) {
    return {};
  }
  const deliveryInput = node.getNodeParameter(fields.deliveryFieldName, itemIndex, {});
  if (!deliveryInput || typeof deliveryInput !== "object") {
    return {};
  }
  let deliveryMethod = normalizeStringValue(deliveryInput?.delivery_method);
  if (deliveryMethod && !CREATE_ORDER_DELIVERY_METHODS.has(deliveryMethod)) {
    throw new import_n8n_workflow.NodeOperationError(node, "Delivery method must be pickup, shipping, or null.", {
      itemIndex
    });
  }
  if (deliveryMethod === "null") {
    // Treat the UI "Null (not specified)" option as omitting delivery_method for digital products.
    deliveryMethod = void 0;
  }
  const branchId = coerceNumberValue(deliveryInput?.branch_id, "Branch ID", node, itemIndex, { min: 1 });
  const courierId = normalizeCreateOrderCourierId(deliveryInput?.courier_id);
  const shipTo = buildCreateOrderShipTo(deliveryInput?.ship_to, node, itemIndex);
  if (deliveryMethod === "pickup" && branchId === void 0) {
    throw new import_n8n_workflow.NodeOperationError(node, "Branch ID is required when delivery method is pickup.", {
      itemIndex
    });
  }
  if (deliveryMethod === "shipping") {
    if (!courierId) {
      throw new import_n8n_workflow.NodeOperationError(node, "Courier ID is required when delivery method is shipping.", {
        itemIndex
      });
    }
    if (!shipTo) {
      throw new import_n8n_workflow.NodeOperationError(node, "Ship to details are required when delivery method is shipping.", {
        itemIndex
      });
    }
  }
  return {
    delivery_method: deliveryMethod,
    branch_id: branchId,
    courier_id: courierId,
    ship_to: shipTo
  };
}
function buildCreateOrderReceiver(node, fields, itemIndex) {
  if (!fields?.receiverFieldName) {
    return void 0;
  }
  const receiverInput = node.getNodeParameter(fields.receiverFieldName, itemIndex, {});
  if (!receiverInput || typeof receiverInput !== "object") {
    return void 0;
  }
  const receiver = {
    name: normalizeStringValue(receiverInput?.name),
    country: normalizeStringValue(receiverInput?.country),
    phone: normalizeStringValue(receiverInput?.phone),
    email: normalizeStringValue(receiverInput?.email),
    notify: typeof receiverInput?.notify === "boolean" ? receiverInput.notify : void 0,
    country_code: normalizeStringValue(receiverInput?.country_code)
  };
  return pruneEmptyValues(receiver);
}
function buildCreateOrderPayload(node, meta, itemIndex) {
  if (!meta.createOrderCustomFields) {
    throw new import_n8n_workflow.NodeOperationError(node, "Create Order fields metadata is missing.", {
      itemIndex
    });
  }
  const fields = meta.createOrderCustomFields;
  const resolved = {
    customer: void 0,
    payment: void 0,
    products: void 0,
    delivery: void 0,
    receiver: void 0
  };
  let normalizedPayload = {};
  try {
    resolved.customer = buildCreateOrderCustomer(node, fields, itemIndex);
    if (!resolved.customer) {
      throw new import_n8n_workflow.NodeOperationError(node, "Customer details are required to create an order.", {
        itemIndex
      });
    }
    resolved.payment = buildCreateOrderPayment(node, fields, itemIndex);
    if (!resolved.payment) {
      throw new import_n8n_workflow.NodeOperationError(node, "Payment details are required to create an order.", {
        itemIndex
      });
    }
    resolved.products = buildCreateOrderProducts(node, fields, itemIndex);
    if (!resolved.products || resolved.products.length === 0) {
      throw new import_n8n_workflow.NodeOperationError(node, "Products array cannot be empty.", {
        itemIndex
      });
    }
    resolved.delivery = buildCreateOrderDelivery(node, fields, itemIndex);
    resolved.receiver = buildCreateOrderReceiver(node, fields, itemIndex);
    const couponCodeRaw = fields.couponCodeFieldName ? node.getNodeParameter(fields.couponCodeFieldName, itemIndex, "") : "";
    const couponCode = normalizeStringValue(couponCodeRaw);
    const delivery = resolved.delivery || {};
    normalizedPayload = pruneEmptyValues({
      customer: resolved.customer,
      payment: resolved.payment,
      products: resolved.products,
      delivery_method: delivery?.delivery_method,
      branch_id: delivery?.branch_id,
      courier_id: delivery?.courier_id,
      ship_to: delivery?.ship_to,
      coupon_code: couponCode,
      receiver: resolved.receiver
    }) ?? {};
  } catch (error) {
    attachCreateOrderResolvedSnapshot(error, resolved);
    throw error;
  }
  return {
    payload: normalizedPayload,
    resolved
  };
}
function attachCreateOrderResolvedSnapshot(error, resolved, normalizedPayload) {
  if (!error || typeof error !== "object") {
    return;
  }
  if (resolved !== void 0 && error.createOrderResolved === void 0) {
    error.createOrderResolved = resolved;
  }
  if (normalizedPayload !== void 0 && error.createOrderNormalized === void 0) {
    error.createOrderNormalized = normalizedPayload;
  }
}
function buildCreateOrderDebugErrorDetails(error) {
  if (!error || typeof error !== "object") {
    return {
      message: "Unknown create order validation error",
      fieldPath: null,
      gotType: null
    };
  }
  return {
    message: typeof error.message === "string" ? error.message : "Unknown create order validation error",
    fieldPath: typeof error.createOrderFieldPath === "string" ? error.createOrderFieldPath : null,
    gotType: typeof error.createOrderGotType === "string" ? error.createOrderGotType : null
  };
}
function safeStringify(payload) {
  const seen = /* @__PURE__ */ new WeakSet();
  return JSON.stringify(
    payload,
    (key, value) => {
      if (typeof value === "object" && value !== null) {
        if (seen.has(value)) {
          return "[Circular]";
        }
        seen.add(value);
      }
      if (typeof value === "function") {
        return `[Function ${value.name || "anonymous"}]`;
      }
      if (value instanceof Error) {
        return { name: value.name, message: value.message, stack: value.stack };
      }
      return value;
    },
    2
  );
}
function writeDebugFile(filePath, payload) {
  try {
    import_fs.writeFileSync(filePath, safeStringify(payload));
  } catch (error) {
    import_n8n_workflow.LoggerProxy.debug(`Failed to write debug file ${filePath}: ${error.message}`);
  }
}
function buildRequest(node, meta, itemIndex) {
  let path = meta.backendPath;
  const query = {};
  const body = {};
  meta.pathParams.forEach((param) => {
    const value = node.getNodeParameter(param.uiName, itemIndex);
    if (isEmptyValue(value)) {
      throw new import_n8n_workflow.NodeOperationError(node, `Missing value for ${param.displayName || param.name}`, {
        itemIndex
      });
    }
    path = path.replace(`{${param.name}}`, encodeURIComponent(String(value)));
  });
  if (/{[^}]+}/.test(path)) {
    throw new import_n8n_workflow.NodeOperationError(node, "Not all path parameters were supplied.", {
      itemIndex
    });
  }
  if (meta.operationKey === ORDER_RESERVATIONS_LIST_OPERATION_KEY) {
    const resolved = resolveOrderReservationsDateFilters(node, itemIndex);
    query.start = resolved.start;
    query.end = resolved.end;
  } else {
    meta.requiredQueryParams.forEach((param) => {
      const value = node.getNodeParameter(param.uiName, itemIndex);
      if (isEmptyValue(value)) {
        throw new import_n8n_workflow.NodeOperationError(node, `Missing value for ${param.displayName || param.name}`, {
          itemIndex
        });
      }
      query[param.name] = value;
    });
  }
  if (meta.operationKey === "marketing_affiliates_createAffiliate") {
    const title = node.getNodeParameter("marketing_affiliates_createAffiliate__body__title", itemIndex);
    const type = node.getNodeParameter("marketing_affiliates_createAffiliate__body__type", itemIndex);
    const applyTo = node.getNodeParameter("marketing_affiliates_createAffiliate__body__apply_to", itemIndex);
    const startDate = node.getNodeParameter("marketing_affiliates_createAffiliate__body__start_date", itemIndex);
    const endDate = node.getNodeParameter("marketing_affiliates_createAffiliate__body__end_date", itemIndex);
    const status = getOptionalNodeParameter(node, "marketing_affiliates_createAffiliate__body__status", itemIndex, void 0);
    const hideTotalStats = getOptionalNodeParameter(node, "marketing_affiliates_createAffiliate__body__hide_total_stats", itemIndex, void 0);
    const commissionUi = node.getNodeParameter("commissionUi", itemIndex, {});
    const discountUi = node.getNodeParameter("discountUi", itemIndex, {});
    const scopesUi = node.getNodeParameter("affiliateScopesUi", itemIndex, {});
    const commissionGroup = commissionUi?.commission || {};
    const discountGroup = discountUi?.discount || {};
    const commission = {
      type: commissionGroup.type,
      value: commissionGroup.value
    };
    if (commissionGroup.minimum_apply !== void 0 && commissionGroup.minimum_apply !== null) {
      commission.minimum_apply = commissionGroup.minimum_apply;
    }
    const discount = {
      type: discountGroup.type,
      value: discountGroup.value
    };
    if (discountGroup.minimum_apply !== void 0 && discountGroup.minimum_apply !== null) {
      discount.minimum_apply = discountGroup.minimum_apply;
    }
    const scopes = [];
    if (scopesUi?.scope && Array.isArray(scopesUi.scope)) {
      for (const entry of scopesUi.scope) {
        if (!entry) continue;
        const scopeType = entry.type;
        const scopeId = entry.id;
        const scopeOperation = entry.operation;
        if (!scopeType || scopeId === void 0 || scopeId === null || !scopeOperation) {
          continue;
        }
        scopes.push({
          type: scopeType,
          id: scopeId,
          operation: scopeOperation,
          thumbnail: null
        });
      }
    }
    const customBody = {
      title,
      type,
      apply_to: applyTo,
      commission,
      discount,
      scopes,
      start_date: startDate,
      end_date: endDate
    };
    if (status) {
      customBody.status = status;
    }
    if (hideTotalStats !== void 0) {
      customBody.hide_total_stats = hideTotalStats;
    }
    const qs = Object.keys(query).length > 0 ? query : void 0;
    return { path, qs, body: customBody };
  }
  if (meta.operationKey === "marketing_affiliates_updateAffiliate") {
    const body = {};
    const title = getOptionalNodeParameter(node, "marketing_affiliates_updateAffiliate__body__title", itemIndex, void 0);
    if (!isEmptyValue(title)) {
      body.title = title;
    }
    const type = getOptionalNodeParameter(node, "marketing_affiliates_updateAffiliate__body__type", itemIndex, void 0);
    if (!isEmptyValue(type)) {
      body.type = type;
    }
    const applyTo = getOptionalNodeParameter(node, "marketing_affiliates_updateAffiliate__body__apply_to", itemIndex, void 0);
    if (!isEmptyValue(applyTo)) {
      body.apply_to = applyTo;
    }
    const startDate = getOptionalNodeParameter(node, "marketing_affiliates_updateAffiliate__body__start_date", itemIndex, void 0);
    if (!isEmptyValue(startDate)) {
      body.start_date = startDate;
    }
    const endDate = getOptionalNodeParameter(node, "marketing_affiliates_updateAffiliate__body__end_date", itemIndex, void 0);
    if (!isEmptyValue(endDate)) {
      body.end_date = endDate;
    }
    const status = getOptionalNodeParameter(node, "marketing_affiliates_updateAffiliate__body__status", itemIndex, void 0);
    if (!isEmptyValue(status)) {
      body.status = status;
    }
    const hideTotalStats = getOptionalNodeParameter(node, "marketing_affiliates_updateAffiliate__body__hide_total_stats", itemIndex, void 0);
    if (hideTotalStats !== void 0) {
      body.hide_total_stats = hideTotalStats;
    }
    const commissionUi = node.getNodeParameter("commissionUi", itemIndex, {});
    const commissionGroup = commissionUi?.commission || {};
    const hasCommissionType = commissionGroup.type !== void 0 && commissionGroup.type !== "";
    const hasCommissionValue = commissionGroup.value !== void 0 && commissionGroup.value !== null && commissionGroup.value !== "";
    const hasCommissionMin = commissionGroup.minimum_apply !== void 0 && commissionGroup.minimum_apply !== null && commissionGroup.minimum_apply !== "";
    if (hasCommissionType || hasCommissionValue || hasCommissionMin) {
      const commission = {};
      if (hasCommissionType) {
        commission.type = commissionGroup.type;
      }
      if (hasCommissionValue) {
        commission.value = commissionGroup.value;
      }
      if (hasCommissionMin) {
        commission.minimum_apply = commissionGroup.minimum_apply;
      }
      if (Object.keys(commission).length > 0) {
        body.commission = commission;
      }
    }
    const discountUi = node.getNodeParameter("discountUi", itemIndex, {});
    const discountGroup = discountUi?.discount || {};
    const hasDiscountType = discountGroup.type !== void 0 && discountGroup.type !== "";
    const hasDiscountValue = discountGroup.value !== void 0 && discountGroup.value !== null && discountGroup.value !== "";
    if (hasDiscountType || hasDiscountValue) {
      const discount = {};
      if (hasDiscountType) {
        discount.type = discountGroup.type;
      }
      if (hasDiscountValue) {
        discount.value = discountGroup.value;
      }
      if (Object.keys(discount).length > 0) {
        body.discount = discount;
      }
    }
    const scopesUi = node.getNodeParameter("scopesUi", itemIndex, {});
    const scopes = [];
    if (Array.isArray(scopesUi?.scopes)) {
      for (const entry of scopesUi.scopes) {
        if (!entry) continue;
        const scopeType = entry.type;
        const scopeId = entry.id;
        const scopeOperation = entry.operation;
        if (!scopeType || scopeId === void 0 || scopeId === null || !scopeOperation) {
          continue;
        }
        scopes.push({
          type: scopeType,
          id: scopeId,
          operation: scopeOperation,
          thumbnail: null
        });
      }
    }
    if (scopes.length > 0) {
      body.scopes = scopes;
    }
    const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
    const legacyFields = ["code", "marketer_name", "marketer_city", "commission_type", "amount", "notes"];
    legacyFields.forEach((key) => {
      if (!Object.prototype.hasOwnProperty.call(additionalFields, key)) {
        return;
      }
      const value = additionalFields[key];
      if (value === void 0 || value === null || value === "") {
        return;
      }
      body[key] = value;
    });
    const qs = Object.keys(query).length > 0 ? query : void 0;
    return { path, qs, body };
  }
  meta.requiredBodyParams.forEach((param) => {
    let value;
    if (param.omitWhenEmpty) {
      value = getOptionalNodeParameter(node, param.uiName, itemIndex, void 0);
    } else {
      value = node.getNodeParameter(param.uiName, itemIndex);
    }
    if (param.uiType === "json" || param.uiType === "stringList") {
      value = coerceJsonValue(node, value, param, itemIndex);
    }
    if (param.omitWhenEmpty) {
      if (!isEmptyValue(value)) {
        body[param.name] = value;
      }
      return;
    }
    if (isEmptyValue(value)) {
      throw new import_n8n_workflow.NodeOperationError(node, `Missing value for ${param.displayName || param.name}`, {
        itemIndex
      });
    }
    body[param.name] = value;
  });
  const dataSettingsName = `${ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY}DataSettings`;
  const urlSettingsName = `${ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY}UrlSettings`;
  const fileSettingsName = `${ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY}FileSettings`;
  if (meta.operationKey === ORDERS_INVOICE_CREATE_INVOICE_OPERATION_KEY) {
    const dataSettings = node.getNodeParameter(dataSettingsName, itemIndex, {});
    if (dataSettings && typeof dataSettings === "object") {
      const dataKeys = ["invoice_number", "total", "sub_total", "shipping_cost", "cash_on_delivery_cost", "tax", "tax_value"];
      dataKeys.forEach((key) => {
        if (!isEmptyValue(dataSettings[key])) {
          body[key] = dataSettings[key];
        }
      });
    }
    const urlSettings = node.getNodeParameter(urlSettingsName, itemIndex, {});
    if (urlSettings && typeof urlSettings === "object" && !isEmptyValue(urlSettings.url)) {
      body.url = urlSettings.url;
    }
    const fileSettings = node.getNodeParameter(fileSettingsName, itemIndex, {});
    if (fileSettings && typeof fileSettings === "object" && !isEmptyValue(fileSettings.file)) {
      body.file = fileSettings.file;
    }
  }
  const additionalFields = meta.additionalFieldsName ? node.getNodeParameter(meta.additionalFieldsName, itemIndex, {}) : {};
  meta.optionalQueryParams.forEach((param) => {
    if (additionalFields && Object.prototype.hasOwnProperty.call(additionalFields, param.name)) {
      const value = additionalFields[param.name];
      if (!isEmptyValue(value)) {
        query[param.name] = value;
      }
    }
  });
  meta.optionalBodyParams.forEach((param) => {
    if (additionalFields && Object.prototype.hasOwnProperty.call(additionalFields, param.name)) {
      let value = additionalFields[param.name];
      if (param.uiType === "json" || param.uiType === "stringList") {
        value = coerceJsonValue(node, value, param, itemIndex);
      }
      if (!isEmptyValue(value)) {
        body[param.name] = value;
      }
    }
  });
  applyCustomOperationOverrides(node, meta, body, itemIndex);
  const qs = Object.keys(query).length > 0 ? query : void 0;
  let payload;
  let createOrderResolvedSnapshot = null;
  if (meta.operationKey === ORDERS_CORE_CREATE_ORDER_OPERATION_KEY && meta.createOrderCustomFields) {
    try {
      const createOrderResult = buildCreateOrderPayload(node, meta, itemIndex);
      payload = createOrderResult.payload;
      createOrderResolvedSnapshot = createOrderResult.resolved ?? null;
    } catch (error) {
      writeDebugFile("/tmp/salla_create_order_debug.json", {
        stage: "validation-error",
        resolved: error?.createOrderResolved ?? null,
        normalized: error?.createOrderNormalized ?? null,
        error: buildCreateOrderDebugErrorDetails(error)
      });
      throw error;
    }
  } else if (meta.operationKey === ORDERS_CORE_UPDATE_ORDER_OPERATION_KEY && meta.updateOrderCustomFields) {
    payload = buildUpdateOrderPayload(node, meta, itemIndex);
  } else {
    payload = Object.keys(body).length > 0 ? body : void 0;
  }
  let finalBody = payload;
  if (payload && meta.resourceKey === ORDERS_RESOURCE_KEY && meta.subResourceKey === ORDERS_CORE_SUBRESOURCE_KEY && meta.operationKey === ORDERS_CORE_CREATE_ORDER_OPERATION_KEY) {
    finalBody = { payload };
  }
  if (meta.operationKey === ORDERS_CORE_CREATE_ORDER_OPERATION_KEY) {
    writeDebugFile("/tmp/salla_create_order_debug.json", {
      stage: "pre-send",
      resolved: createOrderResolvedSnapshot,
      normalized: payload ?? null,
      path,
      qs,
      body: finalBody
    });
  }
  return {
    path,
    qs,
    body: finalBody
  };
}
function extractListRecordsAndMeta(payload) {
  const pickMeta = (envelope, recordsKey) => {
    if (!envelope || typeof envelope !== "object") {
      return {};
    }
    const allowedKeys = [
      "status",
      "success",
      "pagination",
      "message",
      "error",
      "errors",
      "code",
      "fields",
      "meta",
      "links",
      "backendStatus",
      "backendError"
    ];
    const meta = {};
    for (const key of Object.keys(envelope)) {
      if (key === recordsKey || key === "raw" || key === "rawResponse" || key === "body") {
        continue;
      }
      if (allowedKeys.includes(key)) {
        meta[key] = envelope[key];
        continue;
      }
      if (!allowedKeys.includes(key) && (typeof envelope[key] !== "object" || envelope[key] === null)) {
        meta[key] = envelope[key];
      }
    }
    return meta;
  };
  if (payload && typeof payload === "object" && Array.isArray(payload.data)) {
    return {
      isList: true,
      records: payload.data,
      meta: pickMeta(payload, "data")
    };
  }
  if (payload && typeof payload === "object" && payload.data && typeof payload.data === "object" && Array.isArray(payload.data.data)) {
    return {
      isList: true,
      records: payload.data.data,
      meta: pickMeta(payload.data, "data")
    };
  }
  if (Array.isArray(payload)) {
    return {
      isList: true,
      records: payload,
      meta: pickMeta({}, "data")
    };
  }
  return {
    isList: false,
    nonList: payload
  };
}
function formatResponseItems(response, returnMode) {
  const { isList, records, meta } = extractListRecordsAndMeta(response);
  if (isList) {
    const safeMeta = meta && typeof meta === "object" ? meta : {};
    if (!records || records.length === 0) {
      return [
        {
          __sallaMeta: safeMeta,
          __isEmpty: true
        }
      ];
    }
    return records.map((entry) => {
      const normalized = entry && typeof entry === "object" && !Array.isArray(entry) ? { ...entry } : { value: entry };
      return {
        ...normalized,
        __sallaMeta: safeMeta
      };
    });
  }
  if (returnMode === "fullEnvelope") {
    return [
      {
        ok: response.ok,
        status: response.status,
        data: response.data ?? null,
        error: response.error ?? null,
        raw: response.raw ?? null
      }
    ];
  }
  const data = response.data;
  if (Array.isArray(data)) {
    if (data.length === 0) {
      return [];
    }
    return data.map((entry) => entry && typeof entry === "object" ? entry : { value: entry });
  }
  if (data && typeof data === "object") {
    return [data];
  }
  return [
    {
      data: data ?? null
    }
  ];
}
function normalizePaginationNumber(value) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : void 0;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      return void 0;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : void 0;
  }
  return void 0;
}
function buildAggregatedDistrictsResponse(baseResponse, records, meta, fetchedPages) {
  const mergedMeta = meta && typeof meta === "object" ? { ...meta } : {};
  if (fetchedPages > 1) {
    mergedMeta.fetchedPages = fetchedPages;
  }
  if (baseResponse && typeof baseResponse === "object" && baseResponse.data && typeof baseResponse.data === "object" && Array.isArray(baseResponse.data.data)) {
    const combinedData = { ...baseResponse.data, ...mergedMeta, data: records };
    return { ...baseResponse, data: combinedData };
  }
  if (baseResponse && typeof baseResponse === "object" && Array.isArray(baseResponse.data)) {
    return { ...baseResponse, data: records, ...mergedMeta };
  }
  return { ok: true, status: baseResponse?.status ?? 200, data: records, ...mergedMeta };
}
async function fetchAllDistrictsPages(client, operationMeta, request, httpBody) {
  const maxPages = 200;
  const baseQuery = request.qs && typeof request.qs === "object" ? { ...request.qs } : {};
  let page = 1;
  let fetchedPages = 0;
  const aggregated = [];
  let baseMeta = null;
  let lastMeta = null;
  let lastResponse = null;
  while (page <= maxPages) {
    const response = await client.request({
      method: operationMeta.method,
      path: request.path,
      qs: { ...baseQuery, page },
      body: httpBody
    });
    lastResponse = response;
    if (!response.ok) {
      return response;
    }
    fetchedPages += 1;
    const { isList, records, meta } = extractListRecordsAndMeta(response);
    if (!isList) {
      return response;
    }
    if (baseMeta === null) {
      baseMeta = meta;
    }
    if (meta && Object.keys(meta).length > 0) {
      lastMeta = meta;
    }
    const pageRecords = Array.isArray(records) ? records : [];
    if (pageRecords.length > 0) {
      aggregated.push(...pageRecords);
    }
    const pagination = meta && typeof meta === "object" && typeof meta.pagination === "object" ? meta.pagination : void 0;
    const currentPage = normalizePaginationNumber(pagination?.currentPage ?? pagination?.current_page) ?? page;
    const totalPages = normalizePaginationNumber(pagination?.totalPages ?? pagination?.total_pages);
    const hasNextLink = !!pagination?.links?.next;
    if (typeof totalPages === "number" && currentPage >= totalPages) {
      break;
    }
    if (!hasNextLink && pageRecords.length === 0) {
      break;
    }
    page += 1;
  }
  const finalMeta = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
  return buildAggregatedDistrictsResponse(lastResponse, aggregated, finalMeta, fetchedPages);
}
function buildAggregatedLocationsResponse(baseResponse, records, meta, fetchedPages) {
  const mergedMeta = meta && typeof meta === "object" ? { ...meta } : {};
  if (fetchedPages > 1) {
    mergedMeta.fetchedPages = fetchedPages;
  }
  if (baseResponse && typeof baseResponse === "object" && baseResponse.data && typeof baseResponse.data === "object" && Array.isArray(baseResponse.data.data)) {
    const combinedData = { ...baseResponse.data, ...mergedMeta, data: records };
    return { ...baseResponse, data: combinedData };
  }
  if (baseResponse && typeof baseResponse === "object" && Array.isArray(baseResponse.data)) {
    return { ...baseResponse, data: records, ...mergedMeta };
  }
  return { ok: true, status: baseResponse?.status ?? 200, data: records, ...mergedMeta };
}
async function fetchAllLocationsPages(client, operationMeta, request, httpBody) {
  const maxPages = 200;
  const baseQuery = request.qs && typeof request.qs === "object" ? { ...request.qs } : {};
  let page = 1;
  let fetchedPages = 0;
  const aggregated = [];
  let baseMeta = null;
  let lastMeta = null;
  let lastResponse = null;
  const seenIds = /* @__PURE__ */ new Set();
  let consecutiveNoNew = 0;
  while (page <= maxPages) {
    const response = await client.request({
      method: operationMeta.method,
      path: request.path,
      qs: { ...baseQuery, page },
      body: httpBody
    });
    lastResponse = response;
    if (!response.ok) {
      return response;
    }
    fetchedPages += 1;
    const { isList, records, meta } = extractListRecordsAndMeta(response);
    if (!isList) {
      return response;
    }
    if (baseMeta === null) {
      baseMeta = meta;
    }
    if (meta && Object.keys(meta).length > 0) {
      lastMeta = meta;
    }
    const pageRecords = Array.isArray(records) ? records : [];
    if (pageRecords.length > 0) {
      aggregated.push(...pageRecords);
    }
    let hasTrackableId = false;
    let newUnique = 0;
    for (const record of pageRecords) {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        continue;
      }
      if (!Object.prototype.hasOwnProperty.call(record, "id")) {
        continue;
      }
      const idValue = record.id;
      if (idValue === void 0 || idValue === null) {
        continue;
      }
      if (typeof idValue !== "string" && typeof idValue !== "number") {
        continue;
      }
      hasTrackableId = true;
      const key = String(idValue);
      if (!seenIds.has(key)) {
        seenIds.add(key);
        newUnique += 1;
      }
    }
    if (hasTrackableId) {
      if (newUnique === 0) {
        consecutiveNoNew += 1;
      } else {
        consecutiveNoNew = 0;
      }
      if (consecutiveNoNew >= 2) {
        break;
      }
    } else {
      consecutiveNoNew = 0;
    }
    const pagination = meta && typeof meta === "object" && typeof meta.pagination === "object" ? meta.pagination : void 0;
    const currentPage = normalizePaginationNumber(pagination?.currentPage ?? pagination?.current_page) ?? page;
    const totalPages = normalizePaginationNumber(pagination?.totalPages ?? pagination?.total_pages);
    const hasNextLink = !!pagination?.links?.next;
    if (typeof totalPages === "number" && currentPage >= totalPages) {
      break;
    }
    if (!hasNextLink && pageRecords.length === 0) {
      break;
    }
    page += 1;
  }
  const finalMeta = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
  return buildAggregatedLocationsResponse(lastResponse, aggregated, finalMeta, fetchedPages);
}
function buildAggregatedCitiesResponse(baseResponse, records, meta, fetchedPages, fetchedItems, truncated) {
  const mergedMeta = meta && typeof meta === "object" ? { ...meta } : {};
  if (typeof fetchedPages === "number" && fetchedPages > 1) {
    mergedMeta.fetchedPages = fetchedPages;
    mergedMeta.fetchedItems = typeof fetchedItems === "number" ? fetchedItems : records?.length ?? 0;
  }
  if (truncated) {
    mergedMeta.truncated = true;
  }
  if (baseResponse && typeof baseResponse === "object" && baseResponse.data && typeof baseResponse.data === "object" && Array.isArray(baseResponse.data.data)) {
    const combinedData = { ...baseResponse.data, ...mergedMeta, data: records };
    return { ...baseResponse, data: combinedData };
  }
  if (baseResponse && typeof baseResponse === "object" && Array.isArray(baseResponse.data)) {
    return { ...baseResponse, data: records, ...mergedMeta };
  }
  return { ok: true, status: baseResponse?.status ?? 200, data: records, ...mergedMeta };
}
async function fetchSmartCitiesPages(client, operationMeta, request, httpBody, options = {}) {
  const AUTO_FETCH_MAX_TOTAL = 300;
  const AUTO_FETCH_MAX_PAGES = 50;
  const HARD_MAX_PAGES = 200;
  const HARD_MAX_ITEMS = 3e3;
  const DEFAULT_LIMIT = 1e3;
  const returnAll = options?.returnAll === true;
  const limitValue = normalizePaginationNumber(options?.limit);
  const effectiveLimit = returnAll ? Math.min(Math.max(limitValue ?? DEFAULT_LIMIT, 1), HARD_MAX_ITEMS) : HARD_MAX_ITEMS;
  const baseQuery = request.qs && typeof request.qs === "object" ? { ...request.qs } : {};
  const resolvedPath = request.path;
  let fetchedPages = 0;
  let baseMeta = null;
  let lastMeta = null;
  let lastResponse = null;
  let truncated = false;
  const aggregated = [];
  const seenIds = /* @__PURE__ */ new Set();
  let consecutiveNoNew = 0;
  const firstResponse = await client.request({
    method: operationMeta.method,
    path: resolvedPath,
    qs: { ...baseQuery, page: 1 },
    body: httpBody
  });
  lastResponse = firstResponse;
  if (!firstResponse.ok) {
    return firstResponse;
  }
  fetchedPages = 1;
  const firstExtracted = extractListRecordsAndMeta(firstResponse);
  if (!firstExtracted.isList) {
    return firstResponse;
  }
  baseMeta = firstExtracted.meta;
  if (firstExtracted.meta && Object.keys(firstExtracted.meta).length > 0) {
    lastMeta = firstExtracted.meta;
  }
  const firstRecords = Array.isArray(firstExtracted.records) ? firstExtracted.records : [];
  if (firstRecords.length > 0) {
    aggregated.push(...firstRecords);
  }
  const firstPagination = firstExtracted.meta && typeof firstExtracted.meta === "object" && typeof firstExtracted.meta.pagination === "object" ? firstExtracted.meta.pagination : void 0;
  const total = normalizePaginationNumber(firstPagination?.total);
  const totalPages = normalizePaginationNumber(firstPagination?.totalPages ?? firstPagination?.total_pages);
  const hasNextLink = !!firstPagination?.links?.next;
  const hasMore = typeof totalPages === "number" ? totalPages > 1 : hasNextLink;
  const shouldAutoFetch = returnAll || typeof total === "number" && typeof totalPages === "number" && total <= AUTO_FETCH_MAX_TOTAL && totalPages <= AUTO_FETCH_MAX_PAGES;
  if (!shouldAutoFetch) {
    const limitedMeta = firstExtracted.meta && typeof firstExtracted.meta === "object" ? { ...firstExtracted.meta } : {};
    if (hasMore) {
      limitedMeta.__hasMore = true;
      limitedMeta.__notice = "Large dataset. Set Page to fetch a specific page, or enable Return All with Limit.";
    }
    return buildAggregatedCitiesResponse(firstResponse, firstRecords, limitedMeta, fetchedPages, firstRecords.length, false);
  }
  if (returnAll && aggregated.length >= effectiveLimit) {
    if (aggregated.length > effectiveLimit) {
      aggregated.splice(effectiveLimit);
    }
    truncated = typeof total === "number" ? total > effectiveLimit : hasMore;
    const earlyMeta = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
    const earlyMetaWithNotice = truncated && (!earlyMeta || typeof earlyMeta !== "object" || !earlyMeta.__notice) ? {
      ...(earlyMeta && typeof earlyMeta === "object" ? earlyMeta : {}),
      __notice: "Results truncated. Increase Limit or use Page."
    } : earlyMeta;
    return buildAggregatedCitiesResponse(firstResponse, aggregated, earlyMetaWithNotice, fetchedPages, aggregated.length, truncated);
  }
  if (typeof totalPages === "number" && totalPages <= 1) {
    return buildAggregatedCitiesResponse(firstResponse, aggregated, lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta, fetchedPages, aggregated.length, false);
  }
  for (const record of firstRecords) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      continue;
    }
    if (!Object.prototype.hasOwnProperty.call(record, "id")) {
      continue;
    }
    const idValue = record.id;
    if (idValue === void 0 || idValue === null) {
      continue;
    }
    if (typeof idValue !== "string" && typeof idValue !== "number") {
      continue;
    }
    seenIds.add(String(idValue));
  }
  const maxPages = returnAll ? HARD_MAX_PAGES : AUTO_FETCH_MAX_PAGES;
  let page = 2;
  while (page <= maxPages) {
    const response = await client.request({
      method: operationMeta.method,
      path: resolvedPath,
      qs: { ...baseQuery, page },
      body: httpBody
    });
    lastResponse = response;
    if (!response.ok) {
      return response;
    }
    fetchedPages += 1;
    const { isList, records, meta } = extractListRecordsAndMeta(response);
    if (!isList) {
      return response;
    }
    if (meta && Object.keys(meta).length > 0) {
      lastMeta = meta;
    }
    const pageRecords = Array.isArray(records) ? records : [];
    if (pageRecords.length > 0) {
      const remaining = effectiveLimit - aggregated.length;
      if (remaining <= 0) {
        truncated = true;
        break;
      }
      if (pageRecords.length > remaining) {
        aggregated.push(...pageRecords.slice(0, remaining));
        truncated = true;
        break;
      }
      aggregated.push(...pageRecords);
    }
    let hasTrackableId = false;
    let newUnique = 0;
    for (const record of pageRecords) {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        continue;
      }
      if (!Object.prototype.hasOwnProperty.call(record, "id")) {
        continue;
      }
      const idValue = record.id;
      if (idValue === void 0 || idValue === null) {
        continue;
      }
      if (typeof idValue !== "string" && typeof idValue !== "number") {
        continue;
      }
      hasTrackableId = true;
      const key = String(idValue);
      if (!seenIds.has(key)) {
        seenIds.add(key);
        newUnique += 1;
      }
    }
    if (hasTrackableId) {
      if (newUnique === 0) {
        consecutiveNoNew += 1;
      } else {
        consecutiveNoNew = 0;
      }
      if (consecutiveNoNew >= 2) {
        truncated = true;
        break;
      }
    } else {
      consecutiveNoNew = 0;
    }
    const pagination = meta && typeof meta === "object" && typeof meta.pagination === "object" ? meta.pagination : void 0;
    const currentPage = normalizePaginationNumber(pagination?.currentPage ?? pagination?.current_page) ?? page;
    const lastTotalPages = normalizePaginationNumber(pagination?.totalPages ?? pagination?.total_pages);
    const hasNextLink = !!pagination?.links?.next;
    if (typeof lastTotalPages === "number" && currentPage >= lastTotalPages) {
      break;
    }
    if (!hasNextLink && pageRecords.length === 0) {
      break;
    }
    if (aggregated.length >= effectiveLimit) {
      truncated = true;
      break;
    }
    page += 1;
  }
  if (page > maxPages) {
    truncated = true;
  }
  const finalMeta = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
  const finalMetaWithNotice = truncated && (!finalMeta || typeof finalMeta !== "object" || !finalMeta.__notice) ? {
    ...(finalMeta && typeof finalMeta === "object" ? finalMeta : {}),
    __notice: "Results truncated. Increase Limit or use Page."
  } : finalMeta;
  return buildAggregatedCitiesResponse(lastResponse, aggregated, finalMetaWithNotice, fetchedPages, aggregated.length, truncated);
}
function buildAggregatedBranchesResponse(baseResponse, records, meta, fetchedPages, fetchedItems, truncated, notice) {
  const mergedMeta = meta && typeof meta === "object" ? { ...meta } : {};
  mergedMeta.fetchedPages = typeof fetchedPages === "number" ? fetchedPages : 0;
  mergedMeta.fetchedItems = typeof fetchedItems === "number" ? fetchedItems : records?.length ?? 0;
  mergedMeta.truncated = truncated === true;
  if (notice) {
    mergedMeta.__notice = notice;
  }
  if (baseResponse && typeof baseResponse === "object" && baseResponse.data && typeof baseResponse.data === "object" && Array.isArray(baseResponse.data.data)) {
    const combinedData = { ...baseResponse.data, ...mergedMeta, data: records };
    return { ...baseResponse, data: combinedData };
  }
  if (baseResponse && typeof baseResponse === "object" && Array.isArray(baseResponse.data)) {
    return { ...baseResponse, data: records, ...mergedMeta };
  }
  return { ok: true, status: baseResponse?.status ?? 200, data: records, ...mergedMeta };
}
async function fetchAllBranchesPages(client, operationMeta, request, httpBody) {
  const MAX_PAGES = 200;
  const MAX_ITEMS = 3e3;
  const NOTICE = "Results truncated. Set Page to fetch a specific page.";
  const baseQuery = request.qs && typeof request.qs === "object" ? { ...request.qs } : {};
  if (Object.prototype.hasOwnProperty.call(baseQuery, "page")) {
    delete baseQuery.page;
  }
  let fetchedPages = 0;
  const aggregated = [];
  const seenIds = /* @__PURE__ */ new Set();
  let consecutiveNoNew = 0;
  let truncated = false;
  let baseMeta = null;
  let lastMeta = null;
  let lastResponse = null;
  const firstResponse = await client.request({
    method: operationMeta.method,
    path: request.path,
    qs: request.qs,
    body: httpBody
  });
  lastResponse = firstResponse;
  if (!firstResponse.ok) {
    return firstResponse;
  }
  fetchedPages = 1;
  const firstExtracted = extractListRecordsAndMeta(firstResponse);
  if (!firstExtracted.isList) {
    return firstResponse;
  }
  baseMeta = firstExtracted.meta;
  if (firstExtracted.meta && Object.keys(firstExtracted.meta).length > 0) {
    lastMeta = firstExtracted.meta;
  }
  const firstRecords = Array.isArray(firstExtracted.records) ? firstExtracted.records : [];
  if (firstRecords.length > 0) {
    for (const record of firstRecords) {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        aggregated.push(record);
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(record, "id")) {
        const idValue = record.id;
        if (idValue !== void 0 && idValue !== null && (typeof idValue === "string" || typeof idValue === "number")) {
          const key = String(idValue);
          if (seenIds.has(key)) {
            continue;
          }
          seenIds.add(key);
        }
      }
      aggregated.push(record);
      if (aggregated.length >= MAX_ITEMS) {
        truncated = true;
        break;
      }
    }
  }
  const firstPagination = firstExtracted.meta && typeof firstExtracted.meta === "object" && typeof firstExtracted.meta.pagination === "object" ? firstExtracted.meta.pagination : void 0;
  const totalPages = normalizePaginationNumber(firstPagination?.totalPages ?? firstPagination?.total_pages);
  const hasNextLink = !!firstPagination?.links?.next;
  const hasMore = typeof totalPages === "number" ? totalPages > 1 : hasNextLink;
  if (aggregated.length >= MAX_ITEMS && hasMore) {
    const finalMetaEarly = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
    return buildAggregatedBranchesResponse(firstResponse, aggregated.slice(0, MAX_ITEMS), finalMetaEarly, fetchedPages, aggregated.length, true, NOTICE);
  }
  if (typeof totalPages === "number" && totalPages <= 1) {
    const finalMetaSingle = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
    return buildAggregatedBranchesResponse(firstResponse, aggregated, finalMetaSingle, fetchedPages, aggregated.length, false);
  }
  let page = 2;
  while (page <= MAX_PAGES) {
    if (aggregated.length >= MAX_ITEMS) {
      truncated = true;
      break;
    }
    const response = await client.request({
      method: operationMeta.method,
      path: request.path,
      qs: { ...baseQuery, page },
      body: httpBody
    });
    lastResponse = response;
    if (!response.ok) {
      return response;
    }
    fetchedPages += 1;
    const { isList, records, meta } = extractListRecordsAndMeta(response);
    if (!isList) {
      return response;
    }
    if (meta && Object.keys(meta).length > 0) {
      lastMeta = meta;
    }
    const pageRecords = Array.isArray(records) ? records : [];
    let hasTrackableId = false;
    let newUnique = 0;
    for (const record of pageRecords) {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        if (aggregated.length >= MAX_ITEMS) {
          truncated = true;
          break;
        }
        aggregated.push(record);
        continue;
      }
      let isDuplicate = false;
      if (Object.prototype.hasOwnProperty.call(record, "id")) {
        const idValue = record.id;
        if (idValue !== void 0 && idValue !== null && (typeof idValue === "string" || typeof idValue === "number")) {
          hasTrackableId = true;
          const key = String(idValue);
          if (seenIds.has(key)) {
            isDuplicate = true;
          } else {
            seenIds.add(key);
            newUnique += 1;
          }
        }
      }
      if (isDuplicate) {
        continue;
      }
      if (aggregated.length >= MAX_ITEMS) {
        truncated = true;
        break;
      }
      aggregated.push(record);
    }
    if (hasTrackableId) {
      if (newUnique === 0) {
        consecutiveNoNew += 1;
      } else {
        consecutiveNoNew = 0;
      }
      if (consecutiveNoNew >= 2) {
        truncated = true;
        break;
      }
    } else {
      consecutiveNoNew = 0;
    }
    const pagination = meta && typeof meta === "object" && typeof meta.pagination === "object" ? meta.pagination : void 0;
    const currentPage = normalizePaginationNumber(pagination?.currentPage ?? pagination?.current_page) ?? page;
    const lastTotalPages = normalizePaginationNumber(pagination?.totalPages ?? pagination?.total_pages);
    const hasNext = !!pagination?.links?.next;
    if (typeof lastTotalPages === "number" && currentPage >= lastTotalPages) {
      break;
    }
    if (!hasNext && pageRecords.length === 0) {
      break;
    }
    if (aggregated.length >= MAX_ITEMS) {
      truncated = true;
      break;
    }
    page += 1;
  }
  if (page > MAX_PAGES) {
    truncated = true;
  }
  const finalMeta = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
  return buildAggregatedBranchesResponse(lastResponse, aggregated.slice(0, MAX_ITEMS), finalMeta, fetchedPages, aggregated.length, truncated, truncated ? NOTICE : void 0);
}
function buildAggregatedPagedListResponse(baseResponse, records, meta, options = {}) {
  const mergedMeta = meta && typeof meta === "object" ? { ...meta } : {};
  if (options.includeFetchMeta) {
    mergedMeta.fetchedPages = typeof options.fetchedPages === "number" ? options.fetchedPages : 0;
    mergedMeta.fetchedItems = typeof options.fetchedItems === "number" ? options.fetchedItems : records?.length ?? 0;
  }
  if (options.hasMore) {
    mergedMeta.__hasMore = true;
  }
  if (options.truncated) {
    mergedMeta.truncated = true;
  }
  if (options.notice) {
    mergedMeta.__notice = options.notice;
  }
  if (baseResponse && typeof baseResponse === "object" && baseResponse.data && typeof baseResponse.data === "object" && Array.isArray(baseResponse.data.data)) {
    const combinedData = { ...baseResponse.data, ...mergedMeta, data: records };
    return { ...baseResponse, data: combinedData };
  }
  if (baseResponse && typeof baseResponse === "object" && Array.isArray(baseResponse.data)) {
    return { ...baseResponse, data: records, ...mergedMeta };
  }
  return { ok: true, status: baseResponse?.status ?? 200, data: records, ...mergedMeta };
}
async function fetchSmartPagedListPages(client, operationMeta, request, httpBody, options = {}) {
  const AUTO_FETCH_MAX_TOTAL = 300;
  const AUTO_FETCH_MAX_PAGES = 50;
  const HARD_MAX_PAGES = 200;
  const HARD_MAX_ITEMS = 3e3;
  const DEFAULT_LIMIT = 1e3;
  const NOTICE_LARGE = "Large dataset. Set Page to fetch a specific page, or enable Return All with Limit.";
  const NOTICE_TRUNCATED = "Results truncated. Increase Limit or use Page.";
  const noticeLarge = typeof options?.noticeLarge === "string" && options.noticeLarge.trim() !== "" ? options.noticeLarge : NOTICE_LARGE;
  const noticeTruncated = typeof options?.noticeTruncated === "string" && options.noticeTruncated.trim() !== "" ? options.noticeTruncated : NOTICE_TRUNCATED;
  const returnAll = options?.returnAll === true;
  const limitValue = normalizePaginationNumber(options?.limit);
  const effectiveLimit = returnAll ? Math.min(Math.max(limitValue ?? DEFAULT_LIMIT, 1), HARD_MAX_ITEMS) : HARD_MAX_ITEMS;
  const baseQuery = request.qs && typeof request.qs === "object" ? { ...request.qs } : {};
  if (Object.prototype.hasOwnProperty.call(baseQuery, "page")) {
    delete baseQuery.page;
  }
  let fetchedPages = 0;
  const aggregated = [];
  const seenIds = /* @__PURE__ */ new Set();
  let consecutiveNoNew = 0;
  let truncated = false;
  let baseMeta = null;
  let lastMeta = null;
  let lastResponse = null;
  const firstResponse = await client.request({
    method: operationMeta.method,
    path: request.path,
    qs: request.qs,
    body: httpBody
  });
  lastResponse = firstResponse;
  if (!firstResponse.ok) {
    return firstResponse;
  }
  fetchedPages = 1;
  const firstExtracted = extractListRecordsAndMeta(firstResponse);
  if (!firstExtracted.isList) {
    return firstResponse;
  }
  baseMeta = firstExtracted.meta;
  if (firstExtracted.meta && Object.keys(firstExtracted.meta).length > 0) {
    lastMeta = firstExtracted.meta;
  }
  const firstRecords = Array.isArray(firstExtracted.records) ? firstExtracted.records : [];
  if (firstRecords.length > 0) {
    for (const record of firstRecords) {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        aggregated.push(record);
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(record, "id")) {
        const idValue = record.id;
        if (idValue !== void 0 && idValue !== null && (typeof idValue === "string" || typeof idValue === "number")) {
          const key = String(idValue);
          if (seenIds.has(key)) {
            continue;
          }
          seenIds.add(key);
        }
      }
      aggregated.push(record);
      if (aggregated.length >= effectiveLimit) {
        truncated = true;
        break;
      }
    }
  }
  const firstPagination = firstExtracted.meta && typeof firstExtracted.meta === "object" && typeof firstExtracted.meta.pagination === "object" ? firstExtracted.meta.pagination : void 0;
  const total = normalizePaginationNumber(firstPagination?.total);
  const totalPages = normalizePaginationNumber(firstPagination?.totalPages ?? firstPagination?.total_pages);
  const hasNextLink = !!firstPagination?.links?.next;
  const hasMore = typeof totalPages === "number" ? totalPages > 1 : hasNextLink;
  const shouldAutoFetch = returnAll || typeof total === "number" && typeof totalPages === "number" && total <= AUTO_FETCH_MAX_TOTAL && totalPages <= AUTO_FETCH_MAX_PAGES;
  if (!shouldAutoFetch) {
    const limitedMeta = firstExtracted.meta && typeof firstExtracted.meta === "object" ? { ...firstExtracted.meta } : {};
    return buildAggregatedPagedListResponse(firstResponse, firstRecords, limitedMeta, {
      includeFetchMeta: false,
      hasMore,
      notice: hasMore ? noticeLarge : void 0
    });
  }
  if (returnAll && aggregated.length >= effectiveLimit && hasMore) {
    const finalMetaEarly = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
    return buildAggregatedPagedListResponse(firstResponse, aggregated.slice(0, effectiveLimit), finalMetaEarly, {
      includeFetchMeta: true,
      fetchedPages,
      fetchedItems: aggregated.length,
      truncated: true,
      notice: noticeTruncated
    });
  }
  if (typeof totalPages === "number" && totalPages <= 1) {
    const finalMetaSingle = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
    return buildAggregatedPagedListResponse(firstResponse, aggregated, finalMetaSingle, {
      includeFetchMeta: true,
      fetchedPages,
      fetchedItems: aggregated.length,
      truncated: false
    });
  }
  const maxPages = returnAll ? HARD_MAX_PAGES : AUTO_FETCH_MAX_PAGES;
  let page = 2;
  while (page <= maxPages) {
    if (aggregated.length >= effectiveLimit) {
      truncated = true;
      break;
    }
    const response = await client.request({
      method: operationMeta.method,
      path: request.path,
      qs: { ...baseQuery, page },
      body: httpBody
    });
    lastResponse = response;
    if (!response.ok) {
      return response;
    }
    fetchedPages += 1;
    const { isList, records, meta } = extractListRecordsAndMeta(response);
    if (!isList) {
      return response;
    }
    if (meta && Object.keys(meta).length > 0) {
      lastMeta = meta;
    }
    const pageRecords = Array.isArray(records) ? records : [];
    let hasTrackableId = false;
    let newUnique = 0;
    for (const record of pageRecords) {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        if (aggregated.length >= effectiveLimit) {
          truncated = true;
          break;
        }
        aggregated.push(record);
        continue;
      }
      let isDuplicate = false;
      if (Object.prototype.hasOwnProperty.call(record, "id")) {
        const idValue = record.id;
        if (idValue !== void 0 && idValue !== null && (typeof idValue === "string" || typeof idValue === "number")) {
          hasTrackableId = true;
          const key = String(idValue);
          if (seenIds.has(key)) {
            isDuplicate = true;
          } else {
            seenIds.add(key);
            newUnique += 1;
          }
        }
      }
      if (isDuplicate) {
        continue;
      }
      if (aggregated.length >= effectiveLimit) {
        truncated = true;
        break;
      }
      aggregated.push(record);
    }
    if (hasTrackableId) {
      if (newUnique === 0) {
        consecutiveNoNew += 1;
      } else {
        consecutiveNoNew = 0;
      }
      if (consecutiveNoNew >= 2) {
        truncated = true;
        break;
      }
    } else {
      consecutiveNoNew = 0;
    }
    const pagination = meta && typeof meta === "object" && typeof meta.pagination === "object" ? meta.pagination : void 0;
    const currentPage = normalizePaginationNumber(pagination?.currentPage ?? pagination?.current_page) ?? page;
    const lastTotalPages = normalizePaginationNumber(pagination?.totalPages ?? pagination?.total_pages);
    const hasNext = !!pagination?.links?.next;
    if (typeof lastTotalPages === "number" && currentPage >= lastTotalPages) {
      break;
    }
    if (!hasNext && pageRecords.length === 0) {
      break;
    }
    if (aggregated.length >= effectiveLimit) {
      truncated = true;
      break;
    }
    page += 1;
  }
  if (page > maxPages) {
    truncated = true;
  }
  const finalMeta = lastMeta && Object.keys(lastMeta).length > 0 ? lastMeta : baseMeta;
  return buildAggregatedPagedListResponse(lastResponse, aggregated.slice(0, effectiveLimit), finalMeta, {
    includeFetchMeta: true,
    fetchedPages,
    fetchedItems: aggregated.length,
    truncated,
    notice: truncated ? noticeTruncated : void 0
  });
}
const SMART_PAGED_LIST_OPERATION_KEYS = /* @__PURE__ */ new Set([
  "carts_abandonedCarts_listAbandonedCarts",
  "catalog_brands_listBrands",
  "catalog_categories_listCategories",
  "customers_groups_listCustomerGroups",
  "customers_reviews_listReviews",
  "finance_payments_listBanks",
  "finance_taxes_listTaxes",
  "marketing_specialOffers_listSpecialOffers",
  "orders_histories_listOrderHistories",
  "orders_core_listOrders",
  "products_core_listProducts",
  "customers_core_listCustomers"
]);
function buildSallaErrorSummary(backendEnvelope) {
  if (!backendEnvelope || typeof backendEnvelope !== "object") {
    return undefined;
  }

  const status = typeof backendEnvelope.backendStatus === "number" ? backendEnvelope.backendStatus : typeof backendEnvelope.status === "number" ? backendEnvelope.status : typeof backendEnvelope.raw?.status === "number" ? backendEnvelope.raw.status : undefined;

  const data = backendEnvelope.data && typeof backendEnvelope.data === "object" ? backendEnvelope.data : {};

  const raw = backendEnvelope.raw && typeof backendEnvelope.raw === "object" ? backendEnvelope.raw : data.raw && typeof data.raw === "object" ? data.raw : undefined;

  const errorBlock = data.error && typeof data.error === "object" ? data.error : backendEnvelope.error && typeof backendEnvelope.error === "object" ? backendEnvelope.error : raw && raw.error && typeof raw.error === "object" ? raw.error : void 0;

  const message = data.message ?? backendEnvelope.message ?? (typeof backendEnvelope.backendError === "string" ? backendEnvelope.backendError : void 0) ?? (errorBlock && typeof errorBlock.message === "string" ? errorBlock.message : void 0) ?? (raw && typeof raw.message === "string" ? raw.message : void 0);

  const fields = data.fields ?? (errorBlock && typeof errorBlock === "object" ? errorBlock.fields : void 0) ?? (raw && typeof raw === "object" ? raw.fields : void 0);

  if (!message && !fields && status === void 0) {
    return undefined;
  }

  const headline = status ? `${message ?? "Salla error"} (${status})` : message ?? "Salla error";

  const fieldMessages = [];
  if (fields && typeof fields === "object") {
    for (const [field, value] of Object.entries(fields)) {
      const arr = Array.isArray(value) ? value : [value];
      const cleaned = arr.filter((m) => m !== null && m !== undefined && m !== "").map((m) => typeof m === "string" ? m : JSON.stringify(m));
      if (cleaned.length) {
        fieldMessages.push(`${field}: ${cleaned.join(" | ")}`);
      }
    }
  }

  if (!fieldMessages.length) {
    return headline;
  }

  return `${headline} | Fields ➜ ${fieldMessages.join(" ; ")}`;
}
function validatePreconditions(operationKey, request, node, itemIndex) {
  if (operationKey === "catalog_brands_createBrand") {
    const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
    if (name === "") {
      throw new import_n8n_workflow.NodeOperationError(node.getNode(), "Brand name is required.", {
        itemIndex
      });
    }
    const logo = typeof request.body?.logo === "string" ? request.body.logo.trim() : "";
    if (logo === "" || !/^https?:\/\//i.test(logo)) {
      throw new import_n8n_workflow.NodeOperationError(node.getNode(), "Logo URL must be set to a publicly accessible HTTPS image URL (JPG or PNG).", {
        itemIndex
      });
    }
  }
}
var SallaActions = class {
  constructor() {
    this.description = {
      displayName: "Salla",
      name: "sallaActions",
      group: ["transform"],
      version: 1,
      icon: "file:assets/salla-logo.svg",
      description: "Execute Salla Merchant API operations through the unified Actions backend.",
      codex: {
        categories: ["Sales"],
        subcategories: {
          Sales: ["E-commerce"]
        },
        resources: {
          primaryDocumentation: [
            {
              url: "https://github.com/alhabir/n8n-nodes-salla-n8nai"
            }
          ]
        }
      },
      defaults: {
        name: "Salla",
        color: import_constants.SALLA_BRAND_COLOR
      },
      inputs: ["main"],
      outputs: ["main"],
      credentials: [
        {
          name: import_constants.SALLA_CREDENTIAL_NAME,
          required: true
        }
      ],
      properties: PROPERTIES
    };
    this.methods = {
      loadOptions: {
        async getSallaSubResources() {
          const resourceKey = this.getCurrentNodeParameter("resource");
          const subResources = subResourceLookup[resourceKey] || [];
          return subResources.map((subResource) => ({
            name: subResource.label,
            value: subResource.key
          }));
        },
        async getSallaOperations() {
          const resourceKey = this.getCurrentNodeParameter("resource");
          const subResourceKey = this.getCurrentNodeParameter("subResource");
          const subResources = subResourceLookup[resourceKey] || [];
          const subResource = subResources.find((entry) => entry.key === subResourceKey);
          if (!subResource) {
            return [];
          }
          return (subResource.operations || []).map((operation) => ({
            name: operation.label,
            value: operation.uiKey,
            description: `${operation.method} ${operation.sallaPath}`
          }));
        }
      }
    };
  }
  async execute() {
    const items = this.getInputData();
    const returnItems = [];
    const credentials = await this.getCredentials(import_constants.SALLA_CREDENTIAL_NAME);
    if (!credentials) {
      throw new import_n8n_workflow.NodeOperationError(this.getNode(), "Missing Salla Actions credentials");
    }
    const client = (0, import_httpClient.createSallaActionsClient)(this, credentials);
    const operationKey = this.getNodeParameter("operation", 0);
    const operationMeta = operationMetaLookup[operationKey];
    if (!operationMeta) {
      throw new import_n8n_workflow.NodeOperationError(this.getNode(), "Unknown Salla Actions operation selected");
    }
    for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
      const request = buildRequest(this, operationMeta, itemIndex);
      validatePreconditions(operationKey, request, this, itemIndex);
      if (itemIndex === 0) {
        writeDebugFile("/tmp/salla_operation_debug.json", {
          operationKey,
          metaOperationKey: operationMeta.operationKey
        });
      }
      const isCancelShipment = operationKey === "shipping_shipments_cancelShipment";
      const isReturnShipment = operationKey === "shipping_shipments_returnShipment";
      if (operationKey === "catalog_brands_createBrand") {
        const redactedBody = request.body ? { ...request.body } : null;
        if (redactedBody && Object.prototype.hasOwnProperty.call(redactedBody, "salla_merchant_id")) {
          redactedBody.salla_merchant_id = "[redacted]";
        }
        const debugSnapshot = {
          path: request.path,
          method: operationMeta.method,
          body: redactedBody
        };
        console.log("[Salla CreateBrand debug]", JSON.stringify(debugSnapshot));
        writeDebugFile("/tmp/salla_create_brand_debug.json", debugSnapshot);
      }
      if (operationKey === ORDERS_CORE_UPDATE_ORDER_OPERATION_KEY) {
        const orderIdForLog = this.getNodeParameter("orders_core_updateOrder__path__order_id", itemIndex);
        console.log("[Salla UpdateOrder debug] order_id=%s payload=%s", orderIdForLog, JSON.stringify(request.body));
      }
      let httpBody = void 0;
      if (isCancelShipment) {
        const payloadBody = request.body && Object.keys(request.body).length > 0 ? { ...request.body } : {};
        if (!Object.prototype.hasOwnProperty.call(payloadBody, "shipment_id")) {
          const shipmentId = this.getNodeParameter("shipping_shipments_cancelShipment__path__shipment_id", itemIndex);
          payloadBody.shipment_id = shipmentId;
        }
        httpBody = {
          payload: payloadBody,
          ...(credentials?.salla_merchant_id ? { salla_merchant_id: credentials.salla_merchant_id } : {})
        };
        console.log("[SallaActions][CancelShipment][Request]", JSON.stringify({
          path: request.path,
          qs: request.qs ?? null,
          payload: httpBody.payload
        }));
      } else if (isReturnShipment) {
        const payloadBody = request.body && Object.keys(request.body).length > 0 ? { ...request.body } : {};
        if (!Object.prototype.hasOwnProperty.call(payloadBody, "shipment_id")) {
          const shipmentId = this.getNodeParameter("shipping_shipments_returnShipment__path__shipment_id", itemIndex);
          payloadBody.shipment_id = shipmentId;
        }
        httpBody = {
          payload: payloadBody,
          ...(credentials?.salla_merchant_id ? { salla_merchant_id: credentials.salla_merchant_id } : {})
        };
        const debugBody = { ...httpBody };
        if (Object.prototype.hasOwnProperty.call(debugBody, "salla_merchant_id")) {
          debugBody.salla_merchant_id = "[redacted]";
        }
        console.log("[SallaActions][ReturnShipment][Flag]", { operationKey, isReturnShipment });
        console.log("[SallaActions][ReturnShipment][FinalBodyKeys]", Object.keys(httpBody || {}));
        console.log("[SallaActions][ReturnShipment][Payload]", { shipment_id: payloadBody.shipment_id });
        console.log("[SallaActions][ReturnShipment][Request]", JSON.stringify({
          path: request.path,
          qs: request.qs ?? null,
          body: debugBody
        }));
      } else if (request.body && Object.keys(request.body).length > 0) {
        httpBody = {
          payload: request.body,
          ...(credentials?.salla_merchant_id ? { salla_merchant_id: credentials.salla_merchant_id } : {})
        };
      } else if (credentials?.salla_merchant_id) {
        httpBody = { salla_merchant_id: credentials.salla_merchant_id };
      }
      const isListAffiliateLinks = operationKey === "marketing_affiliates_listAffiliateLinks";
      if (isListAffiliateLinks) {
        const debugBody = httpBody && typeof httpBody === "object" ? { ...httpBody } : httpBody;
        if (debugBody && typeof debugBody === "object" && Object.prototype.hasOwnProperty.call(debugBody, "salla_merchant_id")) {
          debugBody.salla_merchant_id = "[redacted]";
        }
        console.log("[SallaActions][ListAffiliateLinks][Request]", JSON.stringify({
          method: operationMeta.method,
          path: request.path,
          qs: request.qs ?? null,
          body: debugBody ?? null
        }));
      }
      if (operationKey === PRODUCTS_VARIANTS_UPDATE_PRODUCT_VARIANT_OPERATION_KEY) {
        console.log("[SallaActions] UpdateProductVariant - About to send request", {
          path: request.path,
          qs: request.qs,
          body: httpBody
        });
      }
      const isListBranchesOperation = operationKey === "branches_core_listBranches";
      const isListDistrictsOperation = operationKey === "locations_districts_listDistricts";
      const isListCitiesOperation = operationKey === "locations_cities_listCities";
      const isListCountriesOperation = operationKey === "locations_countries_listCountries";
      const isListOrdersOperation = operationKey === "orders_core_listOrders";
      const isListProductsOperation = operationKey === "products_core_listProducts";
      const isListCustomersOperation = operationKey === "customers_core_listCustomers";
      const isSmartPagedListOperation = SMART_PAGED_LIST_OPERATION_KEYS.has(operationKey);
      let shouldAutoPaginateBranches = false;
      let shouldAutoPaginateSmartList = false;
      let smartListReturnAll = false;
      let smartListLimit = void 0;
      let smartListNoticeLarge = void 0;
      let smartListNoticeTruncated = void 0;
      let smartListRequest = request;
      let shouldAutoPaginateDistricts = false;
      let shouldAutoPaginateCities = false;
      let shouldAutoPaginateCountries = false;
      let citiesReturnAll = false;
      let citiesLimit = void 0;
      if (isListBranchesOperation) {
        const additionalFieldsName = operationMeta.additionalFieldsName ?? "branches_core_listBranchesAdditionalFields";
        const additionalFields = additionalFieldsName ? this.getNodeParameter(additionalFieldsName, itemIndex, {}) : {};
        const pageValue = additionalFields && typeof additionalFields === "object" ? additionalFields.page : void 0;
        shouldAutoPaginateBranches = pageValue === void 0 || pageValue === null || pageValue === "";
      }
      if (isSmartPagedListOperation) {
        const additionalFieldsName = operationMeta.additionalFieldsName ?? `${operationKey}AdditionalFields`;
        const additionalFields = additionalFieldsName ? this.getNodeParameter(additionalFieldsName, itemIndex, {}) : {};
        const pageValue = additionalFields && typeof additionalFields === "object" ? additionalFields.page : void 0;
        const returnAllValue = additionalFields && typeof additionalFields === "object" ? additionalFields.returnAll : void 0;
        const limitValue = additionalFields && typeof additionalFields === "object" ? additionalFields.limit : void 0;
        const explicitPage = normalizePaginationNumber(request.qs?.page ?? pageValue);
        shouldAutoPaginateSmartList = explicitPage === void 0;
        smartListReturnAll = shouldAutoPaginateSmartList && returnAllValue === true;
        smartListLimit = limitValue;
      }
      if (isListOrdersOperation && shouldAutoPaginateSmartList) {
        smartListNoticeTruncated = "Results truncated. Decrease filters, increase Limit (max 3000), or use Page.";
        smartListRequest = {
          ...request,
          qs: { ...(request.qs ?? {}), page: 1 }
        };
      }
      if (isListProductsOperation && shouldAutoPaginateSmartList) {
        smartListNoticeLarge = "Large dataset. Set Page to fetch a specific page, or enable Return All with Limit (max 3000).";
        smartListNoticeTruncated = "Results truncated. Increase Limit (max 3000), add filters, or use Page.";
        smartListRequest = {
          ...request,
          qs: { ...(request.qs ?? {}), page: 1 }
        };
      }
      if (isListCustomersOperation && shouldAutoPaginateSmartList) {
        smartListNoticeLarge = "Large dataset. Set Page to fetch a specific page, or enable Return All with Limit (max 3000).";
        smartListNoticeTruncated = "Results truncated. Increase Limit (max 3000), add filters, or use Page.";
        smartListRequest = {
          ...request,
          qs: { ...(request.qs ?? {}), page: 1 }
        };
      }
      if (isListDistrictsOperation) {
        const additionalFieldsName = operationMeta.additionalFieldsName ?? "locations_districts_listDistrictsAdditionalFields";
        const additionalFields = additionalFieldsName ? this.getNodeParameter(additionalFieldsName, itemIndex, {}) : {};
        const pageValue = additionalFields && typeof additionalFields === "object" ? additionalFields.page : void 0;
        shouldAutoPaginateDistricts = pageValue === void 0 || pageValue === null || pageValue === "";
      }
      if (isListCitiesOperation) {
        const additionalFieldsName = operationMeta.additionalFieldsName ?? "locations_cities_listCitiesAdditionalFields";
        const additionalFields = additionalFieldsName ? this.getNodeParameter(additionalFieldsName, itemIndex, {}) : {};
        const pageValue = additionalFields && typeof additionalFields === "object" ? additionalFields.page : void 0;
        const returnAllValue = additionalFields && typeof additionalFields === "object" ? additionalFields.returnAll : void 0;
        const limitValue = additionalFields && typeof additionalFields === "object" ? additionalFields.limit : void 0;
        const explicitPage = normalizePaginationNumber(request.qs?.page ?? pageValue);
        shouldAutoPaginateCities = explicitPage === void 0;
        citiesReturnAll = shouldAutoPaginateCities && returnAllValue === true;
        citiesLimit = limitValue;
      }
      if (isListCountriesOperation) {
        const additionalFieldsName = operationMeta.additionalFieldsName ?? "locations_countries_listCountriesAdditionalFields";
        const additionalFields = additionalFieldsName ? this.getNodeParameter(additionalFieldsName, itemIndex, {}) : {};
        const pageValue = additionalFields && typeof additionalFields === "object" ? additionalFields.page : void 0;
        const explicitPage = normalizePaginationNumber(request.qs?.page ?? pageValue);
        shouldAutoPaginateCountries = explicitPage === void 0;
      }
      const response = shouldAutoPaginateBranches ? await fetchAllBranchesPages(client, operationMeta, request, httpBody) : shouldAutoPaginateSmartList ? await fetchSmartPagedListPages(client, operationMeta, smartListRequest, httpBody, {
        returnAll: smartListReturnAll,
        limit: smartListLimit,
        noticeLarge: smartListNoticeLarge,
        noticeTruncated: smartListNoticeTruncated
      }) : shouldAutoPaginateDistricts ? await fetchAllDistrictsPages(client, operationMeta, request, httpBody) : shouldAutoPaginateCities ? await fetchSmartCitiesPages(client, operationMeta, request, httpBody, {
        returnAll: citiesReturnAll,
        limit: citiesLimit
      }) : shouldAutoPaginateCountries ? await fetchAllLocationsPages(client, operationMeta, request, httpBody) : await client.request({
        method: operationMeta.method,
        path: request.path,
        qs: request.qs,
        body: httpBody
      });
      if (isCancelShipment) {
        console.log("[SallaActions][CancelShipment][Response]", JSON.stringify({
          status: response?.status ?? null,
          ok: response?.ok ?? null,
          body: response?.body ?? response?.data ?? null
        }));
      }
      if (isReturnShipment) {
        console.log("[SallaActions][ReturnShipment][Response]", JSON.stringify({
          status: response?.status ?? null,
          ok: response?.ok ?? null,
          body: response?.body ?? response?.data ?? null
        }));
      }
      if (isListAffiliateLinks) {
        console.log("[SallaActions][ListAffiliateLinks][Response]", JSON.stringify({
          status: response?.status ?? null,
          ok: response?.ok ?? null,
          body: response?.body ?? response?.data ?? null
        }));
      }
      if (operationKey === PRODUCTS_VARIANTS_UPDATE_PRODUCT_VARIANT_OPERATION_KEY) {
        console.log("[SallaActions] UpdateProductVariant - Response received", {
          status: response?.status,
          ok: response?.ok,
          body: response?.body ?? response?.data ?? null
        });
      }
      if (!response.ok) {
        const backendEnvelope = response.data && typeof response.data === "object" ? { ...response.data } : response.body && typeof response.body === "object" ? { ...response.body } : response.raw && typeof response.raw === "object" ? { ...response.raw } : response.rawResponse && typeof response.rawResponse === "object" && typeof response.rawResponse.body === "object" ? { ...response.rawResponse.body } : {};
        const envelopeStatus = typeof backendEnvelope.backendStatus === "number" ? backendEnvelope.backendStatus : typeof backendEnvelope.status === "number" ? backendEnvelope.status : typeof response.status === "number" ? response.status : void 0;
        const envelopeRaw = backendEnvelope.raw && typeof backendEnvelope.raw === "object" ? backendEnvelope.raw : backendEnvelope.data && typeof backendEnvelope.data === "object" && typeof backendEnvelope.data.raw === "object" ? backendEnvelope.data.raw : response.raw ?? response.body ?? null;
        const errorMessageFromEnvelope = typeof backendEnvelope.backendError === "string" ? backendEnvelope.backendError : typeof backendEnvelope.message === "string" ? backendEnvelope.message : backendEnvelope.error && typeof backendEnvelope.error === "object" && typeof backendEnvelope.error.message === "string" ? backendEnvelope.error.message : void 0;
        const sallaSummary = buildSallaErrorSummary(backendEnvelope);
        const errorMessage = sallaSummary ?? errorMessageFromEnvelope ?? response.error ?? "Salla Actions request failed";
        const httpCode = envelopeStatus ?? backendEnvelope.backendStatus ?? response.status ?? 500;
        if (operationMeta.operationKey === ORDERS_CORE_CREATE_ORDER_OPERATION_KEY) {
          writeDebugFile("/tmp/salla_create_order_error.json", {
            status: response.status,
            ok: response.ok,
            error: response.error ?? null,
            data: response.data ?? null,
            raw: response.raw ?? null
          });
        }
        writeDebugFile("/tmp/salla_actions_error.json", {
          operationKey,
          status: response.status,
          backendStatus: httpCode,
          errorMessage,
          backendEnvelope,
          response
        });
        const errorPayload = {
          statusCode: httpCode,
          status: httpCode,
          message: errorMessage,
          error: backendEnvelope.backendError ?? errorMessage,
          response: {
            status: httpCode,
            statusCode: httpCode,
            body: backendEnvelope,
            data: backendEnvelope
          },
          data: backendEnvelope,
          raw: envelopeRaw ?? backendEnvelope?.raw ?? backendEnvelope
        };
        throw new import_n8n_workflow.NodeApiError(this.getNode(), errorPayload, {
          itemIndex,
          message: errorMessage,
          httpCode: httpCode ? String(httpCode) : void 0,
          description: JSON.stringify(backendEnvelope, null, 2)
        });
      }
      const returnMode = this.getNodeParameter("returnMode", itemIndex);
      const formatted = formatResponseItems(response, returnMode);
      formatted.forEach((entry) => {
        returnItems.push({
          json: entry ?? {}
        });
      });
    }
    return [returnItems];
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SallaActions
});



