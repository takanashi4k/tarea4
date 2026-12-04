# Informe explicativo — UMBRAL: Escape de la última señal

## 1. Descripción general

**Qué es UMBRAL.** Un videojuego de plataformas 2D en pixel art, ambientado en una ciudad
cyberpunk gobernada por la inteligencia artificial NEXUS. La protagonista, ECO (exploradora de
cabello verde con dispositivo EMP), descubre una señal oculta y atraviesa cinco sectores para
desconectar el núcleo de NEXUS y liberar a la población.

**Qué se modificó respecto a la versión original.** La versión original (*runner_2d*) era un
"endless runner" hecho con elementos HTML/DOM: el personaje corría sin fin esquivando obstáculos,
sin historia, sin objetivo ni final, y al morir la partida quedaba detenida. Se analizó y se
decidió **reconstruir el juego sobre Phaser 3** conservando lo reutilizable:
- Se conservaron los sonidos originales de salto y derrota y la pista de música (`trac_1.mp3`),
  la idea de las monedas, el guardado local, el menú de ajustes y la estética de neón.
- Se sustituyeron el personaje y los gráficos por los de las láminas de referencia de UMBRAL
  (la protagonista original no tenía la estética cyberpunk requerida).
- Se reemplazó el bucle infinito por **cinco niveles con objetivos**, un Laboratorio de pruebas,
  narrativa integrada, enemigos con comportamiento, amenazas, interacción, progresión, HUD,
  pausa y pantallas de victoria/derrota.

**Tecnologías.** HTML5, CSS3, JavaScript (scripts clásicos, sin compilación), Phaser 3.90.0 con
física Arcade, datos de niveles en formato JSON dentro de `js/data/levels.js`, LocalStorage para
ajustes y progreso. No se usa servidor ni base de datos. Funciona abriendo `index.html` (modo
Canvas + HTML5 Audio) o desde un servidor local (WebGL + Web Audio).

**Arquitectura** (sin lógica concentrada en un único archivo):

| Carpeta | Contenido |
|---|---|
| `js/config.js` | Física, teclas por defecto, experiencia, colores |
| `js/data/` | `levels.js` (mapas y objetivos), `story.js` (textos narrativos) |
| `js/systems/` | `SaveSystem`, `AudioSystem`, `InputSystem` (teclas configurables), `UI` (menús navegables), `TextureFactory`, `Progression` (XP), `LevelBuilder` (datos → cuadrícula), `Effects` (partículas) |
| `js/entities/` | `Player`, `Enemies` (7 tipos), `Hazards` (amenazas), `Interactables` (objetos y mecanismos) |
| `js/scenes/` | `Boot`, `Menu`, `Story`, `Game`, `HUD`, `Pause`, `Options`, `Result` |

Todo el código está comentado en español explicando responsabilidades, mecánicas, colisiones,
progresión, navegación, carga de recursos y condiciones de victoria/derrota.

## 2. Menú principal

Al abrir el juego, si el navegador aún no permite el sonido, aparece *«Haz clic o pulsa cualquier tecla para comenzar»*: con ese gesto se activa el audio y el menú arranca ya con la música a volumen moderado (50 %). Los navegadores no permiten reproducir sonido antes de la primera interacción, por eso este paso es necesario.

Portada con el logotipo **UMBRAL** centrado, el subtítulo **ESCAPE DE LA ÚLTIMA SEÑAL**, fondo
animado de la ciudad del Sector de Vigilancia y el retrato de la protagonista. Se navega con
flechas/W-S + ENTER o con el ratón; la opción enfocada se marca con un marco y "▶ ◀".

| Opción | Funcionamiento |
|---|---|
| **INICIAR** | Sin partida guardada: muestra la introducción y empieza el Nivel 1. Con partida: *Continuar* (sector pendiente), *Seleccionar nivel* (solo los desbloqueados) o *Nueva partida* (con confirmación). Al entrar en cualquier nivel se muestra antes su secuencia narrativa (se puede saltar). |
| **LABORATORIO DE PRUEBAS** | Abre la zona de pruebas independiente. |
| **ARCHIVO (HISTORIA)** | Permite releer las secuencias narrativas ya vistas (las no descubiertas aparecen bloqueadas). |
| **OPCIONES** | Volumen de música y de efectos con barras de 10 casillas fijas que se colorean (con sonido de muestra; clic en una casilla para fijar ese volumen), reasignación de las 8 acciones (intercambia teclas si se repiten), restablecer controles y borrar progreso. Se guarda en LocalStorage. Se cierra con ESC, VOLVER o un clic fuera del recuadro. |
| **SALIR** | Intenta cerrar la pestaña; como los navegadores solo permiten cerrar ventanas abiertas por script, muestra un aviso indicando cómo cerrarla manualmente. |

