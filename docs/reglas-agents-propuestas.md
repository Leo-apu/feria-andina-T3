# Reglas para proponer al `AGENTS.md`

Usá este borrador durante la puesta en común. Cada regla debe surgir de un
hallazgo concreto y poder verificarse con código o tests.

1. Prohibir `as any` en thunks y clientes de API; tipar explícitamente el retorno con el contrato del dominio y verificar dependencias completas en `useEffect`
   - Evidencia: En `frontend/src/catalogo/catalogoSlice.ts` se usaba `(await response.json()) as any;`, eliminando la protección de TypeScript. En `frontend/src/catalogo/Catalogo.tsx`, `useEffect` omitía `cooperativaId`, impidiendo la recarga ante cambios de prop.

2. Parametrización estricta en consultas SQL y prohibición de acceso directo a la base de datos desde rutas
   - Evidencia: En `api/src/servicios/productos.ts` se interpolaba `${cooperativaId}` en la consulta de texto (`cooperativa_id = ${cooperativaId}`), vulnerando la seguridad. En `api/src/rutas/productos.ts` se importaba directamente `existeCooperativa` de `db/cliente.js`, salteándose la capa de servicios.
