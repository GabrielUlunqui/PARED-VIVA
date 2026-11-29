import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CBVIWDFOSP6ZSF3HDE3ZHAPQX4LF2MX2CHFX46CWZD4QNF34RFRYQABM",
  }
} as const

export const Errors = {
  1: {message:"CampaniaNoActiva"},
  2: {message:"LadrilloOcupado"},
  3: {message:"LadrilloInvalido"},
  4: {message:"NoEsFirmante"},
  5: {message:"YaAprobado"},
  6: {message:"HitoInvalido"},
  7: {message:"MetaNoAlcanzada"},
  8: {message:"NoReembolsable"},
  9: {message:"SinAporte"},
  20: {message:"MontoInsuficiente"},
  21: {message:"RecuerdoInvalido"},
  22: {message:"NoEsAprobador"},
  23: {message:"ComisionInvalida"}
}


export interface Config {
  admin: string;
  aporte_minimo: i128;
  columnas: u32;
  fecha_limite: u64;
  filas: u32;
  firmantes: Array<string>;
  fondo: string;
  hitos: Array<i128>;
  meta: i128;
  restaurador: string;
  token: string;
}

export type Estado = {tag: "Activa", values: void} | {tag: "Financiada", values: void} | {tag: "Completada", values: void} | {tag: "Fallida", values: void};


export interface Resumen {
  aporte_minimo: i128;
  columnas: u32;
  estado: Estado;
  fecha_limite: u64;
  filas: u32;
  hito_actual: u32;
  hitos: Array<i128>;
  meta: i128;
  recaudado: i128;
}


/**
 * Comisión que se SUMA a cada aporte (no se descuenta de la obra): el donante paga
 * `monto + monto * bps / 10_000`. Queda retenida en el contrato hasta que la campaña
 * se financia; si la campaña falla se devuelve junto con el aporte.
 */
export interface Comision {
  bps: u32;
  destino: string;
}


export interface Ladrillo {
  donante: string;
  fecha: u64;
  id: u32;
  monto: i128;
  recuerdo: string;
}







