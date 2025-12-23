# n8n Designer – Salla Nodes (Actions + Triggers)

A community node package that lets you **receive and handle Salla webhook events** and run **Salla Actions** inside n8n workflows, with support for multi-endpoint workflows and event-based routing.

This package is built for merchants and automation builders who want to connect Salla stores to n8n with a clean, workflow-first experience.

## Key Features
- **Salla Trigger**: Receive Salla events inside n8n and use them to start workflows.
- **Salla Actions**: Perform Salla operations through configurable nodes.
- **Workflow-friendly design**: Designed for multi-step automations and event-based routing patterns.
- **Consistent node UX**: Clear node naming and grouping for easier navigation in the node list.

## Installation

### n8n Self-hosted
Install via npm in your n8n environment:

```bash
npm install n8n-nodes-n8ndesigner-salla-n8nai
```

Then restart n8n.

> Note: Availability in n8n Cloud depends on n8n’s community node policies.

## Usage
1. Add the **Salla Trigger** node to start a workflow from Salla events.
2. Add **Salla Actions** nodes to perform operations as part of the same workflow.
3. Use standard n8n nodes (IF, Switch, HTTP Request, Set, Code, etc.) to route and transform data.

## Support & Contact
- Website: https://n8ndesigner.com/
- Email: support@n8ndesigner.com
- Telegram Community: t.me/+nrnxntkvDn1kNTBk
- News Channel: t.me/+QPFFnJNnnrM5NmVk

## License
MIT — Copyright (c) 2025 n8n Designer
