# Borrador de entrega en Apex — Pared Viva

Documento de trabajo para cargar el proyecto en Apex. Los corchetes `[COMPLETAR]` marcan datos que no deben inventarse.

## Campos del proyecto

- **Nombre:** Pared Viva
- **Tagline / descripción corta (máx. 160 caracteres):**
  > Memoria viva y crowdfunding transparente para restaurar murales barriales con USDC en Stellar.
- **Track:** Open Innovation `[CONFIRMAR EN EL FORMULARIO]`
- **Capítulo:** Argentina
- **Categoría:** Impacto social / Social impact `[CONFIRMAR NOMBRE EXACTO EN EL FORMULARIO]`
- **Etapa:** Testnet
- **Etiquetas / stack:** Soroban, Stellar SDK, Freighter, Rust, TypeScript
- **Open source:** sí
- **GitHub:** https://github.com/GabrielUlunqui/PARED-VIVA
- **Website:** https://pared-viva-production.up.railway.app/
- **Demo/video:** https://www.youtube.com/watch?v=8Pa3IYjvJoM
- **Logo/capturas:** `[COMPLETAR: subir capturas reales de home, mural, ladrillo/IPFS, firmantes y explorador]`

## Descripción larga propuesta

> Pared Viva convierte la restauración de un mural barrial en una campaña transparente y verificable. Cada vecino adopta un ladrillo digital del mural, deja un recuerdo asociado y aporta USDC de prueba en Stellar Testnet. El mural virtual se pinta en tiempo real y los recuerdos quedan vinculados al ladrillo para construir un archivo comunitario.
>
> El problema que atacamos es la desconfianza en las colectas barriales: la plata suele moverse por transferencias informales y nadie puede verificar si llegó al restaurador ni en qué etapa se gastó. Pared Viva usa un contrato Soroban como escrow público. Los fondos se liberan por hitos 40/30/30 solo cuando 2 de 3 firmantes los aprueban. Si la campaña vence sin llegar a la meta, cada donante puede recuperar su aporte. Si se supera la meta, el excedente va a un fondo de mantenimiento. En la fase 2, la venta de láminas reparte fondos entre artista y mantenimiento, y los donantes actúan como guardianes que proponen y votan próximas paredes.
>
> En la demo se puede ver una campaña real desplegada en Stellar Testnet: una grilla de 600 ladrillos, donaciones visibles on-chain, lectura del estado del contrato desde el frontend, eventos para actualizar el mural, panel de firmantes y páginas de memoria por ladrillo. Los contratos están escritos en Rust y tienen tests; el frontend usa Astro, TypeScript, Stellar SDK y Freighter/Varial.
>
> Uso de Stellar con sentido: USDC mediante Stellar Asset Contract para aportes estables; Soroban para escrow, hitos, reembolsos, guardianes y votación; eventos para actualización en vivo; bajas comisiones para microdonaciones. No usamos blockchain como adorno: las reglas críticas de confianza se ejecutan en el contrato.
>
> Validación externa: el 28/11/2026, Pao —una persona externa al equipo— probó el flujo completo en la web pública con una única indicación ("podés probarla apretando en Crear wallet de prueba"). Creó su billetera en el navegador, recibió USDC del grifo, eligió el ladrillo 344, escribió un recuerdo propio y donó 1 USDC en la campaña real de testnet, sin necesitar más ayuda. Su recuerdo fue además una propuesta de pared ("seria bueno que lo hagan con salta"), señal de que entendió la idea del proyecto. Evidencia: [transacción en Stellar Expert](https://stellar.expert/explorer/testnet/tx/a74a67ddc6626dc409479341920d32ac91d0caa2bf7344c32ab6f7836165c96b) y [ladrillo 344 en la web](https://pared-viva-production.up.railway.app/ladrillo/344). Una segunda persona, Rosario G., adoptó el ladrillo 366 y donó 10 USDC con la comisión del 3 % ya activa en el contrato: notó la comisión y la consideró justa ("no me pareció mucho, es justo diría yo"), y dijo que donaría plata real para mantener murales y obras históricas. Su prueba mostró que la web todavía decía "Donar 10,00" mientras el contrato cobraba 10,30, y por eso el modal ahora muestra a la obra / comisión / total antes de firmar. Evidencia: [transacción](https://stellar.expert/explorer/testnet/tx/fbb343802e56ed6e34be680621ea18b3f4a267b710387689bf33230829dc9808) y [ladrillo 366](https://pared-viva-production.up.railway.app/ladrillo/366).
>
> Estado actual y límites: prototipo en Testnet, sin dinero real ni inversión. La campaña de demostración (meta 100 USDC, hitos 40/30/30 USDC, aporte mínimo 1 USDC, 600 ladrillos, fecha límite 19/12/2026) quedó sembrada en 80/100 USDC con 25 donaciones reales cuyos recuerdos están en IPFS, para que una donación en vivo de 20 USDC alcance la meta y se pueda mostrar la aprobación 2 de 3; verificar el estado antes de enviar porque puede cambiar. La votación/compra de láminas existe como contrato `fondo-barrio` desplegado, pero la interfaz web de guardianes sigue en desarrollo. Antes de mainnet se requiere auditoría, revisión legal/contable, permisos de autor/propietario/municipio y una operación de rampas en pesos.

## Uso de Stellar — respuesta corta

> Pared Viva usa Stellar como capa de confianza, no como adorno. Los aportes se hacen en USDC de prueba mediante un Stellar Asset Contract. Un contrato Soroban custodia los fondos, registra cada ladrillo/recuerdo, calcula el estado de la campaña, habilita reembolsos si no se llega a la meta y libera hitos al restaurador solo con aprobaciones 2 de 3. Los eventos del contrato actualizan el mural en vivo. Un segundo contrato, `fondo-barrio`, implementa el split de láminas y la votación de guardianes para la siguiente etapa.

## Links verificables

- Repositorio: https://github.com/GabrielUlunqui/PARED-VIVA
- Contrato `pared-viva`: https://stellar.expert/explorer/testnet/contract/CBVIWDFOSP6ZSF3HDE3ZHAPQX4LF2MX2CHFX46CWZD4QNF34RFRYQABM
- USDC de prueba (SAC): https://stellar.expert/explorer/testnet/contract/CAKOGDRIVNTTJMVT5YEI5R5EY5FOBGPJSO4QOEFNHIZZBHYH7XQNSKDP
- Contrato `fondo-barrio`: https://stellar.expert/explorer/testnet/contract/CCCM7MQYYSSP56KKMCIUOU42NQGT54HRSCJU4SQKAR7ESHA3VDGRAFKR
- Transacción de validación externa: https://stellar.expert/explorer/testnet/tx/a74a67ddc6626dc409479341920d32ac91d0caa2bf7344c32ab6f7836165c96b
- Transacción de validación externa (comisión 3 %): https://stellar.expert/explorer/testnet/tx/fbb343802e56ed6e34be680621ea18b3f4a267b710387689bf33230829dc9808
- Video del pitch: https://www.youtube.com/watch?v=8Pa3IYjvJoM
- URL pública de la app: https://pared-viva-production.up.railway.app/

## Plantilla para documentar validación externa

> El registro consolidado de las pruebas está en [`VALIDACION.md`](../../VALIDACION.md), en la raíz del repo.

Completar una tabla por persona externa. No inventar datos ni usar a un integrante del equipo.

| Campo | Respuesta |
|---|---|
| Nombre o iniciales (con consentimiento) | Pao |
| Relación con el equipo | Externa al equipo (conocida) |
| Fecha y lugar | 28/11/2026, a distancia |
| Dispositivo y wallet | Navegador web; wallet de prueba generada por la propia página (sin instalar nada), Testnet |
| Qué se le pidió hacer | Probar la web publicada, con una sola indicación: "podés probarla apretando en Crear wallet de prueba" |
| Qué hizo realmente | Creó su wallet de prueba, recibió USDC del grifo, recorrió el mural, eligió el ladrillo 344, escribió un recuerdo propio y donó 1 USDC en la campaña real, sin más ayuda |
| ¿Entendió qué estaba pasando? | Sí: su recuerdo fue una propuesta para la próxima pared, o sea que entendió la dinámica del proyecto y participó de la idea |
| ¿Dónde se trabó o qué no entendió? | Lo único que necesitó fue que le señalaran el botón "Crear wallet de prueba" para arrancar; el resto del flujo lo hizo sola |
| Comentario textual útil | "seria bueno que lo hagan con salta" (su recuerdo, guardado en IPFS y visible en el ladrillo 344) |
| ¿Qué cambió el equipo después de la prueba? | Nada todavía: la prueba se hizo sobre la versión final ya publicada. Queda como mejora identificada hacer más visible la entrada de "Crear wallet de prueba", que fue el único punto donde necesitó orientación |
| Transacción testnet, si firmó | https://stellar.expert/explorer/testnet/tx/a74a67ddc6626dc409479341920d32ac91d0caa2bf7344c32ab6f7836165c96b |
| Captura/video, sin datos sensibles | https://pared-viva-production.up.railway.app/ladrillo/344 (el ladrillo con su recuerdo, en vivo) |
| Consentimiento para citarla | Sí |

#### Validación 2 — Rosario G. (comisión del 3 %)

| Campo | Respuesta |
|---|---|
| Nombre o iniciales (con consentimiento) | Rosario G. (el alias que eligió en la app) |
| Relación con el equipo | Pareja de un integrante; no participó del desarrollo |
| Fecha y lugar | 28/11/2026, a distancia |
| Dispositivo y wallet | Navegador web; wallet de prueba generada por la página, Testnet |
| Qué se le pidió hacer | Usar la web publicada y adoptar un ladrillo |
| Qué hizo realmente | Creó su wallet de prueba, eligió el ladrillo 366, escribió un recuerdo ("Me encanta saber que están fomentando arreglar algo tan lindo."), aceptó el aviso de que el recuerdo queda público en IPFS y donó 10 USDC; después revisó "Mi aporte" (1 ladrillo, guardiana) |
| ¿Entendió qué estaba pasando? | Sí: "muy intuitiva" |
| ¿Dónde se trabó o qué no entendió? | En ningún paso ("de verdad no, muy intuitiva"). Le gustó la animación 3D de la portada |
| Comentario textual útil | Sobre la comisión: "me di cuenta de la comisión pero no me pareció mucho, es justo diría yo". Sobre el problema: "es algo importante seguir manteniendo murales importantes o cosas históricas" (donaría plata real) |
| ¿Qué cambió el equipo después de la prueba? | Su donación fue la primera con la comisión activa: pagó 10,30 mientras el botón decía "Donar 10,00 USDC". Aunque ella notó la comisión por el saldo, el equipo agregó al modal el desglose a la obra / comisión / total antes de firmar, para que nadie tenga que deducirla |
| Transacción testnet, si firmó | https://stellar.expert/explorer/testnet/tx/fbb343802e56ed6e34be680621ea18b3f4a267b710387689bf33230829dc9808 |
| Captura/video, sin datos sensibles | https://pared-viva-production.up.railway.app/ladrillo/366 |
| Consentimiento para citarla | Sí (respondió las preguntas para esta validación; se la cita con su alias de la app) |

### Texto breve si solo hay una validación

> Validamos el flujo con Pao, una persona externa al equipo, el 28/11/2026. Le pedimos que probara la web publicada y la única ayuda que necesitó fue que le señaláramos el botón "Crear wallet de prueba". A partir de ahí completó sola todo el recorrido: creó su billetera, recibió USDC del grifo, eligió el ladrillo 344, escribió un recuerdo y donó 1 USDC en la campaña real. Entendió la propuesta —su recuerdo fue una sugerencia de próxima pared— y no se trabó en ningún paso. Evidencia: [transacción](https://stellar.expert/explorer/testnet/tx/a74a67ddc6626dc409479341920d32ac91d0caa2bf7344c32ab6f7836165c96b) y [ladrillo 344](https://pared-viva-production.up.railway.app/ladrillo/344).

## Tres preguntas básicas sobre el funcionamiento

**¿Cómo funciona?**
Elegís un ladrillo libre del mural, escribís un recuerdo y donás el monto que quieras (mínimo 1 USDC). El aporte va íntegro a la obra; el modelo suma una comisión del 3 % para sostener la plataforma, y antes de firmar ves el detalle: a obra, comisión y total. La plata no se la queda nadie: queda guardada en un contrato público. Cuando la campaña llega a la meta, se libera al restaurador por partes (40/30/30) y cada parte necesita la aprobación de 2 de 3 firmantes. Si no se llega a la meta antes de la fecha límite, podés pedir la devolución de todo, incluida la comisión.

**¿Tengo que instalar algo o saber de cripto?**
No. Apretás "Crear wallet de prueba" y la página genera una billetera en tu navegador en segundos, le carga USDC de mentira y ya podés donar: no se instala nada y no hace falta saber de criptomonedas. (Con una billetera real se usa Freighter, pero para probar no hace falta.)

**¿Qué pasa con mi recuerdo y mi aporte?**
El recuerdo se guarda en IPFS y queda ligado a tu ladrillo en el archivo del barrio; el aporte queda registrado en la blockchain y cualquiera puede verificarlo, incluso sin que la web exista. Además, donar te hace guardián del mural: los guardianes proponen y votan cuál es la próxima pared a restaurar.

## Checklist antes de enviar Apex

- [x] URL pública cargada.
- [ ] Video de respaldo subido y probado en navegación privada.
- [ ] Capturas reales agregadas al formulario.
- [ ] Validación externa documentada con evidencia.
- [ ] README y repo público revisados como los vería un jurado.
- [ ] Links de contratos abiertos y correctos.
- [ ] No se afirma que la interfaz de guardianes está terminada.
- [ ] Verificar que los 25 recuerdos sembrados cargan desde IPFS en `/ladrillo/<id>` (son reales, sembrados desde `soroban/scripts/siembra/`; no son CIDs `mock-*`).
- [ ] No se afirma que los recuerdos de ejemplo son testimonios reales de vecinos: son textos escritos por el equipo, aunque sí están subidos de verdad a IPFS.
- [ ] Estado de campaña verificado la mañana de la demo; estaba sembrada en 80/100 USDC para que una donación en vivo de 20 USDC complete la meta durante la presentación. Que nadie done en la oficial antes de la presentación.
