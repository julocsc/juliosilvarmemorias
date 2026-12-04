# Administrar el contenido con Decap CMS

## Acceso
Entra a **`https://<tu-sitio>/admin`** e inicia sesión con la cuenta de GitHub
configurada en `config.yml` (`ceblaze02-crypto/pruebajuliomod`, rama `main`).

## Qué se puede editar
Solo dos secciones, pensadas para no tocar código ni diseño:

| Sección en el CMS | Archivo que edita | Campos |
|---|---|---|
| **Álbum de fotos** | `data/galeria.json` | Título, descripción, imagen miniatura e imagen original |
| **Videos** | `data/videos.json` | Título, descripción opcional, URL del video e imagen de portada |

- Las imágenes que subas se guardan en `/images` (widget de imagen).
- En videos puedes pegar `https://www.youtube.com/watch?v=ID`, `youtu.be/ID`,
  un embed de YouTube o un link de Vimeo; la web lo convierte a `iframe`.
- Para eliminar una foto o video, usa el botón de eliminar dentro de cada
  elemento de la lista y luego publica.

## Cómo se publica
1. Edita en el CMS y haz clic en **Publish now**.
2. Decap hace un commit a `main`.
3. El sitio se reconstruye y `js/cms-content.js` lee los JSON actualizados.
   La carga usa `cache: no-store`, así que no queda contenido viejo en caché.

## Archivos involucrados
- `admin/config.yml` — define las colecciones y los campos.
- `data/galeria.json`, `data/videos.json` — fuente de verdad del contenido.
- `js/cms-content.js` — pinta los álbumes (`index.html` y `about-me.html`) y los videos (`about-me.html`).
- `index.html` / `about-me.html` — solo contenedores vacíos con `data-cms-*`.
- El álbum de las dos páginas usa el mismo `data/galeria.json`: una sola edición
  actualiza ambas.

## Pruebas en local
Los datos se leen con `fetch`, por lo que **no funciona abriendo el HTML con
doble clic** (`file://`). Levanta un servidor estático desde la raíz:

```powershell
npx serve .
```

y abre `http://localhost:3000`.

## Nota
Las entradas 21-48 que había en el HTML eran relleno (`"Título 21"`, etc.) y sus
imágenes no existían en el repo, por eso no se migraron. Puedes agregar fotos
reales desde el CMS cuando subas las imágenes.
