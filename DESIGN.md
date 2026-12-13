# DESIGN.md: sistema de diseño (referencia: plantilla Mediqu)

Guía visual para el frontend de la clínica. La referencia es la plantilla de administración **Mediqu**
(DexignZone), con el tema personalizado que aparece en las capturas: **cabecera y color principal en verde** y el
**morado original como acento**.

> **Estado:** aplicado al código el 2026-12-12, **solo en estilos**: no se cambió el funcionamiento ni se agregaron
> vistas. Las escalas `green`, `red` y `blue` de `tailwind.config.js` se reemplazaron por las de este documento, así
> que las clases que ya existían toman los colores nuevos. Los tokens con nombre (`primario`, `peligro`,
> `borde-campo`...) quedan para el código nuevo. Se ajustaron el marco (cabecera, menú lateral, fondo), las clases
> de `index.css`, `constants/botones.js` y `constants/formularios.js`, el login, restablecer contraseña y los
> componentes compartidos (modal, aviso, paginador, pestañas). Bootstrap toma la paleta por sus variables `--bs-*`.
> En todas las vistas (`.jsx`) los grises sueltos pasaron a `titulo`, `texto`, `texto-tenue`, `borde`,
> `borde-campo` y `fila-alterna`; las esquinas y sombras a las de este documento; los avisos a los tonos `-suave`
> y `-oscuro`; los títulos de vista a `titulo` y los encabezados de tabla a `titulo` sin mayúsculas. La pantalla
> de TV conserva sus colores por clínica.
> El login conserva su estructura actual: no se le agregaron elementos de la versión del restaurante.
> - Tanda 1 (2026-12-12): marco (cabecera y menú lateral), dashboard, pantallas de CMS (listas, filtros, editor de
>   menús) y gráficas (Flot, Morris, Chart.js y Chartist).
> - Tanda 2 (2026-12-12): Chartist, Sparkline y Peity con el tema verde, acordeones, alertas, insignias y botones
>   (todas las variantes).
> - Tanda 3 (2026-12-12): modales, grupos de botones, list group, tarjetas, desplegables, popover, barras de
>   progreso, pestañas, tipografía, paginación y grid.
> - Tanda 4 (2026-12-12): plugins (Select2, Nestable, deslizadores, SweetAlert, Toastr, mapa) y widgets
>   (línea de tiempo, notificaciones, mensajes, tareas, tarjetas de estadística, perfil, ficha y gráficas en
>   tarjeta).
> - Tanda 5 (2026-12-12): formularios completos (elementos, grupos con complemento, archivos, asistente por pasos,
>   editores, selectores de fecha y hora, validación) y más gráficas en tarjeta.
> - Tanda 6 (2026-12-12): tablas (todas las variantes de Bootstrap) y DataTables (buscador, orden, paginación,
>   tabla de pacientes).
> - Tanda 7 (2026-12-12): pantallas sin menú (páginas de error 400, 403, 404, 500 y 503, y pantalla bloqueada).
> - Login y registro (2026-12-12): por decisión del usuario, toman la estructura del sistema de restaurantes y
>   solo la paleta de este documento.
> - Ajustes posteriores (2026-12-12), también solo de estilo: menú lateral y cabecera como en las capturas, con
>   animación al plegar el menú; modo oscuro de la cabecera; pestañas adaptables al celular; selectores de fecha,
>   paginación, casillas y selects; reportes en Excel, impresión de reportes, PDF del paciente y carné. El detalle
>   está en la sección 10.
> - Pendiente: ver la sección 9.

> **Licencia:** Mediqu es una plantilla comercial (ThemeForest, "All Rights Reserved"). Este documento toma sus
> colores, medidas y patrones como **referencia** para construir los componentes propios con Tailwind. No hay que
> copiar su CSS, imágenes ni íconos sin una licencia comprada.

**Origen de los valores:**
- **exacto**: leído de la hoja de estilos de la demo (`css/style.css`);
- **≈ captura**: medido a ojo en las capturas, con un margen de unos pocos tonos. Se marcan así para confirmarlos o
  ajustarlos al implementar.

---

## 1. Impresión general

- **Marco:**
  - cabecera verde sólida a todo lo ancho, con el título de la pantalla grande en blanco;
  - menú lateral blanco;
  - fondo de la página gris claro.
- **Contenido:**
  - tarjetas blancas muy redondeadas, sin borde visible y con una sombra casi imperceptible;
  - mucho aire interno (unos 30 px).
- **Color:**
  - el **verde** marca lo activo y la acción principal: botones, elemento del menú, títulos de tarjeta y la última
    miga del breadcrumb;
  - el **morado** aparece en datos y énfasis: gráficas, cifras destacadas, enlaces y el título de bienvenida;
  - los colores de estado (rojo, naranja, azul, teal) se usan en tarjetas de métricas y botones de acción.
- **Tipografía:** Poppins en todo, con títulos de peso medio y texto gris.
- **Tamaño:** controles grandes (campos de unos 56 px de alto) y botones de acción de tabla pequeños y cuadrados.

---

## 2. Colores

### Marca y acciones

| Token propuesto | Valor | Origen | Uso |
|---|---|---|---|
| `primario` (verde) | `#548C2F` | ≈ captura | Cabecera, botón principal, elemento activo del menú, títulos de tarjeta, breadcrumb activo, casillas marcadas, insignia "activo" |
| `primario-claro` | `#6AAE45` | ≈ captura | Cuadritos de íconos de la cabecera y botón del menú (sobre el verde) |
| `acento` (morado) | `#76009F` | exacto (`--primary` de la demo) | Título de bienvenida, cifras destacadas, enlaces, borde de los desplegables pequeños |
| `acento-hover` | `#50006C` | exacto | Hover de enlaces y botones morados |
| `acento-oscuro` | `#3F0B54` | ≈ captura | Serie principal de las gráficas (barras y líneas) |
| `acento-suave` | `#9B59B6` | ≈ captura | Botón de acción secundaria morado ("Save Menu") |
| `secundario` | `#392540` | exacto | Botón oscuro alternativo ("Search"), panel del tema |
| `marco-oscuro` | `#2B2B2B` | ≈ captura | Franja del logo cuando el menú usa el estilo oscuro (variante opcional) |

### Estados (exactos, de Bootstrap en la demo)

| Token | Valor | Uso visto |
|---|---|---|
| `exito` | `#209F84` (teal) | Tarjeta "Hospital Earning", serie secundaria de las gráficas |
| `info` | `#2781D5` | Tarjeta "Total Patient", series azules |
| `advertencia` | `#FF5C00` | Botón **editar** de las tablas, series naranjas |
| `peligro` | `#F72B50` | Botón **eliminar** de las tablas, tarjeta "Appointment", texto de "Remove Filter" |
| `peligro-suave` | `#FDE4E9` (≈ captura) | Fondo del botón "Remove Filter" (ver tonos suaves) |

### Tonos suaves (fondos de la variante "light")

Cada color tiene un tono muy claro para fondos de alertas, botones, insignias y acordeones "light". Todos son
≈ captura.

| Token | Valor | Uso visto |
|---|---|---|
| `primario-suave` | `#EEF3E9` (borde `#DCE8D2`) | Alerta y botón light "Primary", acordeón cerrado, acordeón "solid bg" |
| `exito-suave` | `#C3F0E5` | Alerta, botón e insignia light "Success" |
| `info-suave` | `#EEF4FC` | Alerta e insignia light "Info" (el **botón** light Info usa `#A8CCF0`) |
| `advertencia-suave` | `#FFE9DD` | Alerta, botón e insignia light "Warning" |
| `peligro-suave` | `#FDE4E9` | Alerta, botón e insignia light "Danger"; acordeón "bordered" cerrado |
| `secundario-suave` | `#8E5EA2` | Alerta y botón light "Secondary". **No es claro**: es un morado medio (ver contraste en la sección 8) |

### Grises de estado ("light" y "dark" de la demo)

| Token | Valor | Uso visto |
|---|---|---|
| `gris-claro` | `#C8C8C8` | Botón, alerta e insignia "Light" (texto oscuro encima) |
| `gris-oscuro` | `#6E6E6E` | Botón, alerta e insignia "Dark" (texto blanco encima) |

### Tonos oscuros propuestos (para texto y fondos con texto blanco)

**No existen en la demo**: los propongo para cumplir AA (4.5:1), porque con los colores de Mediqu el texto blanco
de 16 px **no alcanza** el mínimo sobre casi ningún color de estado (ver la sección 8). Se usan como fondo de los
botones sólidos y como color del texto sobre los tonos suaves; el color original queda para bordes, íconos,
gráficas y superficies grandes sin texto.

| Token | Valor | Blanco encima | Sobre su tono suave |
|---|---|---|---|
| `primario-oscuro` | `#467526` | 5.48:1 | 4.86:1 |
| `exito-oscuro` | `#16705C` | 5.99:1 | 5.38:1 (sobre `#E3F7F2`) |
| `info-oscuro` | `#1F6FBF` | 5.14:1 | 4.65:1 |
| `advertencia-oscuro` | `#B23C0C` | 5.92:1 | 5.06:1 |
| `peligro-oscuro` | `#B5163A` | 6.69:1 | 5.56:1 |

Con esto, `exito-suave` conviene aclararlo a `#E3F7F2`: el `#C3F0E5` de la demo deja el texto verde por debajo de
4.5:1 aun con el tono oscuro.

### Neutros

| Token | Valor | Origen | Uso |
|---|---|---|---|
| `fondo` | `#E5E5E5` | ≈ captura | Fondo de la página detrás de las tarjetas |
| `superficie` | `#FFFFFF` | exacto | Tarjetas, menú lateral, campos |
| `fila-alterna` | `#F2F2F2` | ≈ captura | Filas pares de las tablas (cebra) |
| `borde` | `#EEEEEE` | exacto (`--bs-border-color`) | Líneas divisorias de tarjetas y tablas |
| `borde-campo` | `#D7DAE3` | resumen de la hoja de estilos, sin verificar | Borde de campos y selects |
| `titulo` | `#3D4465` | exacto (`--bs-heading-color`) | Títulos (en las capturas se ven casi negros: `#1F1F1F` ≈) |
| `texto` | `#6B6B6B` | corregido; la demo usa `#7E7E7E` (`--bs-body-color`) | Texto de tablas, etiquetas y menú. Se oscureció para llegar a 4.5:1 sobre blanco (sección 8) |
| `texto-tenue` | `#A0A0A0` | ≈ captura | Placeholders, ejes de las gráficas, miga no activa |

### Variante por defecto (sin personalizar)

En las capturas de Chartist se ve la demo sin el tema verde:
- la cabecera es transparente sobre el gris, con el título en negro;
- los botones de íconos son cuadros blancos con el ícono morado;
- el nombre del usuario va en morado y el breadcrumb activo en morado.

Sirve si algún día se quiere una variante "clara", pero **la elegida es la verde**.

---

## 3. Tipografía

| Elemento | Estilo |
|---|---|
| Familia | **Poppins**, la que se ve en todas las capturas. La demo también importa Roboto, Open Sans, Montserrat y Nunito, pero no se usan en estas pantallas. |
| Título de la pantalla (en la cabecera) | ≈ 30 px, `font-medium`, blanco |
| Título de bienvenida | ≈ 26 px, `font-semibold`, `acento` |
| Subtítulo de bienvenida | 16 px, `texto` |
| Título de tarjeta | ≈ 20 px, `font-medium`, color `titulo` |
| Título de sección colapsable ("Filter", "Contact List") | 16 px, `font-semibold`, `primario`, con ícono a la izquierda |
| Encabezado de tabla | ≈ 18 px, `font-medium`, color `titulo` (no va en mayúsculas) |
| Celdas de tabla | 16 px, `texto` |
| Cifra de tarjeta de métrica | ≈ 30 px, `font-medium`, blanco |
| Cifra destacada en tarjeta | ≈ 24 px, `font-semibold`, `acento` (por ejemplo, "562,084 People" o "$41,512k") |
| Elemento del menú lateral | 16 px, `font-normal`, `texto`; activo en blanco |
| Subelemento del menú | 15 px, `texto`; el activo en `primario` |
| Ejes de gráficas | 11–12 px, `texto-tenue` |

**Encabezados h1–h6 (tanda 3, página "Typography"):** todos en `font-medium` y en `titulo` `#3D4465`, que en
esta página sí se ve azul marino. Los títulos de tarjeta, en cambio, se ven casi negros.

| Nivel | Tamaño ≈ |
|---|---|
| h1 | 36 px |
| h2 | 30 px |
| h3 | 24 px |
| h4 | 20 px |
| h5 | 17 px |
| h6 | 15 px |

