# Registro de cambios

## v1.3 — Una ventana por elemento, con el objeto y lo que afecta
- **Entrenamiento (340 baldosas, sin pausa):** cada elemento tiene SU PROPIA ventana, que aparece cuando
  la jugadora se acerca (~5 baldosas) y resalta a la vez el objeto y lo que se ve afectado (contador
  de monedas, barra de XP, memoria, salud, pociones, indicador de EMP, barrera, objetivo…). Ya no se
  agrupan varios elementos en un mismo recuadro; elementos separados ≥12 baldosas. Se añade el **escudo**.
- **Laboratorio (500 baldosas, con pausa):** estructurado como un nivel más, en zonas con lógica
  (calles, almacén, sala de control, acceso, instalaciones, suelos especiales y seguridad). Cada uno de
  los 38 elementos tiene su ventana con pausa, resaltando el objeto y lo afectado (p. ej. interruptor
  + barrera, teletransportador + su pareja, tarjeta/puerta + icono del HUD). Incluye el escudo.
- **Motor:** `tips` por columna del elemento, `focus` como lista, `hud:shield`, aviso de escudo
  recogido; el recuadro de texto se coloca donde no tape lo resaltado; las ventanas sin pausa
  se sustituyen por la más reciente (sin acumular retrasos).

## v1.2 — Entrenamiento simple, Laboratorio guiado y ajustes del jefe
- **Entrenamiento** vuelve a ser un recorrido sencillo (245 baldosas) y las explicaciones se muestran
  **sin pausar** el juego, con un anillo sobre el elemento; no se explican saltos ni plataformas.
- **Laboratorio** rehecho: 20 estaciones separadas, con pausa y resaltado, solo con elementos que
  existen en los niveles; las pausas por suceso van espaciadas (12 s).
- **Jefe final:** más rápido (vaivén de ~9 s), algo más de proyectiles (9 y 11), escudos temporales
  esporádicos y 9 s de respiro entre oleadas de drones.
- **HUD:** objetivo, brújula y barra del jefe centrados entre el panel izquierdo y los iconos.
- **Textos:** el escalado pixelado solo se usa con factores enteros (evita las manchas negras).
- **Narración:** más separación entre el borde del recuadro y la etiqueta del narrador.
- **Desenlace del jefe:** limpieza de proyectiles/rayos/drones, protección de la jugadora, borrado
  de proyectiles al final del fotograma y red de seguridad del bucle (no se congela la pantalla).
- **Ascensor:** se puede saltar mientras sube.
- Eliminadas las compuertas de entrenamiento (ya no se usan).

## v1.1 — Revisión tras las pruebas del equipo
- Nivel 1 rediseñado como entrenamiento guiado: 14 estaciones separadas, dificultad creciente,
  explicaciones con pausa y resaltado del elemento afectado (solo en este nivel), compuertas que
  exigen vencer a cada enemigo, reaparición al inicio de cada estación y salud mínima de 10.
- Explicación del punto débil y la forma de vencer a cada enemigo (araña, dron, cámara, torreta, guardia).
- Corregido: el diálogo de historia se bloqueaba al pasar de nivel y no se registraba.
- Al entrar en un nivel siempre se muestra su historia (se puede saltar); al completarlo, sus
  historias quedan marcadas en el Archivo.
- Pantalla inicial para activar el audio; la música arranca al instante a volumen moderado.
- Opciones: barras de volumen fijas que se colorean; Opciones y Pausa se cierran con clic fuera.
- Iconos de pausa y configuración en el HUD.
- Paneles opacos y contorno de texto fino (sin puntos negros sobre los textos).
- Jefe final: menos proyectiles en las fases 2 y 3.
- Reloj de juego propio (las pausas no consumen aturdimientos ni recargas); drones aturdidos caen
  al suelo; torretas y cámaras aturdidas ya no se hunden.


## v1.0 — Rediseño completo (UMBRAL)

### Análisis de la versión original (*runner_2d*)
- Juego basado en DOM (divs animados con CSS y `requestAnimationFrame`), `script.js` de ~3.000
  líneas con toda la lógica, partículas con Proton.
- Mecánica única de "runner": correr automáticamente, saltar/agacharse, monedas, latas de escudo,
  rayo turbo y tienda de mejoras.
- Sin narrativa, sin objetivo, sin final; al morir se mostraba Game Over y el flujo quedaba bloqueado.
- Personaje sin la estética cyberpunk de UMBRAL.

### Se conserva
- Sonidos de salto y derrota y la pista musical original.
- Concepto de monedas, guardado local, panel de ajustes y estética de neón.

### Nuevo
- Motor Phaser 3.90 con física Arcade; arquitectura modular (config, datos, sistemas, entidades, escenas).
- Protagonista, enemigos, objetos y fondos recortados de las láminas de referencia.
- 5 niveles + Laboratorio, definidos como datos JSON y validados por script.
- Narrativa: introducción, transiciones, terminales, desenlace y Archivo.
- 7 enemigos con estados (patrulla, detección, alerta, ataque, aturdimiento, muerte) y jefe con 3 fases.
- 12 tipos de amenazas con colisiones y ciclos.
- Interacción: terminales, generadores, interruptores, puertas con tarjeta/llave, teletransporte,
  ascensor, plataformas móviles y puertas trampa.
- EMP, ataque, pisotón, pociones, botiquín, escudo temporal.
- Experiencia, subida de nivel y mejoras persistentes.
- HUD completo, pausa, opciones (volúmenes y teclas), victoria y derrota con reintento.
- Audio con volúmenes independientes, desbloqueo tras la primera interacción y compatibilidad file://.

### Correcciones durante las pruebas
- Temporizador de escritura de la historia.
- Orden de argumentos en colisiones de proyectiles (destruía la barrera).
- Temporizadores de la muerte del jefe.
- Ajustes visuales del menú, HUD y Laboratorio.
