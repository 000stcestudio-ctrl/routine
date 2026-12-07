(() => {
  'use strict';

  const ROUTINE_DAYS = [
    {
      id: 'dia-1',
      dayNumber: 1,
      roman: 'I',
      slug: 'push',
      title: 'Push',
      subtitle: 'Pecho · Tríceps · Hombro Anterior y Lateral',
      quote: 'La disciplina esculpe lo que la excusa posterga.',
      type: 'training',
      heroImage: 'assets/focus-sculpture.png',
      accentLabel: 'EMPUJE',
      exercises: [
        {
          id: 'd1-press-inclinado-barra',
          canonicalKey: 'press-inclinado-barra',
          name: 'Press inclinado con barra',
          muscle: 'Pectoral superior',
          sets: 3,
          reps: '6–10',
          cue: 'Controla la bajada en 2–3s y empuja explosivo sin despegar escápulas.'
        },
        {
          id: 'd1-peck-fly',
          canonicalKey: 'peck-fly',
          name: 'Peck fly',
          muscle: 'Pectoral medio',
          sets: 2,
          reps: '10–12',
          cue: 'Aprieta 1 segundo en la contracción máxima manteniendo codos semiflexionados.'
        },
        {
          id: 'd1-triceps-polea-baja',
          canonicalKey: 'triceps-polea-baja',
          name: 'Extensión de tríceps en polea baja',
          muscle: 'Tríceps (cabeza larga)',
          sets: 3,
          reps: '8–10',
          cue: 'Estira completo detrás de la cabeza manteniendo los codos fijos.'
        },
        {
          id: 'd1-triceps-polea-normal',
          canonicalKey: 'triceps-polea-normal',
          name: 'Extensión de tríceps en polea normal',
          muscle: 'Tríceps lateral',
          sets: 3,
          reps: '8–10',
          cue: 'Codos pegados al torso; bloquea abajo con control sin balanceo.'
        },
        {
          id: 'd1-elevacion-lateral-polea',
          canonicalKey: 'extension-lateral-polea',
          name: 'Extensión lateral en polea',
          muscle: 'Deltoides lateral',
          sets: 3,
          reps: '10–12',
          cue: 'Lleva el brazo en diagonal hacia afuera guiando con el codo.'
        },
        {
          id: 'd1-press-militar-maquina',
          canonicalKey: 'press-militar-maquina',
          name: 'Press militar en máquina',
          muscle: 'Deltoides anterior',
          sets: 3,
          reps: '8–10',
          cue: 'Core firme contra el respaldo y recorrido completo controlado.'
        }
      ]
    },
    {
      id: 'dia-2',
      dayNumber: 2,
      roman: 'II',
      slug: 'espalda',
      title: 'Espalda',
      subtitle: 'Dorsales · Espalda Alta · Bíceps · Deltoides Posterior',
      quote: 'Construye una espalda que sostenga tu ambición.',
      type: 'training',
      heroImage: 'assets/sculpture-back.jpg',
      accentLabel: 'TRACCIÓN',
      exercises: [
        {
          id: 'd2-jalon-pecho',
          canonicalKey: 'jalon-pecho',
          name: 'Jalón al pecho',
          muscle: 'Dorsal ancho',
          sets: 3,
          reps: '8–10',
          cue: 'Deprime los hombros primero y lleva la barra hacia la parte alta del pecho.'
        },
        {
          id: 'd2-remo-gironda',
          canonicalKey: 'remo-gironda',
          name: 'Remo gironda',
          muscle: 'Espalda media',
          sets: 2,
          reps: '8–10',
          cue: 'Junta escápulas al final del tirón sin inclinarte demasiado atrás.'
        },
        {
          id: 'd2-remo-barra',
          canonicalKey: 'remo-barra',
          name: 'Remo con barra',
          muscle: 'Espalda completa',
          sets: 3,
          reps: '6–8',
          cue: 'Torso estable a ~45°; tira hacia la cadera baja manteniendo lumbar neutro.'
        },
        {
          id: 'd2-biceps-maquina-supino',
          canonicalKey: 'biceps-maquina-supino',
          name: 'Bíceps máquina supino',
          muscle: 'Bíceps braquial',
          sets: 3,
          reps: '8–10',
          cue: 'Agarre supino firme; baja lento sin soltar la tensión al final.'
        },
        {
          id: 'd2-curl-martillo',
          canonicalKey: 'curl-martillo',
          name: 'Curl martillo',
          muscle: 'Braquial y antebrazo',
          sets: 2,
          reps: '8–10',
          cue: 'Muñecas neutras y codos quietos junto a las costillas.'
        },
        {
          id: 'd2-peck-deck-invertido',
          canonicalKey: 'peck-deck-invertido',
          name: 'Peck deck invertido',
          muscle: 'Deltoides posterior',
          sets: 3,
          reps: '8–10',
          cue: 'Abre en arco amplio empujando hacia los lados, sin encoger trapecio.'
        }
      ]
    },
    {
      id: 'dia-3',
      dayNumber: 3,
      roman: 'III',
      slug: 'pierna-1',
      title: 'Pierna',
      subtitle: 'Cuádriceps · Cadena Posterior · Glúteo · Pantorrilla',
      quote: 'Ningún templo se sostiene sin cimientos de piedra.',
      type: 'training',
      heroImage: 'assets/bust-sunburst.png',
      accentLabel: 'TREN INFERIOR',
      exercises: [
        {
          id: 'd3-prensa-maquina',
          canonicalKey: 'prensa-maquina',
          name: 'Prensa en máquina',
          muscle: 'Cuádriceps y glúteo',
          sets: 3,
          reps: '6–8',
          cue: 'Baja profundo sin despegar el sacro y empuja sin bloquear rodillas.'
        },
        {
          id: 'd3-peso-muerto',
          canonicalKey: 'peso-muerto',
          name: 'Peso muerto',
          muscle: 'Cadena posterior',
          sets: 3,
          reps: '6–8',
          cue: 'Barra pegada a las tibias, espalda neutra y empuje potente desde el suelo.'
        },
        {
          id: 'd3-extension-cuadriceps',
          canonicalKey: 'extension-cuadriceps',
          name: 'Extensión de cuádriceps',
          muscle: 'Cuádriceps',
          sets: 3,
          reps: '10–12',
          cue: 'Pausa breve arriba en extensión máxima y descenso en 2 segundos.'
        },
        {
          id: 'd3-abductores-maquina',
          canonicalKey: 'abductores-maquina',
          name: 'Abductores máquina',
          muscle: 'Glúteo medio',
          sets: 3,
          reps: '8–10',
          cue: 'Controla el cierre y abre de forma firme sin rebotar.'
        },
        {
          id: 'd3-hip-thrust',
          canonicalKey: 'hip-thrust',
          name: 'Hip thrust',
          muscle: 'Glúteo mayor',
          sets: 2,
          reps: '8–10',
          cue: 'Mentón recogido, retroversión pélvica y pausa arriba.'
        },
        {
          id: 'd3-femoral-sentado',
          canonicalKey: 'femoral-sentado',
          name: 'Femoral sentado',
          muscle: 'Isquiotibiales',
          sets: 3,
          reps: '8–10',
          cue: 'Muslos bien sujetos y flexión completa controlando el retorno.'
        },
        {
          id: 'd3-pantorrilla',
          canonicalKey: 'pantorrilla',
          name: 'Pantorrilla',
          muscle: 'Gemelos y sóleo',
          sets: 3,
          reps: '8–10',
          cue: 'Pausa abajo en estiramiento profundo y subida completa.'
        }
      ]
    },
    {
      id: 'dia-4',
      dayNumber: 4,
      roman: 'IV',
      slug: 'descanso-1',
      title: 'Descanso',
      subtitle: 'Recuperación Activa · Movilidad · Sueño',
      quote: 'El músculo crece en el silencio entre batallas.',
      type: 'rest',
      heroImage: 'assets/bust-sunburst.png',
      accentLabel: 'RECUPERACIÓN',
      recoveryPillars: [
        {
          title: 'Sueño Reparador',
          detail: '7.5 a 9 horas de descanso profundo para consolidar la síntesis proteica.'
        },
        {
          title: 'Hidratación y Proteína',
          detail: 'Mantén tu ingesta diaria objetivo y 2.5–3.5 L de agua.'
        },
        {
          title: 'Caminata y Movilidad',
          detail: '20–30 min de caminata ligera + movilidad de cadera y cintura escapular.'
        }
      ],
      exercises: []
    },
    {
      id: 'dia-5',
      dayNumber: 5,
      roman: 'V',
      slug: 'torso',
      title: 'Torso',
      subtitle: 'Pecho · Espalda · Hombro · Brazos (Frecuencia 2)',
      quote: 'La constancia convierte el esfuerzo en forma.',
      type: 'training',
      heroImage: 'assets/sculpture-back.jpg',
      accentLabel: 'UPPER BODY',
      exercises: [
        {
          id: 'd5-press-inclinado-maquina',
          canonicalKey: 'press-inclinado-maquina',
          name: 'Press inclinado en máquina',
          muscle: 'Pectoral superior',
          sets: 3,
          reps: '8–10',
          cue: 'Alineación escapular firme; baja hasta estirar el pectoral por completo.'
        },
        {
          id: 'd5-peck-fly',
          canonicalKey: 'peck-fly',
          name: 'Peck fly',
          muscle: 'Pectoral medio',
          sets: 2,
          reps: '10–12',
          cue: 'Tensión continua; evita chocar las placas al volver.'
        },
        {
          id: 'd5-triceps-polea-baja',
          canonicalKey: 'triceps-polea-baja',
          name: 'Extensión de tríceps en polea baja',
          muscle: 'Tríceps (cabeza larga)',
          sets: 3,
          reps: '8–10',
          cue: 'Estiramiento profundo por encima de la cabeza sin arquear lumbar.'
        },
        {
          id: 'd5-triceps-polea-normal',
          canonicalKey: 'triceps-polea-normal',
          name: 'Extensión de tríceps en polea normal',
          muscle: 'Tríceps lateral',
          sets: 3,
          reps: '8–10',
          cue: 'Recorrido limpio con codos anclados al costado.'
        },
        {
          id: 'd5-elevacion-lateral-polea',
          canonicalKey: 'extension-lateral-polea',
          name: 'Extensión lateral en polea',
          muscle: 'Deltoides lateral',
          sets: 3,
          reps: '10–12',
          cue: 'Eleva con control hasta la altura del hombro.'
        },
        {
          id: 'd5-jalon-pecho',
          canonicalKey: 'jalon-pecho',
          name: 'Jalón al pecho',
          muscle: 'Dorsal ancho',
          sets: 3,
          reps: '8–10',
          cue: 'Codos hacia abajo y atrás, pecho abierto.'
        },
        {
          id: 'd5-remo-gironda-agarre-largo',
          canonicalKey: 'remo-gironda-agarre-largo',
          name: 'Remo gironda con agarre largo',
          muscle: 'Espalda alta y romboides',
          sets: 2,
          reps: '8–10',
          cue: 'Tira con barra ancha hacia la boca del estómago retrayendo escápulas.'
        },
        {
          id: 'd5-biceps-maquina-supino',
          canonicalKey: 'biceps-maquina-supino',
          name: 'Bíceps máquina supino',
          muscle: 'Bíceps braquial',
          sets: 3,
          reps: '8–10',
          cue: 'Contracción máxima arriba y excéntrica controlada.'
        },
        {
          id: 'd5-curl-martillo',
          canonicalKey: 'curl-martillo',
          name: 'Curl martillo',
          muscle: 'Braquial y antebrazo',
          sets: 2,
          reps: '8–10',
          cue: 'Sube sin balancear la cadera; controla la bajada.'
        },
        {
          id: 'd5-peck-deck-invertido',
          canonicalKey: 'peck-deck-invertido',
          name: 'Peck deck invertido',
          muscle: 'Deltoides posterior',
          sets: 3,
          reps: '8–10',
          cue: 'Hombros bajos y apertura horizontal constante.'
        }
      ]
    },
    {
      id: 'dia-6',
      dayNumber: 6,
      roman: 'VI',
      slug: 'pierna-2',
      title: 'Pierna',
      subtitle: 'Fuerza · Hipertrofia Tren Inferior (Frecuencia 2)',
      quote: 'Cada repetición pesada forja carácter.',
      type: 'training',
      heroImage: 'assets/focus-sculpture.png',
      accentLabel: 'TREN INFERIOR II',
      exercises: [
        {
          id: 'd6-prensa-maquina',
          canonicalKey: 'prensa-maquina',
          name: 'Prensa en máquina',
          muscle: 'Cuádriceps y glúteo',
          sets: 3,
          reps: '6–8',
          cue: 'Igual o supera tu marca del Día 3 manteniendo profundidad.'
        },
        {
          id: 'd6-peso-muerto',
          canonicalKey: 'peso-muerto',
          name: 'Peso muerto',
          muscle: 'Cadena posterior',
          sets: 3,
          reps: '6–8',
          cue: 'Tensión previa en la barra antes de despegar del suelo.'
        },
        {
          id: 'd6-extension-cuadriceps',
          canonicalKey: 'extension-cuadriceps',
          name: 'Extensión de cuádriceps',
          muscle: 'Cuádriceps',
          sets: 3,
          reps: '10–12',
          cue: 'Control total en el último tercio del descenso.'
        },
        {
          id: 'd6-abductores-maquina',
          canonicalKey: 'abductores-maquina',
          name: 'Abductores máquina',
          muscle: 'Glúteo medio',
          sets: 3,
          reps: '8–10',
          cue: 'Pausa breve en máxima apertura.'
        },
        {
          id: 'd6-hip-thrust',
          canonicalKey: 'hip-thrust',
          name: 'Hip thrust',
          muscle: 'Glúteo mayor',
          sets: 2,
          reps: '8–10',
          cue: 'Bloqueo firme arriba apretando glúteos.'
        },
        {
          id: 'd6-femoral-sentado',
          canonicalKey: 'femoral-sentado',
          name: 'Femoral sentado',
          muscle: 'Isquiotibiales',
          sets: 3,
          reps: '8–10',
          cue: 'Flexión explosiva y regreso lento.'
        },
        {
          id: 'd6-pantorrilla',
          canonicalKey: 'pantorrilla',
          name: 'Pantorrilla',
          muscle: 'Gemelos y sóleo',
          sets: 3,
          reps: '8–10',
          cue: 'Rango completo desde estiramiento profundo hasta punta.'
        }
      ]
    },
    {
      id: 'dia-7',
      dayNumber: 7,
      roman: 'VII',
      slug: 'descanso-2',
      title: 'Descanso',
      subtitle: 'Cierre de Semana · Revisión de Marcas · Preparación',
      quote: 'Vuelve mañana más fuerte que ayer.',
      type: 'rest',
      heroImage: 'assets/bust-sunburst.png',
      accentLabel: 'DESCANSO TOTAL',
      recoveryPillars: [
        {
          title: 'Revisión de Progresión',
          detail: 'Revisa tus marcas de la semana y decide en qué ejercicios subir 2.5 kg.'
        },
        {
          title: 'Desconexión Mental',
          detail: 'Descansa el sistema nervioso central antes de reiniciar el Día 1.'
        },
        {
          title: 'Respaldo Semanal',
          detail: 'Envía tu resumen semanal al canal de Telegram o exporta una copia local.'
        }
      ],
      exercises: []
    }
  ];

  window.OlympusGym = window.OlympusGym || {};
  window.OlympusGym.ROUTINE_DAYS = ROUTINE_DAYS;
})();
