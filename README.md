# Maxwell S.A. · Sitio web

Sitio institucional de **Maxwell S.A.**, empresa de servicios de ingeniería y obra, con un panel de administración para cargar noticias, trabajos y consultas sin tocar código.

Hecho con **Next.js 16** y **React 19**, publicado en **Cloudflare Workers** con OpenNext.

## Qué incluye

- **Sitio público**: inicio, clientes, trabajos, noticias y una página de trabajo con un mapa 3D (Three.js).
- **Panel de administración** (`/admin`):
  - Alta, edición y publicación de noticias y trabajos, con fotos.
  - Lectura de las consultas que llegan por el formulario.
  - Control de cambios: si dos personas guardan la misma lista a la vez, el segundo guardado avisa en vez de pisar el primero.
- **Formulario de contacto** protegido con Cloudflare Turnstile. Cada consulta llega por correo a la casilla de la empresa, y se limita la cantidad de envíos seguidos desde una misma conexión.
- **Ingreso al panel con Google**, limitado a una lista de correos autorizados. Para pruebas locales hay un ingreso con clave, que queda deshabilitado cuando Google está configurado.

## Cómo está armado

| Parte | Tecnología |
|---|---|
| Web y render | Next.js (App Router), React, CSS propio |
| Hosting | Cloudflare Workers (OpenNext) |
| Datos | Cloudflare D1 (SQLite), una fila por registro en JSON |
| Fotos | Cloudflare KV |
| Correo | Google Apps Script, con la cuenta de la empresa |
| Protección | Cloudflare Turnstile, sesiones firmadas con HMAC |

Las páginas de noticias y trabajos se arman en el momento de publicar: `npm run publicar` baja el contenido actual de la base, construye el sitio y lo despliega. Así el sitio público sale rápido y sin consultar la base en cada visita.

## Estructura

```
app/            rutas (inicio, noticias, trabajos, admin, api de fotos)
components/     secciones del sitio y el mapa 3D
lib/            acceso a datos, sesión con Google, envío de correos
migrations/     esquema de la base D1
scripts/        publicación, descarga de datos y programa de correo para Apps Script
datos/          noticias y trabajos iniciales
```

## Correr en local

```bash
npm install
cp .env.example .env.development.local   # completar las variables
npm run dev
```

Las variables sensibles van en `.env.development.local` (local) y en Cloudflare > Workers > Variables and Secrets (publicado). No usar `.env` ni `.env.local`: el adaptador de Cloudflare los copiaría al sitio publicado, y `npm run publicar` se niega a seguir si los encuentra.

Para probar el build de Cloudflare:

```bash
npm run prueba   # build de OpenNext + preview local
```

## Publicar

```bash
npm run publicar
```

Antes de publicar por primera vez hay que crear la base D1, aplicar la migración de `migrations/` y completar los identificadores en `wrangler.jsonc`.

## Estado

Sitio en producción para la empresa. El acceso al panel y las consultas del formulario dependen de la configuración de Google y Turnstile descrita en `.env.example`.
