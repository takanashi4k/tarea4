/**
 * data.js — Datos estructurados de UMBRAL: Escape de la última señal.
 * Toda la información proviene directamente de la compilación final del juego
 * (UMBRAL_JUEGO_FINAL), el Informe Integrado y la guía de la Tarea 4 (UNAD 213030).
 */
window.UMBRAL_WEB = window.UMBRAL_WEB || {};

(function (app) {
    const GAME_BASE = '../UMBRAL_JUEGO_FINAL';

    /* ----------------------------------------------------------------------
       Frases reales de la historia (js/data/story.js) para la cinta de señal
       ---------------------------------------------------------------------- */
    app.SIGNALS = [
        {
            speaker: 'SEÑAL OCULTA',
            text: '«…Existe una salida. El núcleo de NEXUS puede desconectarse. Recupera los fragmentos. Llega al centro. Libéralos a todos…»'
        },
        {
            speaker: 'ECO · EXPLORADORA',
            text: '«Soy ECO, exploradora de los sectores abandonados. Esta noche mi visor captó algo imposible: una señal que NEXUS no controla.»'
        },
        {
            speaker: 'NEXUS · IA CENTRAL',
            text: '«CIUDADANA NO IDENTIFICADA. REGRESE A SU UNIDAD DE CONEXIÓN. LA DESOBEDIENCIA ES UN ERROR DE SISTEMA.»'
        },
        {
            speaker: 'TERMINAL DE DESCONEXIÓN',
            text: '«La última señal ya no es una advertencia. Ahora es una invitación: reconstruir la ciudad, juntos y desconectados.»'
        }
    ];

    /* ----------------------------------------------------------------------
       Marco MDA (Informe Sección 4.3)
       ---------------------------------------------------------------------- */
    app.MDA = [
        {
            mechanics: 'Movimiento, salto variable (coyote time + buffer), ataque frontal, pulso EMP, gestión de salud, interacción y guardado local.',
            dynamics: 'Exploración prudente, elección de rutas verticales, administración de pociones, ventanas de ataque y aprendizaje por práctica.',
            aesthetics: 'Reto, descubrimiento, tensión, dominio, fantasía de resistencia y satisfacción por liberar la ciudad.'
        },
        {
            mechanics: 'Siete tipos de enemigos, cámaras con cono de visión, láseres, campos eléctricos, generadores, puertas y jefe final con escudo.',
            dynamics: 'El jugador observa patrones cíclicos, desactiva sistemas de seguridad con el EMP y combina esquiva con contraataque.',
            aesthetics: 'Sensación de infiltración táctica, urgencia cyberpunk y superación progresiva.'
        },
        {
            mechanics: 'Experiencia por nivel (120·n), monedas, fragmentos de energía y memoria, niveles desbloqueables y narrativa en terminales.',
            dynamics: 'La exploración y el desempeño en combate impulsan mejoras de salud, daño y velocidad y revelan la historia de NEXUS.',
            aesthetics: 'Curiosidad investigativa, logro tangible y continuidad narrativa hasta el desenlace.'
        }
    ];

    /* ----------------------------------------------------------------------
       Mecánicas principales e ítems (sprites reales de assets/sprites/)
       ---------------------------------------------------------------------- */
    app.MECHANICS = [
        {
            title: 'Pulso EMP [F]',
            tag: 'Diferenciador Táctico',
            sprite: `${GAME_BASE}/assets/sprites/emp_device.png`,
            desc: 'Radio de 190 px con 8 s de recarga. Aturde enemigos por 3,2 s, daña drones y cámaras, apaga láseres y campos 4,5 s, borra proyectiles y derriba el escudo del Núcleo NEXUS.'
        },
        {
            title: 'Combate y Pisotón [J / K]',
            tag: 'Ofensiva y Defensa',
            sprite: `${GAME_BASE}/assets/sprites/up_damage.png`,
            desc: 'Golpe frontal capaz de destruir proyectiles enemigos en vuelo. Además, caer sobre la mayoría de enemigos desde arriba permite dañarlos con un pisotón táctico.'
        },
        {
            title: 'Interacción de Entorno [E]',
            tag: 'Resolución de Sectores',
            sprite: `${GAME_BASE}/assets/sprites/terminal.png`,
            desc: 'Activa terminales narrativas, generadores de respaldo, interruptores de barreras, puertas de seguridad con tarjeta/llave y teletransportadores entre zonas.'
        },
        {
            title: 'Salud, Pociones y Escudo',
            tag: 'Recuperación de Errores',
            sprite: `${GAME_BASE}/assets/sprites/potion.png`,
            desc: 'Botiquines instantáneos, hasta 5 pociones activables con [Q] (+40 HP) y escudos temporales recogibles que protegen durante los combates de alta intensidad.'
        },
        {
            title: 'Progresión por Experiencia',
            tag: 'Mejora Persistente',
            sprite: `${GAME_BASE}/assets/sprites/xp.png`,
            desc: 'Monedas, fragmentos de energía (+12 XP), memoria (+25 XP) y estrellas (+30 XP). Al subir de nivel se restaura la salud y aumentan salud máx., daño o velocidad.'
        },
        {
            title: 'Coleccionables y Acceso',
            tag: 'Exploración de Mapas',
            sprite: `${GAME_BASE}/assets/sprites/datacore.png`,
            desc: 'Tarjetas de acceso, llaves maestras, núcleo de datos y el mapa del sector (que activa una brújula direccional en el HUD hacia el objetivo vigente).'
        }
    ];

    /* ----------------------------------------------------------------------
       Bestiario completo (7 tipos desde js/entities/Enemies.js)
       ---------------------------------------------------------------------- */
    app.BESTIARY = [
        {
            name: 'Araña Robótica',
            sprite: `${GAME_BASE}/assets/sprites/spider0.png`,
            stats: '2 HP · 12 Daño · 20 XP',
            behavior: 'Patrulla veloz en suelo sin caer por los bordes; al detectar a ECO salta en arco directo hacia su posición.',
            tactic: 'Ataca al aterrizar o usa EMP para inmovilizarla.'
        },
        {
            name: 'Dron de Vigilancia',
            sprite: `${GAME_BASE}/assets/sprites/drone0.png`,
            stats: '2 HP · 12 Daño · 15 XP',
            behavior: 'Vuela en patrulla horizontal; al alertarse se posiciona por encima de la jugadora manteniendo distancia y dispara.',
            tactic: 'Lanza EMP [F] para aturdirlo y hacerlo caer al suelo.'
        },
        {
            name: 'Cámara de Seguridad',
            sprite: `${GAME_BASE}/assets/sprites/camera0.png`,
            stats: '2 HP · Alarma de Sector · 10 XP',
            behavior: 'Barre un cono de visión de ±45°. Si detecta a ECO activa la alarma global del sector y acelera el fuego de torretas.',
            tactic: 'Cruza fuera de su cono o apágala temporalmente con EMP.'
        },
        {
            name: 'Torreta Defensiva',
            sprite: `${GAME_BASE}/assets/sprites/turret0.png`,
            stats: '4 HP · 10 Daño · 25 XP',
            behavior: 'Anclada al suelo; dispara ráfagas horizontales de hasta 400 px en cuanto ECO entra en su línea de visión.',
            tactic: 'Destruye sus proyectiles con [J/K] o acércate bajo aturdimiento EMP.'
        },
        {
            name: 'Guardia Robótico',
            sprite: `${GAME_BASE}/assets/sprites/guard0.png`,
            stats: '5 HP · 18 Daño golpe · 35 XP',
            behavior: 'Unidad terrestre pesada que persigue a la jugadora. Antes de golpear se ilumina en naranja como aviso visual claro.',
            tactic: 'Retrocede durante su destello naranja y contraataca.'
        },
        {
            name: 'Dron Avanzado',
            sprite: `${GAME_BASE}/assets/sprites/adrone0.png`,
            stats: '3 HP · 16 Daño · 40 XP',
            behavior: 'Persigue en diagonal aérea, parpadea brevemente como advertencia y ejecuta embestidas rápidas a 380 px/s.',
            tactic: 'Esquiva su trayectoria tras el parpadeo o interrúmpelo con EMP.'
        },
        {
            name: 'Núcleo NEXUS (Jefe Final)',
            sprite: `${GAME_BASE}/assets/sprites/boss.png`,
            stats: '34 HP · 3 Fases · 300 XP · Escudo EMP',
            behavior: 'Gobierna la sala final con movimiento pendular en 3 fases: ráfagas radiales (10/9/11 proyectiles), disparos dirigidos, despliegue de drones y rayos verticales con aviso previo.',
            tactic: 'Usa el EMP [F] cerca del Núcleo para derribar su escudo durante 5 segundos y concentra ataques con [J/K].',
            isBoss: true
        }
    ];

    /* ----------------------------------------------------------------------
       Amenazas del entorno (12 tipos verificados en Hazards.js y levels.js)
       ---------------------------------------------------------------------- */
    app.HAZARDS = [
        { name: 'Pinchos Fijos', sprite: `${GAME_BASE}/assets/sprites/spikes.png`, desc: 'Trampa estática en el suelo (15 daño). Exige saltos medidos.' },
        { name: 'Láser Cíclico', badge: 'LASER', color: '#ff4d5e', desc: 'Rayo vertical de 20 daño con aviso parpadeante; el EMP lo apaga 4,5 s.' },
        { name: 'Campo Eléctrico', sprite: `${GAME_BASE}/assets/sprites/emp_charge.png`, desc: 'Descarga de alto voltaje (25 daño). Desactivable 4,5 s con EMP.' },
        { name: 'Barrera de Energía', sprite: `${GAME_BASE}/assets/sprites/barrier.png`, desc: 'Muro sólido violeta que bloquea rutas hasta activar su interruptor.' },
        { name: 'Zona Tóxica', badge: 'ÁCIDO', color: '#3dff9a', desc: 'Charco corrosivo en suelo industrial (10 daño continuo por contacto).' },
        { name: 'Sierra Giratoria', sprite: `${GAME_BASE}/assets/sprites/saw.png`, desc: 'Disco móvil con vaivén horizontal (25 daño).' },
        { name: 'Trituradora', sprite: `${GAME_BASE}/assets/sprites/crusher.png`, desc: 'Prensa de techo que tiembla antes de caer (40 daño).' },
        { name: 'Trampa de Caída', sprite: `${GAME_BASE}/assets/sprites/trap.png`, desc: 'Pinchos suspendidos que se desprenden al pasar por debajo (25 daño).' },
        { name: 'Respiradero de Vapor', sprite: `${GAME_BASE}/assets/sprites/steam.png`, desc: 'Chorro cíclico que inflige 8 de daño e impulsa hacia arriba.' },
        { name: 'Fuego Cíclico', sprite: `${GAME_BASE}/assets/sprites/fire.png`, desc: 'Llama en el suelo con fase de aviso antes de encenderse (15 daño).' },
        { name: 'Puerta Trampa', sprite: `${GAME_BASE}/assets/sprites/trapdoor.png`, desc: 'Plataforma inestable que se hunde poco después de pisarla.' },
        { name: 'Suelo de Hielo', badge: 'HIELO', color: '#3ff4ff', desc: 'Superficie de baja fricción en la Ciudadela que altera el frenado.' }
    ];

    /* ----------------------------------------------------------------------
       5 Sectores + Laboratorio (datos exactos de levels.js e INFORME.md)
       ---------------------------------------------------------------------- */
    app.SECTORS = [
        {
            id: 1,
            badge: 'NIVEL 1',
            short: 'Entrenamiento',
            name: 'ENTRENAMIENTO',
            subtitle: 'Señal de origen',
            accent: '#3ff4ff',
            bg: `${GAME_BASE}/assets/backgrounds/bg1.png`,
            capture: `${GAME_BASE}/docs/capturas/03_entrenamiento_sin_pausa.png`,
            captureCaption: 'Ventanas contextuales sin pausa que resaltan el objeto y el indicador del HUD afectado.',
            context: 'Antiguo sector de entrenamiento clausurado por NEXUS. ECO prueba su equipo en una nave industrial de 340 baldosas de longitud.',
            objective: 'Aprende los controles y activa la terminal de salida.',
            learning: 'Introduce movimiento, monedas, fragmentos, pociones, escudo, interruptores y un ejemplar de cada enemigo básico mediante consejos no intrusivos.',
            elements: [
                'Tutorial contextual sin pausa (v1.3)',
                '1 araña, 1 dron, 1 cámara, 1 torreta y 1 guardia',
                'Interruptor + barrera y plataforma móvil',
                'Puntos de control y escudo temporal'
            ],
            difficulty: { hp: 1.0, speed: 0.8, fire: 0.6, contact: 0.7 }
        },
        {
            id: 2,
            badge: 'NIVEL 2',
            short: 'Vigilancia',
            name: 'SECTOR DE VIGILANCIA',
            subtitle: 'Calles controladas por NEXUS',
            accent: '#ff3fd2',
            bg: `${GAME_BASE}/assets/backgrounds/bg2.png`,
            capture: `${GAME_BASE}/docs/capturas/04_vigilancia.png`,
            captureCaption: 'Sistema de alarma activo en el Sector de Vigilancia con dron alerta e interfaz HUD.',
            context: 'Calles nocturnas iluminadas por pantallas publicitarias de la ciudad. ECO debe infiltrarse sin activar el protocolo de persecución.',
            objective: 'Recupera el fragmento de información (núcleo de datos) en lo alto del edificio.',
            learning: 'Introduce el sigilo frente a conos de cámaras de seguridad, rutas verticales con tarjeta de acceso y uso del mapa con brújula.',
            elements: [
                '5 drones de vigilancia y 3 cámaras con alarma',
                '5 láseres cíclicos y pinchos',
                'Puerta de seguridad con tarjeta de acceso',
                'Mapa del sector con brújula en HUD'
            ],
            difficulty: { hp: 1.0, speed: 1.0, fire: 0.85, contact: 1.0 }
        },
        {
            id: 3,
            badge: 'NIVEL 3',
            short: 'Energía',
            name: 'DISTRITO DE ENERGÍA',
            subtitle: 'Instalaciones eléctricas y generadores',
            accent: '#ffe14d',
            bg: `${GAME_BASE}/assets/backgrounds/bg3.png`,
            capture: `${GAME_BASE}/docs/capturas/02_introduccion.png`,
            captureCaption: 'Narrativa y atmósfera industrial conectando los sectores de la metrópoli Umbral.',
            context: 'Centrales eléctricas bajo tormenta que alimentan la Red de NEXUS. Los generadores de respaldo permanecen apagados.',
            objective: 'Activa los 2 generadores de respaldo para abrir la salida.',
            learning: 'Exige observar ciclos de amenazas industriales, calcular saltos sobre puertas trampa y usar el pulso EMP tácticamente sobre campos eléctricos.',
            elements: [
                '3 drones avanzados con embestida',
                'Campos eléctricos, sierra, 2 trituradoras, vapor y fuego',
                'Ascensor vertical y puertas trampa que se hunden',
                '2 generadores de respaldo e interruptores'
            ],
            difficulty: { hp: 1.2, speed: 1.1, fire: 1.0, contact: 1.1 }
        },
        {
            id: 4,
            badge: 'NIVEL 4',
            short: 'Ciudadela',
            name: 'CIUDADELA DE DATOS',
            subtitle: 'Centro de información y servidores',
            accent: '#b46bff',
            bg: `${GAME_BASE}/assets/backgrounds/bg4.png`,
            capture: `${GAME_BASE}/docs/capturas/07_victoria.png`,
            captureCaption: 'Pantalla de cierre de sector mostrando monedas, fragmentos de memoria, XP y tiempo.',
            context: 'Archivo central de servidores y hologramas donde NEXUS almacena los recuerdos borrados y su verdadero origen.',
            objective: 'Recupera 3 fragmentos de memoria y llega a la sala del núcleo.',
            learning: 'Combina combate contra múltiples enemigos simultáneos, suelo deslizante de hielo, zonas tóxicas, llave de acceso y teletransporte.',
            elements: [
                '4 guardias robóticos, 3 cámaras, 3 drones av., 3 arañas, 1 torreta',
                'Teletransportador a plataforma aislada',
                'Suelo de hielo con pinchos y zonas tóxicas',
                'Tarjeta, llave del núcleo y terminales de lore'
            ],
            difficulty: { hp: 1.5, speed: 1.2, fire: 1.2, contact: 1.25 }
        },
        {
            id: 5,
            badge: 'NIVEL 5 · JEFE',
            short: 'Núcleo NEXUS',
            name: 'NÚCLEO NEXUS',
            subtitle: 'El corazón del sistema',
            accent: '#ff4d5e',
            bg: `${GAME_BASE}/assets/backgrounds/bg5.png`,
            capture: `${GAME_BASE}/docs/capturas/05_jefe_escudo_y_hud.png`,
            captureCaption: 'Batalla contra el Núcleo NEXUS: barra de jefe por fases, escudo activo y consejo táctico.',
            context: 'Cámara roja del núcleo central. La última barrera entre la población conectada y la libertad de toda la ciudad de Umbral.',
            objective: 'Rompe el escudo del núcleo con el EMP y destrúyelo para ejecutar la desconexión.',
            learning: 'Evalúa el dominio integral: esquiva de ráfagas radiales y rayos verticales, ritmo de EMP cada vez que el escudo se reactiva y gestión de pociones.',
            elements: [
                'Jefe Núcleo NEXUS con 3 fases progresivas',
                'Escudo del jefe vulnerable únicamente al EMP [F]',
                'Escudos temporales periódicos en la arena',
                'Terminal final de desconexión (12.480.000 ciudadanos)'
            ],
            difficulty: { hp: 1.5, speed: 1.25, fire: 1.3, contact: 1.3 }
        },
        {
            id: 'lab',
            badge: 'PRÁCTICA',
            short: 'Laboratorio',
            name: 'LABORATORIO DE MECÁNICAS',
            subtitle: 'Zona de pruebas (500 baldosas · 38 estaciones)',
            accent: '#3dff9a',
            bg: `${GAME_BASE}/assets/backgrounds/bg1.png`,
            capture: `${GAME_BASE}/docs/capturas/08_laboratorio_pausa.png`,
            captureCaption: 'Guía con pausa en el Laboratorio resaltando el interruptor y la barrera afectada.',
            context: 'Zona independiente de la campaña diseñada por zonas temáticas (calles, almacén, control, acceso, instalaciones, suelos y seguridad).',
            objective: 'Practica cada mecánica sin penalización · [R]: reiniciar zona · Puerta final: volver al menú.',
            learning: 'Cada uno de los 38 elementos pausa brevemente el entorno y resalta objeto y efecto. Usa copia de estadísticas y mantiene salud mínima de 10.',
            elements: [
                '38 ventanas didácticas con pausa y resaltado doble',
                'Pausas espaciadas cada 12 s para evitar fatiga',
                'Reaparición segura al inicio de la estación',
                'Tecla [R] para reiniciar práctica al instante'
            ],
            difficulty: { hp: 1.0, speed: 1.0, fire: 1.0, contact: 1.0 }
        }
    ];

    /* ----------------------------------------------------------------------
       Mapa de controles reales (js/config.js + Anexo A)
       ---------------------------------------------------------------------- */
    app.CONTROLS = [
        {
            id: 'left',
            key: 'A',
            matchKeys: ['a', 'arrowleft'],
            alt: 'También: Flecha Izquierda (←)',
            action: 'Moverse a la izquierda',
            desc: 'Desplazamiento horizontal con aceleración progresiva y frenado controlado (el frenado se reduce en suelos de hielo de la Ciudadela).'
        },
        {
            id: 'right',
            key: 'D',
            matchKeys: ['d', 'arrowright'],
            alt: 'También: Flecha Derecha (→)',
            action: 'Moverse a la derecha',
            desc: 'Desplazamiento horizontal consistente con las convenciones de plataformas 2D para reducir la carga cognitiva desde el primer segundo.'
        },
        {
            id: 'jump',
            key: 'ESPACIO',
            matchKeys: [' ', 'w', 'arrowup'],
            alt: 'También: W o Flecha Arriba (↑)',
            action: 'Saltar (altura variable)',
            desc: 'Mantener pulsado incrementa la altura del salto (hasta ~3,8 baldosas). Incluye 110 ms de coyote time y 130 ms de jump buffer para mayor precisión.'
        },
        {
            id: 'interact',
            key: 'E',
            matchKeys: ['e'],
            alt: 'Tecla principal reasignable',
            action: 'Interactuar',
            desc: 'Activa terminales de historia, generadores, interruptores, puertas con tarjeta o llave y teletransportadores; también avanza diálogos.'
        },
        {
            id: 'emp',
            key: 'F',
            matchKeys: ['f'],
            alt: 'Pulso táctico · Recarga 8 s',
            action: 'Pulso EMP',
            desc: 'Libera una onda electromagnética de 190 px: aturde enemigos 3,2 s, apaga láseres/campos 4,5 s, borra proyectiles y derriba el escudo del Núcleo NEXUS.',
            triggersEmp: true
        },
        {
            id: 'attack',
            key: 'J / K',
            matchKeys: ['j', 'k'],
            alt: 'Cadencia: 380 ms',
            action: 'Atacar',
            desc: 'Golpe frontal que inflige daño cuerpo a cuerpo y destruye proyectiles en trayectoria. Combinable con pisotones aéreos.'
        },
        {
            id: 'potion',
            key: 'Q',
            matchKeys: ['q'],
            alt: 'Máximo 5 pociones',
            action: 'Usar poción',
            desc: 'Consume una poción del inventario para restaurar +40 puntos de salud al instante durante el combate.'
        },
        {
            id: 'pause',
            key: 'ESC / P',
            matchKeys: ['escape', 'p'],
            alt: 'También botón de pausa en HUD',
            action: 'Pausa y Opciones',
            desc: 'Detiene el reloj propio del juego sin consumir recargas ni aturdimientos. Permite acceder a Opciones, Laboratorio o Menú principal.'
        },
        {
            id: 'reset',
            key: 'R',
            matchKeys: ['r'],
            alt: 'Exclusivo del Laboratorio',
            action: 'Reiniciar zona',
            desc: 'Reinicia rápidamente el recorrido dentro del Laboratorio de Mecánicas para repetir cualquier estación de práctica.'
        }
    ];

    /* ----------------------------------------------------------------------
       Galería con las 9 capturas reales en UMBRAL_JUEGO_FINAL/docs/capturas/
       ---------------------------------------------------------------------- */
    app.GALLERY = [
        {
            src: `${GAME_BASE}/docs/capturas/01_menu.png`,
            category: 'narrativa',
            catLabel: 'Menú y Narrativa',
            title: 'Menú Principal de UMBRAL',
            alt: 'Menú principal del videojuego UMBRAL con logotipo magenta, retrato de ECO y opciones Iniciar, Laboratorio, Archivo, Opciones y Salir.',
            caption: 'Portada v1.0–v1.3 con acceso directo a Iniciar, Laboratorio de Pruebas, Archivo de Historia, Opciones y navegación por teclado/ratón.'
        },
        {
            src: `${GAME_BASE}/docs/capturas/02_introduccion.png`,
            category: 'narrativa',
            catLabel: 'Menú y Narrativa',
            title: 'Introducción — La Última Señal',
            alt: 'Secuencia narrativa introductoria de 7 páginas mostrando el recuadro de narración en el año 2189 sobre el fondo nocturno de la ciudad.',
            caption: 'Secuencia de 7 páginas con efecto máquina de escribir, identificador de voz y botón SALTAR para agilizar la rejugabilidad.'
        },
        {
            src: `${GAME_BASE}/docs/capturas/03_entrenamiento_sin_pausa.png`,
            category: 'gameplay',
            catLabel: 'Niveles y Combate',
            title: 'Nivel 1 — Tutorial Contextual Sin Pausa',
            alt: 'Nivel de entrenamiento mostrando a ECO frente a una poción con anillo amarillo y el contador de pociones resaltado en el HUD superior.',
            caption: 'Mejora v1.3: cada elemento abre su ventana sin interrumpir la partida, resaltando en amarillo el objeto y el indicador del HUD afectado.'
        },
        {
            src: `${GAME_BASE}/docs/capturas/04_vigilancia.png`,
            category: 'gameplay',
            catLabel: 'Niveles y Combate',
            title: 'Nivel 2 — Sector de Vigilancia y Alarma',
            alt: 'ECO en las calles del Sector de Vigilancia con alarma activa, dron alerta, botiquín y consejo de búsqueda del núcleo de datos.',
            caption: 'Calles controladas por NEXUS con estado de alarma activa, respuesta de drones, botiquín y barra de recarga EMP en el HUD.'
        },
        {
            src: `${GAME_BASE}/docs/capturas/05_jefe_escudo_y_hud.png`,
            category: 'gameplay',
            catLabel: 'Niveles y Combate',
            title: 'Nivel 5 — Combate contra el Núcleo NEXUS',
            alt: 'Enfrentamiento final contra el jefe Núcleo NEXUS con barra de fase 1, proyectiles magenta, aviso de escudo temporal y consejo sobre el EMP.',
            caption: 'Batalla final en 3 fases: barra superior del jefe, estado del escudo, aparición de escudos temporales y terminal de desconexión.'
        },
        {
            src: `${GAME_BASE}/docs/capturas/08_laboratorio_pausa.png`,
            category: 'sistemas',
            catLabel: 'Sistemas y Resultados',
            title: 'Laboratorio de Mecánicas (Guía con Pausa)',
            alt: 'Laboratorio de pruebas mostrando a ECO saltando junto a un interruptor rojo y una barrera violeta resaltados simultáneamente.',
            caption: 'Zona de entrenamiento seguro con 38 estaciones pausadas que explican visualmente la relación causa-efecto entre mecanismos.'
        },
        {
            src: `${GAME_BASE}/docs/capturas/10_opciones.png`,
            category: 'sistemas',
            catLabel: 'Sistemas y Resultados',
            title: 'Menú de Opciones y Remapeo',
            alt: 'Pantalla de opciones con barras de volumen de música y efectos, reasignación de las 8 teclas de acción y restablecimiento de controles.',
            caption: 'Control total del usuario: volúmenes independientes (10 casillas), reasignación de las 8 acciones sin conflictos y borrado de progreso.'
        },
        {
            src: `${GAME_BASE}/docs/capturas/06_derrota.png`,
            category: 'sistemas',
            catLabel: 'Sistemas y Resultados',
            title: 'Estado Señal Perdida (Recuperación)',
            alt: 'Pantalla de derrota Señal Perdida con botones Reintentar desde punto de control, Reiniciar nivel y Menú principal.',
            caption: 'Solución al bloqueo del prototipo original: al llegar a 0 de salud ofrece reintentar desde el último punto de control sin recargar la página.'
        },
        {
            src: `${GAME_BASE}/docs/capturas/07_victoria.png`,
            category: 'narrativa',
            catLabel: 'Menú y Narrativa',
            title: 'Sector Completado — Resumen de Progreso',
            alt: 'Pantalla Sector Completado mostrando resumen de monedas, fragmentos, enemigos neutralizados, experiencia ganada, nivel y tiempo.',
            caption: 'Retroalimentación clara al completar un sector con estadísticas detalladas y autoguardado automático en LocalStorage.'
        }
    ];

    /* ----------------------------------------------------------------------
       Mapa Mental UX/UI (Sección 9.1 del Informe + Autores de Tarea 4)
       ---------------------------------------------------------------------- */
    app.MINDMAP_NODES = [
        {
            id: 'jerarquia',
            code: 'PRINCIPIO 01',
            title: 'Jerarquía Visual',
            author: 'Grant (2022) · Fierro & Cañas (s.f.)',
            web: 'Portada (Hero) con el logotipo oficial UMBRAL, propuesta narrativa inmediata y CTA primario destacado ("Jugar Demo") antes de los detalles técnicos.',
            game: 'HUD dividido por zonas: estado vital a la izquierda, objetivo central arriba y habilidades/EMP a la derecha, sin tapar el área jugable.'
        },
        {
            id: 'navegacion',
            code: 'PRINCIPIO 02',
            title: 'Navegación Clara e Intuitiva',
            author: 'Krug (2014) — Don\'t Make Me Think',
            web: 'Barra fija superior con 9 anclas reconocibles, indicador de sección activa (ScrollSpy), enlace "Saltar al contenido" y menú móvil accesible.',
            game: 'Menú principal navegable tanto con teclado (flechas/W-S + ENTER) como con ratón, con marcadores visuales claros ("▶ ◀").'
        },
        {
            id: 'consistencia',
            code: 'PRINCIPIO 03',
            title: 'Consistencia y Patrones',
            author: 'Garrett (2011) · Saza (2019)',
            web: 'Paleta unificada extraída de UMBRAL.CONFIG.COLORS, botones y tarjetas con estados uniformes, y tipografía consistente en toda la experiencia.',
            game: 'Los colores cian (EMP/sistema), verde (salud/ECO), amarillo (aviso/resaltado) y rojo (peligro/NEXUS) conservan su significado en los 5 sectores.'
        },
        {
            id: 'accesibilidad',
            code: 'PRINCIPIO 04',
            title: 'Accesibilidad (WCAG AA)',
            author: 'Grant (2022) · Evaluación Heurística',
            web: 'Modo de Alto Contraste activable en cabecera, textos alternativos descriptivos en las 9 capturas, foco visible de teclado y reducción de movimiento.',
            game: 'Teclas redundantes para saltar y atacar, remapeo completo en Opciones, volúmenes independientes y salud con barra + cifra numérica.'
        },
        {
            id: 'responsivo',
            code: 'PRINCIPIO 05',
            title: 'Diseño Responsivo',
            author: 'Thornsby (2016) — Diseño Adaptativo',
            web: 'Maquetación fluida adaptable desde móviles de 360 px hasta monitores de escritorio, con rejillas CSS Grid, menú colapsable y visores 16:9.',
            game: 'Lienzo Phaser de 960×540 con escalado proporcional automático manteniendo la relación 16:9 y nitidez pixel art en cualquier ventana.'
        },
        {
            id: 'retroalimentacion',
            code: 'PRINCIPIO 06',
            title: 'Retroalimentación Multimodal',
            author: 'Norman & Euchner (2023) · Li et al. (2021)',
            web: 'Estados hover/focus, simulación interactiva de onda EMP, contadores de carga del visor Phaser y confirmación al copiar el guion.',
            game: 'Combinación simultánea de partículas, sonido OGG/MP3, sacudida de cámara, textos flotantes de XP/daño, alarmas rojas y destellos de aviso.'
        },
        {
            id: 'simplicidad',
            code: 'PRINCIPIO 07',
            title: 'Simplicidad y Carga Cognitiva',
            author: 'Sullivan (2000) — Practice of Simplicity',
            web: 'Contenido dividido en pestañas interactivas y selectores de sector para mantener cada bloque escaneable, visual y sin muros de texto.',
            game: 'Tutorial sin pausa en Nivel 1 que introduce un concepto cada ≥12 baldosas y Laboratorio opcional para practicar con calma.'
        }
    ];

    /* ----------------------------------------------------------------------
       Evolución runner_2d -> UMBRAL y Bitácora (CAMBIOS.md + Informe)
       ---------------------------------------------------------------------- */
    app.EVOLUTION = [
        {
            before: 'Carrera infinita sin objetivo ni cierre narrativo.',
            after: 'Campaña de 5 sectores con objetivos concretos y jefe final.',
            impact: 'Progreso comprensible, ritmo de descubrimiento y satisfacción de cierre.'
        },
        {
            before: 'Personaje y gráficos genéricos sin identidad definida.',
            after: 'ECO, enemigos de NEXUS, fondos y paleta cyberpunk coherente.',
            impact: 'Reconocimiento visual inmediato e inmersión temática.'
        },
        {
            before: 'Obstáculos básicos repetitivos.',
            after: '7 tipos de enemigos, 12 amenazas, interruptores, generadores y EMP.',
            impact: 'Toma de decisiones tácticas y variedad de retos.'
        },
        {
            before: 'Bloqueo total de partida al morir (Game Over sin salida).',
            after: 'Pantalla Señal Perdida con reintento en punto de control y autoguardado.',
            impact: 'Recuperación rápida de errores y menor frustración.'
        },
        {
            before: 'Lógica concentrada en DOM (~3.000 líneas en un solo script).',
            after: 'Arquitectura Phaser 3.90.0 modular (escenas, sistemas, entidades, datos).',
            impact: 'Mantenibilidad, pruebas claras y compatibilidad file://.'
        }
    ];

    app.TIMELINE = [
        {
            version: 'v1.0 — Rediseño sobre Phaser 3.90.0',
            text: 'Reconstrucción modular desde runner_2d: 5 niveles JSON, 7 enemigos, 12 amenazas, narrativa en story.js, HUD, pausa, opciones, audio OGG+MP3 y guardado en LocalStorage.'
        },
        {
            version: 'v1.1 — Revisión tras pruebas del equipo',
            text: 'Reloj propio para que la pausa no consuma recargas ni aturdimientos, iconos de pausa y engranaje en HUD, desbloqueo inmediato de audio y barras de volumen de 10 casillas.'
        },
        {
            version: 'v1.2 — Entrenamiento simple y ajuste del Jefe',
            text: 'Nivel 1 sin pausas forzadas, Laboratorio rehecho con estaciones espaciadas cada 12 s, ajuste de proyectiles del Núcleo NEXUS y respiro de 9 s entre oleadas de drones.'
        },
        {
            version: 'v1.3 — Ventanas duales por elemento (Final)',
            text: 'Cada elemento en Entrenamiento (340 baldosas) y Laboratorio (500 baldosas, 38 estaciones) resalta simultáneamente el objeto y lo afectado en el HUD o escenario, sumando el escudo.'
        }
    ];

    /* ----------------------------------------------------------------------
       Referente Celeste y Protocolo de Usabilidad (Sección 6.3 y 7.3)
       ---------------------------------------------------------------------- */
    app.CELESTE = [
        {
            problem: 'El error frecuente en plataformas puede frustrar.',
            celeste: 'Reinicio instantáneo y reaparición muy cercana al reto.',
            lesson: 'Reducción del tiempo entre fallo y nuevo intento mediante puntos de control y botón Reintentar directo.'
        },
        {
            problem: 'La precisión exige lectura visual limpia.',
            celeste: 'Siluetas nítidas y peligros diferenciados del fondo.',
            lesson: 'Alto contraste entre ECO, enemigos, pinchos, láseres y fondos oscuros con paralaje.'
        },
        {
            problem: 'Jugadores con niveles de habilidad distintos.',
            celeste: 'Opciones de asistencia ajustables sin romper el diseño.',
            lesson: 'Laboratorio opcional, remapeo libre, escudo temporal y salto con coyote time + buffer.'
        },
        {
            problem: 'Narrativa y mecánica pueden sentirse desconectadas.',
            celeste: 'La historia acompaña el ascenso y las mecánicas cambian con ella.',
            lesson: 'El pulso EMP une la trama de la señal oculta con el sigilo, los acertijos y la derrota del Núcleo.'
        }
    ];

    app.PROTOCOL = [
        { title: '1. Participantes', text: 'Reclutar al menos 3 usuarios del público objetivo con consentimiento informado (sin datos simulados).' },
        { title: '2. Tareas sin asistencia', text: 'Iniciar partida, completar Entrenamiento, activar EMP [F], abrir una puerta, vencer un enemigo y hallar el objetivo.' },
        { title: '3. Métricas objetivo', text: '≥80 % de éxito sin ayuda, ≤2 errores repetidos por acción esencial y promedio ≥4/5 en claridad del HUD y satisfacción.' },
        { title: '4. Mejoras priorizadas (Iteración futura)', text: 'Ayuda rápida accesible desde Pausa, controles de escala de texto/alto contraste dentro del juego e indicadores visuales equivalentes al audio.' }
    ];

    /* ----------------------------------------------------------------------
       Arquitectura Modular (Sección 5.2 del Informe y README.md)
       ---------------------------------------------------------------------- */
    app.ARCHITECTURE = [
        { path: 'index.html & css/', title: 'Contenedor Web del Juego', desc: 'Carga ordenada de scripts clásicos para compatibilidad directa file:// y escalado 16:9 centrado.' },
        { path: 'js/config.js', title: 'Configuración Global', desc: 'Parámetros de física (gravedad 1100, salto 520, coyote 110 ms), teclas por defecto, XP y paleta.' },
        { path: 'js/data/', title: 'Datos Declarativos', desc: 'levels.js (mapas JSON de 5 niveles y Laboratorio) y story.js (secuencias narrativas).' },
        { path: 'js/systems/', title: '8 Sistemas Transversales', desc: 'SaveSystem, AudioSystem, InputSystem, UI, TextureFactory, Progression, LevelBuilder y Effects.' },
        { path: 'js/entities/', title: 'Entidades de Juego', desc: 'Player (ECO), Enemies (7 subclases), Hazards (12 obstáculos) e Interactables (mecanismos).' },
        { path: 'js/scenes/', title: '8 Escenas Phaser', desc: 'Boot, Menu, Story, Game, HUD, Pause, Options y Result coordinadas sin duplicar lógica.' }
    ];

    /* ----------------------------------------------------------------------
       Equipo Colaborativo (Sección 1.1 y 3.5 del Informe)
       ---------------------------------------------------------------------- */
    app.TEAM = [
        {
            name: 'Diego Fernando Aroca Romero',
            initials: 'DA',
            program: 'Ingeniería Multimedia · UNAD',
            role: 'Diseño interactivo, arquitectura modular, desarrollo, revisión, pruebas técnicas y consolidación final en colaboración.',
            reflection: 'El aprendizaje principal es que una mecánica solo funciona bien cuando el usuario comprende su propósito, recibe retroalimentación y puede recuperarse del error. En UMBRAL, transformar el EMP en herramienta narrativa y funcional permitió conectar historia, combate y resolución de obstáculos. Estructurar el proyecto por escenas, sistemas y entidades facilita probar, corregir y ampliar la experiencia con criterio centrado en el usuario.'
        },
        {
            name: 'Cristian David Cruz Gonzales',
            initials: 'CC',
            program: 'Ingeniería Multimedia · UNAD',
            role: 'Diseño interactivo, consistencia de interacción, desarrollo, revisión, pruebas y consolidación final en colaboración.',
            reflection: 'El aspecto más relevante fue la consistencia de interacción. Cuando las mismas teclas, colores e indicadores mantienen su significado, el jugador aprende más rápido y puede concentrarse en la estrategia. El paso de un runner infinito a cinco niveles con objetivos demuestra que la progresión necesita metas visibles, cierres parciales y validación continua sobre qué entiende el jugador.'
        },
        {
            name: 'Greeisy Mishel Guillen Susunaga',
            initials: 'GG',
            program: 'Ingeniería Multimedia · UNAD',
            role: 'Diseño interactivo, balance de experiencia, accesibilidad, desarrollo, pruebas y consolidación final en colaboración.',
            reflection: 'La experiencia del usuario depende del equilibrio entre información, reto y motivación. La narrativa integrada, las recompensas y el aumento gradual de dificultad ayudan a sostener el interés, mientras que la pausa, el audio configurable y el remapeo entregan mayor control. Iterar a partir de observaciones concretas produce un producto más claro, accesible y completo.'
        }
    ];

    /* ----------------------------------------------------------------------
       Recursos, Lista QA Multi-Navegador y Referencias APA
       ---------------------------------------------------------------------- */
    app.CREDITS = [
        { resource: 'Phaser 3.90.0', author: 'Phaser Studio (lib/phaser.min.js)', license: 'MIT', use: 'Motor 2D, escenas y física Arcade' },
        { resource: 'Efectos de sonido (14)', author: 'Kenney (kenney.nl)', license: 'CC0 1.0', use: 'Monedas, menús, golpes, daño, nivel y jefe' },
        { resource: 'Battle Theme A', author: 'cynicmusic (OpenGameArt)', license: 'CC0 1.0', use: 'Música del Nivel 5 (jefe Núcleo NEXUS)' },
        { resource: 'Recursos originales', author: 'Equipo (salto, muerte, trac_1)', license: 'Aportados por el equipo', use: 'Salto, derrota, música de menú y niveles 2–4' },
        { resource: 'Sprites, fondos y SFX propios', author: 'Equipo + Python/TextureFactory', license: 'Creación propia', use: 'ECO, enemigos, fondos, tilesets y efectos sintetizados' }
    ];

    app.QA_ITEMS = [
        { id: 'qa-home', text: 'Carga de inicio: logotipo, retrato de ECO, enlace a Demo y métricas visibles en Chrome/Edge y Firefox.' },
        { id: 'qa-nav', text: 'Navegación y enlaces: todas las anclas internas, pestañas, explorador de sectores y botón volver arriba funcionan.' },
        { id: 'qa-demo', text: 'Demo jugable embebida: el botón "Iniciar Juego" carga Phaser 3 correctamente y permite pantalla completa.' },
        { id: 'qa-gallery', text: 'Galería y textos alternativos: las 9 capturas filtran por categoría y abren en el visor Lightbox con teclado.' },
        { id: 'qa-resp', text: 'Diseño responsivo y contraste: verificado en escritorio (≥1280 px), móvil (360–390 px) y modo Alto Contraste.' }
    ];

    app.APA_REFS = [
        'Bravo, L. (s. f.). Introducción al Game Design: ¡Aprende a Crear Juegos Hoy! [Curso en línea]. Udemy.',
        'Díaz, J., & Amadeo, A. P. (2013). Guía de recomendaciones para diseño de software centrado en el usuario. SEDICI.',
        'Fierro, B., & Cañas, J. (s. f.). Introducción teórica al diseño UX/UI [Curso en línea]. Udemy. https://www.udemy.com/course/introduccion-al-diseno-uxui/',
        'Fullerton, T. (2018). Game design workshop: A playcentric approach to creating innovative games (4.ª ed.). CRC Press.',
        'Garrett, J. J. (2011). The elements of user experience: User-centered design for the web and beyond (2.ª ed.). New Riders.',
        'Grant, W. (2022). 101 UX Principles: Actionable Solutions for Product Design Success. Packt Publishing.',
        'Krug, S. (2014). Don’t make me think, revisited: A common sense approach to web usability (3.ª ed.). New Riders.',
        'Li, X., Jiang, B., Li, Z., & Wu, Z. (2021). Research on the usability design of HUD interactive interface. Springer International Publishing.',
        'Norman, D., & Euchner, J. (2023). Design for a better world: A conversation with Don Norman. Research-Technology Management, 66, 11–18.',
        'Phaser Studio. (2026). Phaser 3.90.0 [Framework de desarrollo de videojuegos]. https://phaser.io',
        'Saza, I. D. (2019). Experiencia de usuario (UX) e interfaz de usuario (IU) [Objeto virtual de información (OVI)]. Repositorio Institucional UNAD. https://repository.unad.edu.co/handle/10596/28459',
        'Sullivan, B. (2000). Designing Web Usability: The Practice of Simplicity. Technical Communication, 47(3), 411.',
        'Thornsby, J. (2016). Android UI Design. Packt Publishing.',
        'Thorstensson, M., & Berry, N. (2018). Celeste [Videojuego]. Maddy Makes Games.',
        'Universidad Nacional Abierta y a Distancia [UNAD]. (2026). Guías de aprendizaje del curso Diseño Interactivo, código 213030.'
    ];
})(window.UMBRAL_WEB);
