# Notas del proyecto: app de la clínica podológica

Última versión: **1.7.2** (30/12/2026).

## Dónde está todo
- **App:** https://davidcintadocamara-hub.github.io/clinicaElPie/ (se instala en el móvil desde el navegador, ver menú Drive → «Cómo instalarla en el móvil»).
- **Código:** repositorio GitHub `davidcintadocamara-hub/clinicaElPie`, rama `main`. GitHub Pages publica la rama `main` tal cual (no hay compilación).
- **Datos:** cifrados en el dispositivo (IndexedDB) y en el Google Drive del usuario, en la carpeta oculta de la app (`appDataFolder`): `datos.enc` (datos cifrados) y `clave.json` (clave de cifrado). **No borrar `clave.json`**: sin ella no se pueden leer los datos.
- **Google Cloud:** cliente OAuth tipo «Aplicación web», ID `252265985842-fk0gsqmfeqdcpr171bmmifftb46ei534.apps.googleusercontent.com` (está en `config.js`). Permiso pedido: solo `drive.appdata`.
  - URIs de redirección y orígenes autorizados: `https://davidcintadocamara-hub.github.io` y `https://davidcintadocamara-hub.github.io/clinicaElPie/` (con y sin barra final). Si cambia la dirección de la app hay que añadirla allí, o Google da «Error 400 redirect_uri_mismatch».
  - La app está en modo «prueba» en Google: la cuenta de David tiene que estar como usuario de prueba. Es normal el aviso de «app no verificada»: pulsar Continuar.

## Archivos
- `index.html`, `styles.css`: pantalla.
- `config.js`: ID de Google y dirección de vuelta.
- `core.js`: cifrado, Google (entrada y Drive), guardado local y sincronización por registros.
- `app.js`: toda la interfaz (agenda, pacientes, ficha, caja, PIN).
- `sw.js`: caché para que abra al instante y sin conexión. **Subir el nombre de `CACHE` en cada versión.**
- `xlsx.mini.min.js` (SheetJS 0.18.5) y `jspdf.umd.min.js` (jsPDF 4.2.1): incluidos en el repositorio para el Excel y el PDF, sin depender de servidores externos.