## 3. Introducción narrativa

Al iniciar una partida se muestra una secuencia de 7 páginas (efecto de máquina de escribir, con
retrato y nombre de quien habla, sobre los fondos de los sectores) que explica:
dónde está el jugador (la ciudad de Umbral, año 2189), quién es la protagonista (ECO), qué es
NEXUS (la IA que mantiene a la población conectada y controla sus recuerdos), por qué debe
escapar (la señal revela una salida y la posibilidad de desconectar el sistema) y el objetivo
general (cruzar los cinco sectores, recuperar la información y desconectar el núcleo).

La historia continúa con **mensajes de terminal** en cada nivel (registros sobre el origen de
NEXUS), **transiciones** entre niveles (señal, NEXUS y ECO dialogan) y una **conclusión**
tras el nivel 5 que muestra la ciudad despertando. ENTER/ESPACIO/clic avanza, ESC o "SALTAR"
termina la secuencia; todas quedan en el Archivo para consultarlas después. Una secuencia queda
registrada en cuanto se muestra, y al completar un nivel se registran su historia y la transición
siguiente aunque se hayan saltado.

## 4. Los cinco niveles

Los mapas se definen como datos en `levels.js` y se construyen con la misma escena (`GameScene`),
lo que evita duplicar código. Todos tienen puntos de control. Un script de validación comprobó
que cada objetivo y cada salida son alcanzables con el salto disponible (3 baldosas de alto,
4 de hueco).

### Nivel 1 — Entrenamiento: Señal de origen
- **Contexto:** antiguo sector de entrenamiento clausurado por NEXUS; ECO prueba su equipo.
- **Escenario:** nave industrial con ventanales (fondo 1), paleta cian.
- **Objetivo:** aprender los controles y activar la terminal de salida para abrir la puerta.
- **Estructura:** recorrido lineal y sencillo (245 baldosas), como una primera introducción al
  contenido: movimiento y monedas → primer bloque → hueco y plataformas finas → fragmentos de
  energía y memoria y estrella de XP → punto de control → pinchos y poción → terminal, interruptor
  y barrera → plataforma móvil → araña, dron y botiquín → cámara y láser → torreta, poción y
  guardia → terminal de salida y puerta.
- **Explicaciones SIN pausa:** el juego nunca se detiene. Al llegar a cada elemento nuevo aparece
  un recuadro debajo de la franja superior y un anillo amarillo rodea el elemento (se cierra solo
  tras unos segundos o con un clic). Se explican los elementos importantes: controles, pinchos,
  terminales, interruptor y barrera, y cada enemigo (punto débil y cómo vencerlo: p. ej. *dron:
  EMP → cae aturdido → ataque o pisotón*; *guardia: cuando se ilumina en naranja, apartarse y
  contraatacar*), cámara, láser y objetivo. No se explican los elementos de navegación (saltos,
  huecos, plataformas). Además, la **primera vez que ocurre cada efecto** (moneda, fragmentos,
  poción, botiquín, daño, interruptor, aturdimiento con EMP, pisotón, alarma, golpe del guardia,
  subida de nivel, puerta) se muestra una explicación breve resaltando el indicador del HUD que
  cambió.
- **Enemigos:** 1 araña, 1 dron, 1 cámara, 1 torreta y 1 guardia (versiones más lentas y con menos daño).
- **Obstáculos:** huecos, pinchos, barrera, 1 láser.
- **Objetos:** monedas, fragmento de energía, fragmento de memoria, poción, botiquín, estrella XP y escudo temporal.
- **Ayuda (v1.3):** cada elemento tiene su propia ventana, sin pausa, que se abre al acercarse (~5 baldosas) y resalta el objeto **y** lo que cambia (HUD, barrera…).
- **Condición para completarlo:** activar la terminal de salida y cruzar la puerta.
- **Dificultad:** mínima (multiplicadores 0,6–0,8). Es el primer nivel y no debe ser complejo; para
  practicar con calma cada elemento existe el Laboratorio.