export interface Client {
  /**
   * Construct and simulate a donar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  donar: ({donante, ladrillo_id, recuerdo_cid, monto}: {donante: string, ladrillo_id: u32, recuerdo_cid: string, monto: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a aporte transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  aporte: ({donante}: {donante: string}, options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a estado transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  estado: (options?: MethodOptions) => Promise<AssembledTransaction<Resumen>>

  /**
   * Construct and simulate a upgrade transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  upgrade: ({hash}: {hash: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a comision transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  comision: (options?: MethodOptions) => Promise<AssembledTransaction<Option<Comision>>>

  /**
   * Construct and simulate a ladrillo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  ladrillo: ({id}: {id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Ladrillo>>>

  /**
   * Construct and simulate a firmantes transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  firmantes: (options?: MethodOptions) => Promise<AssembledTransaction<Array<string>>>

  /**
   * Construct and simulate a ladrillos transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  ladrillos: (options?: MethodOptions) => Promise<AssembledTransaction<Array<Ladrillo>>>

  /**
   * Construct and simulate a reembolsar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  reembolsar: ({donante}: {donante: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<i128>>>

  /**
   * Construct and simulate a comision_de transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  comision_de: ({monto}: {monto: i128}, options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a es_guardian transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  es_guardian: ({direccion}: {direccion: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a aprobaciones transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  aprobaciones: ({hito}: {hito: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Array<string>>>

  /**
   * Construct and simulate a aprobar_hito transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  aprobar_hito: ({firmante, hito}: {firmante: string, hito: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a rotar_firmante transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  rotar_firmante: ({aprobador1, aprobador2, saliente, nuevo}: {aprobador1: string, aprobador2: string, saliente: string, nuevo: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a total_ocupados transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  total_ocupados: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a cobrar_comision transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  cobrar_comision: (options?: MethodOptions) => Promise<AssembledTransaction<Result<i128>>>

  /**
   * Construct and simulate a ladrillos_pagina transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  ladrillos_pagina: ({desde, limite}: {desde: u32, limite: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Array<Ladrillo>>>

  /**
   * Construct and simulate a comision_retenida transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  comision_retenida: (options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a retirar_excedente transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  retirar_excedente: (options?: MethodOptions) => Promise<AssembledTransaction<Result<i128>>>

  /**
   * Construct and simulate a configurar_comision transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  configurar_comision: ({destino, bps}: {destino: string, bps: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
        /** Constructor/Initialization Args for the contract's `__constructor` method */
        {config}: {config: Config},
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy({config}, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAAAAAAAAAAAFZG9uYXIAAAAAAAAEAAAAAAAAAAdkb25hbnRlAAAAABMAAAAAAAAAC2xhZHJpbGxvX2lkAAAAAAQAAAAAAAAADHJlY3VlcmRvX2NpZAAAABAAAAAAAAAABW1vbnRvAAAAAAAACwAAAAEAAAPpAAAAAgAAAAM=",
        "AAAAAAAAAAAAAAAGYXBvcnRlAAAAAAABAAAAAAAAAAdkb25hbnRlAAAAABMAAAABAAAACw==",
        "AAAAAAAAAAAAAAAGZXN0YWRvAAAAAAAAAAAAAQAAB9AAAAAHUmVzdW1lbgA=",
        "AAAAAAAAAAAAAAAHdXBncmFkZQAAAAABAAAAAAAAAARoYXNoAAAD7gAAACAAAAAA",
        "AAAAAAAAAAAAAAAIY29taXNpb24AAAAAAAAAAQAAA+gAAAfQAAAACENvbWlzaW9u",
        "AAAAAAAAAAAAAAAIbGFkcmlsbG8AAAABAAAAAAAAAAJpZAAAAAAABAAAAAEAAAPoAAAH0AAAAAhMYWRyaWxsbw==",
        "AAAAAAAAAAAAAAAJZmlybWFudGVzAAAAAAAAAAAAAAEAAAPqAAAAEw==",
        "AAAAAAAAAAAAAAAJbGFkcmlsbG9zAAAAAAAAAAAAAAEAAAPqAAAH0AAAAAhMYWRyaWxsbw==",
        "AAAAAAAAAAAAAAAKcmVlbWJvbHNhcgAAAAAAAQAAAAAAAAAHZG9uYW50ZQAAAAATAAAAAQAAA+kAAAALAAAAAw==",
        "AAAAAAAAAAAAAAALY29taXNpb25fZGUAAAAAAQAAAAAAAAAFbW9udG8AAAAAAAALAAAAAQAAAAs=",
        "AAAAAAAAAAAAAAALZXNfZ3VhcmRpYW4AAAAAAQAAAAAAAAAJZGlyZWNjaW9uAAAAAAAAEwAAAAEAAAAB",
        "AAAAAAAAAAAAAAAMYXByb2JhY2lvbmVzAAAAAQAAAAAAAAAEaGl0bwAAAAQAAAABAAAD6gAAABM=",
        "AAAAAAAAAAAAAAAMYXByb2Jhcl9oaXRvAAAAAgAAAAAAAAAIZmlybWFudGUAAAATAAAAAAAAAARoaXRvAAAABAAAAAEAAAPpAAAAAgAAAAM=",
        "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAEAAAAAAAAABmNvbmZpZwAAAAAH0AAAAAZDb25maWcAAAAAAAA=",
        "AAAAAAAAAAAAAAAOcm90YXJfZmlybWFudGUAAAAAAAQAAAAAAAAACmFwcm9iYWRvcjEAAAAAABMAAAAAAAAACmFwcm9iYWRvcjIAAAAAABMAAAAAAAAACHNhbGllbnRlAAAAEwAAAAAAAAAFbnVldm8AAAAAAAATAAAAAQAAA+kAAAACAAAAAw==",
        "AAAAAAAAAAAAAAAOdG90YWxfb2N1cGFkb3MAAAAAAAAAAAABAAAABA==",
        "AAAAAAAAAAAAAAAPY29icmFyX2NvbWlzaW9uAAAAAAAAAAABAAAD6QAAAAsAAAAD",
        "AAAAAAAAAAAAAAAQbGFkcmlsbG9zX3BhZ2luYQAAAAIAAAAAAAAABWRlc2RlAAAAAAAABAAAAAAAAAAGbGltaXRlAAAAAAAEAAAAAQAAA+oAAAfQAAAACExhZHJpbGxv",
        "AAAAAAAAAAAAAAARY29taXNpb25fcmV0ZW5pZGEAAAAAAAAAAAAAAQAAAAs=",
        "AAAAAAAAAAAAAAARcmV0aXJhcl9leGNlZGVudGUAAAAAAAAAAAAAAQAAA+kAAAALAAAAAw==",
        "AAAAAAAAAAAAAAATY29uZmlndXJhcl9jb21pc2lvbgAAAAACAAAAAAAAAAdkZXN0aW5vAAAAABMAAAAAAAAAA2JwcwAAAAAEAAAAAQAAA+kAAAACAAAAAw==",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAADQAAAAAAAAAQQ2FtcGFuaWFOb0FjdGl2YQAAAAEAAAAAAAAAD0xhZHJpbGxvT2N1cGFkbwAAAAACAAAAAAAAABBMYWRyaWxsb0ludmFsaWRvAAAAAwAAAAAAAAAMTm9Fc0Zpcm1hbnRlAAAABAAAAAAAAAAKWWFBcHJvYmFkbwAAAAAABQAAAAAAAAAMSGl0b0ludmFsaWRvAAAABgAAAAAAAAAPTWV0YU5vQWxjYW56YWRhAAAAAAcAAAAAAAAADk5vUmVlbWJvbHNhYmxlAAAAAAAIAAAAAAAAAAlTaW5BcG9ydGUAAAAAAAAJAAAAAAAAABFNb250b0luc3VmaWNpZW50ZQAAAAAAABQAAAAAAAAAEFJlY3VlcmRvSW52YWxpZG8AAAAVAAAAAAAAAA1Ob0VzQXByb2JhZG9yAAAAAAAAFgAAAAAAAAAQQ29taXNpb25JbnZhbGlkYQAAABc=",
        "AAAAAQAAAAAAAAAAAAAABkNvbmZpZwAAAAAACwAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAA1hcG9ydGVfbWluaW1vAAAAAAAACwAAAAAAAAAIY29sdW1uYXMAAAAEAAAAAAAAAAxmZWNoYV9saW1pdGUAAAAGAAAAAAAAAAVmaWxhcwAAAAAAAAQAAAAAAAAACWZpcm1hbnRlcwAAAAAAA+oAAAATAAAAAAAAAAVmb25kbwAAAAAAABMAAAAAAAAABWhpdG9zAAAAAAAD6gAAAAsAAAAAAAAABG1ldGEAAAALAAAAAAAAAAtyZXN0YXVyYWRvcgAAAAATAAAAAAAAAAV0b2tlbgAAAAAAABM=",
        "AAAAAgAAAAAAAAAAAAAABkVzdGFkbwAAAAAABAAAAAAAAAAAAAAABkFjdGl2YQAAAAAAAAAAAAAAAAAKRmluYW5jaWFkYQAAAAAAAAAAAAAAAAAKQ29tcGxldGFkYQAAAAAAAAAAAAAAAAAHRmFsbGlkYQA=",
        "AAAAAQAAAAAAAAAAAAAAB1Jlc3VtZW4AAAAACQAAAAAAAAANYXBvcnRlX21pbmltbwAAAAAAAAsAAAAAAAAACGNvbHVtbmFzAAAABAAAAAAAAAAGZXN0YWRvAAAAAAfQAAAABkVzdGFkbwAAAAAAAAAAAAxmZWNoYV9saW1pdGUAAAAGAAAAAAAAAAVmaWxhcwAAAAAAAAQAAAAAAAAAC2hpdG9fYWN0dWFsAAAAAAQAAAAAAAAABWhpdG9zAAAAAAAD6gAAAAsAAAAAAAAABG1ldGEAAAALAAAAAAAAAAlyZWNhdWRhZG8AAAAAAAAL",
        "AAAAAQAAAOhDb21pc2nDs24gcXVlIHNlIFNVTUEgYSBjYWRhIGFwb3J0ZSAobm8gc2UgZGVzY3VlbnRhIGRlIGxhIG9icmEpOiBlbCBkb25hbnRlIHBhZ2EKYG1vbnRvICsgbW9udG8gKiBicHMgLyAxMF8wMDBgLiBRdWVkYSByZXRlbmlkYSBlbiBlbCBjb250cmF0byBoYXN0YSBxdWUgbGEgY2FtcGHDsWEKc2UgZmluYW5jaWE7IHNpIGxhIGNhbXBhw7FhIGZhbGxhIHNlIGRldnVlbHZlIGp1bnRvIGNvbiBlbCBhcG9ydGUuAAAAAAAAAAhDb21pc2lvbgAAAAIAAAAAAAAAA2JwcwAAAAAEAAAAAAAAAAdkZXN0aW5vAAAAABM=",
        "AAAAAQAAAAAAAAAAAAAACExhZHJpbGxvAAAABQAAAAAAAAAHZG9uYW50ZQAAAAATAAAAAAAAAAVmZWNoYQAAAAAAAAYAAAAAAAAAAmlkAAAAAAAEAAAAAAAAAAVtb250bwAAAAAAAAsAAAAAAAAACHJlY3VlcmRvAAAAEA==",
        "AAAABQAAAAAAAAAAAAAACERvbmFjaW9uAAAAAQAAAAhkb25hY2lvbgAAAAQAAAAAAAAAC2xhZHJpbGxvX2lkAAAAAAQAAAABAAAAAAAAAAdkb25hbnRlAAAAABMAAAAAAAAAAAAAAAVtb250bwAAAAAAAAsAAAAAAAAAAAAAAAhyZWN1ZXJkbwAAABAAAAAAAAAAAQ==",
        "AAAABQAAAAAAAAAAAAAACVJlZW1ib2xzbwAAAAAAAAEAAAAJcmVlbWJvbHNvAAAAAAAAAgAAAAAAAAAHZG9uYW50ZQAAAAATAAAAAAAAAAAAAAAFbW9udG8AAAAAAAALAAAAAAAAAAE=",
        "AAAABQAAAAAAAAAAAAAACkhpdG9QYWdhZG8AAAAAAAEAAAAJaGl0b19wYWdvAAAAAAAAAwAAAAAAAAAEaGl0bwAAAAQAAAABAAAAAAAAAAtyZXN0YXVyYWRvcgAAAAATAAAAAAAAAAAAAAAFbW9udG8AAAAAAAALAAAAAAAAAAE=",
        "AAAABQAAAAAAAAAAAAAADEhpdG9BcHJvYmFkbwAAAAEAAAAHaGl0b19vawAAAAADAAAAAAAAAARoaXRvAAAABAAAAAEAAAAAAAAACGZpcm1hbnRlAAAAEwAAAAAAAAAAAAAADGFwcm9iYWNpb25lcwAAAAQAAAAAAAAAAQ==",
        "AAAABQAAAAAAAAAAAAAADkNvbWlzaW9uUGFnYWRhAAAAAAABAAAADWNvbWlzaW9uX3BhZ28AAAAAAAACAAAAAAAAAAdkZXN0aW5vAAAAABMAAAAAAAAAAAAAAAVtb250bwAAAAAAAAsAAAAAAAAAAQ==",
        "AAAABQAAAAAAAAAAAAAAD0NvbWlzaW9uQ29icmFkYQAAAAABAAAACGNvbWlzaW9uAAAAAwAAAAAAAAALbGFkcmlsbG9faWQAAAAABAAAAAEAAAAAAAAAB2RvbmFudGUAAAAAEwAAAAAAAAAAAAAABW1vbnRvAAAAAAAACwAAAAAAAAAB" ]),
      options
    )
  }
  public readonly fromJSON = {
    donar: this.txFromJSON<Result<void>>,
        aporte: this.txFromJSON<i128>,
        estado: this.txFromJSON<Resumen>,
        upgrade: this.txFromJSON<null>,
        comision: this.txFromJSON<Option<Comision>>,
        ladrillo: this.txFromJSON<Option<Ladrillo>>,
        firmantes: this.txFromJSON<Array<string>>,
        ladrillos: this.txFromJSON<Array<Ladrillo>>,
        reembolsar: this.txFromJSON<Result<i128>>,
        comision_de: this.txFromJSON<i128>,
        es_guardian: this.txFromJSON<boolean>,
        aprobaciones: this.txFromJSON<Array<string>>,
        aprobar_hito: this.txFromJSON<Result<void>>,
        rotar_firmante: this.txFromJSON<Result<void>>,
        total_ocupados: this.txFromJSON<u32>,
        cobrar_comision: this.txFromJSON<Result<i128>>,
        ladrillos_pagina: this.txFromJSON<Array<Ladrillo>>,
        comision_retenida: this.txFromJSON<i128>,
        retirar_excedente: this.txFromJSON<Result<i128>>,
        configurar_comision: this.txFromJSON<Result<void>>
  }
}