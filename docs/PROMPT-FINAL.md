# PROMPT DEFINITIVO — Tema Shopify de moda premium para Ángel Sport Fit

> Este prompt consolida los dos prompts originales (sin duplicados) + el análisis del video de referencia + la identidad del logo.
> Úsalo con un asistente de código (Claude Code, etc.) para **volver a generar o ampliar el tema**.
> **Importante:** un prompt no se "pega" dentro de Shopify para instalar un tema. Lo que se instala en Shopify es el archivo
> `premium-fashion-shopify-theme.zip` (Tienda online → Temas → Agregar tema → Subir archivo ZIP). Ese ZIP ya está generado en este repositorio.

---

## ROL
Actuá como un equipo de desarrolladores Shopify, diseñadores UX/UI senior, directores creativos y especialistas en CRO de e-commerce de moda.

## OBJETIVO
Construir un **tema nativo de Shopify (Online Store 2.0)**, completo, instalable como ZIP, para la tienda **Ángel Sport Fit** (ropa deportiva / fitness, Argentina).
No es un prototipo, ni una web externa, ni un mockup HTML: es un tema real con **Liquid, plantillas JSON, secciones, snippets, CSS y JavaScript propio**, sin librerías pesadas.

## IDENTIDAD (tomada del logo)
* Logo: alas negras con halo y mancuerna verde lima; texto «ÁNGEL» (negro, tipografía geométrica gruesa) y «SPORT FIT» (verde lima).
* Paleta por defecto: **negro #141414, blanco #FFFFFF, gris cálido #F5F5F2, verde lima #8DC63F (acento, usar con moderación)**. Todo editable en el Personalizador.
* Tipografía: sans geométrica tipo Montserrat (títulos en peso 700, texto en 400).
* Tono: deportivo-premium, minimalista, editorial, mucho espacio en blanco, fotografía grande. Sin gradientes artificiales, sombras exageradas ni efectos baratos.
* No inventar marca, productos, precios, reseñas, datos de contacto ni políticas legales: todo editable desde Shopify.

## EXPERIENCIA PRINCIPAL DE LA PORTADA — «Probá el look» (según el video de referencia)
Analizado el video, la interacción es:
1. **Estado explorar**: título grande («Elegí tu look.»), subtítulo breve y una **fila horizontal de modelos de cuerpo entero**, con **efecto de profundidad** (la modelo central nítida; las laterales más chicas, desenfocadas y translúcidas), sombra de piso, etiqueta «01 Nombre del look», flechas, **barra de progreso por segmentos** y leyenda «Tocá un punto para ver la prenda». A la derecha, panel vacío «En este look».
2. **Al elegir una modelo** → transición suave: las demás desaparecen y la modelo se centra a gran tamaño, con botón ✕ para volver y título «LOOK 02 / Nombre».
3. Sobre la modelo aparecen **puntos numerados (hotspots)** en cada prenda (con etiqueta al pasar el mouse).
4. El **panel derecho «En este look · N piezas»** lista cada prenda: foto con número, etiqueta «Nuevo» (si es reciente), nombre, precio y botón «+».
5. Al tocar un punto o el «+»: la prenda se **expande** mostrando **selector de talle** (y de color) y botón **«Agregar al carrito»**; al agregar, el «+» se vuelve ✓ y sube el contador del carrito.
6. Pie del panel: **«Completá el look» + total** y botón negro **«Agregar look completo al carrito →»**.
7. **Móvil**: carrusel con swipe (scroll-snap); al elegir un look se abre pantalla completa con el modelo arriba y el panel como **hoja inferior**.
Requisitos: interacciones reales en JavaScript (no una imagen estática), **cada look configurable desde el Personalizador** (foto de la modelo, nombre, hasta 4 productos y posición X/Y de cada punto), productos y variantes reales de Shopify, teclado accesible (Esc cierra, flechas cambian de look), respeta `prefers-reduced-motion`.

