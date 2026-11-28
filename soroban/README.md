# Pared Viva — Contratos Soroban

Workspace Rust con los dos contratos del proyecto. Desplegados en Stellar testnet; IDs en la tabla del [README de la raíz](../README.md) y en `../frontend/src/contracts/config.ts`.

## Contratos

- `contracts/pared-viva/` — la campaña: grilla de ladrillos, donaciones en USDC (SAC), escrow con liberación por hitos que aprueban 2 de 3 firmantes, reembolso si no se llega a la meta, eventos `donacion`/`hito` para el frontend.
- `contracts/fondo-barrio/` — fase 2: venta de láminas con reparto automático artista/fondo, aportes al fondo de mantenimiento y votación de guardianes por rondas (aún sin interfaz web).

## Desarrollo

```sh
cargo test -p pared-viva          # tests host de cada crate
cargo test -p fondo-barrio
stellar contract build            # wasm en target/wasm32v1-none/release/
```

Requiere Rust 1.84+ con target `wasm32v1-none`. En Windows, Smart App Control puede bloquear los build scripts (os error 4551): usar WSL2 o Codespaces.

## Scripts (`scripts/`)

- `desplegar.sh` — build + deploy + bindings TS + actualización de `config.ts`
- `fondear.sh <identidad|G...> <monto>` — trustline + mint de USDC de prueba
- `sembrar-demo.sh` — siembra de ladrillos para la demo; `scripts/siembra/` tiene los recuerdos reales subidos a IPFS de la campaña oficial

## Documentación relacionada

- [PARCHES.md](PARCHES.md) — parches de auditoría post-demo en rama `a/parches-post-demo` (no desplegados): paginación de `ladrillos`, rotación de firmantes, quorum del fondo, `upgrade`
- Arquitectura y decisiones: sección de contratos del [README raíz](../README.md)
