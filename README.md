# cms-front

Panel de administración del CMS. Desde aquí se gestionan sitios, artículos, proyectos y páginas, se genera el sitio estático, se publica en GitHub y se consultan las métricas con gráficas.

## Stack

- React + Vite (JSX)
- Tailwind CSS
- Desplegado en Vercel

## Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL pública de `cms-api`, **sin `/` al final**. Ej: `https://api.tudominio.com` |

Vite incrusta las variables al compilar: si la cambias en Vercel, haz un **Redeploy**.

Para desarrollo local crea un `.env.local`:

```
VITE_API_URL=http://localhost:8000
```

## Desarrollo local

```bash
npm install
npm run dev        # servidor de desarrollo
npm run build      # compilación de producción
npm run preview    # probar la compilación
```

## Despliegue en Vercel

1. *Add New Project* → importa este repo.
2. Framework: Vite (se detecta solo).
3. Agrega `VITE_API_URL` en *Environment Variables*.
4. Deploy y copia la URL (`https://algo.vercel.app`).
5. En el servidor, pon esa URL en `FRONT_ORIGIN` del `.env` de `deploy/` y ejecuta `docker compose up -d` para que el CMS la acepte.

Vercel construye lo que hay en GitHub, en la rama de producción (*Settings → Git → Production Branch*). Prueba `npm run build` en local antes de hacer push.

## Uso

1. Abre la URL del panel e inicia sesión con `ADMIN_PASSWORD`.
2. En *Sitios*: URL pública, repos del blog y la landing, rama y diseño.
3. **Publicar → Generar → Publicar en GitHub**.
4. En el repo de destino: *Settings → Pages → Deploy from a branch* (la misma rama).

## Problemas frecuentes

- **"No se pudo conectar":** `FRONT_ORIGIN` en el servidor no coincide exactamente con la URL de Vercel, o `VITE_API_URL` está mal o sin redeploy. Revisa la consola del navegador (`F12`): un error de CORS apunta a `FRONT_ORIGIN`.
- **El build en Vercel falla con "Could not resolve":** hay un import a un archivo borrado o que no se subió a GitHub. Verifica con `git status` y `git ls-files`; en Linux importan las mayúsculas.
