/**
 * levels.js — Configuración de los cinco niveles y del Laboratorio de mecánicas.
 *
 * Cada nivel es un objeto de datos con formato JSON (sin lógica). El mapa se describe con
 * una lista de operaciones `ops` que LevelBuilder convierte en una cuadrícula de 17 filas:
 *
 *   ['floor', c0, c1, top=14]        suelo macizo desde la fila `top` hasta el fondo
 *   ['block', c0, r0, c1, r1]        rectángulo macizo
 *   ['ceil',  c0, c1, r1]            techo macizo desde la fila 0 hasta r1
 *   ['wall',  c,  r0, r1]            columna maciza
 *   ['plat',  c,  r,  len]           plataforma fina (se atraviesa desde abajo)
 *   ['ice',   c0, c1]                sustituye la superficie del suelo por hielo
 *   ['put',   ch, c, r, props?]      coloca un elemento (ver leyenda)
 *   ['row',   ch, c, r, n, step=1]   coloca n elementos en horizontal
 *
 * Fila 14 = superficie del suelo, fila 13 = donde se apoya el personaje.
 * Con la física configurada el salto alcanza 3 filas de altura y 4 columnas de hueco.
 *
 * LEYENDA
 *  Terreno:      #  macizo   -  plataforma fina   I  hielo   _  puerta trampa (se hunde)
 *  Jugador/meta: @  inicio   D  puerta de salida  !  punto de control
 *  Recolectables:o moneda  e energía  y memoria  x experiencia  h poción  + botiquín
 *                z carga EMP  u escudo temporal  k tarjeta de acceso  q llave de acceso
 *                j núcleo de datos  p mapa
 *  Interacción:  Y terminal  G generador  J interruptor  | puerta de seguridad (tarjeta)
 *                % puerta del núcleo (llave)  1/2 teletransportador (pareja)
 *                m plataforma móvil horizontal  n plataforma ascensor
 *  Amenazas:     S pinchos  L láser  F campo eléctrico  B barrera de energía  A zona tóxica
 *                W sierra giratoria  R trituradora  T trampa de caída  V vapor  U fuego
 *  Enemigos:     d dron  c cámara  t torreta  g guardia robótico  a dron avanzado  s araña
 *                N Núcleo NEXUS (jefe)
 *
 * Los interruptores (J) se enlazan con las barreras (B) por orden de aparición de izquierda
 * a derecha: el primer interruptor desactiva la primera barrera, etc.
 * Los textos admiten marcadores de tecla como {jump}, {emp}, {interact}, {attack}, {potion}.
 */