## Decisiones de diseño (acordadas con David)
- Gratis y sencillo: sin servidor, sin dominio, sin cuentas aparte. Solo GitHub Pages y el Google Drive de David.
- Los datos no se pueden perder: se guardan al instante en el dispositivo y se suben a Drive solos. Varios dispositivos se combinan registro a registro (gana el cambio más reciente de cada paciente, visita, cita…).
- **Nunca bloquear a David mientras atiende o da citas.** Google da permisos de 1 hora; la app los renueva sola al abrirla o volver a ella, nunca con una ventana abierta ni escribiendo. Si Google pide entrar a mano, solo aparece «⚠ Conectar» arriba y todo sigue guardándose en el dispositivo.
- La app abre en la **Agenda**, sin PIN. El **PIN** (4 cifras) solo protege fichas de pacientes, «Papilomas en curso» y la Caja; desde la 1.4.5 se pide **una sola vez al día** en cada dispositivo (decisión de David); «Bloquear» lo vuelve a pedir. Si se olvida, se cambia entrando con Google (los datos no se tocan).
- Nº de paciente automático con prefijo **P** (P975). La lista de pacientes va **ordenada por número** (P1, P2, P3…) y en cada paciente se ve su próxima cita y el último día que vino (visita o cita pasada), también con las fichas bloqueadas.
- Agenda: turnos de mañana 9–15 y tarde 15–22, huecos de 20 min, huecos libres como botones. Una cita se escribe rápido (nombre, teléfono o P975) y se vincula a la ficha después.
- Cada día (y cada día de la «Semana tipo») tiene **Mañana / Tarde / Cerrado**. Un día cerrado no ofrece huecos ni citas sin hora; si ya tenía citas, avisa y no las borra.
- **Estado de las citas:** se marcan solas como «✓ Atendida» (verde) en cuanto hay una visita apuntada ese día en la ficha vinculada. A mano: deslizar la cita a la derecha = atendida, a la izquierda = no vino (gris tachado), con «Deshacer». Al tocar la cita hay «Pendiente · Atendida · No vino» para corregir. Resumen del día encima de las citas. Campo `estado` en la cita: `ok`, `no`, `pend` (forzar pendiente) o vacío (automático).
- **Domicilios** (pacientes a cuya casa va David): casilla en la ficha; dirección en dos campos, «Calle y número» y «Municipio» (viene puesto **Álora**, editable); botón «Abrir en Mapas» busca «calle, municipio, Málaga»; etiqueta naranja 🏠 en lista, agenda y ficha; filtro «🏠 Domicilios» en Pacientes. Cobran **un solo precio, 35 € por defecto** haga lo que haga (editable en cada visita y en «Precios de los tratamientos»); **los papilomas van incluidos** en ese precio (decisión de David, de momento). En caja, Excel y PDF salen como concepto «Domicilios».
- **Citas sin hora** (sobre todo papilomas: el paciente se pasa cuando puede y se le atiende en un hueco): van en la tarjeta «Sin hora» del día, no ocupan hueco. Se guardan con `hora: ''`.
- Pies vistos **de frente a las plantas, como el paciente tumbado en la camilla**: el pie derecho se dibuja a la izquierda y el izquierdo a la derecha (los dedos gordos hacia el centro). **Las marcas no se mueven nunca de su sitio en el dibujo** (decisión de David): en la 1.3.2 solo se intercambiaron las etiquetas y, para que cuadre, el texto «pie izq./pie dcho.» de las marcas antiguas (una sola vez, campo `v3`).
- Pie rectangular, con uñas, dedos, **zonas entre los dedos**, metatarsales, mediopié y talón. Patologías con forma y color (Heloma, Uña clavada, Papiloma, Onicomicosis, Silicona, Cirugía, Hiperhidrosis, Úlcera, Grieta) y se pueden añadir más. Resuelta = gris.
- Motivos de visita: Quiropodia, Exploración, Revisión, Cirugía, Otra. En «Otra» se puede escribir qué ha sido (silicona, plantillas…).
- **Cobros:** solo Quiropodia (27 €) y Revisión (15 €) tienen precio fijo; el resto se puede configurar en el menú Drive → «Precios de los tratamientos». Todo importe se puede cambiar a mano en cada visita. **Sin forma de pago y sin facturas** (decisión de David).
- **Papilomas:** un único tratamiento por paciente (no por papiloma). David pone el precio total al empezar; en cada visita apunta lo que paga el paciente y la app calcula lo que queda. Cada papiloma se puede marcar como resuelto sin afectar al dinero. «Curado» cierra el tratamiento y pone en gris los que queden; lo que falte por pagar sigue como pendiente.
- «Papilomas en curso»: lista ordenada por días sin venir (rojo a partir de 21 días), con Llamar y Dar cita.
- **Caja:** día, mes y trimestre. Excel (hojas Resumen y Detalle) e informe PDF con gráficos. En el móvil el PDF se abre con el menú de compartir.
- Siempre en **modo claro** (no sigue el modo oscuro del móvil).
- Descartado por ahora: copias diarias extra en Drive, recordatorio de copia en USB, clave de recuperación impresa.