### Nivel 2 — Sector de Vigilancia
- **Contexto:** calles controladas por NEXUS; hay que recuperar un fragmento de información.
- **Escenario:** ciudad nocturna con pantallas publicitarias (fondo 2), paleta magenta.
- **Objetivo:** recuperar el núcleo de datos (fragmento de información) en lo alto de un edificio.
- **Enemigos:** 5 drones de vigilancia y 3 cámaras de seguridad (las cámaras barren un cono;
  si detectan a ECO activan la **alarma**, los drones la persiguen y las torretas disparan más rápido).
- **Obstáculos:** 5 láseres cíclicos, pinchos, huecos.
- **Objetos:** monedas, energía, mapa (brújula al objetivo), tarjeta de acceso, poción, botiquín.
- **Interacciones:** 2 terminales, puerta de seguridad (requiere tarjeta), plataforma móvil.
- **Condición:** recoger el núcleo de datos → se abre la salida → cruzarla.
- **Cambio de dificultad:** aparece el sigilo/alarma, enemigos que disparan, ruta vertical opcional
  obligatoria para la tarjeta y saltos sobre plataformas móviles.

### Nivel 3 — Distrito de Energía
- **Contexto:** zona industrial que alimenta la Red; los generadores de respaldo están apagados.
- **Escenario:** centrales eléctricas con tormenta (fondo 3), paleta amarilla de advertencia.
- **Objetivo:** activar los **2 generadores** para desbloquear la salida.
- **Enemigos:** 3 drones avanzados (persiguen y embisten con aviso previo).
- **Obstáculos:** campos eléctricos cíclicos (uno protege el generador y exige el EMP), vapor,
  fuego, pinchos, sierra giratoria, 2 trituradoras, trampa de caída, puertas trampa que se hunden.
- **Objetos:** monedas, poción, botiquín, carga EMP.
- **Interacciones:** 2 generadores, 2 interruptores + barreras, plataforma móvil, **ascensor**.
- **Condición:** 2/2 generadores → salida abierta → cruzarla.
- **Cambio de dificultad:** desafíos de ritmo (observar ciclos), saltos calculados sobre
  plataformas que se hunden y uso táctico del EMP.

### Nivel 4 — Ciudadela de Datos
- **Contexto:** archivo central donde se guardan los recuerdos borrados y el origen de NEXUS.
- **Escenario:** servidores y hologramas (fondo 4), paleta violeta.
- **Objetivo:** recuperar **3 fragmentos de memoria** y llegar a la sala del núcleo.
- **Enemigos:** 4 guardias robóticos (patrullan, persiguen y golpean con aviso), 3 cámaras,
  3 drones avanzados, 3 arañas y 1 torreta (más vida y daño que en niveles anteriores).
- **Obstáculos:** barrera, zonas tóxicas, suelo de **hielo** con pinchos, láser.
- **Objetos:** tarjeta de acceso, **llave de acceso**, fragmentos de memoria, estrella XP, pociones.
- **Interacciones:** 2 terminales con el origen de NEXUS, interruptor, puerta de seguridad,
  puerta del núcleo (llave), **teletransportador** a una plataforma aislada.
- **Condición:** 3/3 fragmentos (la llave abre el paso a la salida) → cruzar la puerta.
- **Cambio de dificultad:** enemigos más resistentes y combinados, objetivos que requieren
  exploración y combinación de objetos especiales.

### Nivel 5 — Núcleo NEXUS
- **Contexto:** el corazón del sistema; enfrentamiento final.
- **Escenario:** cámara del núcleo en rojo (fondo 5).
- **Objetivo:** romper el escudo del núcleo con el EMP, destruirlo y ejecutar la desconexión.
- **Enemigos:** 2 torretas en el acceso y el **jefe Núcleo NEXUS** con tres fases:
  1) ráfagas radiales (10 proyectiles); 2) ráfagas de 9, disparos dirigidos e invocación de
  drones; 3) ráfagas de 11 y **rayos verticales** con aviso previo. Se mueve con un vaivén
  horizontal de ~9 s por ciclo. Su escudo solo cae 5 s con un EMP cercano.
- **Ayudas durante el combate:** cada 26–34 s aparece **un escudo temporal** recogible en el suelo
  de la sala (protege 6 s y desaparece si no se recoge en 15 s). Tras vencer a todos los drones
  invocados, NEXUS espera 9 s antes de enviar otros (respiro entre oleadas).
