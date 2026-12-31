# Pendientes de marca: YEL Academy

Cosas que todavía vienen de Créalo / Kenneth y necesitan una decisión. Para revisar en equipo.

## Contenido por definir

- [ ] **Foto de la pantalla de bienvenida.** Sigue la foto de Kenneth. Hace falta una imagen vertical nueva, con espacio libre arriba para el logo.
      Archivo: `assets/images/bg/bienvenida-knn.webp`, usado en `src/app/index.tsx`
- [ ] **Texto de la bienvenida.** Dice "Aprende. Conecta. Crece." y "Cursos y eventos para llevar tu marca al siguiente nivel." ¿Se queda?
      Archivo: `src/app/index.tsx`
- [ ] **Blog.** Los artículos se cargan de `kennethchavarria.com`. ¿Habrá blog propio, se queda ese o se quita la sección?
      Archivo: `src/services/blog/blog.service.ts` (o la variable `EXPO_PUBLIC_BLOG_URL`)

## Legal

- [x] Términos y Política de privacidad apuntan a `yaestoylisto.com` (`src/constants/legal.ts`).
- [ ] **Revisar que las dos páginas legales digan lo mismo que las casillas del registro** (mayor de 18 años, promociones por SMS/WhatsApp/llamadas, STOP/HELP).
- [ ] **Web de cursos:** usar las mismas casillas y enviar `consent_version`, `accept_terms`, `sms_consent` y `phone`. Hoy manda `sms_consent` sin versión y el backend no lo guarda.
- [ ] **Darse de baja:** falta el proceso para marcar `revoked_at` en `user_consents` cuando alguien responde STOP o pide no recibir correos.

## Diseño

- [ ] **Azul de marca `#022A52`.** El manual lo usa en lugar del negro. ¿Cambiamos títulos y textos a azul o se quedan en negro?
- [ ] **Verde de la paleta anterior.** Sigue en las fechas de eventos, en "Reproduciendo ahora" y en el fondo del reproductor.
      Archivos: `events.tsx`, `EventCarousel.tsx`, `course-player.tsx`
- [ ] **Nombre.** Quedó "YEL Academy", como en el manual. Confirmar que se escribe así.

## Avisar a quien lleve los reportes

- [ ] El registro a eventos ahora manda `utm_source: app_yel_academy` y `source: App Móvil YEL Academy` (antes `app_crealo` y `App Móvil Créalo`). Actualizar los filtros o automatizaciones que usen el valor anterior.

## App Store y términos (respuestas M1–M11)

- [ ] **Permiso antes de usar el asistente de IA.** Listo en el backend y la app (aviso con "Acepto" / "Ahora no", se guarda una vez en `user_consents`, tipo `ai_assistant`). Falta: la web y la tienda, y luego activar `AI_CONSENT_ENFORCE=true` en el servidor.
- [ ] **Reportar respuestas del asistente.** Listo en el backend y la app (tabla `ai_reply_reports`, solo guarda la respuesta y el motivo). Falta: la web, la tienda y una pantalla para que el equipo los revise.
- [x] **Filtro de palabras ofensivas en Comunidad.** Lo pide Apple (regla 1.2). Revisar publicaciones y comentarios antes de guardarlos (backend).
- [ ] **Aceptar las reglas de la Comunidad** antes de la primera publicación o al unirse a un grupo. App y web.
- [ ] **Notificaciones push** de Comunidad (app y web). Pedir el permiso del sistema cuando se active por primera vez y explicarlo en la Política de privacidad.
- [ ] **Eliminar cuenta: borrar también la ficha del CRM** (GoHighLevel la guarda 2 meses en la papelera y luego la elimina).
- [ ] **Respaldos:** cada madrugada a las 3:00 a. m., con depuración de las cuentas eliminadas.
- [ ] **Casillas de consentimiento en YEL Market** (registro de la tienda, web y app).
- [x] Rastreo del iPhone (ATT): no hace falta mientras no se usen los datos para anuncios. En App Store Connect se marca "No se rastrea".
