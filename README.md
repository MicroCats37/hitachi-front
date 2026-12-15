# HITACHI frontend

The operator dashboard of the train system: a React + TypeScript SPA
built with Vite and served by Nginx.

The production bundle is **same-origin**: the browser resolves nothing
but the host that served the page, and Nginx proxies the AGX Core, the
sensor WebSocket and the MediaMTX WHEP sessions.

```bash
npm ci
npm run dev      # development server with the same-origin proxy
npm run build    # typecheck (tsc -b) and production bundle
npm run lint     # oxlint
```

The deployment on the AGX (port `3333`, proxy topology, health checks
and rollback) is documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Development template

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
