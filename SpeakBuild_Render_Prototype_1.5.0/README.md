# SpeakBuild Render Prototype 1.5.0

This is an iPad-first, standalone Node.js hosting wrapper around the supplied SpeakBuild Studio 1.4.0 browser application. The previous 1.3.1/1.3.2 packages are preserved separately as reference material and were not merged into this runtime.

## Run locally

- Requires Node.js 20+
- `npm test`
- `npm start`
- Open `http://localhost:3000`
- Health check: `http://localhost:3000/healthz`

## Render settings

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/healthz`
- Plan: Free
- Region: Oregon

## Current capabilities

The browser app retains its project prompt workflow, manual ChatGPT handoff, JSON import validation, editor, browser preview, local browser storage, project import/export, source ZIP export, static checks and QA utilities. The hosting wrapper provides static delivery and a health endpoint. It does not execute arbitrary generated projects on the server.

## ChatGPT account connection — important limitation

This prototype does **not** implement a fake ChatGPT login, scrape ChatGPT cookies, collect passwords, or store ChatGPT session tokens. A normal ChatGPT consumer sign-in is not a general-purpose authorization grant for an independent website to consume the user's ChatGPT subscription as API access. Direct Sign in with ChatGPT / plan-usage integration is available only under OpenAI's applicable partner and product arrangements. Until SpeakBuild has an approved authorization route, the existing explicit manual ChatGPT handoff remains enabled.

No OpenAI API key is required for the manual handoff. Automatic server-side AI generation is not yet implemented. Do not add API credentials or billing without explicit approval.

## Storage and security

Projects remain in the user's browser storage on that device. This prototype has no cloud account system, cross-device sync, server-side project database, or AI credential storage. The CSP permits only same-origin network requests; review any future external integrations before relaxing it. Generated code should be reviewed before use.