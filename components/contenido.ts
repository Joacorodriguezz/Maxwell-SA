/** Contenido tomado de la presentación oficial de Maxwell S.A. (2017). Pendiente de actualización. */
export const ETAPAS = [
  { nombre: 'Ingeniería conceptual', texto: 'Atendemos la necesidad desde el inicio. Definimos qué tiene que hacer la instalación y comparamos caminos antes de comprometer inversión.', entrega: ['Diagramas de bloques', 'Memoria descriptiva', 'Informes de situación y alternativas'] },
  { nombre: 'Ingeniería básica', texto: 'La idea se convierte en un sistema: equipos, líneas, caudales y potencias. Con esta etapa ya se puede licitar.', entrega: ['PFD y P&ID', 'Cálculos hidráulicos y térmicos', 'Especificaciones técnicas y pliego licitatorio'] },
  { nombre: 'Ingeniería de detalle', texto: 'Cada caño, cable y fundación queda calculado, acotado y listo para construir.', entrega: ['Planos generales y de detalle', 'Isométricos y memorias de cálculo', 'Planillas de cómputo y presupuesto'] },
  { nombre: 'Obra', texto: 'Ingeniería y obra trabajan juntas. Seguimos la ejecución y registramos lo que realmente se construyó.', entrega: ['Gestión y administración de proyectos', 'Planos de montaje', 'Documentación conforme a obra'] },
  { nombre: 'Puesta en marcha', texto: 'Probamos cada sistema y acompañamos el arranque, hasta que la instalación queda en manos de quienes la van a operar.', entrega: ['Precomisionado y comisionado', 'Puesta en marcha', 'Capacitación de usuarios y de mantenimiento'] },
];

export type Dep = { id: string; nombre: string; texto: string; items: string[] };
export const DEPARTAMENTOS: Dep[] = [
  { id: 'procesos', nombre: 'Procesos', texto: 'Qué entra, qué sale y qué tiene que pasar en el medio.',
    items: ['Diagramas de bloques, PFD y P&ID', 'Cálculo hidráulico de cañerías', 'Cálculo hidráulico de bombas', 'Diseño térmico de intercambiadores de casco y tubo', 'Diseño térmico de aeroenfriadores', 'Diseño de separadores', 'Cálculo y verificación de sistemas contra incendio', 'Válvulas de alivio y de presión y vacío', 'Aire de instrumentos: consumo, pulmón, regulación y compresión'] },
  { id: 'mecanica', nombre: 'Mecánica y cañerías', texto: 'Equipos, recipientes y líneas que trabajan bajo presión, temperatura y años de uso.',
    items: ['Análisis de esfuerzos y tensiones en cañerías (Pipe Stress Analysis)', 'Sistemas de cañerías para cualquier fin', 'Estaciones de bombeo y sentinas', 'Selección de equipos de bombeo', 'Selección de equipos y válvulas', 'Recipientes a presión según ASME', 'Tanques de almacenaje según API 650', 'Especificaciones técnicas de materiales y equipos', 'Precomisionado y comisionado'] },
  { id: 'civil', nombre: 'Estructuras y civil', texto: 'Lo que sostiene todo lo demás, arriba y abajo del suelo.',
    items: ['Estructuras de hormigón armado y metálicas', 'Fundaciones directas e indirectas', 'Obras de arte de hormigón armado', 'Estaciones de bombeo enterradas', 'Edificios para cualquier fin', 'Especificaciones técnicas'] },
  { id: 'instrumentacion', nombre: 'Instrumentación', texto: 'La planta medida, controlada y visible desde la sala de control.',
    items: ['Diagramas de lazo', 'Diagramas de proceso', 'Diagramas de conexionado', 'Planos de detalle de montaje', 'Arquitectura de control', 'Especificaciones técnicas de instrumentos y equipos', 'Programación de PLC', 'Precomisionado, comisionado y puesta en marcha', 'Capacitación de usuarios y de mantenimiento'] },
  { id: 'saneamiento', nombre: 'Saneamiento, agua potable y cloacas', texto: 'Redes, bombeo y tratamiento, para una planta o para una ciudad.',
    items: ['Redes de agua potable y cloacas', 'Planialtimetrías', 'Desarrollo de nudos de conexión', 'Piezas especiales de acero según AWWA M11', 'Estaciones de bombeo, cámaras de válvulas y de medición', 'Especificaciones técnicas de materiales y equipos'] },
  { id: 'electricidad', nombre: 'Electricidad', texto: 'De la línea de media tensión al último tablero.',
    items: ['Diagramas funcionales y trifilares', 'Diagramas unifilares', 'Estudios de cortocircuito', 'Análisis de flujo de carga', 'Memorias de cálculo de luminotecnia', 'Memorias de cálculo de potencia', 'Diagramas de conexionado', 'Especificaciones técnicas de materiales y equipos', 'Precomisionado, comisionado y puesta en marcha', 'Capacitación de usuarios y de mantenimiento'] },
];

export const DESTACADOS: { titulo: string; dato: string; texto: string; cliente: string; escena: 'anillo' | 'vapor' | 'luz' | 'tanques' }[] = [
  { titulo: 'Anillo de media tensión en Punta Indio', dato: '6 km', texto: 'Construcción de un anillo en el sector urbano, con alimentadores nuevos y posibilidad de doble alimentación para más de 300 domicilios.', cliente: 'Cooperativa Eléctrica de Punta Indio', escena: 'anillo' },
  { titulo: 'Línea de vapor entre caldera y turbina', dato: '10 t/h', texto: 'Ingeniería de detalle de una línea nueva, a 15 bar, para la planta de La Escondida, Chaco.', cliente: 'Indunor S.A.', escena: 'vapor' },
  { titulo: 'Relevamiento lumínico del Complejo Industrial Lubricantes', dato: '450 documentos', texto: 'Relevamiento y verificación de los niveles de iluminación en todo el Complejo Industrial Lubricantes y Especialidades.', cliente: 'YPF S.A.', escena: 'luz' },
  { titulo: 'Instrumentación de la planta de asfalto', dato: '49 tanques', texto: 'Instrumentación de los tanques de la planta de asfalto del C.I.L.E., en Refinería La Plata.', cliente: 'Tisico S.A.', escena: 'tanques' },
];
