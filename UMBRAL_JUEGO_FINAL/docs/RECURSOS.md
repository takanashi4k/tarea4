# Recursos gráficos y sonoros — origen y licencias

## Motor
| Recurso | Fuente | Licencia |
|---|---|---|
| Phaser 3.90.0 (`lib/phaser.min.js`) | npm `phaser@3.90.0` — https://phaser.io | MIT (`lib/PHASER_LICENSE.md`) |

## Imágenes

Todas las imágenes de personajes, enemigos, objetos y fondos proceden de las **láminas de
referencia proporcionadas por el equipo** (Guía de enemigos y amenazas, Hoja de recursos,
Hoja de sprites de la heroína y Niveles del mundo). Se recortaron con un script propio que:
detecta cada elemento, elimina el fondo oscuro rellenando desde los bordes (conservando los
colores interiores), reescala sin suavizado y binariza la transparencia para obtener píxeles nítidos.

| Archivo(s) | Origen | Uso en el juego |
|---|---|---|
| `assets/sprites/player.png` (33 fotogramas de 96×80) | Hoja de sprites de la heroína: reposo, correr, salto, caída, aterrizaje, ataque, daño, derrota, EMP, interacción y curación | Animaciones de la protagonista |
| `drone0-2`, `camera0-1`, `turret0-1`, `guard0-2`, `adrone0-2`, `spider0-2`, `boss` | Guía de enemigos y amenazas (estados reposo/alerta/ataque) | Enemigos y jefe final |
| `spikes`, `platform`, `barrier`, `saw`, `crusher`, `trap`, `steam`, `fire` | Guía de enemigos y amenazas (obstáculos) | Amenazas del entorno |
| `coin`, `energy`, `memory`, `xp`, `potion`, `medkit`, `emp_device`, `emp_charge`, `shield`, `keycard`, `datacore`, `key`, `map` | Hoja de recursos (recolección, recuperación, habilidades, objetos especiales) | Objetos e iconos del HUD |
| `terminal`, `generator`, `switch`, `door`, `teleporter`, `trapdoor`, `checkpoint`, `flag`, `alert`, `message` | Hoja de recursos (interacción, mecanismos, otros recursos) | Elementos interactivos y marcadores |
| `fx_emp`, `fx_terminal`, `fx_generator`, `fx_door` | Hoja de recursos (efectos de interacción) | Efectos visuales |
| `up_level`, `up_health`, `up_damage`, `up_speed` | Hoja de recursos (recompensas y mejoras) | Iconos de subida de nivel y HUD |
| `assets/backgrounds/bg1-5.png` | Niveles del mundo (las cinco franjas) | Fondos con paralaje y pantallas de historia |
| `assets/ui/logo.png`, `assets/ui/portrait.png` | Cabecera "UMBRAL" y retrato principal de las láminas | Menú principal y diálogos narrativos |

**Recursos generados por código** (`js/systems/TextureFactory.js`, creación propia): baldosas de
terreno con la paleta de cada sector, hielo, emisores y rayos de láser y campo eléctrico, ascensor (plataforma teñida), plataformas finas, losa de puerta trampa, rayos de
láser/campo eléctrico/barrera, proyectiles, partículas y charco tóxico.

## Audio

Los sitios OpenGameArt, Freesound, Pixabay y Kenney **no eran accesibles desde el entorno de
desarrollo** (la red estaba restringida). Se obtuvieron los sonidos de Kenney y la música de
cynicmusic a través del paquete npm `@netforge/asset-library-files@0.2.0`, cuyo archivo NOTICE
documenta el origen y la verificación de licencia de cada pack (copia en este proyecto:
la información se resume abajo). Los archivos OGG se convirtieron también a MP3 para
compatibilidad con Safari.

| Archivo | Recurso original | Autor | Enlace de origen | Licencia | Uso |
|---|---|---|---|---|---|
| `sfx/k_coin`, `k_gem`, `k_confirm`, `k_ui`, `k_hit`, `k_hurt`, `k_impact`, `k_land`, `k_kill`, `k_big_kill`, `k_level_up`, `k_revive`, `k_dash`, `k_boss` | Efectos de los packs Impact Sounds, Interface Sounds, RPG Audio, Sci-fi Sounds y Digital Audio | Kenney | https://kenney.nl/assets/impact-sounds · https://kenney.nl/assets/interface-sounds · https://kenney.nl/assets/rpg-audio · https://kenney.nl/assets/sci-fi-sounds · https://kenney.nl/assets/digital-audio | CC0 1.0 | Monedas, fragmentos, menús, golpes, daño, aterrizaje, explosiones, subida de nivel, curación, ataque, eventos del jefe |
| `music/battle_theme_a` | Battle Theme A | cynicmusic | https://opengameart.org/content/battle-theme-a | CC0 1.0 | Música del nivel 5 (jefe) |
| `sfx/orig_jump`, `sfx/orig_death`, `music/orig_track` | salto.mp3, muerte.mp3, trac_1.mp3 | Equipo (proyecto original *runner_2d*) | — | Recursos aportados por el equipo en la versión original (su licencia debe confirmarla el equipo) | Salto, derrota, música de menú y niveles 2–4 |
| `sfx/s_alarm`, `s_emp`, `s_door`, `s_generator`, `s_laser`, `s_victory`, `s_defeat`, `music/s_ambient` | Sintetizados por código (Python + numpy) | Creación propia | — | Sin restricciones (propios) | Alarma, EMP, puertas, generador, disparo enemigo, victoria, derrota, música del tutorial y Laboratorio |

Nota: el paquete intermedio identifica los cinco packs de Kenney de los que proceden los
efectos y confirma que todos se publican bajo CC0 1.0 (archivo `License.txt` de cada pack), pero
no indica de qué pack concreto sale cada archivo; por eso se agrupan en una sola fila. Si se
necesita la correspondencia exacta archivo por archivo, conviene descargarlos de nuevo
directamente desde kenney.nl.

Atribución (opcional en CC0, incluida por cortesía): *Sonidos de Kenney (www.kenney.nl).
"Battle Theme A" de cynicmusic (OpenGameArt).*
