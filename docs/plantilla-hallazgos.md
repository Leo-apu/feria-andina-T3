# Hallazgos de la revisión cruzada

Equipo revisado: Equipo Catálogo M3

Equipo revisor: Reviewer Senior Feria Andina

## Hallazgos

| Dónde | Qué mirar | Hallazgo | Evidencia | Veredicto |
| --- | --- | --- | --- | --- |
| Componente | Ciclo de vida y Render | `useEffect` sin dependencias completas y uso de `key={index}` | `Catalogo.tsx:16,31` (`useEffect(..., [])` y `key={index}`) | ajustar |
| Endpoint | Arquitectura en capas | La ruta importa directamente la capa de base de datos | `rutas/productos.ts:2,19` (`import { existeCooperativa } from "../db/cliente.js"`) | ajustar |
| SQL | Seguridad e Inyección | Consulta SQL con concatenación directa de parámetros HTTP | `servicios/productos.ts:12` (`cooperativa_id = ${cooperativaId}`) | descartar |
| Tests | Cobertura de reglas | Tests solo cubrían render y camino feliz, sin validar parametrización ni reactividad | `api/tests/productos.test.ts` y `Catalogo.test.tsx` (ausencia de tests de fallo/cambio de props) | ajustar |
| Docs | Trazabilidad de decisiones | Bitácora vacía sin registro de decisiones ni prueba de rotura | `docs/bitacora-m3.md` con plantillas sin completar | ajustar |

## Dos reglas nuevas para AGENTS.md

1. Prohibir taxativamente `as any` en thunks y clientes de API; tipar explícitamente el retorno con el contrato del dominio y verificar dependencias completas en `useEffect`.

2. Exigir SQL parametrizado con placeholders posicionales ($1, $2...) en todos los servicios y prohibir acceso a `db/` desde la capa de rutas.