## SECCIONES DE LA TIENDA
**Encabezado**: barra de anuncios editable (rotativa), logo, menú (Inicio · Nueva colección · Hombres · Mujeres · Colecciones, con submenús), búsqueda predictiva funcional, cuenta, bolsa con contador en vivo, sticky con comportamiento elegante, menú móvil.
**Portada** (todas reutilizables y configurables): Looks interactivos · Lo nuevo (colección automática, colores, agregar rápido, segunda foto al pasar el mouse) · Colecciones destacadas (Nueva colección, Más vendidos, Hombres, Mujeres, Temporada) · Editorial de marca · Más vendidos · Banner promocional · Opiniones de clientes · Instagram/redes · Newsletter.
**Producto**: galería con miniaturas, swipe, transición entre fotos y **zoom**; título, precio y precio de oferta; selector de **color** (círculos) y **talle** (con no disponibles tachados); **guía de talles** en ventana; disponibilidad; cantidad; **Agregar al carrito**; **Comprar ahora**; pestañas de descripción, materiales, envíos, cambios y devoluciones; **barra fija de compra**; relacionados; vistos recientemente; compartir.
**Colección**: banner, descripción, grilla premium, **filtros por talle/color/precio/disponibilidad** (Search & Discovery), orden (relevancia, precio, novedades), vista rápida, paginación, filtros sin recargar.
**Carrito**: cajón lateral animado, cantidades, quitar, miniaturas, variantes, subtotal, **barra de envío gratis configurable**, seguir comprando, **Finalizar compra** (checkout nativo de Shopify; nunca un checkout falso).
**Páginas**: Sobre nosotros, Contacto (formulario nativo, redes, horarios), Preguntas frecuentes, Guía de talles (tabla editable en cm), Envíos, Cambios y devoluciones, Privacidad, Términos, Búsqueda, 404, blog, cuenta de cliente completa (ingreso, registro, recuperar clave, pedidos, direcciones), contraseña, tarjeta de regalo.
**Pie de página**: marca y redes, menús, contacto, newsletter, **medios de pago tomados de los habilitados en Shopify**, copyright.

## IDIOMA Y MERCADO — ARGENTINA
Todo el contenido visible en **español rioplatense natural** (voseo), sin traducciones literales: Inicio, Nueva colección, Ver productos, Comprar ahora, Agregar al carrito, Elegir talle, Seleccionar color, Guía de talles, Medios de pago, Envíos a todo el país, Cambios y devoluciones, Contactanos, Opiniones de clientes, Seguir comprando, Finalizar compra.
Moneda ARS y formatos locales **según la configuración de la tienda** (filtro `money`). **No hardcodear** cotizaciones, costos de envío, medios de pago, impuestos ni políticas legales. Tabla de talles en estilo argentino, textos de envíos/cambios/defensa del consumidor editables.

## RESEÑAS
Compatible con Judge.me, Loox, Okendo, Stamped y Shopify Product Reviews (bloques de aplicación + lectura de metacampos `reviews.rating`). Opiniones manuales solo si son reales. **Nunca inventar reseñas**; sin datos → estado vacío/ocultar.

## ANIMACIONES Y RENDIMIENTO
Scroll suave, transiciones de página (View Transitions donde se soporte), aparición progresiva, hover refinado, cajón del carrito animado, estados de carga. Livianas, sin librerías, respetando `prefers-reduced-motion`.
Imágenes responsivas (`image_tag` + `srcset`), lazy loading, JS mínimo, HTML semántico, accesibilidad (foco, ARIA, contraste), SEO (títulos, meta descripciones, Open Graph, canonical, datos estructurados de producto/organización/sitio, jerarquía de encabezados).

## ARQUITECTURA Y EDITABILIDAD
Online Store 2.0: `layout/`, `templates/*.json`, `sections/`, `snippets/`, `config/settings_schema.json`, `locales/es.default.json`, `assets/`. Grupos de secciones para encabezado y pie. El dueño edita logo, colores, tipografías, imágenes, looks, banners, colecciones, textos, botones, pie y redes **sin tocar código**; solo carga productos, fotos, precios, talles, colores y stock.

## FLUJO DE TRABAJO Y ENTREGA
1. Inspeccionar el directorio y revisar si ya hay un tema.
2. Analizar el video y la imagen del logo; escribir el plan.
3. Construir **todo** (no detenerse en la portada; sin botones decorativos).
4. Validar: sintaxis Liquid, JSON, esquemas de secciones, claves de idioma, enlaces, carrito, datos de producto/colección y comportamiento responsive. **Ejecutar Shopify Theme Check** si está disponible y corregir los errores.
5. Generar automáticamente `premium-fashion-shopify-theme.zip` con los archivos del tema **en la raíz** (sin carpeta intermedia, sin `node_modules` ni archivos temporales), verificar que abre y que contiene `layout/theme.liquid`.
6. Entregar: código fuente, ZIP, guía de instalación, lista de apps requeridas, guía para el dueño (cargar productos, colecciones, banners, looks) y lista de configuraciones pendientes en Shopify Admin.
**No afirmar que algo fue probado si no se probó**; informar las limitaciones (por ejemplo, que la prueba final se hace en una tienda Shopify real).