**Texto corrido:** 16 px en `texto` con interlineado ≈ 1.8, más aire que en la base de la demo.

**Colores de texto** (`text-*`): `text-muted` en `texto-tenue`, `text-primary` en `acento` (morado, no verde),
y `text-success`, `-info`, `-warning` y `-danger` en su color. Los enlaces también van en `acento`.

**Otros:** las negritas de dirección y de listas de definición (`dt`) van en `gris-oscuro` `font-semibold`. Las
listas "fancy" usan un `›` o un ✓ de color como viñeta. Las citas (`blockquote`) son texto normal con la fuente
debajo en 14 px ("- Someone famous in *Source Title*").

Base de la demo: `0.875rem` (14 px) con interlineado de 1.5. En las capturas, las pantallas usan 15–16 px para el
contenido: para la clínica se recomienda **16 px de base**.

---

## 4. Forma, espacio y sombras

| | Valor | Origen |
|---|---|---|
| Radio de tarjetas | ≈ 16 px (`rounded-2xl`) | ≈ captura (las grandes se ven muy redondeadas) |
| Radio de botones y campos | ≈ 6–8 px (`rounded-md` / `rounded-lg`) | ≈ captura; la demo define `0.5rem` |
| Radio de los botones de acción de tabla | ≈ 4 px | ≈ captura |
| Radio de los cuadritos de íconos de la cabecera | ≈ 6 px | ≈ captura |
| Sombra de tarjetas | Casi nula: `0 1px 3px rgba(0,0,0,.04)` o ninguna | ≈ captura |
| Sombra del elemento activo del menú | Visible y verde: `0 6px 14px rgba(84,140,47,.35)` | ≈ captura |
| Sombra de submenús flotantes y buscador | `0 8px 24px rgba(0,0,0,.08)` | ≈ captura |
| Padding interno de tarjetas | ≈ 30 px a los lados; ≈ 24 px en el encabezado | ≈ captura |
| Separación entre tarjetas | ≈ 30 px | ≈ captura |
| Margen del contenido | ≈ 40 px a los lados en escritorio | ≈ captura |

---

## 5. Marco de la aplicación

```
┌───────────────┬───────────────────────────────────────────────────────────────┐
│ [+] logo      │ [≡]  Dashboard                     [☾][⛶][⋮⋮][⚙]  Nombre   [foto]│ ← cabecera verde ≈74 px
│               │                                                     ROL        │
├───────────────┼───────────────────────────────────────────────────────────────┤
│ ▤ Dashboard  ›│  fondo gris #E5E5E5                                             │
│ ▢ Apps       ›│  ┌ breadcrumb ────────────────────────────────────────────────┐ │
│ █ CMS        ⌄│  │ CMS / Content                                              │ │
│    Content    │  └────────────────────────────────────────────────────────────┘ │
│    Menus      │  ┌ tarjeta ───────────────────────────────────────────────────┐ │
│ ▤ Charts     ›│  │ ...                                                        │ │
│               │                                                                 │
└───────────────┴───────────────────────────────────────────────────────────────┘
  menú blanco ≈297 px (angosto: ≈80 px)
```

### Cabecera

- **Medidas y fondo:** ≈ 74 px de alto, fondo `primario`, a todo lo ancho junto al menú.
- **Izquierda:** el botón del menú es un cuadro de ≈ 42 px en `primario-claro` con el ícono blanco (☰ con el menú
  abierto, → con el menú angosto). Junto a él va el **título de la pantalla** en blanco, ≈ 30 px.
- **Derecha:** cuatro cuadros de ≈ 38 px en `primario-claro`, con radio de ≈ 6 px e íconos blancos (modo oscuro,
  pantalla completa, aplicaciones y notificaciones con un punto blanco). Luego el **usuario**: nombre en blanco
  `font-semibold`, el rol debajo en mayúsculas de ≈ 11 px, y la foto cuadrada con radio de ≈ 8 px y ≈ 40 px.

### Menú lateral

**Abierto (≈ 297 px):**
- fondo blanco; la franja superior tiene la altura de la cabecera y lleva el logo (ícono y nombre);
- cada elemento mide ≈ 46 px de alto: ícono de línea de 20 px en `texto`, nombre de 16 px y `›` a la derecha si
  tiene submenú;
- **el elemento activo** es un bloque `primario` con texto e ícono blancos, radio de ≈ 6 px, sombra verde, ocupa
  todo el ancho del menú (con unos 20 px de margen) y la flecha cambia a `⌄`;
- **los subelementos** van sangrados (≈ 50 px) y sin ícono, a ≈ 38 px de alto; el activo va en `primario`;
- **abajo** hay una tarjeta promocional opcional: fondo rosado `peligro-suave` y texto `peligro`, con formas
  decorativas.

**Angosto (≈ 80 px):**
- solo los íconos, centrados;
- el activo es un cuadro `primario` de ≈ 54 px con radio de ≈ 8 px, ícono blanco y sombra;
- **al pasar el mouse** sobre un elemento con submenú, se abre un **panel flotante** blanco a la derecha (≈ 190 px,
  sombra suave) con los subelementos; el activo va en `primario`.
- **el elemento que tiene el panel abierto** (hover) se pinta en `acento` (morado) con el ícono blanco, distinto
  del activo verde. Los subelementos del panel bajo el mouse pasan a `primario`.

**Variante oscura de la franja del logo:** fondo `marco-oscuro` en la franja superior, con el menú blanco debajo.
Opcional.

### Contenido

- **Fondo:** `fondo` gris. El contenido ocupa todo el ancho disponible, con ≈ 40 px de margen.
- **Pie:** texto centrado en `texto-tenue` ("Copyright © …"), con el nombre en `acento`.
- **Botones flotantes de la demo:** los de la derecha (engrane del tema y gota de color) y los de la izquierda
  (soporte y carrito) son propios de la demo: **no se llevan**.

---

## 6. Componentes

### Breadcrumb

Es una tarjeta blanca a todo lo ancho, de ≈ 60 px de alto, con radio de ≈ 8 px y padding horizontal de 30 px. El
texto es de 18 px: las migas anteriores en `texto` y la actual en `primario`, separadas por " / ".

### Tarjeta con encabezado

- **Encabezado:** título de tarjeta a la izquierda y, a la derecha, un menú `⋯` o un `⌃` para colapsar (en
  `texto-tenue`). Lo separa del cuerpo una línea `borde`, a todo lo ancho.
- **Cuerpo:** padding de ≈ 30 px.
- **Sección colapsable** (Filter, Contact List, Menus): el título va en `primario`, `font-semibold`, con un ícono
  sólido pequeño a la izquierda (embudo, documento, sobre o lista).

### Panel de filtros

- **Disposición:** una fila con 3 campos del mismo ancho (texto, select y fecha) y los botones a la derecha.
- **Botones:**
  - **Filtrar** (`primario`, con el ícono de embudo);
  - **Quitar filtro**, el "suave de peligro": fondo `peligro-suave`, texto `peligro` y sin borde.
- **En el celular:** los campos se apilan.

### Botones

**Medida base:** ≈ 56 px de alto, padding horizontal ≈ 25 px, texto de 16 px `font-normal` (no en negrita),
radio ≈ 6 px y sin sombra. Dentro de tarjetas también se usa una versión de ≈ 42 px.

**Colores:** cada estilo existe en ocho colores: `primario`, `secundario`, `exito`, `peligro`, `advertencia`,
`info`, `gris-claro` ("Light") y `gris-oscuro` ("Dark").

| Estilo | Aspecto |
|---|---|
| **Sólido** | Fondo del color, texto blanco ("Light": texto negro). |
| **Suave** ("light") | Fondo del tono suave, texto del color, borde de 1 px apenas visible en Primary. Excepciones: "Secondary" usa `secundario-suave` con texto blanco y "Info" un azul medio `#A8CCF0`. |
| **Contorno** | Fondo blanco, borde de 1 px del color y texto del color ("Secondary": texto oscuro). |
| **Transparente** | Solo el texto del color, sin fondo ni borde. |

**Formas:**
- **Normal:** radio ≈ 6 px.
- **Redondo** (`btn-rounded`): radio completo (píldora), en sólido y en contorno.
- **Cuadrado** (`btn-square`): radio 0, en sólido y en contorno.

**Con ícono:**
- **Ícono a la derecha** (`btn-icon-end`): el ícono va en su propio tramo de ≈ 56 px al final, separado del texto
  por una línea vertical blanca al 30 %. Ejemplos: "Add to cart 🛒", "Remove ✕".
- **Ícono a la izquierda** (`btn-icon-start`): botón en píldora con un círculo blanco de ≈ 34 px al inicio, con el
  ícono del color del botón dentro. Ejemplos: "Buy", "Add", "Download".

**Desplegable:** el botón sólido con un caret ▾ pequeño junto al texto. El menú que abre es una caja blanca con
radio ≈ 6 px y sombra `flotante`; cada opción mide ≈ 40 px de alto, en 15 px y color `texto`.

**Estados:**
- **Hover y activo:** el fondo se oscurece; el "Primary" activo pasa a ≈ `#3F6424`.
- **Foco:** anillo de ≈ 3 px en el tono claro del color (en Primary, verde claro alrededor del botón).

**Tamaños:** la demo tiene `btn-lg`, `btn-sm` y `btn-xs`. En la clínica, **ninguno por debajo de 44 px de alto**
en pantallas táctiles.

**Variantes vistas en pantallas (tanda 1):**

| Variante | Aspecto | Ejemplo |
|---|---|---|
| Principal | Sólido `primario` | "Add Content", "Filter", "Select", "View All", "Add to Menu" |
| Suave de peligro | Suave `peligro` | "Remove Filter" |
| Oscuro | Sólido `secundario` | "Search" (junto a "View All") |
| Morado suave | Fondo `acento-suave`, texto blanco | "Save Menu" |
| Desplegable pequeño (outline) | Borde de 1 px `acento`, fondo blanco, texto `primario`, caret ▾, ≈ 56 px de alto y ≈ 140 px de ancho | "Monthly", "2022" |
| Enlace | Texto `acento`, sin fondo | "create new menu" |
| Enlaces de texto separados por \| | `texto`, 15 px | "Select All \| Deselect All", "Remove \| Cancel" |

**Para la clínica:** usar los tonos `-oscuro` como fondo de los sólidos y como texto de los suaves y contornos
(sección 2). Basta con tres o cuatro variantes en el código: principal, secundario, peligro y suave de peligro.
No hace falta llevar las 8 × 4 × 3 combinaciones de la demo.

### Acordeones

- **Elemento:** encabezado de ≈ 50 px de alto, texto de 15 px y el indicador `+` (cerrado) o `−` (abierto) a la
  derecha. Radio ≈ 6 px y ≈ 20 px de separación entre elementos.
- **Cuerpo:** texto de 16 px en `texto`, con padding ≈ 20 px.
- **Variantes:**

| Variante | Abierto | Cerrado |
|---|---|---|
| Por defecto | Encabezado sólido `primario`, texto blanco; el cuerpo va sin borde debajo | Fondo `primario-suave`, borde `#DCE8D2`, texto e indicador `primario` |
| Con borde (`accordion-bordered`) | Encabezado sólido del color (en la demo, `peligro`) y cuerpo con borde de 1 px del mismo color | Fondo del tono suave, texto `titulo` |
| Sin separación (`accordion-no-gutter`) | Encabezado gris `gris-claro` pegado al cuerpo | Los elementos se tocan, sin espacio entre ellos |
| Sin separación con borde | Encabezado blanco con borde `borde`, cuerpo dentro del mismo borde | Igual, pegados |
| Indicador a la izquierda | El `−`/`+` va antes del texto, encabezado blanco con borde | Igual |
| Con ícono | Ícono de línea antes del texto e indicador a la derecha, encabezado blanco con borde | Igual |
| Encabezado con fondo (`accordion-header-bg`) | Encabezado sólido `primario`, cuerpo con borde `borde` | Encabezado blanco con borde |
| Fondo sólido (`accordion-solid-bg`) | Encabezado y cuerpo juntos sobre `primario-suave` | Fondo `primario-suave` |

**Para la clínica:** la variante "con ícono" (encabezado blanco con borde) es la más sobria para formularios
largos y fichas de pacientes. El indicador debe ser un `<button>` con `aria-expanded`.

### Alertas

**Medida base:** ≈ 58 px de alto, padding horizontal ≈ 25 px, radio ≈ 6 px y texto de 16 px. Llevan un ícono de
línea de ≈ 22 px a la izquierda, la palabra clave en negrita ("**Success!** Message has been sent.") y una ✕ de
cierre a la derecha.

