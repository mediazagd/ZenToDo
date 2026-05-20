# 🧘 ZenTodo — Elegant Tasks

> **ZenTodo** es una extensión de Chrome de alta estética visual, diseñada para gestionar tus tareas cotidianas con una experiencia minimalista, fluida y libre de distracciones. Basada en **Manifest V3**, combina un refinado diseño de *glassmorphism* (efecto esmerilado) en modo oscuro con sutiles microanimaciones interactivas.

---

## ✨ Características Principales

*   **Diseño Premium Glassmorphic:** Una interfaz moderna en modo oscuro, utilizando desenfoques tipo cristal (*backdrop-filter*), gradientes suaves en tonos púrpura y azul vibrante, y la tipografía contemporánea *Outfit*.
*   **Reordenación por Arrastrar y Soltar (Drag & Drop):** Reorganiza tus tareas fácilmente manteniendo presionado el controlador de arrastre (`fa-grip-vertical`) a la izquierda de cada tarea.
*   **Organización Inteligente de Completadas:** Al marcar una tarea como completada, se desliza y se reposiciona automáticamente al final de la lista, manteniendo tus tareas activas en la parte superior.
*   **Microanimaciones Fluidas:**
    *   Entrada elástica (*bounce*) al añadir una tarea.
    *   Desplazamiento lateral (*slide-out*) al eliminar.
    *   Efecto de barrido escalonado (*staggered broom-sweep*) al limpiar las tareas completadas con un botón especial.
*   **Persistencia Robusta:**
    *   Uso nativo de `chrome.storage.local` para resguardar tus tareas en la nube local del navegador.
    *   **Fallback Inteligente a `localStorage`:** Si abres el archivo `popup.html` directamente en tu navegador (sin cargarlo como extensión), funcionará perfectamente de manera local. Esto facilita enormemente el desarrollo y las pruebas rápidas.
*   **Protección Integrada contra Inyecciones (XSS):** Sanitización automática del texto ingresado antes de renderizarlo en el DOM.

---

## 🛠️ Estructura del Proyecto

El proyecto está compuesto por los siguientes elementos optimizados:

*   📂 `icons/` — Contiene los iconos de la extensión en resoluciones de 16x16, 32x32, 48x48 y 128x128 píxeles.
*   📄 [manifest.json](file:///c:/Trabajo/Utiles/ToDo_ext/manifest.json) — Archivo de configuración oficial de la extensión de Chrome basado en Manifest V3.
*   📄 [popup.html](file:///c:/Trabajo/Utiles/ToDo_ext/popup.html) — La estructura semántica HTML5 optimizada para SEO y accesibilidad.
*   📄 [popup.css](file:///c:/Trabajo/Utiles/ToDo_ext/popup.css) — El núcleo de diseño; define variables (tokens), efectos de luz de fondo, scrollbars personalizados y los fotogramas clave (*keyframes*) de las animaciones.
*   📄 [popup.js](file:///c:/Trabajo/Utiles/ToDo_ext/popup.js) — Controlador lógico de la aplicación que administra el DOM, los eventos de arrastre, el reordenamiento automático de tareas y la persistencia de datos.

---

## 🚀 Instrucciones de Instalación

Sigue estos sencillos pasos para instalar y ejecutar **ZenTodo** en tu navegador Google Chrome o en cualquier navegador basado en Chromium (como Brave, Microsoft Edge u Opera):

### 1. Descarga del Proyecto
Descarga el código fuente del proyecto o clona el repositorio en una carpeta de tu preferencia en tu ordenador. Asegúrate de que todos los archivos (`manifest.json`, `popup.html`, `popup.css`, `popup.js` y la carpeta `icons/`) estén dentro del mismo directorio (por ejemplo, `ToDo_ext`).

### 2. Abrir la Sección de Extensiones
Abre tu navegador de preferencia y dirígete a la sección de extensiones. Puedes hacerlo de dos formas:
*   Escribe en la barra de direcciones: `chrome://extensions/` (o la ruta correspondiente si usas Edge: `edge://extensions/`).
*   Haz clic en el menú del navegador (los tres puntos arriba a la derecha) ➡️ **Extensiones** ➡️ **Administrar extensiones**.

### 3. Activar el Modo Desarrollador
En la esquina superior derecha de la página de extensiones, localiza y activa el interruptor que dice **"Modo desarrollador"** (Developer mode).

### 4. Cargar la Extensión
*   En la parte superior izquierda de la pantalla, aparecerá un botón llamado **"Cargar descomprimida"** (Load unpacked). Haz clic en él.
*   Se abrirá el explorador de archivos. Selecciona la carpeta que contiene el proyecto (el directorio raíz donde está el archivo `manifest.json`).

### 5. ¡Listo para Usar!
*   ZenTodo aparecerá en tu lista de extensiones instaladas.
*   Para un acceso más cómodo, haz clic en el icono del rompecabezas 🧩 en la barra de herramientas del navegador y **fija (pin)** ZenTodo para tener el icono siempre visible.
*   ¡Haz clic sobre el icono de ZenTodo y comienza a organizar tu día con calma! 🧘✨

---

## 🧪 Pruebas Rápidas y Desarrollo

Si deseas ver y probar visualmente el diseño del proyecto de manera instantánea sin cargarlo en el panel de extensiones de Chrome:
1. Simplemente haz doble clic sobre el archivo [popup.html](file:///c:/Trabajo/Utiles/ToDo_ext/popup.html) en tu ordenador.
2. Se abrirá en tu navegador web como una pestaña normal.
3. El sistema detectará que no está ejecutándose dentro del entorno de extensiones de Chrome y activará automáticamente el almacenamiento `localStorage` de respaldo. ¡Podrás añadir, ordenar por arrastre, marcar y eliminar tareas exactamente igual!
