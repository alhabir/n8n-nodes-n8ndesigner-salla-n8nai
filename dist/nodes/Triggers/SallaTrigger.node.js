"use strict";
var import_SallaTriggers = require("./SallaTriggers.node.js");
class SallaTrigger extends import_SallaTriggers.SallaTriggers {
  constructor() {
    super();
    this.description.displayName = "Salla Trigger";
    this.description.name = "sallaActionsTrigger";
    this.description.hidden = false;
    this.description.defaults = {
      ...this.description.defaults,
      name: "Salla Trigger"
    };
    this.description.codex = {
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
    };
  }
}
module.exports = {
  SallaTrigger
};
