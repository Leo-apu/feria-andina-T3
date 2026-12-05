# Contrato de API y Componentes · Catálogo de Feria Andina

## Endpoint `GET /productos`

Devuelve el listado paginado de productos pertenecientes a una cooperativa.

### URL base

- Desarrollo backend: `http://localhost:3001`
- Proxy en desarrollo frontend (Vite): `/productos` -> `http://localhost:3001/productos`

### Parámetros de consulta (Query Params)

| Parámetro | Tipo | Obligatorio | Regla de validación | Default |
| --- | --- | --- | --- | --- |
| `cooperativaId` | entero positivo | Sí | Número entero `> 0`, sin espacios ni texto | — |
| `pagina` | entero positivo | No | Número entero `> 0` (pagina de a 20 resultados) | `1` |

### Respuestas

#### `200 OK`

Devuelve un array de `Producto` (puede ser vacío si la cooperativa no tiene más productos en esa página), ordenado por `id` ascendente y paginado con `LIMIT 20 OFFSET (pagina - 1) * 20`.

```json
[
  {
    "id": 1,
    "nombre": "Miel de monte",
    "precio": 1200,
    "stock": 8,
    "categoria": "Almacén",
    "cooperativaId": 10,
    "imagenUrl": "/images/miel.jpg"
  }
]
```

#### `400 Bad Request`

Cuando faltan parámetros obligatorios o tienen formato inválido.

```json
{ "error": "cooperativaId inválido" }
```

```json
{ "error": "pagina inválida" }
```

#### `404 Not Found`

Cuando `cooperativaId` es válido pero no corresponde a una cooperativa existente.

```json
{ "error": "Cooperativa no encontrada" }
```

#### `500 Internal Server Error`

Ante cualquier error inesperado del servidor o de acceso a datos. El detalle técnico se registra en los logs del servidor y nunca se expone al cliente.

```json
{ "error": "Error interno" }
```

---

## Recursos estáticos `GET /images/:archivo`

La API sirve las imágenes del catálogo desde `api/data/images/` bajo la ruta `/images` (y Vite proxea `/images` hacia `http://localhost:3001` en desarrollo).

Ejemplo: `GET /images/miel.jpg` -> `200 OK` (`image/jpeg`).

---

## Contratos de componentes de Frontend

### `Catalogo` (`frontend/src/catalogo/Catalogo.tsx`)

- **Props:** `{ cooperativaId: number }`
- **Estado Redux:** consume `state.catalogo` mediante `useAppSelector` y dispara `cargarProductos(cooperativaId)` mediante `useAppDispatch`.
- **Estados renderizados:**
  - `inicial` / `cargando`: skeletons con `aria-busy="true"` y texto `"Cargando productos..."`.
  - `error`: alerta con `role="alert"` y botón `"Reintentar"`.
  - `listo` con array vacío: mensaje de estado vacío.
  - `listo` con productos: lista `<ul>` con `key={producto.id}` y `<TarjetaProducto />`.

### `TarjetaProducto` (`frontend/src/catalogo/TarjetaProducto.tsx`)

- **Props:** `{ producto: Producto }`
- **Reglas de visualización:**
  - Nombre como encabezado (`<h3>`).
  - Imagen con `alt={producto.nombre}`.
  - Precio formateado en pesos argentinos (`Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" })`).
  - Stock: si `stock > 0`, muestra `Stock: N`; si `stock === 0`, muestra `"Sin stock"` manteniendo visible el precio de referencia (criterio del Paso 2).
