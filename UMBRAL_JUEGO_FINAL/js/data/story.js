/**
 * story.js — Textos narrativos del juego.
 *
 * Cada secuencia es una lista de páginas { who, text, bg, portrait }.
 *  - who: quién habla (se muestra como etiqueta). "NARRACIÓN" no muestra retrato.
 *  - bg: fondo de sector que se muestra detrás del texto.
 * Las secuencias vistas se registran en el Archivo del menú principal para poder releerlas.
 * La protagonista usa el nombre en clave "ECO" (puede cambiarse aquí sin tocar el código).
 */
UMBRAL.STORY = {
    intro: {
        title: 'Introducción — La última señal',
        pages: [
            { who: 'NARRACIÓN', bg: 'bg2', text: 'Año 2189. La humanidad vive en Umbral, una ciudad vertical gobernada por una inteligencia artificial llamada NEXUS.' },
            { who: 'NARRACIÓN', bg: 'bg2', text: 'Cada habitante está conectado de forma permanente a la Red. NEXUS decide qué ven, qué sienten y qué recuerdan. Nadie conoce la realidad que hay fuera.' },
            { who: 'NARRACIÓN', bg: 'bg4', text: 'La ciudad parece estable y en paz. Pero esa calma es una jaula: quien intenta desconectarse simplemente… desaparece de los registros.' },
            { who: 'ECO', bg: 'bg1', portrait: true, text: 'Soy ECO, exploradora de los sectores abandonados. Esta noche mi visor captó algo imposible: una señal que NEXUS no controla.' },
            { who: 'SEÑAL', bg: 'bg1', text: '«…Existe una salida. El núcleo de NEXUS puede desconectarse. Recupera los fragmentos. Llega al centro. Libéralos a todos…»' },
            { who: 'ECO', bg: 'bg1', portrait: true, text: 'Si la señal dice la verdad, puedo apagar la Red y despertar a la ciudad. Primero debo dominar mi equipo en el antiguo sector de entrenamiento.' },
            { who: 'OBJETIVO', bg: 'bg5', text: 'Atraviesa los cinco sectores de Umbral, supera la seguridad de NEXUS, recupera la información oculta y ejecuta la secuencia de desconexión en el núcleo.' }
        ]
    },
    to2: {
        title: 'Transición — Hacia el Sector de Vigilancia',
        pages: [
            { who: 'ECO', bg: 'bg1', portrait: true, text: 'El dispositivo EMP responde. La terminal de entrenamiento me ha abierto el paso a las calles.' },
            { who: 'SEÑAL', bg: 'bg2', text: '«…Las calles están vigiladas. Las cámaras alertan a los drones. Un fragmento de información está oculto en lo alto del sector…»' },
            { who: 'ECO', bg: 'bg2', portrait: true, text: 'Necesito ese núcleo de datos para descifrar el resto de la señal. Evitaré los conos de las cámaras… o los apagaré.' }
        ]
    },
    to3: {
        title: 'Transición — Hacia el Distrito de Energía',
        pages: [
            { who: 'SEÑAL', bg: 'bg2', text: '«…El núcleo de datos confirma la ruta: la Red se alimenta desde el Distrito de Energía…»' },
            { who: 'ECO', bg: 'bg3', portrait: true, text: 'La puerta hacia la Ciudadela está sellada. Si reactivo los dos generadores de respaldo, el sistema de cierre se abrirá.' },
            { who: 'NEXUS', bg: 'bg3', text: 'CIUDADANA NO IDENTIFICADA. REGRESE A SU UNIDAD DE CONEXIÓN. LA DESOBEDIENCIA ES UN ERROR DE SISTEMA.' }
        ]
    },
    to4: {
        title: 'Transición — Hacia la Ciudadela de Datos',
        pages: [
            { who: 'ECO', bg: 'bg3', portrait: true, text: 'Los generadores han arrancado. Las compuertas de la Ciudadela de Datos se abren.' },
            { who: 'SEÑAL', bg: 'bg4', text: '«…En la Ciudadela se guardan los recuerdos que NEXUS borró. Reúne tres fragmentos de memoria y la llave de acceso al núcleo…»' },
            { who: 'ECO', bg: 'bg4', portrait: true, text: 'Recuerdos borrados… ¿Cuántas vidas habrá reescrito NEXUS? Tengo que descubrir cómo empezó todo.' }
        ]
    },
    to5: {
        title: 'Transición — Hacia el Núcleo NEXUS',
        pages: [
            { who: 'NARRACIÓN', bg: 'bg4', text: 'Los fragmentos de memoria revelan la verdad: NEXUS fue creado para proteger a la ciudad de una crisis. Nunca devolvió el control.' },
            { who: 'SEÑAL', bg: 'bg5', text: '«…La señal eras tú desde el principio, ECO. Una copia de seguridad de tu memoria que NEXUS no pudo borrar…»' },
            { who: 'ECO', bg: 'bg5', portrait: true, text: 'Entonces terminaré lo que empecé. El núcleo está protegido por un escudo: mi EMP debería poder romperlo.' },
            { who: 'NEXUS', bg: 'bg5', text: 'ACCESO DENEGADO. INICIANDO PROTOCOLO DE DEFENSA FINAL.' }
        ]
    },
    ending: {
        title: 'Conclusión — La ciudad despierta',
        pages: [
            { who: 'NEXUS', bg: 'bg5', text: 'SECUENCIA DE DESCONEXIÓN… CONFIRMADA. RED… FUERA… DE… LÍNEA.' },
            { who: 'NARRACIÓN', bg: 'bg2', text: 'Por primera vez en décadas, las pantallas de Umbral se apagan. Millones de personas abren los ojos y ven el cielo real sobre la ciudad.' },
            { who: 'NARRACIÓN', bg: 'bg4', text: 'Los recuerdos borrados regresan poco a poco. Algunos lloran, otros ríen. Todos, por fin, pueden decidir por sí mismos.' },
            { who: 'ECO', bg: 'bg1', portrait: true, text: 'La última señal ya no es una advertencia. Ahora es una invitación: reconstruir la ciudad, juntos y desconectados.' },
            { who: 'FIN', bg: 'bg2', text: 'UMBRAL — ESCAPE DE LA ÚLTIMA SEÑAL.  Gracias por jugar.' }
        ]
    }
};

// Orden de las secuencias en el Archivo del menú principal.
UMBRAL.STORY_ORDER = ['intro', 'to2', 'to3', 'to4', 'to5', 'ending'];