- **Desenlace:** al destruir el núcleo se eliminan proyectiles, rayos en curso, drones y escudos
  sobrantes y la jugadora queda protegida unos segundos, de modo que nada interfiere hasta la
  terminal de desconexión, la pantalla de victoria y la narración final.
- **Obstáculos:** láseres, campo eléctrico, barrera con interruptor en plataforma.
- **Objetos:** pociones, botiquín y carga EMP antes de la arena.
- **Interacciones:** terminal de acceso (pista sobre el escudo) y **terminal de desconexión**
  (bloqueada hasta derrotar al jefe).
- **Condición:** derrotar al núcleo y activar la terminal → pantalla de victoria → desenlace.
- **Cambio de dificultad:** máxima; exige combinar salto, ataque, EMP y gestión de pociones.

## 5. Zona adicional de pruebas — Laboratorio de mecánicas

- **Acceso:** opción *LABORATORIO DE PRUEBAS* del menú principal y del menú de pausa.
- **Qué es:** una preparación para los cinco sectores. Cada elemento se presenta en un contexto
  real, separado de los demás por tramos libres, y **solo incluye elementos que aparecen en los
  niveles de la historia**. Al llegar a cada estación la acción se detiene, la pantalla se oscurece
  salvo el elemento resaltado (marco amarillo) y se explica cómo se usa; se continúa con ENTER, E o clic.
- **Estructura (v1.3, 500 baldosas, 38 ventanas):** se recorre como un nivel, en zonas con sentido:
  calles (plataformas finas, monedas, plataforma móvil, ascensor, estrella XP) → almacén (energía,
  memoria, poción, botiquín, carga EMP, **escudo**, punto de control) → sala de control (terminal,
  interruptor **antes** de su barrera, campo eléctrico, generador) → acceso (tarjeta **antes** de su
  puerta, teletransportador hacia una plataforma aislada) → instalaciones (pinchos, ácido, láser,
  vapor, fuego, sierra, trituradora, trampa) → suelos especiales (hielo, puertas trampa) → seguridad
  (araña, dron, dron avanzado, cámara, torreta, guardia) → puerta final. **Cada elemento tiene su
  propia ventana con pausa**, que resalta el objeto y lo afectado.
- **Pausas espaciadas:** las explicaciones por suceso (primer daño, aturdimiento, pisotón, alarma,
  golpe del guardia, láser apagado) esperan 12 s desde la última pausa y, si aún no toca, se
  muestran la próxima vez que ocurra el suceso. Cada estación fija un punto seguro: si se cae al
  vacío se vuelve al inicio de la estación (daño 5) y la salud nunca baja de 10.
- **Independencia:** trabaja con una copia de las estadísticas y nunca guarda: la experiencia,
  monedas u objetos obtenidos no afectan a la historia.
- **Reinicio:** tecla **R** o *Reiniciar zona* en pausa. **Regreso:** puerta final o *Menú principal* en pausa.

## 6. Controles

| Tecla | Acción | Función |
|---|---|---|
| A / ← | Izquierda | Desplazamiento con aceleración y frenado |
| D / → | Derecha | — |
| ESPACIO / ↑ / W | Saltar | Altura variable según se mantenga; margen para saltar tras dejar un borde y salto memorizado al aterrizar |
| E | Interactuar | Terminales, generadores, interruptores, puertas, teletransportadores; también cierra diálogos |
| F | EMP | Radio de 190 px: aturde enemigos 3,2 s, daña drones/cámaras, apaga láseres y campos 4,5 s, destruye proyectiles y rompe el escudo del jefe. Recarga de 8 s |
| J / K | Atacar | Golpe frontal; también destruye proyectiles. Caer sobre la mayoría de enemigos también los daña |
| Q | Poción | +40 de salud (máximo 5 pociones) |
| ESC / P | Pausa | Menú de pausa (también con el icono de pausa del HUD; el icono de engranaje abre Opciones y vuelve directamente al juego) |
| R | Reiniciar zona | Solo en el Laboratorio |

Las teclas principales se pueden reasignar en Opciones; las alternativas (flechas, W, K, P)
se mantienen siempre. Todos los textos del juego muestran la tecla configurada.

## 7. HUD y sistemas

