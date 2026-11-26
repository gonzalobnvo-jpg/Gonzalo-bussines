# Guía de instalación (para quien arma la tienda)

## 1. Subir el tema
1. Shopify Admin → **Tienda online → Temas**.
2. **Agregar tema → Subir archivo ZIP** → elegí `premium-fashion-shopify-theme.zip`.
3. Cuando termine de subir, tocá **Personalizar** (todavía no publiques).
4. Cuando todo esté listo → **Publicar**.

> El ZIP contiene directamente `assets/ config/ layout/ locales/ sections/ snippets/ templates/` (sin carpeta intermedia).

## 2. Configuración de Shopify (no la hace el tema, la hacés vos en el Admin)
| Qué | Dónde |
|---|---|
| Moneda **ARS** | Configuración → Mercados (o Configuración general → Moneda de la tienda) |
| Idioma **Español** de la tienda | Configuración → Idiomas (el checkout, los emails y los mensajes de error de Shopify salen en ese idioma) |
| Medios de pago (Mercado Pago, tarjetas, transferencia, etc.) | Configuración → Pagos. El pie de página muestra solo los que actives |
| Zonas y tarifas de envío (Argentina) | Configuración → Envío y entrega |
| Impuestos | Configuración → Impuestos y aranceles |
| Políticas legales (privacidad, términos, reembolsos, envíos) | Configuración → Políticas → «Crear a partir de plantilla» y revisar con un profesional |
| Formato de dinero (`$1.234,56`) | Configuración → Configuración general → Formato de moneda de la tienda (HTML con moneda): `${{amount_with_comma_separator}}` |

## 3. Menús (Contenido → Menús)
Creá/editá estos dos menús (el tema los usa por su identificador):
* **`main-menu`** (menú principal): Inicio · Nueva colección · Hombres · Mujeres · Colecciones (podés poner submenús).
* **`footer`** (pie de página): Sobre nosotros · Envíos · Cambios y devoluciones · Preguntas frecuentes · Políticas de privacidad · Términos y condiciones · Contacto.

## 4. Páginas (Contenido → Páginas)
Creá estas páginas y, en cada una, elegí la **plantilla** indicada (a la derecha, «Plantilla de tema»):

| Página | Plantilla |
|---|---|
| Sobre nosotros | `page.about` |
| Contacto | `page.contact` |
| Preguntas frecuentes | `page.faq` |
| Guía de talles | `page.size-guide` |
| Envíos / Cambios y devoluciones / Privacidad / Términos | `page` (texto libre) |

Después, en **Personalizar → Configuración del tema → Productos → Página de la guía de talles**, elegí «Guía de talles» para que aparezca el botón en cada selector de talle.

## 5. Colecciones (Productos → Colecciones)
Creá: **Nueva colección**, **Más vendidos**, **Hombres**, **Mujeres** y **Temporada**. Pueden ser manuales o automáticas (por etiqueta, tipo, fecha, etc.). Luego, en el Personalizador, asigná cada una a su sección de la portada.

## 6. Filtros por talle, color y precio
Instalá la app gratuita **Search & Discovery** (de Shopify) → *Filtros → Agregar filtro* → **Opción de producto: Talle**, **Opción de producto: Color**, **Disponibilidad**, **Precio**. El tema los muestra automáticamente en las colecciones.

## 7. Apps recomendadas (opcionales)
* **Reseñas**: Judge.me, Loox, Okendo, Stamped o *Shopify Product Reviews*. Se agregan como «bloque de aplicación» en la sección *Opiniones del producto* / *Opiniones de clientes*. Sin app conectada, esas secciones **no muestran nada** a los visitantes (nunca se inventan reseñas).
* **Search & Discovery** (filtros, gratuita).
* Mercado Pago u otro medio de pago local (Configuración → Pagos).

## 8. Checklist final antes de publicar
- [ ] Moneda ARS, idioma español y medios de pago activos
- [ ] Zonas y tarifas de envío cargadas
- [ ] Menús `main-menu` y `footer` creados
- [ ] Páginas creadas con su plantilla
- [ ] Logo subido (o dejar el incluido) y colores revisados en *Configuración del tema*
- [ ] Looks del inicio configurados (ver guía del cliente)
- [ ] Redes sociales completadas
- [ ] Compra de prueba completa (podés activar el modo de prueba de pagos)
- [ ] Revisar la tienda en celular
