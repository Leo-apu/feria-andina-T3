import { db, existeCooperativa as existeCooperativaEnDb } from "../db/cliente.js";
import type { Producto } from "../tipos.js";

export const PRODUCTOS_POR_PAGINA = 20;

/**
 * Verifica si una cooperativa existe en el repositorio de datos.
 */
export async function verificarCooperativaExiste(
  cooperativaId: number,
): Promise<boolean> {
  return existeCooperativaEnDb(cooperativaId);
}

/**
 * Lista los productos de una cooperativa paginados de a 20 elementos.
 * Usa únicamente parámetros posicionales ($1, $2, $3) en la consulta SQL.
 */
export async function listarProductos(
  cooperativaId: number,
  pagina: number,
): Promise<Producto[]> {
  const offset = (pagina - 1) * PRODUCTOS_POR_PAGINA;

  const consulta =
    "SELECT id, nombre, precio, stock, categoria, cooperativa_id, imagen_url FROM productos WHERE cooperativa_id = $1 ORDER BY id LIMIT $2 OFFSET $3";
  const resultado = await db.query<Producto>(consulta, [
    cooperativaId,
    PRODUCTOS_POR_PAGINA,
    offset,
  ]);
  return resultado.rows;
}
