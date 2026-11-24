# Invitación interactiva - Revelación de sexo

Aplicación monolítica con Next.js, pensada primero para móvil. Incluye un sobre de apertura, datos del evento, ubicación, cuenta regresiva, aviso del árbol de huellitas y confirmación de asistentes.

## Desarrollo

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

## Producción

```bash
npm run build
npm start
```

### Vercel

Importa este repositorio. Vercel detecta Next.js automáticamente; no requiere una configuración adicional.

### Render

Crea un **Web Service** con estos valores:

- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Node: 20 o superior

## Confirmaciones

El endpoint privado `POST /api/rsvp` valida cada envío y lo guarda en la tabla `public.rsvp_confirmations` de Supabase. Requiere estas variables de entorno tanto en local como en Vercel o Render:

```env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
```

La clave secreta se usa exclusivamente en la ruta de servidor; nunca debe llevar el prefijo `NEXT_PUBLIC_` ni copiarse al cliente. Para consultar las respuestas, abre la tabla `rsvp_confirmations` en el Table Editor de Supabase.

Los textos, la fecha, hora y vínculo de ubicación se encuentran en `src/app/page.tsx` y se pueden cambiar antes de publicar.
