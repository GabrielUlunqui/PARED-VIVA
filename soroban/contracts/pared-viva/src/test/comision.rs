// Comisión de la plataforma: 3 % (300 bps) que se SUMA a cada aporte.
use super::comun::*;
use crate::{Comision, Error, Estado};
use soroban_sdk::{testutils::Address as _, Address, String};

const BPS: u32 = 300;

fn con_comision<'a>() -> (Escenario<'a>, Address) {
    let e = escenario();
    let destino = Address::generate(&e.env);
    e.contrato.configurar_comision(&destino, &BPS);
    (e, destino)
}

fn cid(e: &Escenario, s: &str) -> String {
    String::from_str(&e.env, s)
}

#[test]
fn sin_comision_configurada_todo_sigue_igual() {
    let e = escenario();
    assert_eq!(e.contrato.comision(), None);
    assert_eq!(e.contrato.comision_de(&(10 * USDC)), 0);
    let donante = e.cuenta_con_saldo(10 * USDC);
    e.contrato.donar(&donante, &0, &cid(&e, "bafy-0"), &(10 * USDC));
    assert_eq!(e.token.balance(&donante), 0);
    assert_eq!(e.contrato.comision_retenida(), 0);
}

#[test]
fn la_comision_se_suma_y_a_la_obra_le_llega_entero() {
    let (e, destino) = con_comision();
    assert_eq!(e.contrato.comision(), Some(Comision { destino: destino.clone(), bps: BPS }));
    // donás 10 → a la obra 10, comisión 0,30, total 10,30
    assert_eq!(e.contrato.comision_de(&(10 * USDC)), 3 * USDC / 10);

    let donante = e.cuenta_con_saldo(11 * USDC);
    e.contrato.donar(&donante, &0, &cid(&e, "bafy-0"), &(10 * USDC));

    assert_eq!(e.token.balance(&donante), 11 * USDC - 103 * USDC / 10);
    assert_eq!(e.contrato.estado().recaudado, 10 * USDC); // la comisión no cuenta para la meta
    assert_eq!(e.contrato.aporte(&donante), 10 * USDC);
    assert_eq!(e.contrato.ladrillo(&0).unwrap().monto, 10 * USDC);
    assert_eq!(e.contrato.comision_retenida(), 3 * USDC / 10);
    assert_eq!(e.token.balance(&e.id), 103 * USDC / 10);
    assert_eq!(e.token.balance(&destino), 0); // retenida hasta financiar
}

#[test]
fn sin_saldo_para_la_comision_la_donacion_no_entra() {
    let (e, _) = con_comision();
    let donante = e.cuenta_con_saldo(10 * USDC); // le faltan los 0,30
    assert!(e.contrato.try_donar(&donante, &0, &cid(&e, "bafy-0"), &(10 * USDC)).is_err());
    assert!(e.contrato.ladrillo(&0).is_none());
    assert_eq!(e.token.balance(&donante), 10 * USDC);
}

#[test]
fn si_la_campania_falla_se_devuelve_aporte_y_comision() {
    let (e, _) = con_comision();
    let donante = e.cuenta_con_saldo(103 * USDC / 10);
    e.contrato.donar(&donante, &0, &cid(&e, "bafy-0"), &(10 * USDC));
    e.vencer();
    assert_eq!(e.contrato.estado().estado, Estado::Fallida);
    assert_eq!(e.contrato.try_cobrar_comision(), Err(Ok(Error::MetaNoAlcanzada)));

    let devuelto = e.contrato.reembolsar(&donante);
    assert_eq!(devuelto, 103 * USDC / 10);
    assert_eq!(e.token.balance(&donante), 103 * USDC / 10);
    assert_eq!(e.contrato.comision_retenida(), 0);
    assert_eq!(e.token.balance(&e.id), 0);
}

#[test]
fn financiada_la_comision_se_cobra_una_vez_y_no_es_excedente() {
    let (e, destino) = con_comision();
    let donante = e.cuenta_con_saldo(META * 2);
    // un aporte real con comisión + el resto simulado hasta la meta
    e.contrato.donar(&donante, &0, &cid(&e, "bafy-0"), &(100 * USDC));
    assert_eq!(e.contrato.try_cobrar_comision(), Err(Ok(Error::MetaNoAlcanzada)));
    let otro = Address::generate(&e.env);
    e.simular_aporte(&otro, META - 100 * USDC);
    assert_eq!(e.contrato.estado().estado, Estado::Financiada);

    assert_eq!(e.contrato.cobrar_comision(), 3 * USDC);
    assert_eq!(e.token.balance(&destino), 3 * USDC);
    assert_eq!(e.contrato.comision_retenida(), 0);
    assert_eq!(e.contrato.cobrar_comision(), 0); // no se cobra dos veces

    // los hitos pagan la meta completa y no queda excedente que se lleve la comisión
    for hito in 0..3u32 {
        e.contrato.aprobar_hito(&e.firmante(0), &hito);
        e.contrato.aprobar_hito(&e.firmante(1), &hito);
    }
    assert_eq!(e.token.balance(&e.config.restaurador), META);
    assert_eq!(e.contrato.retirar_excedente(), 0);
}

#[test]
fn el_excedente_no_se_lleva_la_comision_retenida() {
    let (e, destino) = con_comision();
    let donante = e.cuenta_con_saldo(META * 2);
    e.contrato.donar(&donante, &0, &cid(&e, "bafy-0"), &(100 * USDC));
    let otro = Address::generate(&e.env);
    e.simular_aporte(&otro, META - 100 * USDC + 5 * USDC); // 5 USDC de excedente
    for hito in 0..3u32 {
        e.contrato.aprobar_hito(&e.firmante(0), &hito);
        e.contrato.aprobar_hito(&e.firmante(1), &hito);
    }
    // sin cobrar la comisión antes: el excedente es solo lo que sobró de la meta
    assert_eq!(e.contrato.retirar_excedente(), 5 * USDC);
    assert_eq!(e.token.balance(&e.config.fondo), 5 * USDC);
    assert_eq!(e.contrato.cobrar_comision(), 3 * USDC);
    assert_eq!(e.token.balance(&destino), 3 * USDC);
    assert_eq!(e.token.balance(&e.id), 0);
}

#[test]
fn comision_por_encima_del_tope_o_al_propio_contrato_falla() {
    let e = escenario();
    let destino = Address::generate(&e.env);
    assert_eq!(e.contrato.try_configurar_comision(&destino, &1_001), Err(Ok(Error::ComisionInvalida)));
    assert_eq!(e.contrato.try_configurar_comision(&e.id, &BPS), Err(Ok(Error::ComisionInvalida)));
    assert!(e.contrato.try_configurar_comision(&destino, &1_000).is_ok());
}

#[test]
fn configurar_comision_exige_la_firma_del_admin() {
    let e = escenario();
    let destino = Address::generate(&e.env);
    e.contrato.configurar_comision(&destino, &BPS);
    let auths = e.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, e.config.admin);
}
