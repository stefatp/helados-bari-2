# Helados Bari 2

## 1. Base de datos (Supabase, plan gratis)
1. Creá una cuenta en supabase.com y un proyecto nuevo.
2. En **SQL Editor**, pegá `supabase.sql`, cambiá `dueno@ejemplo.com` (aparece 2 veces) por el email del dueño, en minúsculas, y ejecutalo.
3. En **Authentication > Users > Add user**, creá ese usuario con una contraseña fuerte (marcá auto confirmar).
4. En la configuración de Authentication, desactivá el registro de usuarios nuevos.
5. Copiá la **Project URL** y la clave **anon / publishable** (nunca la `service_role`).

## 2. Publicar (Vercel o Netlify)
1. Subí esta carpeta a un repositorio de GitHub.
2. Importalo en Vercel (preset "Other") o en Netlify.
3. Cargá las variables `SUPABASE_URL` y `SUPABASE_ANON_KEY`, y desplegá.

Para probar en tu compu: copiá `.env.example` a `.env`, completalo y corré
`node --env-file=.env build.js && npx serve .` (Node 20.6 o más nuevo).
Sin Supabase, la web funciona con los datos iniciales y el panel queda deshabilitado.

## 3. Primer ingreso
Entrá a `tuweb.com/admin`, **cargá los alias reales de Wilde y Quilmes**, revisá precios y tocá Guardar.
Antes de difundir la web, hacé un pedido de prueba en cada sucursal.

Nota: los proyectos gratis de Supabase pueden pausarse si no tienen actividad; si pasa, reactivalo desde su panel.