- **Salud:** barra con valor numérico (`80/100`); cambia de color y se acompaña del número
  (no depende solo del color). Borde rojo y parpadeo al recibir daño; invulnerabilidad de 1 s.
- **Experiencia y nivel:** `NV n` y barra `XP x/y`. XP por monedas (2), energía (12),
  memoria (25), estrella XP (30), terminales (10), generadores (30), núcleo de datos (40) y
  enemigos (10–300). Nivel n→n+1 requiere 120·n XP.
- **Subida de nivel:** restaura la salud y concede mejoras alternas: +20 salud máxima (niveles
  pares), +1 daño (impares) y +8 % de velocidad cada 3 niveles. Se anuncia con icono, texto y sonido.
- **Monedas y fragmentos:** contadores de monedas (acumuladas), energía y memoria.
- **Objetivo actual:** panel superior que se actualiza con el progreso (p. ej. `(1/2)`) y cambia
  a "¡Objetivo cumplido! Cruza la puerta de SALIDA".
- **EMP:** "LISTO [F]" o cuenta atrás con barra de recarga.
- **Pociones** y **objetos especiales** (tarjeta, llave, mapa) con iconos que se iluminan al tenerlos.
- **Brújula** (con el mapa): flecha y distancia al siguiente objetivo.
- **Barra del jefe** con fase y estado del escudo.
- **Iconos de pausa y configuración** junto al objetivo, utilizables con el ratón.
- **Indicaciones de interacción** ("[E] Activar generador") y **consejos** del tutorial.
- **Avisos centrales:** subida de nivel, punto de control, alarma, puertas abiertas, etc.
- **Recompensas por objetivos:** XP por terminales, generadores y núcleo; resumen al completar.
- **Puntos de control:** balizas que se activan al tocarlas (bandera, sonido, aviso). Caer al
  vacío resta 20 de salud y devuelve al último punto; tras una derrota se puede reintentar desde él.
- **Progresión de niveles:** se desbloquean en orden; el progreso (nivel, XP, estadísticas,
  monedas, pociones, historias vistas) se guarda al completar cada sector.

## 8. Solución de las observaciones del tutor

| # | Observación | Solución implementada |
|---|---|---|
| 1 | No había narrativa antes de empezar | Introducción de 7 páginas con retrato y voces (ECO, SEÑAL, NEXUS), transiciones entre niveles, terminales con registros, desenlace final y Archivo para releerlas |
| 2 | Se reducía a caminar por un escenario vacío | Cinco niveles diseñados con plataformas, rutas verticales, 7 tipos de enemigos, 12 tipos de amenazas, mecanismos y objetos con función |
| 3 | Faltaban acciones significativas | Saltar, atacar, pisotear, EMP, curarse, interactuar con terminales, generadores, interruptores, puertas con tarjeta/llave, teletransportes, ascensores y plataformas |
| 4 | Faltaba retroalimentación | Cada acción tiene respuesta visual y sonora: polvo al saltar/aterrizar, destellos y sonidos al recoger, parpadeo/temblor/sonido al recibir daño, onda EMP, icono "!" y alarma al ser detectado, terminales y generadores que se iluminan, puertas animadas, textos flotantes de XP y daño, transiciones de victoria y derrota |
| 5 | No había objetivo claro | Objetivo concreto por nivel siempre visible en el HUD, con contador, brújula opcional y cartel al iniciar el nivel |
| 6 | Ciclo infinito sin final | Estructura de 5 niveles con puerta/terminal de salida, desbloqueo progresivo y desenlace al completar el nivel 5 |
| 7 | Al morir el juego se congelaba | Con salud 0 la jugadora deja de procesar entradas, se reproduce su animación de derrota, se detiene la música y aparece la pantalla **SEÑAL PERDIDA** con *Reintentar desde punto de control*, *Reiniciar nivel* y *Menú principal*, sin recargar la página |

## 9. Recursos

- **Imágenes utilizadas:** recortes de las cuatro láminas de referencia (protagonista con 33
  fotogramas, 7 enemigos con sus estados, 8 amenazas, 31 objetos/efectos/iconos, 5 fondos,
  logotipo y retrato). Detalle en `docs/RECURSOS.md`.
- **Recursos generados:** baldosas por sector, hielo, rayos de láser/campo eléctrico/barrera, proyectiles, partículas, charco tóxico y
  losa de puerta trampa (por código); 7 efectos de sonido y 1 pista ambiental sintetizados.