| Variante | Aspecto |
|---|---|
| **Suave** (por defecto) | Fondo del tono suave, borde de 1 px del mismo tono, texto e ícono del color. Ejemplos: `primario`, `exito`, `info`, `advertencia` y `peligro`. "Secondary" usa el morado medio con texto oscuro, y "Light"/"Dark" usan los grises con texto gris. |
| **Sólida** (`.solid`) | Fondo del color, texto e ícono blancos. "Dark" es `gris-oscuro` con texto blanco; "Light" es `gris-claro` con texto gris. |
| **Cuadrada** (`.alert-square`) | Sólida, con radio 0 y sin ícono. |
| **Redonda** (`.alert-rounded`) | Sólida, con radio completo (píldora) y sin ícono. |
| **Con borde lateral** (`.alert-alt`) | Suave, con una franja de ≈ 4 px del color fuerte en el lado izquierdo. |
| **Mensaje** (`.solid`) | Sólida y más alta: título de 16 px `font-semibold` arriba ("Notifications") y párrafo debajo, con la ✕ en la esquina superior derecha. Padding ≈ 25 px. En la demo van en dos columnas. |

**Para la clínica:**
- la **suave con borde lateral** es la mejor opción para mensajes en línea en formularios (error al guardar, aviso
  de datos incompletos), con el texto en el tono `-oscuro`;
- la ✕ necesita `aria-label="Cerrar aviso"` y un área de 44 px;
- los errores van con `role="alert"` y los avisos con `role="status"`;
- los textos van en español: "Listo", "Error", "Atención".

### Insignias (badges)

**Medida base:** ≈ 24 px de alto, padding ≈ 4 × 10 px, texto de 12–13 px `font-semibold` y radio ≈ 6 px.

| Variante | Aspecto |
|---|---|
| **Sólida** | Fondo del color y texto blanco. **Ojo:** en la demo, la "Primary" sólida sigue en `acento` (morado) aunque el tema sea verde. En la clínica, usar `primario`. |
| **Suave** ("light") | Fondo del tono suave, texto del color y radio completo. |
| **Píldora** (`badge-pill`) y **redondeada** (`badge-rounded`) | Sólida con radio completo. |
| **Contorno redondeada** | Fondo blanco, borde de 1 px y texto del color, con radio completo. |
| **Círculo** (`badge-circle`) | Para números: círculo de ≈ 24 px, sólido o en contorno, con el número centrado. |
| **Enlace** | La misma píldora sólida dentro de un `<a>`. |
| **Tamaños** | `badge-xs`, `-sm`, `-md`, `-lg` y `-xl`: de ≈ 18 px a ≈ 36 px de alto. |

**Para la clínica:** la insignia **suave en píldora** sirve para los estados de citas y pacientes. Por ejemplo:
Programada en `info`, Confirmada en `exito`, Pendiente en `advertencia`, Cancelada en `peligro` y Atendida en
`gris-oscuro`. El texto va en el tono `-oscuro`. El estado se dice con la palabra, no solo con el color.

### Modales

- **Caja:** blanca, radio ≈ 8 px (menos que las tarjetas), sin borde y con sombra suave. Ancho ≈ 500 px por
  defecto; hay una versión angosta (≈ 300 px) y una ancha.
- **Fondo detrás:** negro al ≈ 50 %.
- **Encabezado:** ≈ 56 px de alto, título de 16 px `font-medium` en `titulo` (azul marino) y una ✕ gris de
  ≈ 20 px a la derecha. Una línea `borde` lo separa del cuerpo.
- **Cuerpo:** padding ≈ 30 px, texto de 16 px en `texto` con interlineado ≈ 1.8.
- **Pie:** línea `borde` arriba y botones alineados a la derecha, de ≈ 56 px: **"Close" suave de peligro** y
  **"Save changes" sólido `primario`**, separados ≈ 8 px.
- **Posición:** arriba con ≈ 30 px de margen, o centrado verticalmente (`modal-dialog-centered`).
- **Contenido largo:** el modal crece y **se desplaza con la página**; el encabezado no queda fijo.
- **En el modal angosto** los botones del pie se apilan y quedan desalineados. En la clínica: en pantallas chicas,
  botones a lo ancho completo, uno sobre otro, con la acción principal abajo.

**Para la clínica:**
- usar el patrón de dos botones: cancelar en suave neutro o de peligro, y confirmar en `primario`;
- en las **confirmaciones destructivas** ("¿Eliminar al paciente?") el botón de confirmar va en sólido
  `peligro-oscuro` y el de cancelar en contorno gris;
- el modal lleva `role="dialog"`, `aria-modal="true"` y `aria-labelledby` apuntando al título; el foco queda
  dentro del modal y Esc lo cierra;
- la ✕ necesita `aria-label="Cerrar"` y un área de 44 px.

### Popover y tooltip

- **Popover:**
  - encabezado sólido `secundario` (morado muy oscuro), con el título blanco de 14 px `font-medium`;
  - cuerpo blanco con texto de 12 px en `texto`;
  - borde de 1 px `secundario`, radio ≈ 6 px, ancho ≈ 275 px, sombra suave y una flecha hacia el elemento;
  - se abre arriba, abajo, a la izquierda o a la derecha.
- **Tooltip:** se ve sobre enlaces en `acento` (en el modal "with tooltip").
- **Para la clínica:** subir el cuerpo del popover a 14 px (12 px es poco legible) y no esconder información
  necesaria solo en un tooltip: en el celular no hay hover.

### Grupos de botones

- **Grupo:** botones sólidos pegados, sin separación ni línea entre ellos; solo los extremos llevan radio. El
  activo se pinta un tono más oscuro (≈ `#3F6424`).
- **Barra de herramientas:** varios grupos en fila, separados ≈ 12 px (por ejemplo, una paginación con números).
- **Tamaños:** grande ≈ 60 px, normal ≈ 56 px y chico ≈ 40 px de alto.
- **Anidado:** un grupo puede terminar en un botón desplegable ("1 2 Dropdown ▾").
- **Vertical:** los botones uno debajo de otro, del mismo ancho.
- **Para la clínica:** sirve como **selector segmentado** (Día / Semana / Mes en el calendario), con
  `aria-pressed` en cada botón.

### Menús desplegables

- **Menú:** caja blanca, radio ≈ 6 px, sombra `flotante`, sin borde y con ≈ 8 px de padding vertical.
- **Opciones:** ≈ 40 px de alto, padding horizontal ≈ 28 px, texto de 16 px en `texto`. El **hover** pinta el
  fondo gris muy claro (`#F5F5F7` ≈) y oscurece el texto.
- **Encabezado de grupo:** 13 px `font-medium` en `titulo` ("Dropdown header").
- **Separador:** línea `borde`.
- **Botón dividido** (split): el texto y el caret son dos botones; el del caret mide ≈ 28 px de ancho y va un tono
  **más claro** que el botón (en verde, ≈ `primario-claro`). Con el menú abierto, el caret pasa a un tono más
  oscuro.
- **Dirección:** hacia abajo (por defecto), hacia arriba (`dropup`), a la derecha (`dropend`) y a la izquierda
  (`dropstart`); el caret apunta hacia donde se abre.
- **Alineado a la derecha:** `dropdown-menu-end`.
- **Para la clínica:** en el celular, las opciones deben medir 44 px. El menú se navega con flechas y se cierra
  con Esc (`role="menu"` y `role="menuitem"`).

### List group (listas en caja)

- **Básica:** caja con borde de 1 px `borde-campo` y radio ≈ 6 px. Cada fila mide ≈ 57 px de alto, con padding
  horizontal ≈ 25 px, texto de 16 px en `texto` y una línea `borde` entre filas.
- **Elemento activo:** fondo `primario` con texto blanco. En el ejemplo de "deshabilitados" el primer elemento va
  en `secundario`; los deshabilitados se ven en `texto-tenue`.
- **Sin borde exterior** (`flush`): solo las líneas entre filas, sin radio.
- **Con insignia:** un número en círculo `primario` a la derecha.
- **Contenido propio:** cada fila tiene un título de 16 px `font-medium` en `titulo`, la fecha a la derecha en
  14 px `texto-tenue` ("3 days ago"), el párrafo de 16 px y una nota de 14 px. La fila activa va en `primario`
  con todo el texto blanco.
- **Contextual:** cada fila tiene el texto en el color de su estado, sin fondo.
- **Como pestañas** ("List Tab"): la lista va a la izquierda (≈ 260 px) y el contenido a la derecha, con un título
  de 18 px `font-medium` en `titulo`.
- **Para la clínica:** el formato de "contenido propio" sirve para **historial de consultas** y **notas médicas**
  (título, fecha y resumen).

### Tarjetas (variantes)

Además de la tarjeta con encabezado (tanda 1):
- **Sin línea de encabezado:** el título va dentro del cuerpo.
- **Con pie:** una línea `borde` arriba, el texto en `texto` a la izquierda ("Last updated 3 mins ago") y un
  enlace o botón a la derecha.
- **Centrada:** el texto y el botón centrados.
- **Con pestañas en el encabezado** ("Special title treatment"): las pestañas subrayadas van dentro del cuerpo.
- **De color:** la tarjeta entera en un color sólido (`acento`, `secundario`, `exito`, `peligro`, `advertencia`
  o `info`), con el título y el texto blancos, el encabezado separado por una línea blanca al ≈ 30 % y un botón
  **blanco con el texto del color**. Ojo: la "Primary Card" sigue en `acento` (morado), no en verde.
- **Para la clínica:** las tarjetas de color solo para métricas grandes, como ya están en la tanda 1. Con texto de
  16 px encima tienen el mismo problema de contraste de la sección 8, así que van con los tonos `-oscuro`.

### Pestañas

| Variante | Activa | Inactiva |
|---|---|---|
| **Por defecto** (con borde) | Pestaña blanca con borde `borde` en tres lados, unida al contenido | Sin borde |
| **Subrayada** ("Custom tab") | Texto e ícono `primario` con una línea de ≈ 3 px `primario` debajo | Sin línea |
| **Píldora suave** | Fondo `primario-suave`, texto `primario`, radio ≈ 6 px | Solo texto |
| **Píldora sólida** | Fondo `primario`, texto blanco, radio ≈ 6 px | Solo texto |
| **Píldora vertical** | Igual que la sólida, ocupando ≈ 210 px a la izquierda o a la derecha del contenido | Solo texto |
| **Solo ícono** | Como la de borde, con íconos de ≈ 18 px | |

- **Medidas:** cada pestaña mide ≈ 44–48 px de alto, con texto de 16 px e ícono de línea de 18 px a la izquierda.
  Una línea `borde` corre bajo toda la fila.
- **Color de las inactivas:** en la demo van en `acento` (morado), igual que los enlaces.
- **Contenido:** título de 18 px `font-medium` en `titulo` y los párrafos en `texto`.
- **Para la clínica:**
  - la **subrayada** es la opción para las pantallas con secciones (ficha del paciente: Datos, Citas, Historial);
  - las inactivas en `titulo` o `texto` en vez de morado, para no mezclar tres colores en una fila;
  - `role="tablist"`, `role="tab"` con `aria-selected` y `role="tabpanel"`;
  - en el celular, la fila de pestañas se desplaza a lo ancho.

### Barras de progreso

- **Barra:** pista gris claro (`#EEEEEE`) de ≈ 5 px de alto, con radio completo. El relleno va del color de
  estado, también con radio completo.
- **Colores vistos:** `peligro`, `info`, `exito`, `acento`, `advertencia` y `primario`.
- **Variantes:**
  - rayada (`progress-bar-striped`), y rayada con animación;
  - vertical, de arriba hacia abajo o desde abajo;
  - tamaños de ≈ 5 px a ≈ 14 px de grosor.
- **Con etiqueta** ("Skill bars"): texto de 15 px `font-medium` en `titulo` arriba, con el porcentaje
  ("Code editor 90%"), y la barra debajo.
- **Para la clínica:** la "con etiqueta" sirve para ocupación de agenda o avance de tratamiento. Lleva
  `role="progressbar"` con `aria-valuenow`, `aria-valuemin` y `aria-valuemax`. La rayada animada se desactiva con
  `prefers-reduced-motion`.

### Paginación

| Variante | Aspecto |
|---|---|
| **Por defecto** | Cuadros pegados de ≈ 42 px con borde `borde-campo` y radio solo en los extremos. Los números van en `texto`, y las flechas `‹ ›` en los extremos en `texto-tenue`. La página actual va en sólido `primario`, con texto blanco y **sombra verde** debajo. |
| **Separada** (`pagination-gutter`) | Cuadros separados ≈ 8 px, cada uno con borde y radio ≈ 6 px. |
| **De color** | Cuadros del tono suave sin borde y texto del color; la actual en sólido con sombra del mismo color. Se vio en verde, rojo, azul y naranja. |
| **Circular** (`pagination-circle`) | Círculos con borde. Las flechas van con borde `primario` y fondo `primario-suave`, y la actual en sólido `primario`. |

