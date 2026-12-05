import styles from "./TarjetaProducto.module.css";
import type { Producto } from "../types.js";

interface TarjetaProductoProps {
  /** Datos del producto del dominio a renderizar en la tarjeta. */
  producto: Producto;
}

/**
 * Tarjeta visual de un producto del catálogo de Feria Andina.
 *
 * Muestra imagen accesible (`alt`), categoría, nombre como encabezado (`h3`),
 * precio formateado en pesos argentinos (`ARS`) y disponibilidad de stock.
 * Cuando `producto.stock === 0`, reemplaza la cantidad por la leyenda `"Sin stock"`
 * manteniendo visible el precio de referencia (criterio del Paso 2).
 *
 * @example
 * ```tsx
 * <TarjetaProducto
 *   producto={{
 *     id: 1,
 *     nombre: "Miel de monte",
 *     precio: 1200,
 *     stock: 8,
 *     categoria: "Almacén",
 *     cooperativaId: 10,
 *     imagenUrl: "/images/miel.jpg",
 *   }}
 * />
 * ```
 */
export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  const precioEnPesos = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(producto.precio);

  const sinStock = producto.stock === 0;

  return (
    <article className={styles.tarjeta}>
      <div className={styles.contenedorImagen}>
        <img
          className={styles.imagen}
          src={producto.imagenUrl}
          alt={producto.nombre}
          loading="lazy"
          decoding="async"
        />
        <span className={styles.badgeCategoria}>{producto.categoria}</span>
      </div>

      <div className={styles.cuerpo}>
        <span
          className={`${styles.stockBadge} ${sinStock ? styles.agotado : styles.disponible}`}
        >
          {sinStock ? "Sin stock" : `Stock: ${producto.stock}`}
        </span>
        <h3 className={styles.titulo}>{producto.nombre}</h3>
        <p className={styles.precio}>{precioEnPesos}</p>
      </div>
    </article>
  );
}