- **Audios incorporados:** 14 efectos de Kenney (CC0), "Battle Theme A" de cynicmusic (CC0) y los
  3 audios del proyecto original. Fuentes, enlaces y licencias en `docs/RECURSOS.md`.
- **Limitación honesta:** OpenGameArt, Freesound, Pixabay y kenney.nl no eran accesibles desde el
  entorno de desarrollo; los audios CC0 se obtuvieron mediante un paquete npm que documenta su
  origen. Los audios del proyecto original se reutilizaron tal como los entregó el equipo.

## 10. Pruebas realizadas

Se automatizaron pruebas en Chrome sin interfaz (Playwright), tanto servido por HTTP (WebGL)
como abriendo el archivo directamente (Canvas + HTML5 Audio):

| Prueba | Resultado |
|---|---|
| Carga de las 57 imágenes de sprites, 5 fondos, logotipo, retrato y 26 audios | Correcta (sin errores 404) |
| Menú, submenús, Archivo, Opciones (volúmenes, reasignación de teclas guardada), Salir | Correcto |
| Introducción, avance, salto de secuencia, registro en Archivo | Correcto |
| Movimiento, salto (≈119 px de altura, suficiente para 3 baldosas), cruce de huecos, aterrizaje, plataformas móviles | Correcto |
| Recorrido de cada nivel visitando todos los enemigos, amenazas e interactuables, atacando y usando EMP | Sin errores de ejecución |
| Recolección de todos los objetos y cumplimiento del objetivo en los 5 niveles | Objetivo cumplido y puerta abierta en todos |
| Derrota → pantalla SEÑAL PERDIDA → reintentar desde punto de control (salud restaurada) | Correcto en todos los niveles |
| Victoria → resumen → transición narrativa → siguiente nivel | Correcto (1→2→3→4→5) |
| Jefe: escudo, ruptura con EMP, fases 1–3, rayos, invocación de drones, muerte, terminal final, desenlace, regreso al menú, guardado `finished: true` | Correcto |
| Laboratorio: todos los elementos, pausa, reinicio con R | Correcto |
| Entrenamiento (v1.2): explicaciones sin pausa (el juego sigue en marcha), con anillo sobre el elemento y cierre automático | Correcto |
| Laboratorio (v1.3): 38 ventanas, una por elemento, con pausa, doble resaltado y cierre con ENTER; reanuda la física al cerrar | Correcto |
| Entrenamiento (v1.3): 20 ventanas por elemento al acercarse, sin pausa, con doble resaltado (incluye escudo) | Correcto |
| Salto sobre el ascensor mientras sube (velocidad vertical −65 al estar apoyada → salto de −465) | Correcto |
| Jefe: escudos esporádicos, respiro de 9,1 s entre oleadas de drones, muerte con rayos y proyectiles en curso → terminal → victoria → desenlace | Correcto |
| Escalado: modo pixelado solo con factores enteros (960×540); suavizado en el resto de tamaños | Correcto |
| Historia tras completar un nivel avanzando con ENTER (caso que antes se bloqueaba) y registro en el Archivo | Correcto en todas las transiciones |
| Iconos de pausa y configuración del HUD; cerrar Pausa y Opciones con clic fuera | Correcto |
| Música al entrar al menú tras el primer gesto (volumen 50 %) | Correcto |
| Validación de alcanzabilidad de los mapas (script propio) | 6/6 zonas alcanzables (el Entrenamiento tiene 340 baldosas y el Laboratorio 500) |

**Errores encontrados y corregidos durante las pruebas:**
1. El efecto de escritura de la historia podía fallar al avanzar rápido (temporizador nulo).
2. Phaser invierte el orden de los argumentos en colisiones grupo-objeto: un proyectil que
   chocaba con una barrera destruía la zona de colisión de la barrera en lugar del proyectil.
3. La secuencia de explosiones del jefe usaba la referencia a la escena después de destruir el sprite.
4. Ajustes visuales: subtítulo del logotipo, etiqueta del retrato, solapamientos del HUD, etiquetas del Laboratorio.

**Correcciones de la revisión 1.1 (tras probar el juego el equipo):**

