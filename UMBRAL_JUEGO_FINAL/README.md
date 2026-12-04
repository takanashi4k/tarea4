# UMBRAL — Escape de la última señal

Videojuego de plataformas 2D de estilo cyberpunk y pixel art, desarrollado exclusivamente con
tecnologías web (HTML5, CSS3, JavaScript y **Phaser 3.90**). Cinco niveles narrativos, un
Laboratorio de mecánicas, jefe final, progresión por experiencia, guardado en LocalStorage y
audio con volúmenes independientes.

## Cómo ejecutarlo

No hace falta instalar nada: Phaser va incluido en `lib/phaser.min.js`.

### Opción A — Doble clic (sin servidor)
Abre `index.html` con Chrome, Edge o Firefox actualizados. El juego detecta el modo `file://`
y usa el renderizador Canvas y HTML5 Audio, que funcionan sin servidor.

### Opción B — Servidor local (recomendado)
Con un servidor el juego usa WebGL y Web Audio (mejor rendimiento y sonido).

```bash
# Con Python 3 (desde la carpeta del proyecto)
python -m http.server 8000
# o con Node.js
npx http-server -p 8000
```
Después abre <http://localhost:8000> en el navegador.

> Al abrirse, el juego pide un clic o una tecla: los navegadores no permiten reproducir sonido
> antes de la primera interacción. Con ese gesto la música empieza al momento (volumen 50 %).

## Controles (configurables en Opciones)

| Tecla | Acción |
|---|---|
| A / ← | Moverse a la izquierda |
| D / → | Moverse a la derecha |
| ESPACIO / ↑ / W | Saltar (mantener = salto más alto) |
| E | Interactuar (terminales, generadores, interruptores, puertas, teletransportadores) |
| F | Pulso EMP (aturde enemigos, apaga láseres/campos, rompe el escudo del jefe) |
| J / K | Atacar |
| Q | Usar poción |
| ESC / P o icono de pausa | Pausa (el icono de engranaje del HUD abre Opciones) |
| R | Reiniciar la zona (solo en el Laboratorio) |
| ↑ ↓ + ENTER o ratón | Navegar por los menús |

## Estructura del proyecto

```
index.html              Página de entrada (carga los scripts en orden)
css/style.css           Estilo de la página contenedora
lib/phaser.min.js       Phaser 3.90.0 (licencia MIT, ver lib/PHASER_LICENSE.md)
js/config.js            Parámetros globales (física, teclas, colores, experiencia)
js/data/levels.js       Datos de los 5 niveles y del Laboratorio (formato JSON)
js/data/story.js        Textos narrativos (introducción, transiciones, final)
js/systems/             Guardado, audio, controles, UI, texturas, progresión,
                        construcción de niveles y efectos de partículas
js/entities/            Jugadora, enemigos, amenazas y elementos interactivos
js/scenes/              Boot, Menú, Historia, Juego, HUD, Pausa, Opciones, Resultados
assets/sprites/         Sprites recortados de las láminas de referencia
assets/backgrounds/     Fondos de los cinco sectores
assets/ui/              Logotipo y retrato
assets/audio/           Efectos y música (OGG + MP3)
docs/                   Informe, créditos/licencias y registro de cambios
```

## Documentación
- `docs/INFORME.md` — informe explicativo completo (niveles, sistemas, solución de las observaciones del tutor, pruebas).
- `docs/RECURSOS.md` — origen y licencia de cada imagen y sonido.
- `docs/CAMBIOS.md` — registro de cambios respecto a la versión original.

## Progreso guardado
Se guarda automáticamente en el navegador (LocalStorage) al completar cada nivel. Para empezar de
cero: **Iniciar → Nueva partida** u **Opciones → Borrar progreso guardado**.
