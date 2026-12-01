/**
 * Datos de referencia históricos curados para cubrir periodos que las APIs modernas
 * no suelen modelar como presidencias colombianas. Fechas aproximadas cuando las
 * fuentes no ofrecen un único día de inicio/fin. No pretende ser una nómina exhaustiva
 * de todos los gobernadores provinciales ni de todos los miembros de juntas locales.
 */
const colonial = [
  ["Gonzalo Jiménez de Quesada", "1538", "1539", "Conquistador y autoridad inicial de Santafé", "Gobernador / fundador de Santafé", "Gobierno colonial temprano"],
  ["Hernán Pérez de Quesada", "1541", "1543", "Gobernador interino del Nuevo Reino de Granada", "Gobernador", "Gobierno colonial temprano"],
  ["Alonso Luis Fernández de Lugo", "1542", "1544", "Gobernador del Nuevo Reino de Granada", "Gobernador", "Gobierno colonial temprano"],
  ["Miguel Díez de Armendáriz", "1547", "1550", "Juez de residencia y autoridad de la Corona", "Oidor / autoridad real", "Real Audiencia"],
  ["Andrés Díaz Venero de Leyva", "1564", "1574", "Primer presidente estable de la Real Audiencia de Santafé", "Presidente de la Real Audiencia", "Real Audiencia"],
  ["Francisco Guillén Chaparro", "1583", "1585", "Presidente de la Real Audiencia", "Presidente de la Real Audiencia", "Real Audiencia"],
  ["Antonio González", "1590", "1597", "Presidente de la Real Audiencia de Santafé", "Presidente de la Real Audiencia", "Real Audiencia"],
  ["Juan de Borja y Armendia", "1605", "1628", "Presidente de la Real Audiencia", "Presidente de la Real Audiencia", "Real Audiencia"],
  ["Sancho Girón", "1630", "1637", "Presidente de la Real Audiencia", "Presidente de la Real Audiencia", "Real Audiencia"],
  ["Dionisio Pérez Manrique", "1654", "1659", "Presidente de la Real Audiencia", "Presidente de la Real Audiencia", "Real Audiencia"],
  ["Diego de Egües y Beaumont", "1662", "1664", "Presidente de la Real Audiencia", "Presidente de la Real Audiencia", "Real Audiencia"],
  ["Francisco Castillo de la Concha", "1691", "1698", "Presidente de la Real Audiencia", "Presidente de la Real Audiencia", "Real Audiencia"],
  ["Antonio de la Pedrosa y Guerrero", "1717", "1719", "Organizó el restablecimiento del virreinato; ejerció como gobernador y capitán general", "Gobernador / presidente interino", "Virreinato de Nueva Granada"],
  ["Jorge de Villalonga", "1719", "1724", "Primer virrey del primer establecimiento del virreinato", "Virrey", "Virreinato de Nueva Granada"],
  ["Sebastián de Eslava", "1740", "1749", "Virrey durante el sitio de Cartagena de Indias", "Virrey", "Virreinato de Nueva Granada"],
  ["José Alfonso Pizarro", "1749", "1753", "Virrey de Nueva Granada", "Virrey", "Virreinato de Nueva Granada"],
  ["José Solís Folch de Cardona", "1753", "1761", "Virrey de Nueva Granada", "Virrey", "Virreinato de Nueva Granada"],
  ["Pedro Messía de la Cerda", "1761", "1773", "Virrey de Nueva Granada", "Virrey", "Virreinato de Nueva Granada"],
  ["Manuel Guirior", "1773", "1776", "Virrey de Nueva Granada", "Virrey", "Virreinato de Nueva Granada"],
  ["Manuel Antonio Flórez", "1776", "1782", "Virrey de Nueva Granada", "Virrey", "Virreinato de Nueva Granada"],
  ["Juan de Torrezar Díaz Pimienta", "1782", "1782", "Virrey; falleció poco después de asumir", "Virrey", "Virreinato de Nueva Granada"],
  ["Antonio Caballero y Góngora", "1782", "1789", "Virrey y arzobispo de Bogotá", "Virrey", "Virreinato de Nueva Granada"],
  ["José de Ezpeleta", "1789", "1797", "Virrey de Nueva Granada", "Virrey", "Virreinato de Nueva Granada"],
  ["Pedro Mendinueta", "1797", "1803", "Virrey de Nueva Granada", "Virrey", "Virreinato de Nueva Granada"],
  ["Antonio Amar y Borbón", "1803", "1810", "Último virrey que ejerció el poder en Santafé durante la crisis de 1810", "Virrey", "Virreinato de Nueva Granada"],
  ["Benito Pérez Brito", "1812", "1813", "Virrey de Nueva Granada durante la Reconquista, con sede en Panamá", "Virrey", "Reconquista española"],
  ["Francisco Montalvo y Ambulodi", "1813", "1818", "Virrey con sede en Cartagena durante la reconquista", "Virrey", "Reconquista española"],
  ["Juan de Sámano", "1818", "1819", "Último virrey del régimen español en Nueva Granada", "Virrey", "Reconquista española"],
];