## Historial de versiones
- **1.0.0**: primera versión real: agenda, pacientes, ficha con pie y patologías, PIN, Google Drive cifrado, pacientes de prueba.
- **1.1.0**: renovación automática de la conexión con Google sin interrumpir.
- **1.2.0**: zonas entre los dedos, cobro de hoy, tratamiento de papilomas, «Papilomas en curso», pestaña Caja con Excel, precios configurables.
- **1.2.1**: «Otra» con texto libre (sale así en historial y caja).
- **1.2.2**: informe PDF de verdad y con diseño (antes el botón no hacía nada en el iPhone).
- **1.2.3**: la app se ve siempre en modo claro, aunque el móvil esté en modo oscuro.
- **1.3.0**: opción «Cerrado» en el día y en la semana tipo; citas sin hora.
- **1.3.1**: etiquetas Derecho/Izquierdo invertidas, pero movía las marcas al otro dibujo (error, David no lo quería).
- **1.3.2**: las marcas vuelven a su sitio; solo cambian las etiquetas y el texto de zona.
- **1.3.3**: lista de pacientes ordenada por número de paciente.
- **1.3.4**: arreglo importante: al rellenar una ficha (sobre todo creada desde una cita) los campos se podían vaciar. Causas: una sincronización con Drive repintaba la pantalla y ponía los valores guardados encima de lo escrito, y al volver a la app la renovación de Google cerraba el formulario. Ahora la ficha se guarda campo a campo mientras se escribe, no se repinta ni se renueva Google con el formulario abierto, y «Cancelar» deshace lo escrito. Además solo se repinta por sincronización si de verdad llegaron cambios de otro dispositivo.
- **1.3.5**: la causa de fondo del mismo fallo: cada sincronización con Drive creaba copias nuevas de los pacientes en memoria y el formulario abierto seguía escribiendo en la copia vieja (se perdía al guardar). Ahora la sincronización actualiza los mismos objetos (`keepRefs`), así ninguna pantalla ni ventana abierta pierde lo escrito.
- **1.7.2**: el botón de la cita pasa a decir «+ Crear nueva ficha» (antes «+ Crear ficha nueva con esta cita»).
- **1.7.1**: en las ventanas de cita, las fichas sugeridas para vincular y los botones «+ Crear ficha nueva con esta cita», «+ Paciente nuevo» y «Desvincular» son más grandes; los botones de Duración y Estado, más pequeños.
- **1.7.0**: varias personas en una llamada. En «dar cita», botón «+ Otra persona»: cada persona con su texto, ficha (o «Paciente nuevo», que se crea al guardar) y duración. La hora de la siguiente va seguida de la anterior; si no cabe, el siguiente hueco libre del día dentro de un turno abierto (aviso «No cabía seguida»); se puede cambiar a mano (aviso si choca). Se recalcula al cambiar duraciones. Un solo Guardar y un solo Deshacer. Las citas llevan `grupo` (👥 «Vienen juntos: …» en la agenda) y, si la persona no tiene teléfono propio, `tel` = el de quien llamó (📞 en la agenda). Cada cita se mueve, borra o marca por separado. Con una sola persona, todo igual que antes.
- **1.6.1**: justificante también desde la ficha del paciente (botón debajo de «Próxima cita»). Fecha y hora: la cita de hoy (la que está en curso o la última ya empezada); si no, la cita pasada más reciente a la que vino (nunca una futura ni una «No vino»); si hay una visita apuntada más reciente, ese día sin hora; si nada, hoy. Si la fecha no es hoy, «hoy, {fecha},» se escribe «el día {fecha}».
- **1.6.0**: justificante de asistencia. Botón «📄 Justificante» en la franja de arriba de la cita (junto a «Cambiar día/hora»). Rellena paciente (de la ficha, o el texto de la cita), fecha y hora; texto editable; casilla «Usar este texto a partir de ahora» (se guarda como plantilla {nombre} {fecha} {hora} en `D.justTxt`, registro `j::texto`, sincronizado). PDF A4 con el diseño de su ejemplo (Clínica El Pie, Avd Constitución local 29500 Álora, Telf 691430741, NIF 45746874N, Nº Colg 1469 —confirmado por David—, Podólogo Antonio Ángel Fernández Romero; firma «Ángel Fernández Romero, Colg. 1469»), nombre/fecha/hora en negrita, y se comparte con el menú del teléfono (WhatsApp, correo…). Sin firma ni sello de imagen por ahora. Datos en `CLINICA` en app.js.
- **1.5.5**: Navidad animada en la cabecera (a petición de David): nieve cayendo y, hasta el 25/12, Papá Noel en trineo cruzando (18 s); del 26/12 al 7/1, los tres Reyes en camello siguiendo la estrella (40 s). Solo CSS con transform en una capa detrás de los botones y sin toques (pointer-events:none); sin archivos nuevos. Se apaga solo el 8/1 y con «reducir movimiento».
- **1.5.4**: guiño navideño solo del 1 de diciembre al 7 de enero (se quita solo): copos fijos en la cabecera y gorro rojo sobre el logo. Solo CSS y un SVG mínimo, sin animación ni archivos nuevos.
- **1.5.3**: quitada la tarjeta «Huecos libres» (a petición de David): las citas se dan tocando las franjas verdes «libre» de la lista de «Citas dadas».
- **1.5.2**: «Citas dadas» en tramos de 20 min: huecos libres como franja verde estrecha (tocar = dar cita), citas largas repetidas por tramo («↳ … (sigue)»), fuera de turno en su sitio por horario (bloque rojo «Mañana · fuera de turno» encima de Tarde). Se mantiene la tarjeta «Huecos libres».
- **1.5.1**: colores de las semanas del carrusel más marcados (gris azulado y azul), y los días cerrados ya no se ven apagados del todo.
- **1.5.0**: Caja por Día, Mes y Trimestre (antes Día, Semana y Mes). El PDF del trimestre tiene una barra por mes.
- **1.4.9**: agenda: el mes que estás viendo encima de los días (cambia al deslizar), semanas en franjas de color alternas (la actual en blanco), el día 1 lleva el nombre del mes, y los días llegan hasta un año adelante.
- **1.4.8**: «Cambiar día/hora» pasa a la franja de arriba de la cita, junto a «Ocultar teclado» (siempre visible).
- **1.4.7**: «📅 Cambiar día/hora» dentro de la cita: se elige en la propia agenda (solo días abiertos y huecos libres, o «Sin hora»); conserva texto y ficha, libera el hueco viejo, pone «cambiada desde el …» (campo `desde`) y vuelve a estado pendiente. Con «Deshacer».
- **1.4.6**: al dar cita a un paciente nuevo, botón «+ Paciente nuevo: guardar la cita y crear su ficha» (ficha con nombre y teléfono escritos, ya vinculada; al guardar vuelve a la agenda).
- **1.4.5**: el PIN se pide una vez al día por dispositivo, no cada 10 minutos.
- **1.4.4**: al dar cita, mientras se escribe nombre, teléfono o número salen las fichas que encajan (con 🏠) y con un toque la cita queda vinculada. No pide PIN.
- **1.4.3**: dirección de domicilio en «Calle y número» + «Municipio» (Álora por defecto). Las direcciones ya escritas se conservan en «Calle y número».
- **1.4.2**: la casilla «Paciente de domicilio» marcada se ve en verde (antes naranja, parecía un error). La etiqueta 🏠 de listas y búsquedas sigue en naranja.
- **1.4.1**: 🏠 también en las fichas sugeridas y buscadas al vincular una cita; en la cita, «Ficha del paciente» va justo debajo del texto (antes de duración y estado) para no tener que bajar con el teclado abierto.
- **1.4.0**: citas atendidas / no vino (automático, deslizando o dentro de la cita) y pacientes de domicilio.
- **1.3.6**: la lista de pacientes muestra la próxima cita y el último día que vino, siempre (antes la última visita solo salía con las fichas desbloqueadas).

## Pendiente de comprobar
- El informe PDF en un iPhone real (en la app instalada): probado solo en un móvil simulado.
- Que la reconexión automática con Google se note poco en el día a día (pasada la hora de permiso).

## Para probar
Menú Drive (botón de arriba) → «Añadir pacientes de prueba» y, al acabar, «Borrar los pacientes de prueba». Los pacientes reales no se tocan.
