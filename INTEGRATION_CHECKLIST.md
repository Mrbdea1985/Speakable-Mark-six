# Base44 integration checklist — required before publishing

The supplied Craft source assumes these platform-specific functions already exist. They are not safely reconstructable without the actual Base44 app's generated configuration:

- [ ] Replace `src/api/base44Client.js` with the real Base44-generated authenticated client export.
- [ ] Replace `src/lib/auth-middleware.js` with Base44 server middleware that authenticates the request and provides `context.getBase44()`.
- [ ] Replace `src/components/auth/AuthGate.jsx` with the app's actual auth gate / login redirect.
- [ ] Register `Project` and `ProjectVersion` entities and apply the owner-scoped RLS rules.
- [ ] Confirm Base44 exposes `integrations.Core.InvokeLLM` with `response_json_schema` for this app and plan.
- [ ] Verify `asServiceRole` is only used in the server function runtime.
- [ ] Verify version creation and deletion are authorized against the owning project, not just a client-supplied project_id.
- [ ] Add the app's generated TanStack router entrypoint, root route, Tailwind/Vite configuration, and environment settings from Base44's scaffold.
- [ ] Run a complete two-account isolation test before publishing.

## Known limitations carried forward from the supplied design
- Static JavaScript balance checks are heuristic, not a full parser.
- The preview storage shim is in-memory, so app data does not persist across preview reloads when the iframe storage sandbox blocks localStorage.
- The original `postMessage` listener should be hardened by checking `event.source` against the current preview iframe.
- Export currently downloads a JSON project bundle. A separate "download three source files" export can be added after validating the target workflow.
- `ProjectVersion` owner RLS should be supplemented by a server-side check that the referenced project belongs to the current user.
