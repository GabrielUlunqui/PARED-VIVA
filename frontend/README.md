# Pared Viva — Frontend

Web de Pared Viva: el mural interactivo donde cada vecino adopta un ladrillo, deja un recuerdo en IPFS y dona en USDC de prueba sobre Stellar/Soroban. Documentación general en el [README de la raíz](../README.md).

## Stack

- **Astro 7** con adapter `@astrojs/node` (salida server: hay endpoints API y páginas SSR con cache)
- **Tailwind 4** (tokens en `src/styles/global.css`)
- **three.js** solo en la portada (import dinámico)
- `@stellar/stellar-sdk` + Freighter, más una **billetera de prueba** en el navegador que no requiere extensión

## Correr en desarrollo

```sh
cp .env.example .env   # revisar valores; PINATA_JWT nunca se commitea
npm ci
npm run dev            # http://localhost:4321
```

Variables clave: `PUBLIC_USAR_MOCK=false` para testnet real, `PUBLIC_CAMPANIA=ensayo` para la campaña de ensayo (meta 10 USDC), `PINATA_JWT` para subir recuerdos a IPFS, `DOMINIO_PUBLICO` para el QR del cartel en producción.

## Scripts

- `npm run dev` / `npm run build` / `npm run preview`
- `npm run check` — tipos y diagnósticos de Astro (corre en CI)

## Estructura de `src/`

- `pages/` — rutas: `/` (mural y donación), `/ladrillo/[id]`, `/archivo`, `/firmantes`, `/mi-aporte`, `/guardianes`, `/cartel` (QR para proyectar), `/admin`, `/reglas`, `/terminos`, `/privacidad`
- `pages/api/` — endpoints: `grifo` (USDC de prueba para la billetera demo), `subir` (pinning a IPFS), `firmar-demo`, `campania-activa`, `admin/*`; moderación (`reportar`, `ocultos`) en curso
- `components/` — mural (`MuralGrid`, `Progreso`, `CalleArte` 3D), `donar/DonarModal`, `wallet/`, `prueba/PanelPrueba`, `ui/` (Boton, Tarjeta, Modal…)
- `lib/` — `stellar/` (cliente, transacciones, eventos, errores), `datos/` (fuente mock/red), `ipfs/`, `formato.ts`
- `contracts/` — bindings TypeScript generados desde los wasm (`config.ts` tiene los IDs desplegados)
- `middleware.ts` — cabeceras de seguridad (CSP report-only, nosniff, frame-deny)

Las lecturas on-chain se deduplican con un memo corto y un único poller de eventos compartido; las páginas SSR (`/ladrillo/[id]`, `/archivo`) mandan `Cache-Control` con `stale-while-revalidate`.
