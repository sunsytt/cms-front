# cms-front — panel del CMS

Interfaz (React + Vite + Tailwind, JavaScript) que habla **solo con la API del CMS** (`cms-api`).
Paleta y estilo basados en tu referencia (Honeydew, Cornsilk, Vanilla Custard, Willow Green, Emerald), con tema claro y oscuro.

## Qué incluye
| Sección | Qué hace |
|---|---|
| Resumen | Conteos, lista "antes de publicar" y última generación |
| Artículos | Lista con filtros y búsqueda; editor Markdown con vista previa, contador de 160 caracteres, borrador/publicado |
| Proyectos | Alta, edición, orden y destacados |
| Landing / Sobre mí / Contacto | Formularios con listas editables (subir, bajar, quitar) |
| Publicar | Botón "Generar sitio", resultado, descargas `.zip` e historial |
| Métricas | Visitas y visitantes únicos (datos de prueba mientras `USE_MOCKS=true`) |
| Sitios | Crear, editar y cambiar entre sitios |
| Plantillas, Conexiones, Seguridad | Marcadas como "pronto" (requieren cambios en la API) |

## Cómo correrlo (Git Bash en Windows)
Necesitas Node 18 o superior y el CMS API encendido en el puerto 8000.

```bash
cd cms-front
cp .env.example .env        # solo si tu API no está en http://localhost:8000
npm install
npm run dev                 # abre http://localhost:5173
```

Para generar la versión de producción (la que irá a Vercel): `npm run build` (carpeta `dist/`).

## Cuando lo subas a Vercel
- Variable de entorno `VITE_API_URL` con la URL pública de tu CMS API.
- En el CMS API, cambia `allow_origins` de `*` a la URL de Vercel.
- Como es una SPA, agrega un `vercel.json` con una regla que mande todas las rutas a `index.html`:
  `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`

## Novedades: formato, temas, plantillas y programación

- **Barra de formato** del editor: negrita, cursiva (Ctrl+B / Ctrl+I), tamaño de letra, títulos, listas, enlace y bloques
  (Nota, Consejo, Advertencia, Cita). Negrita/cursiva son Markdown; tamaño y bloques son etiquetas HTML que entiende el blog.
- **Tema por artículo**: cada artículo elige una plantilla o usa la predeterminada del sitio. La vista previa lo muestra.
- **Plantillas**: galería, duplicar las incluidas, editor de colores/tipografías/bloques con vista previa al instante y "Usar en el sitio".
- **Programar**: en el editor elige *Programar* y una fecha/hora local. El CMS genera el sitio a esa hora (debe estar encendido).