- **Tamaños:** ≈ 42, 30 y 24 px. Los dos chicos **no sirven en el celular**.
- **Para la clínica:**
  - la **separada** de 44 px;
  - `<nav aria-label="Paginación">`, `aria-current="page"` en la actual y etiquetas "Página anterior" y "Página
    siguiente" en las flechas;
  - en el celular, mostrar solo anterior, la actual y siguiente ("3 de 12").

### Tabla con bordes

Se ve en la página de "Grid":
- borde `borde` en todas las celdas;
- encabezado centrado, de 18 px `font-medium` en negro, con un subtítulo debajo;
- primera columna en `font-semibold` negro;
- filas en cebra.

Sirve para tablas de referencia (horarios, tarifas), no para listados con acciones.

### Tabla de listado (widget "Recent Payments")

Otra forma de tabla, más limpia que la de cebra de la tanda 1:
- **sin cebra:** filas blancas de ≈ 70 px, separadas por una línea `borde`;
- **encabezado:** 18 px `font-medium` en `titulo`, sin fondo;
- **celdas:** 16 px en `texto`;
- **estado:** insignia **sólida en píldora**, chica (12 px en negrita): "Checkin" en `primario`, "Pending" en
  `advertencia` y "Canceled" en `peligro`;
- **acciones:** un `⋮` vertical en `primario` que abre un menú desplegable, en lugar de los cuadros de
  editar/eliminar.

**Para la clínica:** es la mejor base para los listados de citas y pagos. El `⋮` necesita `aria-label`
("Acciones de la cita de Juan Pérez") y un área de 44 px. Para el estado, la insignia suave de la tanda 2 se lee
mejor que la sólida de 12 px.

### Tablas: todas las variantes (tanda 6)

**Base común:**
- **Encabezado:** 16–17 px `font-semibold`, **negro** (no `titulo`), sin fondo, con una línea `borde` abajo. En
  algunas tablas va en MAYÚSCULAS ("PATIENT", "DR NAME").
- **Filas:** ≈ 60–67 px de alto, separadas por una línea `borde`.
- **Celdas:** 14–16 px en `texto`. La columna de número ("01", "1") va en negrita negra, y los montos a veces en
  negrita.
- **Persona:** una foto de ≈ 30 px con radio ≈ 6 px junto al nombre.

| Variante | Aspecto |
|---|---|
| **Básica** | Sin cebra ni bordes verticales. |
| **Con cebra** (striped) | Filas impares en `fila-alterna`. |
| **Con bordes** (bordered) | Borde `borde` en todas las celdas. |
| **Con hover** | La fila bajo el mouse cambia de fondo. |
| **Encabezado con fondo** | El encabezado en sólido `info` o `primario`, con texto blanco `font-semibold`. |
| **Toda de color** ("Primary table hover") | La tabla entera en `primario` con texto blanco, encabezado casi negro (`#0D1A0A` ≈), líneas oscuras entre filas y la fila del hover en un verde más claro (`#77A35B` ≈). |
| **Contextual** | Cada fila con el fondo del tono suave y el texto del color (gris, verde, teal, azul, naranja y rojo). |
| **Con avance** | Una celda con una barra de progreso de 5 px (pista del tono suave) y otra con el porcentaje en insignia suave o sólida. |
| **Con desplazamiento** (responsive) | Se desplaza a lo ancho cuando no cabe. |

**Formas de mostrar el estado** (vistas en esta tanda):
1. Insignia **suave en píldora** ("Successful" en teal, "Canceled" en rojo, "Pending" en naranja).
2. Insignia **sólida en píldora** ("Sale", "Tax", "Extended").
3. **Punto de color + texto** sin caja ("● Successful").
4. Insignia suave **con punto adentro** ("● New Patient", "● In Treatment", "● Recovered"), en la tabla de
   pacientes.

**Formas de mostrar las acciones:**
1. Un `⋯` dentro de un cuadro de ≈ 40 px en un tono suave que abre un menú ("Edit", "Delete").
2. Dos cuadros de ≈ 24 px pegados: lápiz en `primario` y papelera en `peligro`, con íconos blancos.
3. Íconos sueltos grises (✎ y ✕) sin fondo.
4. Un `⋯` negro sin fondo (tabla de pacientes).

### DataTables (buscador, orden y paginación)

- **Arriba:**
  - a la izquierda, "Show [10 ▾] entries", con un select chico de ≈ 40 px;
  - a la derecha, "Search:" con un campo de ≈ 40 px y ≈ 220 px de ancho, sin lupa.
- **Encabezados ordenables:** flechas ▲▼ pequeñas grises a la derecha de cada encabezado; la columna ordenada
  muestra solo la flecha activa, más oscura.
- **Pie:** los nombres de columna se repiten abajo en 14 px `font-semibold` (en tablas largas), y debajo va
  "Showing 1 to 10 of 26 entries" en 16 px `texto`.
- **Paginación:** una cápsula gris claro (`#EFEFEF` ≈, radio ≈ 12 px) con `«` y `»` en `primario`, los números en
  `primario` y la página actual en un cuadro sólido `primario` de ≈ 50 px con radio ≈ 10 px. Al pasar el mouse,
  `»` también se pinta en sólido.
- **Selección:** una casilla por fila y otra en el encabezado para marcar todas.
- **Tabla de pacientes** (la más cercana a la clínica): columnas casilla, ID ("#P-00001"), fecha y hora de
  ingreso, paciente, médico asignado, padecimiento, estado (insignia suave con punto), habitación y `⋯`.

**Para la clínica:**
- **Base:** la tabla de pacientes de la demo es casi exactamente lo que necesita la lista de pacientes y de
  citas. Combinarla con el menú `⋯` de la primera variante de acciones.
- **Estado:** la insignia suave **con punto** es la más clara de las cuatro formas, y no depende solo del
  color. Texto en el tono `-oscuro`.
- **Acciones:** nada de cuadros de 24 px. El `⋯` con área de 44 px y `aria-label`, o botones con texto en
  pantallas donde la acción es la principal ("Atender").
- **Buscador:**
  - con etiqueta visible ("Buscar paciente"), lupa y ≈ 44 px de alto;
  - que filtre mientras se escribe, con una pausa de ≈ 300 ms;
  - si no hay resultados, mostrar el estado vacío de la tanda 4 ("No hay pacientes que coincidan con 'Pérez'").
- **Orden:** el encabezado ordenable es un `<button>` dentro del `<th>`, y el `<th>` lleva
  `aria-sort="ascending"` o `"descending"`.
- **Textos y formatos:**
  - en español: "Mostrar 10 por página" y "Mostrando 1 a 10 de 26 pacientes";
  - fechas siempre en dd/mm/aaaa (la demo mezcla "2008/11/28", "01 August 2020" y "26/02/2021");
  - números y montos alineados a la derecha, con `tabular-nums`.
- **Celular:** la tabla de 9 columnas no cabe. Hay dos opciones:
  - convertir cada fila en una tarjeta (nombre y estado arriba, datos clave debajo y el `⋯` a la derecha);
  - o desplazar a lo ancho dejando fija la primera columna.

  Para pacientes y citas, mejor las tarjetas.
- **Contraste:** el texto de las celdas en `#7E7E7E` y 14 px no llega al mínimo: usar el gris corregido de la
  sección 8.
- **Tablas de color:** no usar la tabla toda verde ni la contextual para datos clínicos: cansan la vista y el
  color no comunica nada en esos casos.

### Pantallas sin menú (tanda 7)

**Ojo:** estas pantallas **no tomaron el tema verde**: los botones siguen en `acento` (morado). En la clínica van
en `primario`.

**Páginas de error** (400, 403, 404, 500 y 503):
- **Fondo y disposición:** el gris `fondo` a pantalla completa, sin cabecera ni menú, con todo centrado vertical
  y horizontalmente.
- **Código:** enorme (≈ 150 px), `font-medium` y en `titulo` (azul marino).
- **Título:** ≈ 42 px en `titulo`, con un ícono de color de ≈ 40 px a la izquierda:
  - 400: pulgar abajo en `peligro`;
  - 403, 500 y 503: círculo `peligro` con ✕ blanca;
  - 404: triángulo de advertencia en `advertencia`.
  - En la 404, el título ocupa dos líneas.
- **Explicación:** una línea de 16 px en `texto`. **Ojo:** la 500 repite por error el texto de la 403.
- **Botón:** "Back to Home" de ≈ 56 px.

**Pantalla bloqueada** ("Account Locked"):
- **Tarjeta:** blanca de ≈ 540 px, centrada, con radio ≈ 6 px, sombra suave y padding ≈ 50 px.
- **Contenido:**
  - arriba, el logo (ícono y nombre) y debajo "Account Locked" en 18 px `font-medium` `titulo`;
  - la etiqueta "Password" en 15 px `font-medium` `titulo` y el campo de 56 px con el ojo tachado a la derecha;
  - el botón de ancho completo, ≈ 50 px, en negrita ("Unlock").
- **Login:** las capturas no incluyen la pantalla de inicio de sesión, pero sigue el mismo patrón de tarjeta.

**Para la clínica:**
- **Qué errores mostrar:** 403 ("No tienes permiso para ver esta sección"), 404 ("No encontramos esta página") y
  500 ("Algo salió mal de nuestro lado"). Además, la de **sesión vencida** (401), que lleva al login, y la de
  **sin conexión**.
- **Textos:** en español, sin "!" ni términos técnicos ("Bad Request"). El código puede quedar como dato chico.
- **Acciones:** el botón principal "Volver al inicio" en `primario`. En la 500 conviene un segundo botón "Intentar
  de nuevo". El título es el `<h1>` de la página, y el número grande va con `aria-hidden`.
- **Pantalla bloqueada:** la tarjeta de arriba, con el **logo de la clínica** (nunca el de Mediqu) y el botón en
  `primario-oscuro`.
- **Login y registro:** **no** siguen a Mediqu. Usan la estructura del sistema de restaurantes, con la paleta de la
  clínica (ver la sección siguiente).

### Inicio de sesión y registro (estructura del sistema de restaurantes, paleta de la clínica)

**Decisión:** el login y el registro copian la **estructura** de las pantallas de acceso del sistema de
restaurantes (`src/components/PantallaAcceso.jsx`, `src/pages/Login.jsx` y `src/pages/CambiarContrasenia.jsx`).
De Mediqu solo se toma la **paleta** de este documento: verde `primario`, los tonos `-oscuro` y `-suave`, los
grises y Poppins. No se usa la tarjeta morada de "Account Locked".

#### Marco común (`PantallaAcceso`)

Es un solo componente con dos formas.

**1. Pantalla dividida** (inicio de sesión y registro):

```
┌──────────────────────────────────────────────────────────────────────────┐  fondo blanco
│  ┌───────────────────────────────┐      [ícono]  Clínica Emanuel           │
│  │                               │                                          │
│  │      foto de la clínica       │            Iniciar sesión                │
│  │   (o panel verde con logo)    │     ──── Ingresa con tu usuario ────     │
│  │                               │                                          │
│  │░░░░░░ degradado oscuro ░░░░░░░│     Usuario       [______________]       │
│  │     lema de la clínica        │     Contraseña    [______________]       │
│  └───────────────────────────────┘     [      Iniciar sesión       ]       │
└──────────────────────────────────────────────────────────────────────────┘
   panel ≈ 55 % (solo en lg)             formulario, máx. ≈ 448 px
```

- **Contenedor:**
  - fondo blanco a pantalla completa, con el contenido centrado vertical y horizontalmente;
  - ancho máximo ≈ 1150 px y ≈ 40 px de separación entre el panel y el formulario.
- **Panel de imagen** (solo desde `lg`, 1024 px):
  - ocupa ≈ 55 % del ancho, mide al menos 600 px de alto, con radio ≈ 12 px y fondo negro mientras carga;
  - lleva una **foto de la clínica** (fachada, recepción o consultorio) que cubre todo el panel (`object-cover`);
  - abajo, un degradado de negro al 85 % a transparente, en el tercio inferior;
  - sobre el degradado, el **lema** centrado en 18 px y color `primario-suave` (en el restaurante es el dorado);
  - **sin foto:** el panel es un degradado de `primario-oscuro` a `primario`, con el logo en blanco, el nombre en
    24 px `font-bold` blanco y el lema debajo. Es el respaldo que ya usa la copia genérica del restaurante.
- **Lado del formulario:** ≈ 448 px de ancho máximo, centrado verticalmente.
- **Celular y tableta:** el panel desaparece y solo queda el formulario centrado, con ≈ 16 px de margen a los
  lados.

