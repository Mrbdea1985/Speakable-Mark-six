# SpeakBuild — Base44 Final Build

This is the Base44-native implementation target based on the working Craft source supplied by the user.

## Architecture decision
- Base44 remains the application platform and data/auth provider.
- `Core.InvokeLLM` is called only from authenticated server functions.
- Project and ProjectVersion are owner-scoped Base44 entities.
- The app produces exactly `index.html`, `styles.css`, and `app.js`.
- Preview runs in a sandboxed iframe; its bootstrap reports runtime errors to the studio.
- No browser-side API key is used.

## Important deployment boundary
This is a **Base44 source package**, not a standalone Render/Node deployment. It must be installed into a Base44 React/TanStack Start app that has:
1. Base44 project credentials/client configuration.
2. `requireUser` server middleware and `context.getBase44()` configured by Base44.
3. The two entity schemas in `base44/entities/`.
4. The package dependencies listed in `package.json`.

The source includes the Studio workspace components that were referenced but not included in the original paste. Existing Base44-generated auth/client bootstrap files are intentionally represented as integration points rather than fabricated credentials.

## Install / integration
1. Create/open the Base44 React + TanStack Start application.
2. Copy `src/`, `base44/entities/`, and configuration files into that app, merging rather than overwriting its generated Base44 client/auth files.
3. Confirm `@/api/base44Client` exports the authenticated Base44 client and `requireUser` exposes `context.getBase44()`.
4. Configure the entity schemas and access rules.
5. Install dependencies, run the Base44 preview, and test with a non-admin account.
6. Test first build, edit, save, check, repair, restore, export, sign-out, and a second user's isolation before publishing.

## Security notes
- Never expose a Base44 service-role token or AI key in browser code.
- The server functions use authenticated middleware, but ownership must also be enforced in entity RLS.
- Preview iframe uses `sandbox="allow-scripts"` (no same-origin); generated apps therefore receive an in-memory storage shim if browser storage is inaccessible.
- The message listener checks the preview source marker. For a hardened deployment, additionally validate `event.source` against the current iframe's `contentWindow`.

## Included
- Server build and repair functions
- Studio state hook
- Preview builder and static checks
- Public landing and authenticated dashboard/studio routes
- Workspace UI: Studio, editor, preview, prompt bar, plan, checks, history, cards, voice input
- Project and ProjectVersion schemas