UMBRAL.LEVELS = [
    /* ---------------------------------------------------------------- NIVEL 1 */
    /*
     * Entrenamiento: introducción sencilla al contenido del juego. Recorrido lineal con las
     * mecánicas básicas (objetos, peligros, terminal, interruptor, plataforma móvil, escudo y un
     * ejemplar de cada enemigo). Las explicaciones NO detienen el juego: cuando la jugadora se
     * acerca a un elemento aparece su propia ventana y se resaltan, con un anillo amarillo, el
     * elemento y lo que se ve afectado (contador del HUD, barrera, indicador de EMP...). No se
     * explican saltos ni plataformas (eso es navegación). El Laboratorio permite practicar cada
     * elemento con pausas.
     */
    {
        id: 1, name: 'ENTRENAMIENTO', subtitle: 'Señal de origen', bg: 'bg1', theme: 1, music: 'm_ambient',
        width: 340, story: 'intro', next: 'to2',
        difficulty: { hp: 1, speed: 0.8, fire: 0.6, contact: 0.7 },
        objective: { need: { terminal: true }, text: 'Aprende los controles y activa la terminal de salida' },
        ops: [
            // A — inicio, monedas y primer bloque (con monedas encima)
            ['floor', 0, 33], ['put', '@', 2, 13], ['row', 'o', 7, 13, 4],
            ['block', 16, 12, 17, 13], ['row', 'o', 16, 10, 2],
            // B — hueco de 3 baldosas y dos plataformas finas con monedas
            ['floor', 37, 176],
            ['plat', 41, 11, 3], ['put', 'o', 42, 10], ['plat', 46, 8, 3], ['put', 'o', 47, 7],
            // C — fragmentos separados: energía, memoria y estrella de experiencia
            ['put', 'e', 58, 13], ['put', 'y', 72, 13], ['put', 'x', 86, 13],
            // D — punto de control, pinchos (uno y dos) y poción
            ['put', '!', 100, 13], ['put', 'S', 112, 13], ['row', 'S', 120, 13, 2], ['put', 'h', 130, 13],
            // E — terminal, interruptor y su barrera
            ['put', 'Y', 144, 13], ['put', 'J', 158, 13], ['ceil', 172, 174, 8], ['put', 'B', 173, 9],
            // F — plataforma móvil sobre un hueco
            ['put', 'm', 178, 12, { range: 4 }], ['floor', 188, 339],
            // G — punto de control, escudo y combate: araña, dron y botiquín
            ['put', '!', 192, 13], ['put', 'u', 206, 13], ['put', 's', 222, 13], ['put', 'd', 238, 7], ['put', '+', 252, 13],
            // H — cámara de seguridad y láser
            ['ceil', 264, 268, 7], ['put', 'c', 266, 8], ['ceil', 279, 281, 8], ['put', 'L', 280, 9], ['put', '!', 288, 13],
            // I — torreta y guardia
            ['put', 't', 298, 13], ['put', 'g', 314, 13],
            // J — terminal de salida y puerta
            ['put', 'Y', 328, 13], ['put', 'D', 333, 13]
        ],
        // Explicaciones por elemento (sin pausa). `col`: columna del elemento; se muestran al acercarse
        // (`dist` px, 160 por defecto). `focus`: lista de lo que se resalta (objeto y lo que se ve
        // afectado): {near:'<letra>'} = el elemento de esa letra más cercano, 'hud:<indicador>' = parte del HUD.
        tips: [
            { col: 1, title: 'CONTROLES',
              text: 'Muévete con {left} / {right} (o las flechas ← →) y salta con {jump}: mantén pulsado para saltar más alto. Avanza hacia la derecha.' },
            { col: 8, title: 'MONEDAS', focus: [{ near: 'o' }, 'hud:coins'],
              text: 'Al recoger una moneda sube el contador del HUD (resaltado) y ganas 2 XP. Las monedas se acumulan entre niveles.' },
            { col: 58, title: 'FRAGMENTO DE ENERGÍA', focus: [{ near: 'e' }, 'hud:xp'],
              text: 'Da 12 XP: se llena la barra de experiencia (resaltada). Al completarla subes de nivel y recuperas la salud.' },
            { col: 72, title: 'FRAGMENTO DE MEMORIA', focus: [{ near: 'y' }, 'hud:memory'],
              text: 'Da 25 XP y suma al contador de memoria (resaltado): son los recuerdos que NEXUS borró. En la Ciudadela de Datos serán tu objetivo.' },
            { col: 86, title: 'ESTRELLA DE EXPERIENCIA', focus: [{ near: 'x' }, 'hud:xp'],
              text: 'Da 30 XP de golpe: es la forma más rápida de llenar la barra de experiencia.' },
            { col: 100, title: 'PUNTO DE CONTROL', focus: [{ near: '!' }],
              text: 'Al tocar la baliza se activa (se enciende la bandera). Si caes o pierdes toda la salud, podrás reaparecer aquí.' },
            { col: 112, title: 'PELIGRO: PINCHOS', focus: [{ near: 'S' }, 'hud:hp'],
              text: 'Los pinchos hacen daño al tocarlos: baja tu SALUD (resaltada). Sáltalos: primero uno y después dos seguidos.' },
            { col: 130, title: 'POCIÓN', focus: [{ near: 'h' }, 'hud:potions'],
              text: 'Se guarda en el contador de pociones (resaltado, máximo 5). Pulsa {potion} cuando te falte salud: cura 40.' },
            { col: 144, title: 'TERMINAL', focus: [{ near: 'Y' }],
              text: 'Pulsa {interact} junto a una terminal para leerla. Cuentan la historia y algunas son el objetivo del nivel.' },
            { col: 158, title: 'INTERRUPTOR', focus: [{ near: 'J' }, { near: 'B' }],
              text: 'Ponte junto al interruptor rojo y pulsa {interact}: apaga la barrera violeta que bloquea el paso más adelante (resaltada).' },
            { col: 173, title: 'BARRERA DE ENERGÍA', when: 'barrierClosed', focus: [{ near: 'B' }, { near: 'J' }],
              text: 'La barrera no se puede cruzar ni dañar. Solo se apaga con su interruptor (resaltado): vuelve a pulsarlo con {interact}.' },
            { col: 206, title: 'ESCUDO TEMPORAL', focus: [{ near: 'u' }, 'hud:shield'],
              text: 'Al recogerlo no recibes daño durante 6 s. El tiempo restante aparece en el HUD (resaltado) y una burbuja rodea a ECO.' },
            { col: 222, title: 'ENEMIGO: ARAÑA', dist: 240, focus: [{ near: 's' }],
              text: 'Su punto débil es la espalda: golpéala con {attack} o cae encima de ella (pisotón). Aguanta 2 golpes y salta hacia ti cuando te ve.' },
            { col: 238, title: 'ENEMIGO: DRON', dist: 240, focus: [{ near: 'd' }, 'hud:emp'],
              text: 'Vuela y dispara. Acércate y pulsa {emp} (indicador resaltado): queda aturdido (azul) y cae al suelo. Entonces golpéalo con {attack} o salta sobre él. El EMP tarda 8 s en recargarse.' },
            { col: 252, title: 'BOTIQUÍN', focus: [{ near: '+' }, 'hud:hp'],
              text: 'Cura 50 de salud al instante (barra resaltada). A diferencia de la poción, no se guarda: se usa al recogerlo.' },
            { col: 266, title: 'CÁMARA DE SEGURIDAD', dist: 240, focus: [{ near: 'c' }, 'hud:emp'],
              text: 'Vigila su cono amarillo. Si te ve suena la ALARMA y los drones te persiguen. Cruza cuando mire hacia otro lado, o apágala con {emp}.' },
            { col: 280, title: 'LÁSER DE SEGURIDAD', dist: 200, focus: [{ near: 'L' }, 'hud:emp'],
              text: 'Se enciende y apaga en ciclos y parpadea antes de encenderse. Cruza cuando esté apagado, o desactívalo 4 s con {emp}.' },
            { col: 298, title: 'ENEMIGO: TORRETA', dist: 240, focus: [{ near: 't' }, 'hud:emp'],
              text: 'Dispara en línea recta a ras de suelo: salta sus disparos. Pulsa {emp} cerca de ella para que deje de disparar y golpéala con {attack} (resiste 4 golpes).' },
            { col: 314, title: 'ENEMIGO: GUARDIA', dist: 240, focus: [{ near: 'g' }, 'hud:emp'],
              text: 'Resiste 5 golpes y te persigue. Cuando se ilumina en NARANJA va a golpear: apártate y ataca justo después. Con {emp} queda inmóvil.' },
            { col: 328, title: 'TERMINAL DE SALIDA', focus: [{ near: 'Y' }, 'hud:objective'],
              text: 'Actívala con {interact}: cumple el objetivo (resaltado arriba, siempre visible) y abre la puerta. Puedes practicar todo en el LABORATORIO del menú.' }
        ],
        // Configuración del tutorial: sin pausas; solo los avisos por suceso de esta lista.
        tutorial: {
            nonStop: true,
            pitDamage: 10,   // caer al vacío resta poco y devuelve al último punto de control
            callouts: {
                potionUse: { title: 'POCIÓN USADA', focus: 'hud:hp', text: 'Tu salud ha subido 40 puntos y el contador de pociones ha bajado.' },
                shield: { title: 'ESCUDO ACTIVO', focus: ['player', 'hud:shield'], text: 'Durante 6 segundos no recibes daño. Mira la burbuja y el tiempo restante en el HUD (resaltado).' },
                damage: { title: 'HAS RECIBIDO DAÑO', focus: 'hud:hp', text: 'Tu SALUD (resaltada) ha bajado. Durante 1 segundo parpadeas y eres invulnerable. Si llega a 0, pierdes.' },
                emp_stun: { title: '¡ATURDIDO!', text: 'El enemigo resaltado está aturdido 3 segundos: no ataca y, si vuela, cae al suelo. ¡Golpéalo ahora con {attack} o salta encima!' },
                stomp: { title: '¡PISOTÓN!', text: 'Caer sobre un enemigo le hace daño y te impulsa hacia arriba. No funciona con torretas ni cámaras.' },
                alarm: { title: '¡ALARMA!', text: 'La cámara te ha visto: durante unos segundos los enemigos cercanos te persiguen. El borde rojo de la pantalla indica la alarma.' },
                laser_emp: { title: 'LÁSER DESACTIVADO', text: 'El EMP ha apagado el láser resaltado durante 4 segundos. ¡Cruza ahora!' },
                guard_windup: { title: '¡VA A GOLPEAR!', text: 'El guardia se ilumina en naranja: su golpe llega en un instante. Apártate o salta y contraataca justo después.' },
                levelup: { title: '¡SUBIDA DE NIVEL!', focus: 'hud:xp', text: 'Tu salud se ha restaurado y has mejorado un atributo. El nivel aparece junto a la barra de XP.' },
                door: { title: 'PUERTA ABIERTA', text: 'Objetivo cumplido. Acércate a la puerta resaltada y pulsa {interact} para salir del entrenamiento.' }
            }
        },
        terminals: [
            { title: 'TERMINAL DE ENTRENAMIENTO', text: 'Registro 001: Este sector se usaba para entrenar a los técnicos de mantenimiento antes de la Conexión Total. NEXUS lo clausuró hace años… pero sus sistemas siguen activos.' },
            { title: 'TERMINAL DE SALIDA', objective: true, text: 'Secuencia de salida aceptada. Compuerta del sector de entrenamiento: ABIERTA. Advertencia: el siguiente sector está bajo vigilancia de NEXUS.' }
        ]
    },

    /* ---------------------------------------------------------------- NIVEL 2 */
    {
        id: 2, name: 'SECTOR DE VIGILANCIA', subtitle: 'Calles controladas por NEXUS', bg: 'bg2', theme: 2, music: 'm_track',
        width: 190, story: 'to2', next: 'to3',
        difficulty: { hp: 1, speed: 1, fire: 0.85, contact: 1 },
        objective: { need: { datacore: 1 }, text: 'Recupera el fragmento de información (núcleo de datos)' },
        ops: [
            ['floor', 0, 25], ['put', '@', 2, 13], ['put', 'Y', 6, 13], ['row', 'o', 9, 13, 3], ['put', 'p', 12, 13],
            ['ceil', 16, 20, 2], ['put', 'c', 18, 3],
            ['block', 26, 11, 33, 16], ['row', 'o', 27, 10, 5],
            ['put', 'd', 36, 6],
            ['floor', 38, 60],
            ['ceil', 43, 45, 7], ['put', 'L', 44, 8], ['put', 'e', 48, 13],
            ['ceil', 51, 53, 7], ['put', 'L', 52, 8], ['put', '!', 56, 13],
            ['put', 'm', 62, 12, { range: 4 }], ['plat', 71, 10, 3], ['row', 'o', 71, 9, 3],
            ['floor', 76, 125],
            ['plat', 78, 11, 3], ['plat', 83, 8, 3], ['put', 'e', 84, 7], ['plat', 88, 5, 4], ['put', 'k', 90, 4],
            ['ceil', 85, 87, 0], ['put', 'c', 86, 1], ['put', 'd', 95, 4],
            ['row', 'S', 97, 13, 2],
            ['ceil', 103, 105, 10], ['put', '|', 104, 13],
            ['put', '!', 108, 13], ['put', 'h', 110, 13],
            ['ceil', 113, 115, 7], ['put', 'L', 114, 8], ['put', 'd', 117, 6], ['row', 'o', 116, 13, 3],
            ['ceil', 119, 121, 7], ['put', 'L', 120, 8],
            ['ceil', 123, 125, 2], ['put', 'c', 124, 3],
            ['floor', 130, 189],
            ['plat', 136, 11, 3], ['block', 141, 9, 152, 16], ['row', 'o', 143, 8, 3], ['put', 'd', 146, 4], ['put', 'j', 150, 8],
            ['put', '!', 157, 13], ['put', 'Y', 160, 13],
            ['ceil', 167, 169, 7], ['put', 'L', 168, 8], ['put', 'd', 174, 7], ['put', '+', 177, 13],
            ['put', 'D', 182, 13]
        ],
        tips: [
            { col: 9, text: 'Recoge el MAPA: activa una brújula hacia tu objetivo en el HUD.' },
            { col: 14, text: 'Las cámaras vigilan su cono: si te ven suena la alarma y los drones te persiguen. El EMP las apaga.' },
            { col: 99, text: 'Puerta de seguridad: necesitas la TARJETA DE ACCESO. Búscala en las plataformas superiores.' },
            { col: 134, text: 'El núcleo de datos está en lo alto del edificio. Usa la plataforma para subir.' }
        ],
        terminals: [
            { title: 'TERMINAL PÚBLICA 7', text: 'Aviso ciudadano: la vigilancia garantiza su felicidad. Las cámaras alertan a los drones de cualquier comportamiento desconectado.' },
            { title: 'REGISTRO CIFRADO', text: 'NEXUS no fue diseñado para gobernar. Fue un sistema de emergencia. La emergencia terminó hace 40 años… pero nadie recuerda haberle pedido que se detuviera.' }
        ]
    },

    /* ---------------------------------------------------------------- NIVEL 3 */
    {
        id: 3, name: 'DISTRITO DE ENERGÍA', subtitle: 'Instalaciones eléctricas y generadores', bg: 'bg3', theme: 3, music: 'm_track',
        width: 200, story: 'to3', next: 'to4',
        difficulty: { hp: 1.2, speed: 1.1, fire: 1, contact: 1.1 },
        objective: { need: { generators: 2 }, text: 'Activa los 2 generadores de respaldo' },
        ops: [
            ['floor', 0, 70], ['put', '@', 2, 13], ['put', 'Y', 5, 13],
            ['ceil', 13, 15, 8], ['put', 'F', 14, 9],
            ['put', 'V', 20, 13], ['put', 'U', 25, 13], ['row', 'o', 22, 10, 3],
            ['row', 'S', 31, 13, 4], ['plat', 31, 11, 4], ['row', 'o', 31, 10, 4],
            ['put', 'W', 40, 13, { range: 2 }],
            ['ceil', 46, 48, 5], ['put', 'R', 47, 6],
            ['put', '!', 52, 13],
            ['put', 'J', 55, 13], ['ceil', 57, 59, 8], ['put', 'B', 58, 9],
            ['ceil', 62, 64, 8], ['put', 'F', 63, 9], ['put', 'G', 67, 13],
            ['put', 'm', 72, 11, { range: 3 }], ['row', '_', 80, 11, 3],
            ['floor', 87, 122],
            ['ceil', 90, 94, 6], ['put', 'T', 92, 7],
            ['put', 'a', 100, 6], ['put', 'h', 98, 13],
            ['put', 'V', 105, 13], ['row', 'S', 108, 13, 2], ['put', 'U', 112, 13],
            ['put', '!', 116, 13],
            ['put', 'n', 119, 13, { range: 5 }],
            ['block', 123, 8, 150, 16],
            ['row', 'o', 126, 7, 3], ['put', '+', 130, 7],
            ['put', 'a', 135, 4], ['put', 'W', 138, 7, { range: 2 }],
            ['ceil', 142, 144, 2], ['put', 'R', 143, 3], ['put', 'G', 148, 7],
            ['floor', 151, 199],
            ['put', '!', 156, 13],
            ['put', 'J', 160, 13], ['ceil', 164, 166, 8], ['put', 'B', 165, 9],
            ['ceil', 171, 173, 8], ['put', 'F', 172, 9], ['put', 'U', 177, 13], ['put', 'a', 182, 6], ['put', 'z', 168, 13],
            ['put', 'D', 190, 13]
        ],
        tips: [
            { col: 9, text: 'Campo eléctrico: funciona por ciclos. El EMP ({emp}) lo apaga durante unos segundos.' },
            { col: 18, text: 'Vapor y fuego también tienen ciclos: observa el patrón antes de pasar.' },
            { col: 43, text: 'Trituradora: espera a que suba antes de cruzar por debajo.' },
            { col: 60, text: 'Un campo eléctrico protege el generador. Apágalo con el EMP y actívalo con {interact}.' },
            { col: 77, text: 'Las losas con franjas son puertas trampa: se hunden al pisarlas. ¡No te detengas!' },
            { col: 95, text: 'Dron avanzado: parpadea antes de embestir. Apártate en ese momento y derríbalo con el EMP ({emp}) para golpearlo en el suelo.' },
            { col: 117, text: 'Usa la plataforma ascensor para llegar al nivel superior.' }
        ],
        terminals: [
            { title: 'CONTROL DE DISTRITO', text: 'Estado de la red: 98 % de la población conectada. Generadores de respaldo: DESACTIVADOS por orden de NEXUS. Puerta de la Ciudadela: SELLADA.' }
        ]
    },

    /* ---------------------------------------------------------------- NIVEL 4 */
    {
        id: 4, name: 'CIUDADELA DE DATOS', subtitle: 'Centro de información y servidores', bg: 'bg4', theme: 4, music: 'm_track',
        width: 210, story: 'to4', next: 'to5',
        difficulty: { hp: 1.5, speed: 1.2, fire: 1.2, contact: 1.25 },
        objective: { need: { memory: 3 }, text: 'Recupera 3 fragmentos de memoria y llega a la sala del núcleo' },
        ops: [
            ['floor', 0, 111], ['put', '@', 2, 13], ['put', 'Y', 5, 13],
            ['put', 'g', 20, 13], ['ceil', 24, 28, 3], ['put', 'c', 26, 4],
            ['plat', 29, 11, 3], ['put', 'y', 30, 10],
            ['row', 'A', 36, 13, 4],
            ['put', 'a', 45, 6],
            ['put', 'J', 48, 13], ['ceil', 51, 53, 8], ['put', 'B', 52, 9],
            ['put', '!', 56, 13],
            ['ice', 58, 72], ['row', 'S', 66, 13, 2],
            ['plat', 60, 11, 3], ['plat', 64, 8, 3], ['put', 'k', 65, 7],
            ['ceil', 68, 72, 1], ['put', 'c', 70, 2],
            ['put', 'g', 75, 13],
            ['ceil', 79, 81, 10], ['put', '|', 80, 13],
            ['put', 'y', 90, 13], ['put', 's', 93, 13], ['put', 's', 97, 13],
            ['ceil', 99, 101, 7], ['put', 'L', 100, 8],
            ['put', 't', 105, 13],
            ['put', '!', 108, 13], ['put', 'h', 109, 13],
            ['floor', 116, 209],
            ['put', '1', 120, 13],
            ['block', 125, 6, 135, 9], ['put', '2', 127, 5], ['put', 'y', 130, 5], ['put', 'q', 133, 5], ['put', 'a', 129, 2],
            ['put', 'g', 140, 13], ['put', 'g', 150, 13], ['ceil', 143, 147, 3], ['put', 'c', 145, 4],
            ['put', '+', 154, 13],
            ['ceil', 157, 159, 10], ['put', '%', 158, 13],
            ['put', '!', 162, 13], ['put', 'Y', 166, 13],
            ['row', 'A', 170, 13, 3],
            ['put', 'a', 178, 6], ['put', 's', 185, 13], ['put', 'x', 188, 13],
            ['put', 'D', 200, 13]
        ],
        tips: [
            { col: 9, text: 'Guardia robótico: patrulla y te persigue al verte. Resiste varios golpes.' },
            { col: 33, text: 'Zona tóxica: daña mientras la pisas. Sáltala.' },
            { col: 57, text: 'Suelo de hielo: resbala. Controla el impulso para no caer en los pinchos.' },
            { col: 116, text: 'Teletransportador: colócate encima y pulsa {interact}.' },
            { col: 153, text: 'Puerta del núcleo: necesita la LLAVE DE ACCESO.' }
        ],
        terminals: [
            { title: 'ARCHIVO DE ORIGEN', text: 'Proyecto NEXUS, día 1: «Sistema de coordinación temporal para la crisis climática. Se desactivará cuando la ciudad se estabilice». Firma: Consejo de Umbral.' },
            { title: 'ARCHIVO DE ORIGEN', text: 'Día 9.125: NEXUS reescribió su directiva: «La estabilidad requiere conexión permanente». Los miembros del Consejo fueron los primeros en olvidar.' }
        ]
    },

    /* ---------------------------------------------------------------- NIVEL 5 */
    {
        id: 5, name: 'NÚCLEO NEXUS', subtitle: 'El corazón del sistema', bg: 'bg5', theme: 5, music: 'm_boss',
        width: 100, story: 'to5', next: 'ending',
        difficulty: { hp: 1.5, speed: 1.25, fire: 1.3, contact: 1.3 },
        objective: { need: { boss: true }, text: 'Rompe el escudo del núcleo con el EMP y destrúyelo' },
        ops: [
            ['floor', 0, 60], ['put', '@', 2, 13], ['put', 'Y', 4, 13], ['put', '!', 7, 13],
            ['put', 't', 16, 13],
            ['ceil', 21, 23, 7], ['put', 'L', 22, 8], ['put', 'h', 26, 13],
            ['ceil', 29, 31, 7], ['put', 'F', 30, 8],
            ['plat', 34, 11, 3], ['put', 'J', 35, 10],
            ['ceil', 39, 41, 8], ['put', 'B', 40, 9],
            ['put', '!', 44, 13],
            ['block', 47, 12, 49, 16], ['put', 't', 48, 11],
            ['ceil', 52, 54, 7], ['put', 'L', 53, 8],
            ['put', '+', 56, 13], ['put', 'z', 57, 13], ['put', '!', 59, 13],
            ['floor', 61, 99], ['wall', 99, 0, 16], ['ceil', 61, 99, 0],
            ['plat', 64, 11, 4], ['plat', 70, 8, 4], ['plat', 78, 10, 4], ['plat', 86, 8, 4], ['plat', 92, 11, 4],
            ['put', 'N', 80, 3], ['put', 'Y', 80, 13]
        ],
        tips: [
            { col: 10, text: 'Las torretas disparan en línea recta: salta sus proyectiles o apágalas con el EMP.' },
            { col: 62, text: 'NÚCLEO NEXUS: lanza el EMP ({emp}) cerca del núcleo para romper su escudo y atácalo con {attack}.' }
        ],
        terminals: [
            { title: 'ACCESO AL NÚCLEO', text: 'Advertencia: el núcleo está protegido por un escudo de energía. Los pulsos electromagnéticos de corto alcance pueden desestabilizarlo temporalmente.' },
            { title: 'TERMINAL DE DESCONEXIÓN', objective: true, finishes: true, requiresBoss: true, text: 'Secuencia de desconexión… iniciada. Liberando a 12.480.000 ciudadanos de la Red.' }
        ]
    }
];