**2. Tarjeta compacta** (cambio de contraseña y pantalla bloqueada):
- **Fondo:** `primario-suave` (`#EEF3E9`), el equivalente al verde grisáceo `#ECF0EC` del restaurante.
- **Tarjeta:** blanca, de ≈ 576 px de ancho máximo, con radio ≈ 8 px, sombra muy difusa
  `0 0 40px rgba(0,0,0,.06)` y padding ≈ 40 px vertical y 48 px horizontal (24 px en el celular).

#### Piezas

| Pieza | Estilo |
|---|---|
| **Marca** (arriba del formulario) | Ícono de la clínica de 44 px con radio ≈ 12 px y el nombre en 24 px `font-bold` `primario-oscuro`, centrados en fila con 12 px de separación y 24 px de margen abajo. |
| **Encabezado** | Título `<h1>` en 20 px `font-bold` casi negro, centrado. Debajo, el subtítulo de 14 px en `texto` entre **dos líneas horizontales** de 1 px `borde` que llenan el ancho (el estilo "— Sign Up —"). |
| **Etiqueta** | 14 px, peso normal, en `texto`, 6 px arriba del campo (clase `etiqueta`). |
| **Campo** | ≈ 48 px de alto, ancho completo, borde de 1 px `borde-campo`, radio ≈ 8 px, texto de 16 px, padding de 16 px. **Foco:** borde `primario` y anillo de 2 px en `primario-suave`. |
| **Error** | Recuadro con radio ≈ 8 px, fondo `peligro-suave`, texto de 14 px `peligro-oscuro` y `role="alert"`, entre los campos y el botón. |
| **Botón principal** | Ancho completo, ≈ 48 px, fondo `primario-oscuro`, texto blanco `font-semibold` y sombra `shadow-md`. Mientras envía cambia el texto ("Entrando…") y se deshabilita. |
| **Botón secundario** | Ancho completo, borde de 1 px gris, fondo blanco y texto gris oscuro ("Volver", "Cerrar sesión"). |
| **Separación** | 20 px entre campos en el login y 16 px en los formularios más largos. |

#### Inicio de sesión

- **Encabezado:** "Iniciar sesión" y el subtítulo "Ingresa con tu usuario y contraseña".
- **Campos:** **Usuario** (`autocomplete="username"`, `autocapitalize="none"`, con foco al cargar) y
  **Contraseña** (`autocomplete="current-password"`).
- **Error:** si falla, se muestra el recuadro de error y **se vacía solo la contraseña**.
- **Botón:** "Iniciar sesión".
- **Redirección:** si el usuario debe cambiar su contraseña, va a "Cambiar contraseña"; si no, entra al sistema.
- **Mejora opcional sobre el restaurante:** un botón de ojo dentro del campo de contraseña para mostrarla
  (`aria-label="Mostrar contraseña"`, área de 44 px), como en la pantalla bloqueada de Mediqu.

#### Registro

El sistema de restaurantes **no tiene registro público**: los usuarios los crea un administrador. El registro de
la clínica usa la misma pantalla dividida, con estos ajustes:
- **Encabezado:** "Crear cuenta" y el subtítulo "Completa tus datos para registrarte".
- **Campos:**
  - Nombres y Apellidos, en **dos columnas** desde `sm` y en una sola en el celular;
  - Correo (`autocomplete="email"`) y Usuario;
  - Contraseña y Confirmar contraseña (`autocomplete="new-password"`).