const independence = [
  ["José Miguel Pey", "1810-07-25", "1811-04-01", "Vicepresidente de la Junta Suprema de Santafé y encargado del ejecutivo", "Encargado / junta", "Independencia y juntas"],
  ["Jorge Tadeo Lozano", "1811-04-01", "1811-09-19", "Presidente de Cundinamarca", "Presidente provincial", "Patria Boba"],
  ["Antonio Nariño", "1811-09-19", "1813-08-29", "Presidente de Cundinamarca", "Presidente provincial", "Patria Boba"],
  ["Camilo Torres Tenorio", "1815-11-15", "1816-03-22", "Presidente de las Provincias Unidas de la Nueva Granada", "Presidente federal", "Provincias Unidas"],
  ["José Fernández Madrid", "1816-03-22", "1816-06-22", "Presidente de las Provincias Unidas; gobierno en retirada", "Presidente federal", "Reconquista española"],
  ["Custodio García Rovira", "1816-06-22", "1816-07-05", "Presidente de las Provincias Unidas", "Presidente federal", "Reconquista española"],
  ["Fernando Serrano Uribe", "1816-07-05", "1816-09-16", "Presidente de las Provincias Unidas", "Presidente federal", "Reconquista española"],
];

const granColombia = [
  ["Simón Bolívar", "1819-12-17", "1830-05-04", "Presidente de la República de Colombia (Gran Colombia); ejerció también poderes extraordinarios desde 1828", "Presidente", "Gran Colombia"],
  ["Francisco de Paula Santander", "1819-12-17", "1827-11-27", "Vicepresidente y encargado del ejecutivo en Bogotá durante ausencias de Bolívar; su ejercicio efectivo fue especialmente importante desde 1821", "Vicepresidente / encargado", "Gran Colombia"],
  ["Juan Germán Roscio", "1819-12-17", "1821-03-10", "Vicepresidente de Venezuela en la estructura provisional de la Gran Colombia", "Vicepresidente departamental", "Gran Colombia"],
  ["Carlos Soublette", "1820", "1821", "Vicepresidente encargado del departamento de Venezuela", "Vicepresidente departamental", "Gran Colombia"],
  ["Domingo Caycedo", "1830-03-03", "1830-09-04", "Presidente del Consejo de Estado y encargado del ejecutivo en distintos intervalos", "Encargado", "Gran Colombia"],
  ["Joaquín Mosquera", "1830-06-13", "1830-09-04", "Presidente de la Gran Colombia", "Presidente", "Gran Colombia"],
  ["Rafael Urdaneta", "1830-09-05", "1831-04-30", "Asumió el poder como jefe del gobierno de facto tras la crisis de 1830", "Jefe de facto", "Disolución de la Gran Colombia"],
  ["José María Obando", "1831-11-23", "1832-03-10", "Vicepresidente encargado del ejecutivo durante la transición", "Vicepresidente / encargado", "Transición republicana"],
];

const all = [...colonial, ...independence, ...granColombia];
const iso = (v) => /^\d{4}$/.test(v) ? `${v}-01-01` : v;

export function getCuratedHistoricalLeaders() {
  return all.map(([name, start, end, summary, roleLabel, era], i) => ({
    id: `hist-${i + 1}`,
    sourceId: `curated-${i + 1}`,
    source: "historical-curated",
    roleType: era.includes("Colonial") || era.includes("Real Audiencia") || era.includes("Virreinato") || era.includes("Reconquista") ? "colonial" : "historical",
    roleLabel,
    name,
    aliases: [],
    territory: era.includes("Virreinato") || era.includes("Real Audiencia") || era.includes("Colonial") ? "Nuevo Reino de Granada / Nueva Granada" : "Nueva Granada / Gran Colombia",
    periodStart: iso(start),
    periodEnd: iso(end),
    party: "No aplica / no registrado",
    image: null,
    summary,
    era,
    wikiTitle: name.replace(/\s+/g, "_"),
    dataQuality: "Registro histórico curado; verificar fechas y denominación del cargo en fuentes citadas",
  }));
}
