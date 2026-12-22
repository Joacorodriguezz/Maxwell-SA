/** Contenido tomado de la presentación oficial de Maxwell S.A. (2017). Pendiente de actualización. */
export const ETAPAS = [
  { nombre: 'Ingeniería conceptual', texto: 'Atendemos la necesidad desde el inicio. Definimos qué tiene que hacer la instalación y comparamos caminos antes de comprometer inversión.', entrega: ['Diagramas de bloques', 'Memoria descriptiva', 'Informes de situación y alternativas'] },
  { nombre: 'Ingeniería básica', texto: 'La idea se convierte en un sistema: equipos, líneas, caudales y potencias. Con esta etapa ya se puede licitar.', entrega: ['PFD y P&ID', 'Cálculos hidráulicos y térmicos', 'Especificaciones técnicas y pliego licitatorio'] },
  { nombre: 'Ingeniería de detalle', texto: 'Cada caño, cable y fundación queda calculado, acotado y listo para construir.', entrega: ['Planos generales y de detalle', 'Isométricos y memorias de cálculo', 'Planillas de cómputo y presupuesto'] },
  { nombre: 'Obra', texto: 'Ingeniería y obra trabajan juntas. Seguimos la ejecución y registramos lo que realmente se construyó.', entrega: ['Gestión y administración de proyectos', 'Planos de montaje', 'Documentación conforme a obra'] },
  { nombre: 'Puesta en marcha', texto: 'Probamos cada sistema y acompañamos el arranque, hasta que la instalación queda en manos de quienes la van a operar.', entrega: ['Precomisionado y comisionado', 'Puesta en marcha', 'Capacitación de usuarios y de mantenimiento'] },
];

export type Dep = { id: string; nombre: string; texto: string; caja: [number, number, number]; items: string[] };
export const DEPARTAMENTOS: Dep[] = [
  { id: 'procesos', nombre: 'Procesos', texto: 'Qué entra, qué sale y qué tiene que pasar en el medio.', caja: [385, 85, 490],
    items: ['Diagramas de bloques, PFD y P&ID', 'Cálculo hidráulico de cañerías', 'Cálculo hidráulico de bombas', 'Diseño térmico de intercambiadores de casco y tubo', 'Diseño térmico de aeroenfriadores', 'Diseño de separadores', 'Cálculo y verificación de sistemas contra incendio', 'Válvulas de alivio y de presión y vacío', 'Aire de instrumentos: consumo, pulmón, regulación y compresión'] },
  { id: 'mecanica', nombre: 'Mecánica y cañerías', texto: 'Equipos, recipientes y líneas que trabajan bajo presión, temperatura y años de uso.', caja: [40, 330, 400],
    items: ['Análisis de esfuerzos y tensiones en cañerías (Pipe Stress Analysis)', 'Sistemas de cañerías para cualquier fin', 'Estaciones de bombeo y sentinas', 'Selección de equipos de bombeo', 'Selección de equipos y válvulas', 'Recipientes a presión según ASME', 'Tanques de almacenaje según API 650', 'Especificaciones técnicas de materiales y equipos', 'Precomisionado y comisionado'] },
  { id: 'civil', nombre: 'Estructuras y civil', texto: 'Lo que sostiene todo lo demás, arriba y abajo del suelo.', caja: [785, 265, 375],
    items: ['Estructuras de hormigón armado y metálicas', 'Fundaciones directas e indirectas', 'Obras de arte de hormigón armado', 'Estaciones de bombeo enterradas', 'Edificios para cualquier fin', 'Especificaciones técnicas'] },
  { id: 'instrumentacion', nombre: 'Instrumentación', texto: 'La planta medida, controlada y visible desde la sala de control.', caja: [1125, 385, 250],
    items: ['Diagramas de lazo', 'Diagramas de proceso', 'Diagramas de conexionado', 'Planos de detalle de montaje', 'Arquitectura de control', 'Especificaciones técnicas de instrumentos y equipos', 'Programación de PLC', 'Precomisionado, comisionado y puesta en marcha', 'Capacitación de usuarios y de mantenimiento'] },
  { id: 'saneamiento', nombre: 'Saneamiento, agua potable y cloacas', texto: 'Redes, bombeo y tratamiento, para una planta o para una ciudad.', caja: [1340, 385, 270],
    items: ['Redes de agua potable y cloacas', 'Planialtimetrías', 'Desarrollo de nudos de conexión', 'Piezas especiales de acero según AWWA M11', 'Estaciones de bombeo, cámaras de válvulas y de medición', 'Especificaciones técnicas de materiales y equipos'] },
  { id: 'electricidad', nombre: 'Electricidad', texto: 'De la línea de media tensión al último tablero.', caja: [1545, 185, 430],
    items: ['Diagramas funcionales y trifilares', 'Diagramas unifilares', 'Estudios de cortocircuito', 'Análisis de flujo de carga', 'Memorias de cálculo de luminotecnia', 'Memorias de cálculo de potencia', 'Diagramas de conexionado', 'Especificaciones técnicas de materiales y equipos', 'Precomisionado, comisionado y puesta en marcha', 'Capacitación de usuarios y de mantenimiento'] },
];

