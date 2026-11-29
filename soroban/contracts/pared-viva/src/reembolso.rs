use soroban_sdk::{Address, Env};

use crate::almacen;
use crate::eventos::{ComisionPagada, Reembolso};
use crate::tipos::{Clave, Error, Estado};

pub fn reembolsar(env: &Env, donante: Address) -> Result<i128, Error> {
    donante.require_auth();

    let config = almacen::config(env);
    if almacen::estado(env, &config) != Estado::Fallida {
        return Err(Error::NoReembolsable);
    }

    let clave = Clave::Aporte(donante.clone());
    let aporte: i128 = almacen::leer(env, &clave).unwrap_or(0);
    if aporte <= 0 {
        return Err(Error::SinAporte);
    }

    // Si la campaña falla, la comisión también vuelve: el donante recupera exactamente lo que puso.
    let clave_comision = Clave::ComisionAporte(donante.clone());
    let comision: i128 = almacen::leer(env, &clave_comision).unwrap_or(0);
    let total = aporte + comision;

    almacen::guardar(env, &clave, &0i128);
    almacen::guardar(env, &Clave::Guardian(donante.clone()), &false);
    if comision > 0 {
        almacen::guardar(env, &clave_comision, &0i128);
        almacen::guardar_comision_retenida(env, almacen::comision_retenida(env) - comision);
    }
    almacen::token(env, &config).transfer(&env.current_contract_address(), &donante, &total);
    Reembolso { donante, monto: total }.publish(env);
    Ok(total)
}

pub fn retirar_excedente(env: &Env) -> Result<i128, Error> {
    let config = almacen::config(env);
    if almacen::estado(env, &config) != Estado::Completada {
        return Err(Error::CampaniaNoActiva);
    }

    let token = almacen::token(env, &config);
    let contrato = env.current_contract_address();
    // La comisión retenida no es excedente: se cobra aparte con `cobrar_comision`.
    let monto = token.balance(&contrato) - almacen::comision_retenida(env);
    if monto > 0 {
        token.transfer(&contrato, &config.fondo, &monto);
    }
    Ok(monto)
}

/// Envía la comisión retenida a su destino. Solo cuando la campaña se financió (o completó):
/// antes tiene que poder devolverse si la campaña falla. Cualquiera puede llamarla porque el
/// destino está fijado en el contrato.
pub fn cobrar_comision(env: &Env) -> Result<i128, Error> {
    let config = almacen::config(env);
    match almacen::estado(env, &config) {
        Estado::Financiada | Estado::Completada => {}
        _ => return Err(Error::MetaNoAlcanzada),
    }
    let monto = almacen::comision_retenida(env);
    if monto <= 0 {
        return Ok(0);
    }
    let comision = almacen::comision(env).ok_or(Error::ComisionInvalida)?;
    almacen::guardar_comision_retenida(env, 0);
    almacen::token(env, &config).transfer(&env.current_contract_address(), &comision.destino, &monto);
    almacen::extender_instancia(env);
    ComisionPagada { destino: comision.destino, monto }.publish(env);
    Ok(monto)
}
