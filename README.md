# The Palace Barber Shop — Villa Colombia, Cali

Sitio web editorial con escena 3D interactiva (**Three.js**), animaciones cinemáticas (**GSAP + ScrollTrigger**), mapa realista interactivo (**Leaflet**) y panel separado para que el propietario edite su contenido sin código.

## Estructura del proyecto

- `index.html` — Página principal pública (`ES` / `EN`, aviso de cookies, modal legal).
- `styles.css` — Diseño editorial monocromático con fondo iridiscente y tarjetas oscuras interactivas.
- `three-scene.js` — Modelos 3D procedurales de máquina de cortar cabello, tijeras articuladas y navaja clásica.
- `script.js` — Parallax, expansión suave de imágenes, cintas cinéticas, botones magnéticos y mapa Leaflet.
- `admin.html` / `admin.css` / `admin.js` — Panel independiente del propietario (`/admin` en Vercel).
- `config.js` / `storage.js` — Configuración compartida y conector automático (`localStorage` o **Supabase**).
- `supabase-setup.sql` — Script SQL para activar la edición en la nube con inicio de sesión real.
- `vercel.json` — Habilita URLs limpias en Vercel (`/admin`).

## Despliegue rápido en GitHub + Vercel

1. Sube esta carpeta completa a un repositorio en GitHub.
2. En [vercel.com](https://vercel.com), haz clic en **Add New Project** e importa tu repositorio.
3. No requiere comando de compilación (**Framework Preset: Other**). Presiona **Deploy**.
4. Listo: tendrás la web pública en `/` y el panel del propietario en `/admin`.

## Activar edición en la nube (Supabase)

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. Ejecuta `supabase-setup.sql` en el **SQL Editor**.
3. Crea un usuario en **Authentication → Users → Add user** para el propietario.
4. Copia tu **Project URL** y llave **anon public** en `config.js` (`supabaseUrl` y `supabaseAnonKey`) y sube el cambio a GitHub.
