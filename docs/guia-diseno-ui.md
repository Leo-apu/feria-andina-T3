# Guía de Diseño y Sistema UI · Feria Andina

## 1. Identidad y Filosofía Visual

Feria Andina es una plataforma comunitaria para la visibilización y comercialización de productos elaborados por cooperativas del norte y valles andinos (alimentos agroecológicos, textiles tradicionales y artesanías).

El diseño debe transmitir:
- **Calidez y arraigo:** Tonos tierra, arcilla, terracota y fibras naturales.
- **Claridad y modernidad:** Tipografía limpia, espacios en blanco generosos y jerarquía visual nítida.
- **Accesibilidad y honestidad:** Interfaces sin artificios ("anti-slop"), legibles en cualquier dispositivo, con retroalimentación inmediata al usuario.

---

## 2. Tokens de Diseño (CSS Variables)

### Paleta de Colores
```css
:root {
  /* Marca e Identidad */
  --color-marca-primario: #9c4125;        /* Terracota andino */
  --color-marca-hover: #7f321b;
  --color-marca-secundario: #c97a2b;      /* Ocre y arcilla */
  --color-marca-acento: #e5984f;

  /* Superficies y Fondos */
  --color-fondo: #fbf8f3;                 /* Arena cálida */
  --color-superficie: #ffffff;
  --color-superficie-alt: #fffaf2;
  --color-borde: #e8ded1;
  --color-borde-fuerte: #d3c4b0;

  /* Tipografía y Contraste (WCAG AA) */
  --color-texto-principal: #2d261e;
  --color-texto-secundario: #685b4f;
  --color-texto-mutado: #8a7c6e;

  /* Estados y Badges */
  --color-exito-texto: #1b5e20;
  --color-exito-fondo: #e8f5e9;
  --color-alerta-texto: #b71c1c;
  --color-alerta-fondo: #ffebee;
  --color-badge-cat-texto: #5d4037;
  --color-badge-cat-fondo: #efebe9;

  /* Sombras y Elevación */
  --sombra-sm: 0 1px 3px rgba(45, 38, 30, 0.08);
  --sombra-md: 0 4px 12px rgba(45, 38, 30, 0.08), 0 1px 3px rgba(45, 38, 30, 0.04);
  --sombra-lg: 0 12px 28px rgba(45, 38, 30, 0.12), 0 2px 6px rgba(45, 38, 30, 0.06);

  /* Radios de borde */
  --radio-sm: 0.375rem;
  --radio-md: 0.75rem;
  --radio-lg: 1rem;
  --radio-full: 9999px;

  /* Transiciones */
  --transicion-rapida: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transicion-media: 250ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

---

## 3. Tipografía y Escala Modular

- **Pila tipográfica:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`.
- **Escala:**
  - `h1`: `1.75rem` a `2.25rem` (bold, tracking ligero).
  - `h2`: `1.25rem` (semibold, color principal).
  - `body`: `1rem` (16px, line-height: 1.5).
  - `small / captions`: `0.875rem` (medium, peso secundario).

---

## 4. Grilla y Layout Mobile-First

- **Contenedor principal:** Ancho máximo de `1200px` centrado con padding fluido (`1rem` en móviles, `2rem` en desktop).
- **Grilla de productos:**
  ```css
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
  gap: 1.5rem;
  ```
- **Diseño fluido sin cortes arbitrarios:** Se adapta desde pantallas de 320px (teléfonos compactos) hasta pantallas 4K.

---

## 5. Estados Asíncronos y Accesibilidad

1. **Carga (Skeleton Screen):**
   - No mostrar texto plano parpadeante. Renderizar 4 tarjetas esqueleto con animación shimmer sutil.
   - Declarar `aria-busy="true"` en el contenedor durante la carga.
2. **Error con Reintento:**
   - Rol semántico `role="alert"`.
   - Mensaje claro con botón accesible para reintentar la petición.
3. **Estado Vacío:**
   - Ilustración o ícono amigable cuando una cooperativa no tenga productos registrados.
4. **Foco e Interacción:**
   - `:focus-visible` con outline nítido (`2px solid var(--color-marca-primario)` con offset).
   - Respeto obligatorio a `prefers-reduced-motion: reduce`.