export const DESTACADOS: { titulo: string; dato: string; texto: string; cliente: string; escena: 'anillo' | 'vapor' | 'luz' | 'tanques' }[] = [
  { titulo: 'Anillo de media tensión en Punta Indio', dato: '6 km', texto: 'Construcción de un anillo en el sector urbano, con alimentadores nuevos y posibilidad de doble alimentación para más de 300 domicilios.', cliente: 'Cooperativa Eléctrica de Punta Indio', escena: 'anillo' },
  { titulo: 'Línea de vapor entre caldera y turbina', dato: '10 t/h', texto: 'Ingeniería de detalle de una línea nueva, a 15 bar, para la planta de La Escondida, Chaco.', cliente: 'Indunor S.A.', escena: 'vapor' },
  { titulo: 'Relevamiento lumínico del Complejo Industrial Lubricantes', dato: '450 documentos', texto: 'Relevamiento y verificación de los niveles de iluminación en todo el Complejo Industrial Lubricantes y Especialidades.', cliente: 'YPF S.A.', escena: 'luz' },
  { titulo: 'Instrumentación de la planta de asfalto', dato: '49 tanques', texto: 'Instrumentación de los tanques de la planta de asfalto del C.I.L.E., en Refinería La Plata.', cliente: 'Tisico S.A.', escena: 'tanques' },
];

export const RUBROS = ['Electricidad', 'Cañerías y procesos', 'Instrumentación', 'Agua y efluentes', 'Civil'] as const;
export type Trabajo = [rubro: (typeof RUBROS)[number], titulo: string, lugar: string, cliente: string];
export const TRABAJOS: Trabajo[] = [
  ['Electricidad', 'Nueva Subestación 2 (33/0,4 kV), proyecto FAME', 'Terminal San Lorenzo', 'YPF S.A.'],
  ['Electricidad', 'Adecuación del sistema eléctrico de 33 kV', 'Planta de GLP San Lorenzo', 'YPF S.A.'],
  ['Electricidad', 'Adecuación de la red eléctrica de 13,2 kV', 'Terminal Dock Sud', 'YPF S.A.'],
  ['Electricidad', 'Nuevos alimentadores en 13,2 kV', 'Petroquímica La Plata', 'Tisico S.A.'],
  ['Electricidad', 'Anillo 3: vínculo entre tres subestaciones en 13,8 kV', 'Refinería La Plata', 'Deca Electromecánica'],
  ['Electricidad', 'Adecuación de las Subestaciones 1 y 21, con conforme a obra', 'Refinería La Plata', 'Deca Electromecánica'],
  ['Electricidad', 'Básica extendida y pliego para instalación en 6600 V', 'Planta Ensenada', 'Petroken S.A.'],
  ['Electricidad', 'Nueva sala de UPS para la planta de Coke A', 'Refinería La Plata', 'Flowserve S.A.'],
  ['Electricidad', 'Adecuación de la iluminación', 'Tres estaciones reductoras de presión', 'BAGSA'],
  ['Electricidad', 'Conforme a obra de la nueva Central Térmica Olavarría', 'Olavarría', 'Ronza Ingeniería S.A.'],
  ['Cañerías y procesos', 'Cambio de línea de gasoil de 16" y 2 km', 'Refinería y Cabecera La Plata', 'Tisea S.A.'],
  ['Cañerías y procesos', 'Repotenciación del oleoducto Puesto Hernández – Luján de Cuyo', 'Neuquén y Mendoza', 'YPF S.A.'],
  ['Cañerías y procesos', 'Cuadro regulador en el gasoducto troncal norte de TGN', 'Tramo 91', 'Gelvez S.R.L.'],
  ['Cañerías y procesos', 'Mejora de la operación del tope de la columna DA101', 'Vacío Lubricantes', 'YPF S.A.'],
  ['Cañerías y procesos', 'Playa de descarga y envío de aceite, proyecto PUMA', 'Ricardo Rojas, Buenos Aires', 'Ford Motors Co.'],
  ['Cañerías y procesos', 'Nueva Planta de Asfalto Modificado', 'Refinería La Plata', 'YPF S.A.'],
  ['Instrumentación', 'Controladores de presión, nivel y temperatura', 'Unidad 2400 de PAO', 'YPF S.A.'],
  ['Instrumentación', 'Aumento de la capacidad de despacho, con dos bombas de 75 HP', 'Terminal Dock Sud', 'Sicem S.R.L.'],
  ['Instrumentación', 'Sistema visual para la mesa de optimización energética', 'Centrales de Generación I y II', 'YPF S.A.'],
  ['Agua y efluentes', 'Canal y planta de tratamiento de efluentes líquidos', 'La Escondida, Chaco', 'Indunor S.A.'],
  ['Agua y efluentes', 'Bombeo automático con dos bombas de 25 HP en planta de efluentes', 'Complejo Industrial Ensenada', 'YPF S.A.'],
  ['Agua y efluentes', 'Nueva pileta API 14: básica, detalle e instrumentación', 'Refinería La Plata', 'YPF S.A.'],
  ['Civil', 'Nuevo Almacén 1', 'Refinería La Plata', 'Trexcin Construcciones S.A.'],
  ['Civil', 'Ampliación del edificio de Compras y Contrataciones', 'Refinería La Plata', 'Ingeniería y Construcciones Alsina S.A.'],
  ['Civil', 'Traslado y bunkerizado de la sala de control', 'Unidad HTP', 'YPF S.A.'],
  ['Civil', 'Nuevo vestuario de la Unidad Topping C', 'Refinería La Plata', 'ICYM S.A.'],
];
