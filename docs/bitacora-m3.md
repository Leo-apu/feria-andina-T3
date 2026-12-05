# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada

- Herramienta o agente: Antigravity
- Enfoque de revisión: auditoría crítica de backend, frontend, tests, accesibilidad y contrato contra `AGENTS.md` y la rúbrica del Módulo 3.
- Rama de trabajo: `feature/catalogo-m3`

## Decisiones sobre el código de la IA

### 1. SQL con interpolación de valores en `listarProductos`

- Decisión: 🔴 descartar
- Por qué: La propuesta inicial interpolaba `${cooperativaId}` en el SQL y, en una segunda versión parcial, seguía interpolando `${PRODUCTOS_POR_PAGINA}` y `${offset}` (donde `offset` deriva del parámetro HTTP `pagina`). Esto incumple la regla de usar solo consultas parametrizadas y expone a inyección SQL.
- Evidencia revisada: `api/src/servicios/productos.ts` (`WHERE cooperativa_id = $1 LIMIT ${PRODUCTOS_POR_PAGINA} OFFSET ${offset}`) y `api/src/db/cliente.ts` (lectura por regex del texto SQL).
- Qué cambié: Se parametrizó toda la consulta con placeholders posicionales (`WHERE cooperativa_id = $1 ORDER BY id LIMIT $2 OFFSET $3`) pasando `[cooperativaId, PRODUCTOS_POR_PAGINA, offset]`, y se actualizó `api/src/db/cliente.ts` para leer únicamente el array `valores`.

### 2. Middleware de error con 3 parámetros y fuga de capa en `rutas/productos.ts`

- Decisión: 🟡 ajustar
- Por qué: En Express, un error handler debe declarar 4 parámetros `(err, req, res, next)`; al tener solo 3 en `api/src/app.ts`, Express lo trataba como middleware común, devolvía HTML con stack trace ante errores `500` y respondía `500` en rutas inexistentes como `/images/miel.jpg`. Además, `api/src/rutas/productos.ts` importaba `existeCooperativa` directo desde `db/cliente.js` (salteando servicios) y lo llamaba fuera del `try/catch`.
- Evidencia revisada: `api/src/app.ts:9-11` y `api/src/rutas/productos.ts:2,19` (verificado con test Supertest que esperaba `{ error: "Error interno" }` y recibía `{}`).
- Qué cambié: Se corrigió la firma del error handler a 4 parámetros con log interno sin exponer detalles al cliente, se movió la verificación de cooperativa a `verificarCooperativaExiste` en `api/src/servicios/productos.ts` dentro del `try/catch`, se montó `express.static` en `/images` junto al proxy en `frontend/vite.config.ts`, y se endureció el parseo de query params.

### 3. Dependencias incompletas en `useEffect`, `as any` y aislamiento de tests en Frontend

- Decisión: 🟡 ajustar
- Por qué: El borrador de la IA usaba `as any` en el thunk `cargarProductos`, omitía `cooperativaId` en las dependencias de `useEffect` y usaba `key={index}`. Además, en la revisión posterior se detectó que `Catalogo` mostraba un flash de estado vacío en `estado === "inicial"`, que `Catalogo.test.tsx` compartía el `store` singleton entre tests y que `frontend/vitest.setup.ts` no ejecutaba `cleanup()` entre tests.
- Evidencia revisada: `frontend/src/catalogo/catalogoSlice.ts`, `frontend/src/catalogo/Catalogo.tsx`, `frontend/src/catalogo/Catalogo.test.tsx` y fallo de DOM residual al agregar aserciones en `TarjetaProducto.test.tsx`.
- Qué cambié: Se tipó el retorno como `Producto[]`, se completaron dependencias `[dispatch, cooperativaId]` y `key={producto.id}`, se cubrió `estado === "inicial"` en el estado de carga, se exportó `crearStore()` para aislar tests y se agregó `afterEach(cleanup)` en `frontend/vitest.setup.ts`.

### 4. Estructura UI con CSS Modules, tokens y accesibilidad

- Decisión: 🟢 aceptar (con ajustes menores de ARIA)
- Por qué: La propuesta de diseño con tokens en `frontend/src/index.css`, grilla fluida con CSS Modules y skeletons de carga respeta `AGENTS.md` y `prefers-reduced-motion`, pero el selector de cooperativas usaba `role="tablist"` / `role="tab"` sin `tabpanel` asociado y `transition: all`.
- Evidencia revisada: `frontend/src/App.tsx` y `frontend/src/App.module.css`.
- Qué cambié: Se aceptó la estructura visual y se ajustó el selector de cooperativas a botones nativos con `aria-pressed`, `role="list"` en la grilla y transiciones en propiedades explícitas; además se añadió documentación JSDoc en `Catalogo` y `TarjetaProducto`, y el contrato completo en `docs/contrato-api.md`.

## Prueba de los tests

Qué rompí a propósito, qué regla quería comprobar y qué test falló:

```text
1. Regla de negocio en TarjetaProducto (Frontend — stock === 0):
Con los 17 tests en verde, modifiqué a propósito `frontend/src/catalogo/TarjetaProducto.tsx`
reemplazando `{sinStock ? "Sin stock" : `Stock: ${producto.stock}`}` por `{`Stock: ${producto.stock}`}`.
Al correr `npm run test:frontend`, falló el test:
  FAIL frontend/src/catalogo/TarjetaProducto.test.tsx > TarjetaProducto > muestra la leyenda Sin stock cuando stock es 0 y mantiene el precio en pesos
  TestingLibraryElementError: Unable to find an element with the text: Sin stock.
  (En el DOM renderizado figuraba: <span class="_stockBadge_a56a68 _agotado_a56a68">Stock: 0</span>)
Luego restauré el componente y todos los tests volvieron a pasar.

2. Regla de SQL parametrizado y error handler 500 (Backend):
Antes de parametrizar `LIMIT`/`OFFSET` y corregir la firma de 4 parámetros del error handler,
se agregaron los tests en `api/tests/productos.test.ts` y fallaron verificando ambas reglas:
  - AssertionError: expected '... LIMIT 20 OFFSET 0' to contain 'LIMIT $2 OFFSET $3'
  - AssertionError: expected {} to deeply equal { error: 'Error interno' }
Al aplicar los cambios mínimos en `api/src/servicios/productos.ts`, `api/src/db/cliente.ts`
y `api/src/app.ts`, los 10 tests de API pasaron en verde.
```

## Lo que sumaría al AGENTS.md

1. Exigir que todos los valores derivados de entrada HTTP (`WHERE`, `LIMIT`, `OFFSET`) usen placeholders posicionales (`$1`, `$2`, `$3`) y prohibir que `api/src/rutas/` importe desde `api/src/db/`.
2. Verificar con un test explícito el manejo de errores `500` (middleware de 4 parámetros en Express que nunca exponga detalles internos) y garantizar `cleanup()` + store aislado en tests de React + Redux.