- **Regla de la contraseña:** visible bajo el campo, en 12 px `texto` ("Al menos 8 caracteres, con letras y
  números."). Se valida igual en el navegador y en el servidor.
- **Errores:**
  - de un campo, bajo ese campo, con el estilo de validación de la tanda 5;
  - del servidor ("Ese usuario ya existe"), en el recuadro de error de arriba del botón.
- **Botones:** "Crear cuenta" en el principal y, debajo, un enlace centrado de 14 px: "¿Ya tienes cuenta? **Inicia
  sesión**", con el enlace en `primario-oscuro`.
- **Formulario largo:** el formulario se desplaza dentro de su columna y el panel de imagen queda fijo a la
  izquierda. Si hacen falta datos médicos, usar el asistente por pasos de la tanda 5 en lugar de alargar el
  formulario.
- **Por decidir:** quién puede registrarse (cualquier paciente, o solo personal invitado por un administrador).
  Si es solo personal, el "registro" pasa a ser la pantalla de "Crear usuario" dentro del sistema, y esta pantalla
  pública no hace falta.

#### Cambiar contraseña (tarjeta compacta)

- **Encabezado:** "Cambiar contraseña" en 18 px `font-semibold`. Si es obligatorio, debajo va "Tu contraseña es
  temporal. Crea una nueva para continuar." en 14 px `texto`.
- **Campos:** Contraseña actual (o "Contraseña temporal"), Nueva contraseña con la regla debajo, y Confirmar
  nueva contraseña.
- **Botones:** "Guardar contraseña" en el principal y, debajo, el secundario: "Cerrar sesión" si el cambio es
  obligatorio, o "Volver" si no.

#### Modo oscuro

- **Fondos:** el de la pantalla, `slate-950`; las tarjetas, `slate-900` con un anillo de 1 px `slate-800`.
- **Textos:** título blanco; subtítulo y etiquetas en `slate-300`/`slate-400`; las líneas del encabezado en
  `slate-700`.
- **Marca:** en un verde claro (≈ `#A9CB8E`) para que se lea sobre el fondo oscuro.
- **Error:** fondo `peligro` al 15 % y texto `#F8A5B5` ≈.

### Select con buscador (Select2)

- **Cerrado:** igual que un `select` (≈ 56 px, borde `borde-campo`, radio ≈ 6 px y un caret ▾ pequeño).
- **Abierto:**
  - la caja se une al campo por debajo, con borde y sin separación, y el caret cambia a ▴;
  - arriba, un campo de búsqueda de ≈ 42 px con borde y radio ≈ 6 px, dentro de ≈ 20 px de padding;
  - las opciones miden ≈ 48 px, con texto de 16 px en `texto`;
  - la resaltada lleva fondo `fila-alterna` y texto `primario`.
- **Múltiple:** el campo vacío es igual; las opciones elegidas se muestran como etiquetas dentro del campo.
- **Deshabilitado:** el campo con fondo gris claro y el texto en `texto-tenue`.
- **Etiqueta:** arriba del campo, en 16 px `texto`.
- **Para la clínica:** sirve para elegir paciente, médico o especialidad en listas largas. En React conviene un
  **combobox accesible** (por ejemplo, el de Headless UI o react-select con este estilo) en lugar de Select2, que
  depende de jQuery. Lleva `role="combobox"`, `aria-expanded` y se maneja con flechas, Enter y Esc.

### Lista anidada (Nestable)

- **Elementos:** barras sólidas `primario` de ≈ 36 px de alto, con radio ≈ 4 px y ≈ 7 px de separación. El texto
  es blanco de 13 px en negrita.
- **Niveles:** cada uno sangra ≈ 30 px. El padre lleva un `−` o `+` para contraer.
- **Para la clínica:** solo si se ordena algo jerárquico (por ejemplo, el catálogo de servicios). En ese caso, el
  fondo va en `primario-oscuro` (con el verde normal, el texto blanco de 13 px no llega al contraste mínimo) y el
  orden también debe poder cambiarse con botones, no solo arrastrando.

### Deslizadores (noUiSlider)

- **Pista:** línea de ≈ 2 px en `borde-campo`.
- **Tramo elegido:** en `primario`. En "colored connect", cada tramo va de un color (teal, azul, verde y
  naranja).
- **Manijas:** círculos sólidos `primario` de ≈ 14 px, sin borde.
- **Valor:** debajo, en 14 px `texto` ("20.00 80.00"), o en un tooltip blanco con borde gris y el número de
  14 px.
- **Marcas** (pips): rayitas grises con números de 14 px en `texto-tenue` debajo.
- **Variantes:** de una o dos manijas, vertical, con pasos, sin límites y bloqueados entre sí.
- **Para la clínica:** sirve para filtros de rango (edad, fechas, montos). La manija de 14 px es chica para el
  dedo: necesita un área de 44 px. Conviene acompañarla de campos numéricos, como en "Using HTML5 input
  elements". Cada manija lleva `role="slider"` con `aria-valuenow` y se mueve con las flechas.

### Confirmaciones (SweetAlert)

- **Caja:** blanca, centrada, de ≈ 510 px de ancho, radio ≈ 5 px y sin encabezado ni pie con líneas. El fondo
  detrás es negro al ≈ 40 %.
- **Ícono:** un círculo de contorno de ≈ 88 px arriba. Error: ✕ rojo claro `#F27474` ≈. Éxito: ✓ verde claro
  `#A5DC86` ≈.
- **Texto:** título de ≈ 30 px `font-semibold` en gris `#595959` ≈ y mensaje de 16 px en `#545454` ≈, centrados.
- **Botones** (centrados): **los colores por defecto de SweetAlert, sin el tema**:
  - "OK" en violeta `#7066E0` ≈;
  - "Cancel" en gris `#6E7881` ≈;
  - "Yes, delete it" en rojo ladrillo `#DD6B55` ≈.
- **Variantes:** mensaje, con texto, éxito, error, confirmación, que se cierra sola (sin botones), con campo para
  escribir y con petición al servidor.
- **Para la clínica:** **no tomar estos colores**: chocan con el verde. Usar el modal propio de la tanda 3 con la
  disposición de SweetAlert (ícono de contorno arriba, título y texto centrados y botones centrados):
  - confirmar en `primario-oscuro`, o en `peligro-oscuro` si es destructivo;
  - cancelar en contorno gris;
  - mensajes en español ("¿Eliminar la cita?", "No se podrá recuperar").
  - Los textos con "!!" de la demo no se llevan.
  - La que se cierra sola no sirve para errores.

### Avisos flotantes (Toastr)

- **Caja:** ≈ 210 px de ancho, sólida del color (éxito en `primario`, error en `peligro`, advertencia en
  `advertencia` e info en `info`), **sin radio** y con sombra.
- **Contenido:** un ícono blanco de ≈ 24 px a la izquierda (✓, escudo o ⚠), el título de 13 px en negrita
  y el mensaje de 12 px, ambos blancos. Una ✕ pequeña va arriba a la derecha.
- **Barra de tiempo:** una franja de ≈ 4 px abajo, de un tono más oscuro, que se acorta hasta que el aviso se
  cierra.
- **Posiciones:** arriba o abajo, a la derecha, a la izquierda o al centro, o a todo lo ancho. Se apilan con
  ≈ 4 px de separación.
- **Para la clínica:**
  - arriba a la derecha en escritorio y arriba a todo lo ancho en el celular;
  - radio ≈ 6 px para que combine con el resto;
  - texto de 14–16 px (12 px es muy chico) y fondo en el tono `-oscuro`;
  - el contenedor lleva `aria-live="polite"` (`assertive` para errores);
  - los avisos de éxito se cierran solos a los ≈ 5 s, y se pausan con el mouse encima;
  - **los errores se quedan** hasta que el usuario los cierre.

### Mapa (JQVMap)

Los países van en gris muy claro `#EEF1F5` ≈, con bordes blancos; el país bajo el mouse pasa a morado oscuro
`#57206A` ≈. El tooltip es un recuadro negro con texto blanco de 13 px, y los botones `+`/`−` de zoom son cuadros
negros de ≈ 16 px. **No hace falta en la clínica.**

### Línea de tiempo (widget "Timeline")

- **Eje:** una línea vertical gris de 2 px a la izquierda.
- **Punto de cada evento:** ≈ 12 px, del color del evento, con un anillo blanco y un halo del tono suave.
- **Variante 1:** cada evento es una caja con fondo del tono suave (`primario-suave`, `info-suave`,
  `peligro-suave` o `exito-suave`), radio ≈ 6 px y una flechita hacia el punto. Adentro, la hora en 13 px
  `texto-tenue` ("10 minutes ago"), el texto en 16 px `titulo` y los datos resaltados en negrita del color
  ("#XF-2356" en `info`, "$500" en `acento`).
- **Variante 2:** sin fondo, con un borde izquierdo de ≈ 4 px del color y la misma flechita.
- **Desplazamiento:** la tarjeta tiene alto fijo y la línea se desplaza por dentro.
- **Para la clínica:** sirve para el **historial del paciente** (consultas, recetas, exámenes) y para la
  bitácora de cambios de una cita. Es una `<ol>`, y el color indica el tipo de evento pero también se nombra en
  el texto.

### Notificaciones, mensajes y tareas (widgets)

Son listas dentro de una tarjeta, con filas de ≈ 80 px separadas por una línea `borde` y desplazamiento interno.

**Notificaciones:**
- a la izquierda, un cuadro de ≈ 50 px con radio ≈ 8 px: la **foto**, las **iniciales** en negrita del color
  sobre su tono suave ("KG" en `info`) o un **ícono** sobre el tono suave;
- en el centro, el título de 16 px en `titulo` (a veces con una insignia de estado al lado) y la fecha de 14 px
  en `texto`;
- a la derecha, un **botón `⋯`** cuadrado de ≈ 40 px, con radio ≈ 6 px, fondo de un tono suave y los puntos del
  color.

**Mensajes:**
- el nombre en 16 px `titulo` con la fecha de 14 px al lado, y el texto de 14 px en `texto` recortado con "…";
- debajo, dos botones **muy chicos** (≈ 26 px): "Reply" en sólido `primario` y "Delete" en contorno `peligro`.

**Tareas:**
- una casilla de ≈ 22 px a la izquierda, el título de 16 px con la fecha debajo y el `⋯` a la derecha.

**Para la clínica:**
- la de notificaciones encaja con los avisos del sistema ("Cita confirmada", "Resultado de laboratorio
  disponible");
- las iniciales sobre el tono suave son mejores que fotos para pacientes;
- los botones de 26 px de "Mensajes" hay que subirlos a 44 px en el celular;
- el `⋯` lleva `aria-label`.

### Tarjetas de estadística (más variantes)

Además de las de color de la tanda 1:

| Variante | Aspecto |
|---|---|
| **Blanca con ícono** | Círculo de ≈ 84 px en el tono suave con el ícono de línea del color. A la derecha, la etiqueta en MAYÚSCULAS de 14 px en `texto` y la cifra de ≈ 26 px en `titulo`, seguida de una insignia sólida con el cambio ("+3.5%" en verde, "-3.5%" en rojo). |
| **De color con barra** | Fondo sólido, círculo blanco al 20 % con el ícono, etiqueta en MAYÚSCULAS de 13 px `font-semibold`, cifra de ≈ 36 px en negrita, una barra de avance blanca sobre una pista blanca al 30 % y una nota de 13 px ("80% Increase in 20 Days"). |
| **Blanca con barra** | Título de 18 px en `titulo`, cifra de 24 px en `titulo`, barra de 5 px del color y nota de 13 px en `texto`. |
| **De color con gráfica** | Título de 20 px en blanco `font-semibold`, el cambio a la derecha ("▲ 422") y debajo una gráfica (barras, área o pastel) en tonos claros del mismo color, que llega hasta los bordes de la tarjeta. |
| **Blanca con gráfica** | Cifra de 18 px en `titulo` y etiqueta en MAYÚSCULAS en `texto`, con barras pegadas al borde inferior; o la gráfica a la derecha y la cifra a la izquierda. Puede llevar un pie de tres columnas ("1230 / Type A"). |

**Para la clínica:** la **blanca con ícono** es la más legible para el inicio (pacientes del día, citas
pendientes, ingresos). La insignia de cambio debe llevar el signo y no depender solo del color.

### Perfil y ficha (widgets)

- **Tarjeta de perfil:**
  - foto circular de ≈ 100 px centrada, el nombre de 22 px `font-medium` en `titulo` y el cargo de 15 px en
    `texto-tenue`;
  - un botón en contorno `primario` en píldora ("Follow");
  - abajo, tres columnas separadas por líneas `borde`, cada una con la cifra de 24 px en `titulo` (o en
    `acento`) y la etiqueta de 15 px en `texto`.
- **Perfil con portada:** la mitad de arriba es una foto con una capa `primario` semitransparente, con la foto
  circular, el nombre de 24 px y el cargo en blanco. Debajo van filas de dato ("Patient Gender … **Female**",
  etiqueta a la izquierda y valor a la derecha en negrita) y un botón `primario` de ancho completo, de ≈ 60 px.
- **"About me":** una descripción y filas de dato con la etiqueta en negrita `texto` a la izquierda y el valor
  a la derecha, separadas por líneas, con el pie de tres cifras en `acento`.
- **Ficha de datos de color:** tarjeta sólida (`acento` o `advertencia`) con filas de ≈ 57 px separadas por
  líneas blancas al 20 %, la etiqueta a la izquierda ("Blood type :") y el valor en negrita a la derecha ("O+").
- **Para la clínica:** es justo el **resumen médico del paciente** (tipo de sangre, alergias, presión,
  enfermedades) y la tarjeta del médico. Para los datos clínicos, la ficha **blanca** con filas es más sobria
  que la de color. Si se usa color, `acento` (9.25:1 con blanco) sí cumple; el naranja no. Las **alergias**
  merecen resaltarse con la alerta de peligro de la tanda 2, no solo con una fila más.

### Estado vacío

Ícono de línea grande (≈ 64 px) en `acento` centrado, un texto de 18 px en `titulo` ("You don't have badges
yet") y un botón `primario` con ícono debajo. **Para la clínica:** "Todavía no hay citas para hoy" con el botón
"Agendar cita".

### Selector segmentado

En la gráfica de "Visitor Activity" hay tres botones pegados (Day / Month / Year) con borde `acento`; el activo
va en sólido `acento` con texto blanco y los demás en blanco con texto `acento`. Es la versión en contorno de los
grupos de botones de la tanda 3. En la clínica, con `primario` en lugar del morado. Las barras de esa gráfica son
azul eléctrico `#2130B8` ≈, fuera del tema: no tomarlo.

### Gráficas a sangre en tarjetas (tanda 5)

- **Lista con gráfica:** una lista de notificaciones arriba y, abajo, una gráfica de área sólida (azul `info` en
  picos, o roja `peligro` suavizada) que **llega a los tres bordes** de la tarjeta, sin ejes ni rejilla. Es solo
  decorativa.
- **"Weekly sales":**
  - a la izquierda, la etiqueta en MAYÚSCULAS de 14 px en `titulo`, la cifra de 20 px ("$ 14000") y una
    insignia gris en píldora ("**60%**") seguida de "Higher" en `texto`;
  - a la derecha, un área teal clara (`#8FCFC0` ≈) con la línea `exito` de 2 px y puntos en los vértices,
    pegada al borde derecho e inferior.
- **"All sales":** la cifra de 16 px en `titulo` y la etiqueta en `texto`; debajo, una línea curva delgada
  (`info` o `advertencia`) de borde a borde, sin relleno.
- **"Sales status":** una gráfica grande de área suavizada arriba (azul `#2330BA` ≈, fuera del tema) y debajo una
  lista de barras de progreso con el porcentaje (14 px `titulo`) a la izquierda y "Grow" a la derecha. **Ojo:** en
  la demo todas dicen "67%" con largos distintos; en la clínica, el número debe coincidir con la barra.
- **Para la clínica:** sin ejes, estas gráficas solo muestran una tendencia. Si la cifra importa (citas por
  semana), la gráfica necesita al menos las etiquetas de inicio y fin, o un resumen en texto para lectores de
  pantalla (`aria-label` en el SVG).

### Acciones en filas de tabla

Son cuadros de ≈ 34 px con radio de ≈ 4 px e ícono blanco de ≈ 14 px, separados ≈ 8 px:
- **Editar:** fondo `advertencia` (naranja) e ícono de lápiz.
- **Eliminar:** fondo `peligro` e ícono ✕ o papelera.

En la clínica, cada uno lleva `aria-label` ("Editar paciente X").

### Tablas

- **Encabezado:** sin fondo, texto `titulo` de ≈ 18 px `font-medium`, ≈ 60 px de alto y una línea `borde` abajo.
- **Filas:** ≈ 66 px de alto, **en cebra** (las impares en `fila-alterna`, las pares blancas) y separadas por una
  línea `borde`.
- **Columnas:** número de fila corto a la izquierda ("1", "2"); la columna de acciones alineada a la derecha.
- **Estado como ícono:** un cuadro `primario` de ≈ 34 px con ✓ blanco (activo). El estado en texto ("Published") va
  en `texto`.
- **Ubicación:** la tabla va dentro de una tarjeta con encabezado colapsable ("Contact List").

### Campos

- **Campo de texto:** ≈ 56 px de alto, fondo blanco, borde de 1 px `borde-campo` y radio de ≈ 6 px. El texto y el
  placeholder son de ≈ 14 px; el placeholder en `texto-tenue`.
- **Select:** el mismo aspecto, con un caret ▾ pequeño y oscuro a la derecha.
- **Etiqueta en línea:** la etiqueta va a la izquierda del campo, en `titulo` 15 px `font-medium`, con un `*` rojo
  si es obligatorio ("Select a menu to edit: *").
- **Etiqueta arriba:** 14 px `font-medium`, en `titulo` ("Navigation Label").
- **Etiqueta de sección en verde:** en `primario`, `font-semibold` ("Menu Name").
- **Casilla:** de ≈ 18 px y radio de ≈ 3 px. Marcada, fondo `primario` con ✓ blanco; sin marcar, borde
  `borde-campo`. Va dentro de un recuadro con borde, en lista vertical, con el texto de 16 px en `texto`.

### Formularios (tanda 5: "Form Element", "Validation", "Wizard", "Pickers")

**Campos:**
- **Tamaños:** normal ≈ 56 px, grande ≈ 72 px (texto de 18 px) y chico ≈ 40 px (texto de 13 px). Todos con borde
  de 1 px `borde-campo` y radio ≈ 6 px. También hay una versión en píldora (`input-rounded`).
- **Placeholder:** 14 px en `texto-tenue`, con ≈ 20 px de padding a la izquierda.
- **Área de texto:** el mismo borde, ≈ 140–200 px de alto, con el control para cambiar de tamaño.
- **Foco:** el borde pasa a 1 px `primario`, **sin anillo**. Es un cambio muy sutil.
- **Contraseña:** el ícono de ojo tachado va a la derecha, dentro del campo.
- **Solo lectura y deshabilitado:** **se ven igual que un campo normal**. Solo el texto queda en `texto-tenue`.
  El botón deshabilitado sí cambia: queda en `acento-suave` (morado claro) o en `primario` al ≈ 60 %, en
  "Previous".
- **Texto plano** (`form-control-plaintext`): el valor sin caja, en `texto` ("email@example.com").

**Etiquetas:**
- **Arriba:** 16 px `font-medium` en `titulo` (azul marino), con ≈ 8 px hasta el campo. En otros formularios van
  en 16 px `texto` normal.
- **A la izquierda** (formulario horizontal): 16 px en `texto`, en una columna de ≈ 1/4 del ancho, alineada con
  la primera línea del campo.
- **Obligatorio:** un `*` en `peligro` pegado a la etiqueta.
- **Tamaños de etiqueta:** acompañan al campo (13, 16 y 18 px).

**Disposición:**
- dos columnas en escritorio, con ≈ 30 px entre columnas y ≈ 16 px entre filas;
- también hay filas de tres (Ciudad ancha, Estado y Código postal chicos) y formularios en línea (campo y botón
  en la misma fila);
- el botón de enviar va abajo a la izquierda, o a la derecha en el asistente.

**Casillas y radios:**
- **Casilla:** de ≈ 18 px con radio ≈ 3 px. Marcada, va llena del color con el ✓ blanco: hay versiones en
  `primario`, `info`, `exito`, `advertencia` y `peligro`, y en tamaños de 18 a ≈ 28 px. Sin marcar, tiene borde
  `borde-campo` y fondo blanco.
- **Radio:** un círculo de ≈ 18 px. Elegido, lleva borde grueso `primario` con un punto blanco en el centro.
- **Texto:** 16 px en `texto`, a ≈ 10 px del control. Pueden ir en lista vertical o en línea.
- **Deshabilitados:** el control y el texto en gris muy claro (`#D5D5D5` ≈).

**Campo con complemento** (input group):
- **Complemento de texto:** a la izquierda o a la derecha, con fondo gris claro (`#E9E9E9` ≈), texto de 14 px en
  `texto`, el mismo borde y radio solo en el extremo exterior. Ejemplos: "@", "$", ".00", "https://example.com",
  "@example.com".
- **Varios complementos:** "$" y "0.00" seguidos, o dos campos detrás de una sola etiqueta ("First and last
  name").
- **Con casilla o radio** en el complemento.
- **Con botón:** un botón sólido `primario` pegado al campo, uno o dos, a cualquiera de los lados. También puede
  ser un botón desplegable o uno dividido ("Action ▾", con el caret en un tono más claro).
- **Select con complemento:** "Options" en gris, o un botón, a cualquiera de los lados.
- **Reloj:** el campo de hora lleva un complemento gris con el ícono 🕓 a la derecha.

**Archivo:**
- el botón "Seleccionar archivo" va a la izquierda, sobre gris muy claro `#F5F6FA` ≈ con texto de 14 px, y a la
  derecha el nombre del archivo o "Ningún archivo seleccionado" en `texto`;
- radio ≈ 6 px; la etiqueta va arriba en 15 px `font-medium` `titulo`;
- tamaños chico, normal y grande, y versión múltiple ("Elegir archivos").

**Asistente por pasos** (Form Wizard):
- **Pasos:** arriba, círculos de ≈ 48 px unidos por una línea de ≈ 3 px. El paso hecho o actual va en sólido
  `primario` con el número blanco; el pendiente, en blanco con borde de 2 px `primario` y el número en
  `primario`. La línea va en `primario` hasta el paso actual y en `borde` después.
- **Campos:** en dos columnas, con las etiquetas en `texto` y `*` rojo.
- **Botones:** abajo a la derecha, de ≈ 48 px: "Previous" en `primario` (al ≈ 60 % en el primer paso) y "Next"
  en `primario`.
- **Para la clínica:** sirve para el **registro de un paciente nuevo** (Datos personales → Contacto → Datos
  médicos → Confirmar). Le falta el **nombre de cada paso** bajo el círculo, que hay que agregar. El paso actual
  lleva `aria-current="step"`, y "Anterior" conviene en contorno para distinguirlo de "Siguiente".

**Editores de texto enriquecido:**
- **CKEditor:** la barra va sobre gris `#F5F5F5` ≈ con botones cuadrados de ≈ 36 px en `primario-suave` e íconos
  `primario`, y el área de edición también es gris. Es la versión que sí tomó el tema.
- **Summernote:** la barra es blanca con íconos grises, con borde alrededor. Sin el tema.
- **Para la clínica:** para notas médicas basta un área de texto. Si hace falta formato, usar un editor liviano
  (por ejemplo, Tiptap) con el estilo de la barra de CKEditor de arriba, pero con el área de escritura blanca.

**Selectores de fecha y hora:**
- **Rango de fechas** (daterangepicker):
  - un panel blanco con sombra y dos meses lado a lado;
  - el mes va en 13 px `font-semibold`, los días de la semana en 12 px en negrita y los días en 13 px;
  - las fechas fuera del rango permitido van **tachadas** en gris;
  - el inicio y el fin del rango van en cuadros sólidos `acento` (**morado: no tomó el tema**);
  - el pie muestra el rango elegido, "Cancel" en gris claro y "Apply" en `primario`, ambos chicos.
- **Calendario en modal** (pickadate):
  - el mes en 24 px negro con el **año en `primario`** y flechas ◀ ▶ negras;
  - los días de la semana en `texto-tenue` y los días en 16 px;
  - el día elegido en un círculo sólido `primario` de ≈ 40 px, y los días de otros meses en gris muy claro;
  - abajo, "Today" en sólido `primario`, "Clear" con un − rojo y "Close" con una ×.
- **Reloj** (clockpicker):
  - un panel con la hora "09 : 30" arriba: la hora en `acento` negrita y los minutos en gris;
  - una esfera gris claro con las horas 1–12 afuera y 13–23 adentro;
  - la selección va en un círculo **celeste** con la aguja azul (colores fuera del tema) y un "Done" abajo.
- **Material** y **selector de color:** campos normales; el de color lleva una muestra a la derecha.
- **Para la clínica:**
  - de estos, el estilo de **pickadate** es el más claro: círculo `primario` en el día elegido y botón "Hoy";
  - en español, con la semana desde el lunes y fechas en formato dd/mm/aaaa;
  - para **elegir la hora de una cita**, mejor que el reloj es una **cuadrícula de horarios disponibles**
    (botones de 44 px con la hora, el elegido en `primario`, los ocupados deshabilitados y tachados);
  - en el celular, los campos nativos (`type="date"` y `type="time"`) son una opción válida y accesible.

**Validación:**
- **Campo con error:** borde de 1 px `peligro` con un ícono ⓘ rojo de ≈ 16 px dentro del campo, a la derecha.
- **Mensaje:** 14 px en `peligro`, justo debajo del campo ("Please enter a username.").
- **Casilla con error:** el borde y el texto en `peligro`.
- **El select con error no cambió** en la captura: hay que asegurar que todos los tipos de campo lo muestren.
- **Para la clínica:**
  - el texto del mensaje en `peligro-oscuro`: `#F72B50` sobre blanco da 3.88:1, por debajo del mínimo;
  - mensajes concretos en español ("Escribe el nombre del paciente", "El DPI debe tener 13 dígitos"), no "Please
    enter a num.";
  - `aria-invalid="true"` en el campo y `aria-describedby` apuntando al mensaje;
  - al enviar con errores, llevar el foco al primer campo con error y, en formularios largos, mostrar arriba una
    alerta con la lista de errores;
  - **foco visible:** además del borde `primario`, un anillo de ≈ 3 px en `primario` al 25 %; el cambio de 1 px de
    la demo es muy difícil de ver;
  - **solo lectura y deshabilitado** necesitan verse distintos de un campo editable: fondo `fila-alterna` y
    cursor de no permitido en el deshabilitado.

### Lista ordenable (editor de menús)

- **Cada elemento:** una barra de ≈ 54 px de alto con borde `borde-campo` y radio de ≈ 4 px.
  - A la izquierda, un bloque `primario` de ≈ 54 px con el ícono de mover (✥) en blanco.
  - En el centro, el texto de 15 px.
  - A la derecha, `+` (expandir) o `−` (contraer) en `texto-tenue`.
- **Expandido:** el borde pasa a `acento`, y debajo se abre un panel con borde y dos campos en columnas, un campo de
  ancho completo y los enlaces "Remove | Cancel".

### Tarjetas de métricas (dashboard)

- **Forma:** tarjeta llena de un color de estado (`peligro`, `exito`, `info` o `acento`), ≈ 132 px de alto y radio
  de ≈ 8 px.
- **Ícono:** a la izquierda, un círculo de ≈ 84 px en blanco al 20 % de opacidad, con el ícono de línea blanco de
  ≈ 32 px.
- **Texto:** a la derecha y alineado a la derecha, la etiqueta de 16 px y debajo la cifra de ≈ 30 px, ambas en
  blanco.
- **Disposición:** cuadrícula de 2 × 2 en escritorio.

### Encabezado de la pantalla de inicio

- **Izquierda:** el título de bienvenida en `acento` y el subtítulo en `texto` debajo.
- **Derecha:** un buscador blanco de ≈ 56 px de alto y ≈ 345 px de ancho, con radio de ≈ 6 px, sombra suave,
  placeholder "Search here" y la lupa de línea a la derecha.

### Tarjeta con resumen y gráfica

- **"Recovered":** leyenda arriba, con una barra vertical de color de 8 × 50 px y radio completo, la etiqueta en
  `texto` y la cifra de 18 px en `titulo`. Debajo, barras verticales delgadas y redondeadas, apiladas (`exito` y
  `peligro`) sobre una pista gris clara.
- **"Patients (%)":** la etiqueta en `texto`, la cifra grande en `acento` y debajo la gráfica de anillos. La leyenda
  usa un cuadro de color de ≈ 48 px con radio de ≈ 6 px, la etiqueta y el porcentaje grande.

---

## 7. Gráficas

**Estilo común a las cuatro librerías de la demo:**
- **Ejes:** números pequeños (11–12 px) en `texto-tenue`, sin línea de eje marcada.
- **Rejilla:** gris muy tenue (`#EEEEEE`), punteada en Chartist y continua en Chart.js.
- **Líneas:** de 2–3 px, casi siempre curvas (suavizadas), con puntos de ≈ 6 px del mismo color.
- **Áreas:** el mismo color de la línea con un 20–40 % de opacidad, o en degradado vertical de opaco a transparente
  ("Gradient Bar/Line").
- **Barras:** sin borde ni radio; en "Recovered" y en las barras de Morris, delgadas y con radio completo.
- **Anillos:** grosor de ≈ 20 % del radio y texto centrado ("In-Store Sales 30").
- **Leyenda:** puntos de color de ≈ 10 px con el texto en `texto` ("40% Tickets").

**Orden de colores de las series:**

La primera serie **sigue al color principal del tema**. En la tanda 1 se veía morada porque esas pantallas usaban
el tema por defecto; con el tema verde (tanda 2, Chartist), la primera serie es verde.

| # | Tema verde (Chartist, tanda 2) | Tema por defecto (tanda 1) |
|---|---|---|
| 1 | `primario` `#548C2F` | `acento-oscuro` `#3F0B54` ≈ (o `acento` `#76009F`) |
| 2 | `exito` `#209F84` | `exito` `#209F84` |
| 3 | `advertencia` `#FF5C00` | `peligro` `#F72B50` |
| 4 | `peligro` `#F72B50` | `advertencia` `#FF5C00` |
| 5 | `info` `#2781D5` | `info` `#2781D5` |
| 6 | `gris-oscuro` `#6E6E6E`, luego café `#8D6E63` ≈ (anillo animado) | Azul acero `#6C9FB8` ≈ |

**Detalles de la tanda 2:**
- **Barras:** delgadas (≈ 8–10 px) y sin radio. Las agrupadas van pegadas (verde y teal), y las apiladas en el
  orden verde, teal y naranja de abajo hacia arriba.
- **Barras horizontales:** dos series por categoría, teal arriba y verde abajo, con las etiquetas a la izquierda.
- **Escalonada** ("Different configuration"): una serie en línea recta escalonada y otra curva, con un área azul
  muy clara `#E3F4FD` ≈ bajo la primera.
- **Pastel y anillo:**
  - sin separación entre porciones;
  - las etiquetas van en blanco 10 px `font-bold` dentro de la porción, o en `texto-tenue` 11 px `font-semibold`
    fuera del anillo ("Custom labels");
  - el tooltip es un cuadro oscuro `#1F2937` ≈ con la cifra blanca;
  - el "Simple Pie" usa colores fuera del tema (`#FF9800`, `#00A2FF` ≈ y `secundario`): **no tomarlos**.
- **Medidor** ("Gauge"): un medio anillo con las porciones verde, teal, naranja y rojo.
- **Sparkline y Peity** (gráficas mini dentro de tarjetas):
  - usan los colores **por defecto de esas librerías** (rosa, índigo `#3A1F8F` ≈, verde brillante, naranja
    claro), que no tienen relación con el tema: **no tomarlos**;
  - el patrón que sí vale la pena es el de **Peity**: cada mini anillo o pastel usa **dos tonos del mismo color**
    (fuerte y suave), por ejemplo morado `#4A0E5C` ≈ con lila `#C5B3CB` ≈, o teal con teal claro. Sirve para
    indicadores de avance ("70 % de citas atendidas");
  - el área de las líneas de Peity va en lila `#A285AC` ≈ sólido, con borde morado oscuro.

**Al aplicarlo en la clínica:** el proyecto ya tiene una paleta de gráficas validada para contraste y daltonismo
(`--viz-*` en `src/index.css`, usada por Recharts). Hay que **decidir** entre adoptar el orden de arriba (más fiel a
Mediqu, pero sin validar) o conservar la paleta validada y tomar de Mediqu solo el estilo: curvas, áreas, rejilla y
ejes. Mientras no se decida, se mantiene la validada.

Con la tanda 2 hay un argumento más a favor de la validada: con el tema verde, la serie 1 (verde `#548C2F`) y la
serie 2 (teal `#209F84`) quedan muy cerca para quien no distingue bien el verde, y en las barras agrupadas van
pegadas.

---

## 8. Cómo llevarlo a Tailwind (aplicado)

Las equivalencias ya están en `tailwind.config.js`. Además de los tokens con nombre, las escalas `green`, `red` y
`blue` se reemplazaron por tonos de esta paleta (`green-600` = `primario`, `green-700` = `primario-oscuro`,
`red-500` = `peligro`, `red-700` = `peligro-oscuro`, `blue-500` = `info`), para que las clases que ya usaban las
vistas tomen los colores nuevos sin tocarlas una por una.

```js
// tailwind.config.js (theme.extend)
fontFamily: { sans: ['Poppins', ...defaultTheme.fontFamily.sans] },
colors: {
  // DEFAULT: bordes, íconos y gráficas · oscuro: fondos con texto blanco y texto sobre "suave" · suave: fondos light
  primario: { DEFAULT: '#548C2F', claro: '#6AAE45', oscuro: '#467526', suave: '#EEF3E9' },   // ≈ captura
  acento: { DEFAULT: '#76009F', hover: '#50006C', oscuro: '#3F0B54', suave: '#9B59B6' },
  secundario: '#392540',
  exito: { DEFAULT: '#209F84', oscuro: '#16705C', suave: '#E3F7F2' },
  info: { DEFAULT: '#2781D5', oscuro: '#1F6FBF', suave: '#EEF4FC' },
  advertencia: { DEFAULT: '#FF5C00', oscuro: '#B23C0C', suave: '#FFE9DD' },
  peligro: { DEFAULT: '#F72B50', oscuro: '#B5163A', suave: '#FDE4E9' },
  gris: { claro: '#C8C8C8', oscuro: '#6E6E6E' },
  fondo: '#E5E5E5',
  'fila-alterna': '#F2F2F2',
  borde: { DEFAULT: '#EEEEEE', campo: '#D7DAE3' },
  titulo: '#3D4465',
  texto: { DEFAULT: '#6B6B6B', tenue: '#A0A0A0' },   // la demo usa #7E7E7E: no llega a 4.5:1
},
boxShadow: {
  activo: '0 6px 14px rgba(84, 140, 47, 0.35)',
  flotante: '0 8px 24px rgba(0, 0, 0, 0.08)',
  tarjeta: '0 1px 2px rgba(0, 0, 0, 0.04)',
},
```

Las clases compartidas se reescribieron con estos tokens sin cambiar sus nombres: `constants/botones.js`,
`constants/formularios.js` y las clases de `src/index.css` (`.card`, `.input`, `.table-*`, `.sidebar-item`,
`.btn-ghost`). Se agregaron `constants/paginacion.js` y `constants/pestanas.js` (sección 10). Las pantallas que
todavía usan `react-bootstrap` se pasan a Tailwind siguiendo la regla de `docs/frontend.md`; mientras tanto,
Bootstrap toma la paleta por sus variables `--bs-*`.

**Breakpoints:** la demo usa los de Bootstrap 5: 576, 768, 992 y 1200 px, con contenedores de 540, 720, 960 y
1140 px, 12 columnas y una separación de 24 px. La clínica está en Tailwind, así que **conviene mantener los de
Tailwind** (640, 768, 1024 y 1280) y tomar solo la separación: `gap-6` (24 px) entre columnas y `gap-[30px]`
entre tarjetas. Mezclar los dos sistemas mientras quede react-bootstrap puede hacer que una pantalla cambie de
disposición en anchos distintos: revisarlo al migrar cada vista.

**Antes de implementar hay que verificar:**
- **Contraste:** calculado con la fórmula de WCAG 2. El mínimo AA es 4.5:1 para texto normal y 3:1 para texto
  grande (≥ 24 px, o ≥ 18.7 px en negrita).

  | Combinación de Mediqu | Contraste | ¿AA texto normal? |
  |---|---|---|
  | `texto` `#7E7E7E` sobre blanco | 4.06:1 | No: usar `#6B6B6B` o más oscuro |
  | Blanco sobre `primario` `#548C2F` (botones, alertas, menú activo) | 4.06:1 | **No** (sí en el título de 30 px de la cabecera) |
  | Blanco sobre `exito` `#209F84` | 3.31:1 | No |
  | Blanco sobre `info` `#2781D5` | 4.05:1 | No |
  | Blanco sobre `advertencia` `#FF5C00` | 3.10:1 | No |
  | Blanco sobre `peligro` `#F72B50` | 3.88:1 | No |
  | Blanco sobre `secundario` `#392540` | 13.88:1 | Sí |
  | Blanco sobre `gris-oscuro` `#6E6E6E` | 5.10:1 | Sí |
  | `primario` sobre `primario-suave` | 3.60:1 | No |
  | `exito` sobre `#C3F0E5` | 2.66:1 | No |
  | `advertencia` sobre `advertencia-suave` | 2.65:1 | No |
  | `peligro` sobre `peligro-suave` | 3.22:1 | No |
  | `secundario` sobre `secundario-suave` `#8E5EA2` | 2.82:1 | No |
  | `info` sobre el botón light Info `#A8CCF0` | 2.42:1 | No |
  | `#6E6E6E` sobre `gris-claro` (alerta "Light") | 3.05:1 | No |
  | `peligro` `#F72B50` sobre blanco (mensajes de validación, `*`) | 3.88:1 | No: usar `peligro-oscuro` (6.69:1) |

  **Conclusión:** casi toda combinación de texto con color de la demo queda por debajo de AA. La solución es la de
  la sección 2: tonos `-oscuro` para el texto y los fondos con texto, y conservar los originales para lo que no es
  texto. Visualmente cambian poco (el verde de los botones pasa de `#548C2F` a `#467526`, el mismo tono que ya
  usa la demo en el hover).
- **Tamaño táctil:** los botones de acción de tabla (≈ 34 px) son chicos para el celular: dejar su área táctil en
  44 px aunque el cuadro se vea de 34.
- **Modo oscuro:** la clínica lo tiene, pero estas capturas no muestran la versión oscura de Mediqu ("Dashboard
  Dark").

---

## 9. Pendiente (siguientes tandas)

- [x] Botones: todas las variantes, formas, íconos, desplegable (tanda 2)
- [x] Alertas en línea (tanda 2)
- [x] Insignias (tanda 2)
- [x] Acordeones (tanda 2)
- [x] Modales (tanda 3)
- [x] Pestañas, grupos de botones, list group, desplegables, popover, barras de progreso y tarjetas (tanda 3)
- [x] Tipografía h1–h6, colores de texto y listas (tanda 3)
- [x] Paginación (tanda 3)
- [x] Confirmaciones (SweetAlert), avisos flotantes (Toastr), select con buscador, deslizadores (tanda 4)
- [x] Widgets: línea de tiempo, notificaciones, estadísticas, perfil, ficha, estado vacío (tanda 4)
- [x] Formularios: campos, casillas, radios, complementos, archivos, asistente, editores, fechas, validación (tanda 5)
- [ ] Interruptores (switch): no aparecieron en las capturas
- [x] Tablas y DataTables: variantes, buscador, orden, paginación, selección (tanda 6)
- [ ] Carrusel y Media Object (del menú Bootstrap, si se van a usar)
- [x] Pantallas sin menú: errores y pantalla bloqueada (tanda 7)
- [x] Login, registro y cambio de contraseña: estructura del sistema de restaurantes con la paleta de la clínica
- [ ] Decidir quién puede registrarse (pacientes o solo personal invitado)
- [x] Calendario: FullCalendar con la paleta (sección 10)
- [ ] Perfil o detalle (por ejemplo, "Doctors Details" o "Patient Details")
- [x] Modo oscuro: resuelto en el código con los `slate` de Tailwind (sección 10); no hay capturas de "Dashboard
  Dark" para compararlo
- [x] Celular: cabecera, menú y pestañas en pantallas chicas (sección 10)
- [x] Reportes: Excel, impresión de reportes, PDF del paciente y carné (sección 10)
- [ ] Confirmar los valores "≈ captura" (se puede leer la parte de la hoja de estilos de la demo que falta)
- [ ] Decidir si los campos de fecha y los selects nativos se cambian por componentes de una librería (agrega
  dependencias); hoy solo se les dio estilo
- [ ] Contraste del nombre de usuario en la cabecera: blanco sobre `primario` da 4.06:1
- [ ] Poppins no está incrustada en los PDF (usan Helvetica) ni en el Excel

---

## 10. Cómo quedó en el código

Todo es **solo estilo**: no cambió el funcionamiento ni se agregaron vistas.

### Reglas que conviene recordar

- **Bootstrap gana a Tailwind en `text-white`:** Bootstrap 5.3 se importa antes de `index.css` y su `.text-white`
  lleva `!important`. Si otra variante debe cambiar el color (por ejemplo, `md:text-green-700`), el blanco va con
  prefijo (`max-md:text-white`) en vez de `text-white` suelto.
- **Botones sólidos en `green-700`** (`primario-oscuro`), no en `green-600`, por contraste (sección 8).
- **Modo oscuro** con la clase `dark` (Tailwind `darkMode: 'class'`). El tema se guarda en `localStorage` con la
  clave `theme`. Los fondos oscuros usan `slate-950`, `slate-900` y `slate-800`.
- **Área táctil:** botones, flechas de paginación y pestañas miden al menos 44 px.

### Marco (`layouts/` y `routes/layout.jsx`)

| Pieza | Cómo quedó |
|---|---|
| Fondo de la página | `bg-fondo` (`#E5E5E5`) |
| Menú lateral | Blanco, 280 px abierto y 80 px plegado; cambia de ancho con una transición de 300 ms (sin animación con `prefers-reduced-motion`). La franja del logo es oscura (`#262626`, `slate-950` en oscuro), de 75 px, y el ícono de la clínica se ve siempre, también plegado. Los nombres aparecen con la animación `sidebar-aparecer`. |
| Elemento del menú | `.sidebar-item`: 50 px de alto; el activo en `green-600` con `shadow-activo` |
| Cabecera | 75 px, `bg-green-600` (en oscuro `slate-900` con borde). Botón ☰ / → para plegar, título de la sección (sale de `navbarLinks`) y cuadritos de íconos `.btn-ghost`. En el celular muestra el ícono de la clínica y oculta el nombre del usuario. |

### Componentes y controles

| Pieza | Dónde | Cómo quedó |
|---|---|---|
| Pestañas | `constants/pestanas.js` (`PESTANA_FILA`, `PESTANA_ACTIVA`, `PESTANA_INACTIVA`, `PESTANA_TARJETA`), usadas por `BarraPestanas` y `NavegacionPestanas` | En el celular, cuadrícula de 2 columnas con píldoras (la activa sólida verde). Desde `md`, fila subrayada con línea de 3 px en la activa; si no caben, se desplaza a lo ancho. |
| Paginación | `constants/paginacion.js` (`PAG_CAPSULA`, `PAG_FLECHA`, `PAG_ACTUAL`, `PAG_OTRA`), usada por `Paginador`, `TablaPaginada` y `GestionEmpleados` | Cápsula gris claro; flechas ‹ › en verde con "Anterior"/"Siguiente" ocultos para lectores de pantalla; página actual sólida verde con `aria-current`. |
| Campos | `constants/formularios.js` e `index.css` | Campos de 50 px con `rounded-md`; los `input` de texto sueltos, mínimo 44 px. Placeholder en `texto-tenue`. |
| Selects | `index.css` (`select:not(.form-select)`) | Caret ▾ propio a la derecha. |
| Fechas | `index.css` | El ícono del calendario y `accent-color` en la paleta, con `color-scheme` oscuro en modo oscuro. Siguen siendo campos nativos. |
| Casillas y radios | `index.css` (`:not(.form-check-input)`) | 18 px; marcadas en verde con ✓ blanco. |
| Calendario | `index.css` (variables de FullCalendar) y `gestionTurno/temaCalendario.js` | Colores de la paleta; el día de hoy en un cuadro morado `acento` `#76009F`. |
| Modal y avisos | `CustomModal`, `Toast` | Radios, sombras y colores de esta guía. |

### Reportes

| Reporte | Archivo | Cómo quedó |
|---|---|---|
| Excel | `backend/src/modules/reportes/excel.js` | Título en `primario-oscuro` y filtros en `texto`. Encabezado `#467526` con texto blanco, borde `#3A5F21` y 26 de alto. Filas con texto `titulo`, bordes `borde-campo` y cebra `fila-alterna`. Los datos empiezan justo debajo del encabezado. |
| Impresión de reportes (listado y detalle) | `src/components/reportes/impresion.js` | Título verde con línea de 2 px. Listado: encabezado verde con texto blanco que se repite en cada página, filas en cebra. Detalle: cada sección en una tarjeta blanca con borde `borde-campo` y franja superior verde de 4 px. Lleva `print-color-adjust: exact` para que los colores se impriman. |
| PDF del paciente | `src/components/consultaPacientes/reportePdf.js` (jsPDF) | Barras de sección y pie en `primario-oscuro`; encabezados de tabla en `primario-suave` con texto verde; cebra `fila-alterna`; datos de 8 pt en `titulo` con renglones de 12 pt. |
| Carné | `backend/src/modules/pacientes/carnet.js` (PDFKit) | Título, etiquetas, encabezado de la tabla de firmas y borde exterior en `primario-oscuro`; valores en `titulo`; rejilla `borde-campo` y cebra `fila-alterna`. Los datos van en 8 pt con renglones de 12 pt, igual que el PDF del paciente; un valor largo pasa a la línea siguiente antes de llegar a la foto. |

### Fuera del alcance

- La pantalla de TV conserva sus colores por clínica.
- El login conserva su estructura actual; solo tomó la paleta.
- En `RegistroPacientes`, un botón azul tiene `dark:text-black`, que pierde contra el `text-white` de Bootstrap. Ya
  pasaba antes de aplicar esta guía.
