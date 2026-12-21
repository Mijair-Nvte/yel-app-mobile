# Pendientes de marca: YEL Academy

Cosas que todavía vienen de Créalo / Kenneth y necesitan una decisión. Para revisar en equipo.

## Contenido por definir

- [ ] **Foto de la pantalla de bienvenida.** Sigue la foto de Kenneth. Hace falta una imagen vertical nueva, con espacio libre arriba para el logo.
      Archivo: `assets/images/bg/bienvenida-knn.webp`, usado en `src/app/index.tsx`
- [ ] **Texto de la bienvenida.** Dice "Aprende. Conecta. Crece." y "Cursos y eventos para llevar tu marca al siguiente nivel." ¿Se queda?
      Archivo: `src/app/index.tsx`
- [ ] **Blog.** Los artículos se cargan de `kennethchavarria.com`. ¿Habrá blog propio, se queda ese o se quita la sección?
      Archivo: `src/services/blog/blog.service.ts` (o la variable `EXPO_PUBLIC_BLOG_URL`)

## Legal (hace falta antes de enviar a las tiendas)

- [ ] **Términos y condiciones** de YEL Academy. Hoy abre `kennethchavarria.com/terms-conditions/`
- [ ] **Política de privacidad** de YEL Academy. Hoy abre `kennethchavarria.com/privacy-policy/`
      Archivo de ambos: `src/constants/legal.ts`

## Diseño

- [ ] **Azul de marca `#022A52`.** El manual lo usa en lugar del negro. ¿Cambiamos títulos y textos a azul o se quedan en negro?
- [ ] **Verde de la paleta anterior.** Sigue en las fechas de eventos, en "Reproduciendo ahora" y en el fondo del reproductor.
      Archivos: `events.tsx`, `EventCarousel.tsx`, `course-player.tsx`
- [ ] **Nombre.** Quedó "YEL Academy", como en el manual. Confirmar que se escribe así.

## Avisar a quien lleve los reportes

- [ ] El registro a eventos ahora manda `utm_source: app_yel_academy` y `source: App Móvil YEL Academy` (antes `app_crealo` y `App Móvil Créalo`). Actualizar los filtros o automatizaciones que usen el valor anterior.