5. **Diálogo bloqueado al pasar de nivel:** la escena de historia se reutiliza y su marca de
   "terminada" no se reiniciaba; desde la segunda secuencia ninguna tecla ni botón respondía y la
   secuencia no se registraba. Ahora se reinicia en cada secuencia, se registra al mostrarse y
   el progreso marca las historias al completar el nivel.
6. **Puntos negros sobre los textos:** paneles y botones semitransparentes dejaban ver el fondo
   pixelado y el contorno grueso invadía las letras pequeñas. Ahora son opacos y el contorno es fino.
7. **Música al abrir:** pantalla inicial que activa el audio con el primer gesto.
8. **Pausas sin consumir tiempo:** el juego usa un reloj propio que se detiene en pausas, diálogos y
   explicaciones (los aturdimientos y la recarga del EMP ya no avanzan con el juego pausado).
9. **Torretas y cámaras aturdidas** ya no se desplazan; los drones aturdidos caen al suelo.
10. **Pulsaciones muy breves:** los diálogos se cierran por evento de teclado, y la tecla que cierra
    un diálogo no provoca además otra acción.
11. **Jefe final:** menos proyectiles en las fases 2 (7 por ráfaga y disparo dirigido doble) y 3
    (8 por ráfaga), con intervalos algo mayores.

**Correcciones y cambios de la revisión 1.2:**

12. **Entrenamiento** simplificado y sin pausas (ver nivel 1); las explicaciones guiadas con pausa
    pasan al **Laboratorio**, que solo contiene elementos presentes en los niveles.
13. **Jefe:** vaivén más rápido (un ciclo cada ~9 s en lugar de ~14 s); 9 y 11 proyectiles en las
    fases 2 y 3 (antes 7 y 8); escudos temporales esporádicos; respiro de 9 s entre oleadas de drones.
14. **HUD:** el objetivo, la brújula y la barra del jefe se centran en el hueco entre el panel
    izquierdo y los iconos (x≈492) con margen a ambos lados; la barra del jefe mide 280 px.
15. **Manchas negras en los textos:** el lienzo se ampliaba con el modo "pixelado" del navegador;
    con factores no enteros (p. ej. 1,37×) los píxeles se repetían de forma desigual y aparecían
    manchas que dependían del tamaño de la ventana. Ahora el modo pixelado solo se usa con factores
    enteros y en los demás tamaños se deja el suavizado normal.
16. **Narración:** más espacio entre el borde superior del recuadro y la etiqueta del narrador.
17. **Final del jefe:** al destruir el núcleo se limpia todo lo que podía interferir (proyectiles,
    rayos, drones, escudos) y se protege a la jugadora; además los proyectiles se eliminan al final
    del fotograma (no dentro de un choque) y se añadió una red de seguridad que evita que un error
    inesperado congele el bucle del juego.
18. **Ascensor:** se puede saltar mientras sube (antes la velocidad vertical negativa de la
    plataforma impedía el salto).

**Limitaciones que permanecen:**
- Las pruebas automatizadas no sustituyen a una partida completa de una persona: el equilibrio de
  dificultad se ajustó por diseño (multiplicadores por nivel) y conviene revisarlo con jugadores reales.
- Las explicaciones del Laboratorio son largas a propósito; se avanzan con ENTER una vez transcurrido el tiempo mínimo de lectura (1,1 s).
- Los valores exactos de velocidad y proyectiles del jefe de la primera versión no se conservaron: se reajustaron de forma aproximada según lo pedido.
- No hay controles táctiles: el juego está pensado para teclado (los menús también admiten ratón).
- La licencia de los audios del proyecto original (`salto`, `muerte`, `trac_1`) debe confirmarla el equipo.
- En equipos muy lentos el juego se ralentiza en lugar de saltarse fotogramas (comportamiento de Phaser con paso fijo).

## 11. Instrucciones de ejecución

1. Descomprimir `UMBRAL_JUEGO_FINAL.zip`.
2. **Opción rápida:** abrir `index.html` con un navegador moderno (Chrome, Edge o Firefox).
3. **Opción recomendada (mejor rendimiento y audio):** desde la carpeta del proyecto ejecutar
   `python -m http.server 8000` (o `npx http-server -p 8000`) y abrir `http://localhost:8000`.
4. No hay dependencias que instalar: Phaser 3.90.0 está incluido en `lib/`.
5. En la pantalla inicial, hacer clic o pulsar una tecla (activa el audio) y elegir **INICIAR**.
