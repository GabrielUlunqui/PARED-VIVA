# Runbook de la demo — Pared Viva

Este runbook es para la mañana de la presentación. La campaña oficial está en **Stellar Testnet**; no uses fondos reales ni hagas transacciones de prueba sobre la campaña oficial salvo que sean parte del plan.

> **Estado preparado por el equipo:** la campaña oficial (meta **100 USDC**, hitos 40/30/30 USDC, aporte mínimo 1 USDC, 600 ladrillos, fecha límite 19/12/2026) quedó sembrada en **80/100 USDC** con 25 donaciones reales cuyos recuerdos están en IPFS. Una donación en vivo de **20 USDC** alcanza la meta y la deja `Financiada` para mostrar la aprobación 2 de 3 del hito 0 (**40 USDC** al restaurador). Los hitos no se pueden aprobar antes de llegar a la meta. Verificarlo igual la mañana de la demo porque el estado puede cambiar.

## Campaña de ensayo

Para probar Freighter, IPFS (`PINATA_JWT`) y la aprobación de hitos **sin tocar la campaña oficial**, hay una segunda instancia del mismo contrato con meta de 10 USDC (hitos 4/3/3 USDC, aporte mínimo 1 USDC):

- ID: [`CCSMURJVJBEVNCULQTYHGQP7JTNWA5SZGYHQGI5WPBUV6TEQS7K2ZTTP`](https://stellar.expert/explorer/testnet/contract/CCSMURJVJBEVNCULQTYHGQP7JTNWA5SZGYHQGI5WPBUV6TEQS7K2ZTTP) (alias local `pared-viva-ensayo`).
- En `frontend/.env`: `PUBLIC_CAMPANIA=ensayo` y reiniciar el dev server. La franja de testnet muestra "Campaña de ensayo".
- Donando 10 USDC o más queda `Financiada` y se puede ensayar `/firmantes` (o por CLI: `stellar contract invoke --id pared-viva-ensayo --network testnet --source-account firmante1 -- aprobar_hito --firmante firmante1 --hito 0`).
- **Antes de presentar, volver a `PUBLIC_CAMPANIA=oficial`** (o borrar la línea) y reiniciar el server.

## Regla de oro

Después de dejar la campaña cerca de la meta, **no hacer donaciones de prueba en la campaña oficial**. Una sola donación pequeña puede completar la meta antes de tiempo y la demo pierde el momento “se alcanza la meta en vivo”. Para probar wallets/IPFS usar otra campaña o hacerlo antes de sembrar el estado final.

---

## Escenario normal: la mañana de la demo

### 1. Congelar código e IDs

```sh
git status --short
```

- El código de la laptop de presentación debe ser el de `main`/la rama acordada.
- No redesplegar contratos salvo emergencia.
- Confirmar que los IDs de `frontend/src/contracts/config.ts` son los del despliegue oficial.

### 2. Leer el estado real sin transaccionar

Desde `soroban/`:

```sh
stellar contract invoke --id pared-viva --network testnet --send no --source-account admin -- estado
```

Confirmar:

- `estado: Activa` antes de empezar;
- meta 100 USDC (`1000000000` unidades);
- recaudado en 80 USDC (o muy cerca de la meta si ya hubo donaciones);
- `hito_actual: 0`;
- grilla 20 × 30 y aporte mínimo 1 USDC.

También se puede abrir el contrato en Stellar Expert:

- [`pared-viva`](https://stellar.expert/explorer/testnet/contract/CBVIWDFOSP6ZSF3HDE3ZHAPQX4LF2MX2CHFX46CWZD4QNF34RFRYQABM)

### 3. Confirmar el monto de la donación en vivo

Con la siembra en 80/100 USDC, la donación en vivo es de **20 USDC exactos**: completa la meta en pantalla. La billetera de prueba recibe 100 USDC del grifo, así que alcanza y sobra. Decidir antes de subir quién dona y no improvisar otro número en el escenario.

**Plan B:** si alguien (el público, un ensayo accidental) ya completó la meta antes, no pasa nada grave: la campaña ya está `Financiada` y se aprueba el hito directamente. El momento “se alcanza la meta en vivo” se reemplaza por “miren, ya llegamos gracias a estas donaciones; ahora vean cómo se libera la plata por hitos”.

### 4. Verificar la laptop y las wallets

- Freighter/Varial instalada y en **Testnet**.
- Cuenta donante con XLM para fees, trustline USDC y saldo suficiente.
- `frontend/.env` existe y tiene:
  ```env
  PUBLIC_USAR_MOCK=false
  PINATA_JWT=<jwt real de Pinata>
  ```
- Probar que `/api/subir` no responde 503 por falta de `PINATA_JWT`.
- Firmantes disponibles. El camino fácil es el panel **“Firmar como firmante de demo”** dentro de `/firmantes`: con `FIRMA_DEMO` configurada en el servidor, las claves de los tres firmantes de demo quedan en el backend y se aprueba con un clic (solo testnet). Verificar antes de presentar que el panel aparece. Si no está disponible, se puede aprobar por CLI con las identidades locales:

```sh
stellar contract invoke --id pared-viva --network testnet --source-account firmante1 \
  -- aprobar_hito --firmante firmante1 --hito 0

stellar contract invoke --id pared-viva --network testnet --source-account firmante2 \
  -- aprobar_hito --firmante firmante2 --hito 0
```

La primera aprobación no pasa nada visible; la segunda libera el hito 0 (**40 USDC**) al restaurador.

### 5. Levantar la app y preparar el QR

Sin deploy público, usar la red local:

```sh
cd frontend
npm ci
npm run dev -- --host 0.0.0.0
```

- Anotar la IP LAN de la laptop.
- Abrir `/cartel?url=http://IP-LAN:4321` y probar el QR con un teléfono real conectado a la misma red.
- Si hay deploy público, usar esa URL en vez de la IP LAN.
- Dejar claro que el celular es **modo lectura**: la donación en vivo se firma desde la laptop.

### 6. Abrir las ventanas de la demo

Antes de presentar, dejar pestañas listas con:

1. home `/` con el mural;
2. `/firmantes`;
3. un `/ladrillo/<id>` ocupado;
4. Stellar Expert del contrato;
5. video de respaldo descargado/abierto;
6. segunda ventana o navegador para ver el mural actualizarse.

### 7. Ensayo cronometrado

Hacer dos ensayos del guion sin transaccionar en la campaña oficial:

- explicar problema;
- mostrar QR/modo lectura;
- simular dónde se elegirá el ladrillo;
- mostrar `/firmantes` y explicar qué pasará con 1/2 y 2/3;
- abrir video de respaldo y verificar sonido/pantalla completa.

---

## Recuperación si testnet se resetea o hay que redesplegar

> Solo para emergencia. Este procedimiento no está automatizado completo: conviene cronometrarlo una vez si se quiere depender de él.

Desde `soroban/`:

```sh
# 1) Recuperar/fondear cuentas locales existentes.
for n in admin restaurador firmante1 firmante2 firmante3 fondo vecino; do
  if stellar keys address "$n" >/dev/null 2>&1; then
    stellar keys fund "$n" --network testnet
  else
    stellar keys generate "$n" --network testnet --fund
  fi
done

# 2) Recrear el USDC de prueba emitido por admin y su contrato SAC.
stellar contract asset deploy \
  --asset "USDC:$(stellar keys address admin)" \
  --source-account admin --network testnet --alias usdc

# 3) Asegurar trustlines/saldos de cuentas operativas.
./scripts/fondear.sh restaurador 1
./scripts/fondear.sh fondo 1
./scripts/fondear.sh vecino 100

# 4) Compilar y desplegar ambos contratos con la configuración de la demo
#    (meta 100 USDC; desplegar.sh usa META_USDC=1000 por defecto, por eso va explícito),
#    regenerar bindings y actualizar config.ts.
META_USDC=100 ./scripts/desplegar.sh --ambos

# 5) Sembrar 80 USDC con los 25 recuerdos reales de IPFS.
#    Usa scripts/siembra/siembra.tsv (ladrillo, monto, CID): suma exactamente 80 USDC.
#    Los CIDs ya están en IPFS; si falta siembra.tsv, regenerarlo antes con
#    `node scripts/siembra/subir-recuerdos.mjs` (necesita PINATA_JWT).
./scripts/sembrar-campania.sh

# 6) Verificar sin transaccionar.
stellar contract invoke --id pared-viva --network testnet --send no --source-account admin -- estado
stellar contract invoke --id pared-viva --network testnet --send no --source-account admin -- ladrillos
```

Después:

- revisar el diff de `frontend/src/contracts/config.ts` y de los bindings generados;
- actualizar los IDs del README si cambiaron;
- correr `npm run check` y `npm run build` en `frontend/`;
- volver al escenario normal.

---

## Checklist de 10 minutos antes de presentar

- [ ] `git status` revisado y no se toca más código.
- [ ] `estado()` leído en solo lectura: campaña `Activa`, recaudado 80/100 USDC (o el estado acordado si cambió), `hito_actual=0`.
- [ ] Server levantado en la laptop y home cargando datos reales (`PUBLIC_USAR_MOCK=false`).
- [ ] `PINATA_JWT` configurado; la subida de recuerdos no está en error 503.
- [ ] Freighter/Varial en Testnet; donante con XLM, trustline y USDC suficiente.
- [ ] Donación en vivo de 20 USDC decidida y asignada; nadie hace donaciones de prueba en la campaña oficial. Si la meta ya se completó, activar el plan B (aprobar el hito directamente).
- [ ] Panel “Firmar como firmante de demo” (`FIRMA_DEMO`) visible en `/firmantes`, o firmante 1 y 2 listos por CLI con los comandos de arriba.
- [ ] QR probado desde un teléfono real; copy explicado como modo lectura.
- [ ] Video de respaldo abierto/descargado y una captura del explorador disponible.
- [ ] Plan C listo: si falla testnet o Pinata, cambiar `.env` a `PUBLIC_USAR_MOCK=true`, reiniciar el server y presentar el mock como simulación de UX, sin afirmar que es blockchain real.
