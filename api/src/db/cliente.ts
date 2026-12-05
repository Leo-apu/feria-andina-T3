import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Cliente, Cooperativa, Producto } from "../tipos.js";

export interface ResultadoConsulta<T> {
  rows: T[];
}

export interface ClienteDb {
  query<T>(texto: string, valores?: unknown[]): Promise<ResultadoConsulta<T>>;
}

interface CatalogoData {
  cooperativas: Cooperativa[];
  clientes: Cliente[];
  productos: Producto[];
  pedidos: unknown[];
}

const rutaDatos = fileURLToPath(new URL("../../data/catalogo.json", import.meta.url));

async function cargarDatos(): Promise<CatalogoData> {
  const contenido = await readFile(rutaDatos, "utf8");
  return JSON.parse(contenido) as CatalogoData;
}

export function crearClienteDbArchivo(): ClienteDb {
  return {
    async query<T>(_texto: string, valores: unknown[] = []) {
      const datos = await cargarDatos();
      const cooperativaId = Number(valores[0]);
      const limite =
        valores[1] === undefined ? datos.productos.length : Number(valores[1]);
      const desplazamiento = valores[2] === undefined ? 0 : Number(valores[2]);

      const productos = datos.productos
        .filter((producto) => producto.cooperativaId === cooperativaId)
        .sort((a, b) => a.id - b.id);

      return {
        rows: productos.slice(desplazamiento, desplazamiento + limite) as T[],
      };
    },
  };
}

export const db: ClienteDb = crearClienteDbArchivo();

export async function existeCooperativa(cooperativaId: number): Promise<boolean> {
  const datos = await cargarDatos();
  return datos.cooperativas.some(
    (cooperativa) => cooperativa.id === cooperativaId,
  );
}