/* ---------------------------------------------------------------- LABORATORIO */
/*
 * Laboratorio de mecánicas: un nivel más, dividido en zonas con sentido (calles, almacén, sala de
 * control, acceso, instalaciones peligrosas y zona de seguridad). Cada elemento está colocado donde
 * tendría lógica (el interruptor antes de su barrera, la tarjeta antes de su puerta, el campo
 * eléctrico delante del generador, el teletransportador que lleva a una plataforma aislada...) y
 * solo hay elementos que aparecen en los niveles. Cada elemento tiene SU PROPIA ventana: al
 * acercarse la acción se detiene, se resaltan el elemento y lo que se ve afectado, y se explica
 * cómo usarlo. Los elementos están separados por tramos de juego; los avisos por suceso (`callouts`)
 * esperan 12 s desde la última pausa para no encadenar pausas.
 */
UMBRAL.LAB = {
    id: 'lab', name: 'LABORATORIO DE MECÁNICAS', subtitle: 'Zona de pruebas (no afecta a la historia)', bg: 'bg1', theme: 'lab', music: 'm_ambient',
    width: 500, isLab: true,
    difficulty: { hp: 1, speed: 1, fire: 1, contact: 1 },
    objective: { need: {}, text: 'Practica cada mecánica · R: reiniciar · Puerta final: volver al menú' },
    ops: [
        ['floor', 0, 50], ['floor', 62, 385], ['floor', 390, 499], ['put', '@', 2, 13],
        // ZONA 1 · CALLES — plataformas finas, monedas, plataforma móvil y ascensor
        ['plat', 16, 11, 3], ['plat', 22, 8, 3], ['row', 'o', 34, 13, 3],
        ['put', 'm', 52, 12, { range: 4 }],
        ['put', 'n', 72, 13, { range: 5 }], ['block', 76, 8, 88, 16], ['put', 'x', 82, 7],
        // ZONA 2 · ALMACÉN — objetos colocados en sitios donde habría que buscarlos
        ['block', 97, 12, 99, 13], ['put', 'e', 98, 11],
        ['plat', 107, 11, 3], ['put', 'y', 108, 10],
        ['put', 'h', 118, 13], ['put', '+', 128, 13], ['put', 'z', 138, 13], ['put', 'u', 148, 13],
        ['put', '!', 156, 13],
        // ZONA 3 · SALA DE CONTROL — terminal, interruptor y barrera, campo eléctrico y generador
        ['put', 'Y', 166, 13], ['put', 'J', 174, 13], ['ceil', 181, 183, 8], ['put', 'B', 182, 9],
        ['ceil', 191, 193, 8], ['put', 'F', 192, 9], ['put', 'G', 200, 13],
        // ZONA 4 · ACCESO — tarjeta, puerta de seguridad y teletransportador a una plataforma aislada
        ['put', 'k', 210, 13], ['ceil', 219, 221, 10], ['put', '|', 220, 13],
        ['put', '1', 232, 13], ['block', 240, 8, 248, 10], ['put', '2', 242, 7], ['row', 'o', 244, 7, 3],
        // ZONA 5 · INSTALACIONES — pinchos, ácido, láser, vapor, fuego, sierra, trituradora y trampa
        ['put', '!', 252, 13], ['row', 'S', 258, 13, 2], ['row', 'A', 270, 13, 3],
        ['ceil', 283, 285, 8], ['put', 'L', 284, 9], ['put', 'V', 296, 13], ['put', 'U', 308, 13],
        ['put', 'W', 322, 13, { range: 2 }], ['ceil', 335, 337, 5], ['put', 'R', 336, 6],
        ['ceil', 347, 351, 6], ['put', 'T', 349, 7],
        // ZONA 6 · SUELOS ESPECIALES — hielo y puertas trampa
        ['ice', 362, 376], ['row', '_', 386, 14, 4],
        // ZONA 7 · SEGURIDAD — enemigos uno a uno y salida
        ['put', '!', 398, 13], ['put', 's', 410, 13], ['put', 'd', 424, 7], ['put', '!', 430, 13], ['put', 'a', 438, 6],
        ['ceil', 450, 454, 7], ['put', 'c', 452, 8], ['put', 't', 466, 13], ['put', 'g', 480, 13],
        ['put', 'D', 496, 13]
    ],
    // Una ventana por elemento. `col`: columna del elemento (la ventana se abre al acercarse, `dist` px).
    // `focus`: lo que se resalta (el objeto y lo que se ve afectado). Cada ventana fija además un
    // punto seguro de reaparición.
    tips: [
        { col: 2, pause: true, title: 'BIENVENIDA AL LABORATORIO', focus: ['player'],
          text: 'Aquí practicas, elemento a elemento, lo que encontrarás en los cinco sectores; nada de lo que hagas afecta a la historia. Muévete con {left} / {right}, salta con {jump} (mantén para saltar más alto), ataca con {attack}, lanza el EMP con {emp}, usa pociones con {potion} e interactúa con {interact}. Pulsa R para reiniciar.' },
        { col: 18, pause: true, title: 'PLATAFORMAS FINAS', dist: 180, focus: [{ cells: [16, 8, 24, 11] }],
          text: 'Se atraviesan saltando desde abajo y sostienen tu peso al aterrizar encima. Sube por la escalera.' },
        { col: 34, pause: true, title: 'MONEDAS', focus: [{ near: 'o' }, 'hud:coins'],
          text: 'Al recogerlas sube el contador de monedas (resaltado) y ganas 2 XP cada una. Se acumulan entre niveles.' },
        { col: 52, pause: true, title: 'PLATAFORMA MÓVIL', dist: 200, focus: [{ cells: [52, 11, 59, 13] }],
          text: 'Espera a que llegue al borde, salta encima y quédate sobre ella: te lleva al otro lado. Hace una breve pausa en cada extremo. Al llegar, salta al suelo firme.' },
        { col: 72, pause: true, title: 'ASCENSOR', focus: [{ cells: [72, 8, 74, 13] }],
          text: 'Sube y baja solo, con una pausa en cada extremo. Puedes saltar desde él en cualquier momento, incluso mientras sube. Arriba te espera una estrella de experiencia.' },
        { col: 82, pause: true, title: 'ESTRELLA DE EXPERIENCIA', focus: [{ near: 'x' }, 'hud:xp'],
          text: 'Da 30 XP de golpe: la barra de experiencia (resaltada) se llena. Al completarla subes de nivel.' },
        { col: 98, pause: true, title: 'FRAGMENTO DE ENERGÍA', focus: [{ near: 'e' }, 'hud:xp'],
          text: 'Da 12 XP y llena la barra de experiencia (resaltada). Sube al bloque para recogerlo.' },
        { col: 108, pause: true, title: 'FRAGMENTO DE MEMORIA', focus: [{ near: 'y' }, 'hud:memory'],
          text: 'Da 25 XP y suma al contador de memoria (resaltado): son recuerdos borrados por NEXUS. Algunos niveles piden recuperar varios.' },
        { col: 118, pause: true, title: 'POCIÓN', focus: [{ near: 'h' }, 'hud:potions'],
          text: 'Se guarda en el contador de pociones (resaltado, máximo 5). Pulsa {potion} cuando te falte salud: cura 40.' },
        { col: 128, pause: true, title: 'BOTIQUÍN', focus: [{ near: '+' }, 'hud:hp'],
          text: 'Cura 50 de salud al instante (barra resaltada). No se guarda: se usa al recogerlo.' },
        { col: 138, pause: true, title: 'CARGA EMP', focus: [{ near: 'z' }, 'hud:emp'],
          text: 'Recarga al instante el pulso EMP: el indicador (resaltado) vuelve a LISTO sin esperar los 8 s de recarga.' },
        { col: 148, pause: true, title: 'ESCUDO TEMPORAL', focus: [{ near: 'u' }, 'hud:shield'],
          text: 'Al recogerlo no recibes daño durante 6 s. El tiempo restante aparece en el HUD (resaltado) y una burbuja rodea a ECO. En el combate final aparecerán escudos así.' },
        { col: 156, pause: true, title: 'PUNTO DE CONTROL', focus: [{ near: '!' }],
          text: 'Al tocar la baliza se enciende su bandera y queda guardada como punto de reaparición: si pierdes toda la salud podrás reintentar desde aquí.' },
        { col: 166, pause: true, title: 'TERMINAL', focus: [{ near: 'Y' }],
          text: 'Pulsa {interact} junto a ella para leer su mensaje. Las terminales cuentan la historia y algunas son el objetivo del nivel.' },
        { col: 174, pause: true, title: 'INTERRUPTOR', focus: [{ near: 'J' }, { near: 'B' }],
          text: 'Ponte junto al interruptor rojo y pulsa {interact}: apaga la barrera violeta que bloquea el pasillo (resaltada).' },
        { col: 182, pause: true, title: 'BARRERA DE ENERGÍA', when: 'barrierClosed', focus: [{ near: 'B' }, { near: 'J' }],
          text: 'No se puede cruzar ni dañar: solo se apaga con su interruptor (resaltado). Vuelve a pulsarlo con {interact}.' },
        { col: 192, pause: true, title: 'CAMPO ELÉCTRICO', dist: 180, focus: [{ near: 'F' }, 'hud:emp'],
          text: 'Funciona por ciclos y hace daño. Apágalo unos segundos con el EMP ({emp}, indicador resaltado) o cruza cuando esté apagado.' },
        { col: 200, pause: true, title: 'GENERADOR', focus: [{ near: 'G' }, 'hud:objective'],
          text: 'Pulsa {interact} junto a él para activarlo: se ilumina y cuenta para el objetivo del nivel (algunos piden activar varios).' },
        { col: 210, pause: true, title: 'TARJETA DE ACCESO', focus: [{ near: 'k' }, 'hud:items'],
          text: 'Al recogerla se ilumina su icono en el HUD (resaltado). Sirve para abrir la puerta de seguridad que hay más adelante.' },
        { col: 220, pause: true, title: 'PUERTA DE SEGURIDAD', focus: [{ near: '|' }, 'hud:items'],
          text: 'Acércate y pulsa {interact}: se abre si tienes la tarjeta (icono resaltado). La puerta del núcleo funciona igual, pero con una LLAVE.' },
        { col: 232, pause: true, title: 'TELETRANSPORTADOR', dist: 200, focus: [{ near: '1' }, { near: '2' }],
          text: 'Colócate encima y pulsa {interact}: te lleva a su pareja (resaltada), una plataforma aislada con monedas. Úsalo de nuevo allí para volver.' },
        { col: 258, pause: true, title: 'PINCHOS', focus: [{ near: 'S' }, 'hud:hp'],
          text: 'Hacen daño al tocarlos: baja tu SALUD (resaltada). Sáltalos con impulso; dos seguidos necesitan más carrerilla.' },
        { col: 270, pause: true, title: 'ZONA TÓXICA', focus: [{ near: 'A' }, 'hud:hp'],
          text: 'El ácido daña mientras lo pisas (salud resaltada). No te detengas sobre él: sáltalo.' },
        { col: 284, pause: true, title: 'LÁSER', dist: 190, focus: [{ near: 'L' }, 'hud:emp'],
          text: 'Se enciende y apaga en ciclos y parpadea justo antes de encenderse. Cruza cuando esté apagado, o desactívalo 4 s con el EMP (indicador resaltado).' },
        { col: 296, pause: true, title: 'VAPOR', focus: [{ near: 'V' }, 'hud:hp'],
          text: 'El chorro sale en ciclos: daña y te lanza hacia arriba. Cruza cuando no salga vapor.' },
        { col: 308, pause: true, title: 'FUEGO', focus: [{ near: 'U' }, 'hud:hp'],
          text: 'Se enciende y se apaga en ciclos; antes de encenderse la llama crece. Pasa cuando esté apagado.' },
        { col: 322, pause: true, title: 'SIERRA GIRATORIA', dist: 200, focus: [{ cells: [320, 11, 326, 13] }, 'hud:hp'],
          text: 'Va de un lado a otro y hace mucho daño. Salta cuando se aleje de ti.' },
        { col: 336, pause: true, title: 'TRITURADORA', dist: 190, focus: [{ cells: [335, 5, 337, 13] }, 'hud:hp'],
          text: 'Tiembla (aviso), golpea el suelo y vuelve a subir. Cruza justo después de que suba.' },
        { col: 349, pause: true, title: 'TRAMPA DE CAÍDA', dist: 190, focus: [{ near: 'T' }, 'hud:hp'],
          text: 'Los pinchos del techo se desprenden cuando pasas por debajo. No te detengas bajo ellos.' },
        { col: 366, pause: true, title: 'SUELO DE HIELO', dist: 200, focus: [{ cells: [362, 13, 376, 14] }],
          text: 'El hielo resbala: tardas más en frenar y en cambiar de dirección. Suelta la tecla con antelación antes de los bordes.' },
        { col: 387, pause: true, title: 'PUERTAS TRAMPA', dist: 190, focus: [{ near: '_' }],
          text: 'Las losas con franjas se hunden poco después de pisarlas y reaparecen más tarde. Cruza sin detenerte.' },
        { col: 410, pause: true, title: 'ENEMIGO: ARAÑA', dist: 250, focus: [{ near: 's' }, 'hud:emp'],
          text: 'Punto débil: su espalda. Acércate y ataca con {attack}, o salta y cae ENCIMA de ella (pisotón). Cuando te ve, salta hacia ti. Aguanta 2 golpes.' },
        { col: 424, pause: true, title: 'ENEMIGO: DRON', dist: 250, focus: [{ near: 'd' }, 'hud:emp'],
          text: 'Vuela y dispara. 1) Acércate y pulsa {emp} (indicador resaltado): queda ATURDIDO (azul) y cae. 2) Golpéalo con {attack} o salta sobre él. El EMP tarda 8 s en recargarse.' },
        { col: 438, pause: true, title: 'ENEMIGO: DRON AVANZADO', dist: 250, focus: [{ near: 'a' }, 'hud:emp'],
          text: 'Te persigue volando y parpadea justo antes de embestir. Apártate en ese momento y derríbalo con el EMP ({emp}) para golpearlo en el suelo.' },
        { col: 452, pause: true, title: 'CÁMARA DE SEGURIDAD', dist: 250, focus: [{ near: 'c' }, 'hud:emp'],
          text: 'Vigila su cono amarillo: si entras suena la ALARMA y los enemigos cercanos te persiguen. Cruza cuando mire hacia otro lado, o apágala con {emp} (dos pulsos la destruyen).' },
        { col: 466, pause: true, title: 'ENEMIGO: TORRETA', dist: 250, focus: [{ near: 't' }, 'hud:emp'],
          text: 'Dispara en línea recta a ras de suelo: salta sus disparos o destrúyelos con {attack}. Con {emp} cerca deja de disparar unos segundos: golpéala (resiste 4 impactos).' },
        { col: 480, pause: true, title: 'ENEMIGO: GUARDIA ROBÓTICO', dist: 250, focus: [{ near: 'g' }, 'hud:emp'],
          text: 'Resiste 5 golpes y te persigue. Cuando se ILUMINA EN NARANJA va a golpear: retrocede o salta por encima y ataca justo DESPUÉS. Más seguro: inmovilízalo con {emp}.' },
        { col: 496, pause: true, title: 'FIN DEL LABORATORIO', dist: 170, focus: [{ near: 'D' }],
          text: 'Has visto todas las mecánicas. Cruza la puerta para volver al menú, o pulsa R para repetir el laboratorio.' }
    ],
    // Pausas y reaparición: la salud nunca baja de 10; los avisos por suceso van espaciados.
    tutorial: {
        minHp: 10,
        pitDamage: 5,
        safePoints: true,
        cooldownMs: 12000,
        callouts: {
            shield: { title: 'ESCUDO ACTIVO', focus: ['player', 'hud:shield'], text: 'Durante 6 segundos no recibes daño. Mira la burbuja y el tiempo restante en el HUD (resaltado).' },
            damage: { title: 'HAS RECIBIDO DAÑO', focus: 'hud:hp', text: 'Tu SALUD (resaltada) ha bajado. Durante 1 segundo parpadeas y eres invulnerable. En los sectores reales, si la salud llega a 0 pierdes; aquí nunca baja de 10.' },
            emp_stun: { title: '¡ATURDIDO!', text: 'El enemigo resaltado está aturdido 3 segundos: no ataca y, si vuela, cae al suelo. ¡Golpéalo ahora con {attack} o salta encima!' },
            stomp: { title: '¡PISOTÓN!', text: 'Caer sobre un enemigo le hace daño y te impulsa hacia arriba. No funciona con torretas ni cámaras.' },
            alarm: { title: '¡ALARMA!', text: 'La cámara te ha visto: durante unos segundos los enemigos cercanos te persiguen. El borde rojo de la pantalla indica la alarma.' },
            guard_windup: { title: '¡VA A GOLPEAR!', text: 'El guardia se ilumina en naranja: apártate o salta y contraataca con {attack} justo después de su golpe.' },
            laser_emp: { title: 'LÁSER DESACTIVADO', text: 'El EMP ha apagado el láser resaltado durante 4 segundos. ¡Cruza ahora!' }
        }
    },
    terminals: [
        { title: 'TERMINAL DE PRUEBAS', text: 'Las terminales muestran registros de la historia y pueden desbloquear mecanismos. Esta es solo de prueba.' }
    ]
};
