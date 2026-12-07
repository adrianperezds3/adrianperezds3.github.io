# Portafolio · Adrián Emilio Pérez Granados

Portafolio web profesional de **Adrián Emilio Pérez Granados**, estudiante de Ingeniería en Sistemas Computacionales en el **ITESI** (Instituto Tecnológico Superior de Irapuato). Funciona como carta de presentación técnica ante reclutadores y clientes: muestra mis proyectos reales con su problema, mi aporte, el stack y enlaces al código.

**Sitio publicado:** https://adrianperezds3.github.io

![Portafolio en escritorio, modo oscuro](docs/capturas/escritorio-oscuro.webp)

## Contenido del sitio

| Sección | Qué incluye |
| --- | --- |
| Hero | Nombre, especialidad, propuesta de valor en dos líneas, botón para descargar el CV en PDF, enlace a GitHub y a contacto. Una **topología de red interactiva** conecta cada proyecto con las tecnologías que usa; al tocar un proyecto se abre su sección. |
| Proyectos | 5 proyectos con captura o diagrama, problema resuelto, aporte personal, etiquetas de tecnologías y enlaces a código y demo. **TOEICHub** y **TANKS!** tienen un modal de detalle técnico con arquitectura, retos superados y resultados. |
| Stack y habilidades | Clasificadas por área (lenguajes, web, bases de datos, redes/hardware/IoT, herramientas y trabajo con personas), sin barras de porcentaje. Lo que estoy aprendiendo se marca aparte. |
| Trayectoria | Línea de tiempo de formación y experiencia, y certificaciones y logros. |
| Contacto | Formulario con validación en JavaScript y enlaces a correo, GitHub y LinkedIn. |

| Modo claro | Móvil | Detalle de proyecto |
| --- | --- | --- |
| ![Modo claro](docs/capturas/escritorio-claro.webp) | ![Vista móvil](docs/capturas/movil.webp) | ![Modal de detalle técnico](docs/capturas/modal-detalle.webp) |

## Tecnologías

- **HTML5 semántico**: `header`, `nav`, `main`, `section`, `article`, `figure`, `dialog`, `footer`.
- **CSS3** sin frameworks: diseño *mobile-first* con Grid y Flexbox, variables CSS para el tema claro/oscuro y `prefers-reduced-motion`.
- **JavaScript** sin librerías:
  - `js/network.js`: la red del hero en `<canvas>`, con dos distribuciones (escritorio y teléfono), nitidez en pantallas de alta densidad y pausa cuando no está visible.
  - `js/main.js`: tema recordado en `localStorage`, menú móvil, sección activa en el menú y modales accesibles.
  - `js/contact.js`: validación del formulario del lado del cliente y envío con [FormSubmit](https://formsubmit.co); si el servicio falla, ofrece abrir el correo con el mensaje listo.
- **Tipografías**: Space Grotesk (títulos), Inter (texto) y JetBrains Mono (etiquetas de tecnología).

## Estructura de archivos

```
├── index.html
├── css/
│   └── styles.css          # tokens, componentes y media queries (mobile-first)
├── js/
│   ├── main.js             # tema, menú, modales
│   ├── network.js          # topología interactiva del hero
│   └── contact.js          # validación y envío del formulario
├── assets/
│   ├── img/                # capturas en WebP, diagrama SVG e imagen para redes sociales
│   └── icons/              # favicon SVG
└── docs/
    ├── CV_Adrian_Perez_Granados.pdf
    └── capturas/           # imágenes de este README
```

## Calidad

- **Responsivo** en 390 px (teléfono), 768 px (tableta) y 1366/1440 px (escritorio), sin desbordamiento horizontal.
- **Accesibilidad**: auditoría con axe-core (WCAG 2 A/AA y buenas prácticas) **sin errores** en modo claro y oscuro. Incluye enlace para saltar al contenido, foco visible, textos alternativos en todas las imágenes, modales que devuelven el foco y errores del formulario anunciados a lectores de pantalla.
- **Rendimiento**: capturas en **WebP** (22–60 KB cada una), carga diferida de imágenes y sin dependencias de JavaScript.

## Ejecutar en local

No necesita instalación. Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python -m http.server 8000
# http://localhost:8000
```

## Repositorios de los proyectos

- [toeichub](https://github.com/adrianperezds3/toeichub): sistema web del Departamento de Inglés del ITESI.
- [tanks-multijugador](https://github.com/adrianperezds3/tanks-multijugador): juego multijugador en red con WebSocket.
- [privacy-guard](https://github.com/adrianperezds3/privacy-guard): extensión de Chrome de análisis de privacidad.

## Contacto

adrianperezds3@gmail.com · [github.com/adrianperezds3](https://github.com/adrianperezds3) · [LinkedIn](https://www.linkedin.com/in/adri%C3%A1n-p%C3%A9rez-708ab2308)
