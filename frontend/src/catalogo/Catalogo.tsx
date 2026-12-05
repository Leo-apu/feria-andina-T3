import { useEffect } from "react";
import styles from "./Catalogo.module.css";
import { useAppDispatch, useAppSelector } from "../hooks.js";
import { cargarProductos } from "./catalogoSlice.js";
import { TarjetaProducto } from "./TarjetaProducto.js";

interface CatalogoProps {
  /** Identificador numérico de la cooperativa cuyo catálogo se muestra. */
  cooperativaId: number;
}

/**
 * Muestra la grilla de productos de una cooperativa consultando el slice Redux `catalogo`.
 *
 * Gestiona los estados asíncronos de carga (skeleton con `aria-busy`), error con botón
 * de reintento (`role="alert"`), estado vacío y listado con `TarjetaProducto`.
 *
 * @example
 * ```tsx
 * <Catalogo cooperativaId={10} />
 * ```
 */
export function Catalogo({ cooperativaId }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    dispatch(cargarProductos(cooperativaId));
  }, [dispatch, cooperativaId]);

  if (estado === "inicial" || estado === "cargando") {
    return (
      <div className={styles.skeletonContenedor} aria-busy="true">
        <p className={styles.cargandoTexto}>Cargando productos...</p>
        <ul className={styles.grilla} role="list">
          {[1, 2, 3, 4].map((id) => (
            <li key={id} className={styles.skeletonTarjeta}>
              <div className={styles.skeletonImagen} />
              <div className={styles.skeletonLinea} />
              <div className={styles.skeletonLineaCorta} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (estado === "error") {
    return (
      <div className={styles.alertaError} role="alert">
        <p className={styles.errorTexto}>{error}</p>
        <button
          type="button"
          className={styles.botonReintentar}
          onClick={() => dispatch(cargarProductos(cooperativaId))}
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <section className={styles.catalogo}>
      <header className={styles.encabezadoSeccion}>
        <h2 className={styles.titulo}>Catálogo de productos</h2>
        <span className={styles.contador}>
          {productos.length} {productos.length === 1 ? "producto" : "productos"}
        </span>
      </header>

      {productos.length === 0 ? (
        <div className={styles.estadoVacio}>
          <p>No hay productos disponibles en esta cooperativa.</p>
        </div>
      ) : (
        <ul className={styles.grilla} role="list">
          {productos.map((producto) => (
            <li key={producto.id} className={styles.itemGrilla}>
              <TarjetaProducto producto={producto} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
