/* Textos en español. La misma estructura está en en.js. */
window.ATLAS = (() => {
const EL = /^(Mar|Golfo|Canal|Estrecho|Margen|Giro|Archipiélago|Océano|Banco|Atolón|Frente)\b/, LA = /^(Plataforma|Corriente|Isla|Contracorriente|Divergencia|Piscina|Deriva|Zona|Convergencia|Surgencia|Bahía|Costa|Esquina|Fosa|Fractura)\b/;
/** Region name inside a sentence, with its article: "el mar del Norte", "las Azores". */
const the = (n) => {
  const low = n[0].toLowerCase() + n.slice(1);
  if (EL.test(n)) return 'el ' + low;
  if (LA.test(n)) return 'la ' + low;
  if (/^Islas\b/.test(n)) return 'las ' + low;
  if (/^(Giros|Cañones|Cayos)\b/.test(n)) return 'los ' + low;
  if (/^(Azores|Bermudas|Georgias)/.test(n)) return 'las ' + n;
  if (/^(Gran|Patagonia|Polinesia)\b/.test(n)) return 'la ' + n;
  if (/^(Ártico|Alto|Atlántico|Mediterráneo|Río|Parque)\b/.test(n)) return 'el ' + n;
  return n;
};
const of = (n) => ('de ' + the(n)).replace(/^de el /, 'del '), to = (n) => ('a ' + the(n)).replace(/^a el /, 'al ');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const meses = (n) => n + (n === 1 ? ' mes' : ' meses');
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
return {
  lang: 'es', name: 'n', dec: ',', group: '\u00a0', groupFrom: 5,
  failed: 'No se pudieron cargar los datos del atlas. Recarga la página para intentarlo de nuevo.',
  vars: [
    {n: 'Temperatura', u: '°C', d: 1, up: 'más cálida', dn: 'más fría', lo: 'fría', hi: 'cálida', amp: 'térmica'},
    {n: 'Salinidad', u: '', d: 1, up: 'más salada', dn: 'menos salada', lo: 'poco salada', hi: 'salada', amp: 'de salinidad'},
    {n: 'Corriente media', u: 'm/s', d: 2, up: 'corriente más rápida', dn: 'corriente más lenta', lo: 'corriente lenta', hi: 'corriente rápida', amp: 'de la corriente'},
    {n: 'Oleaje', u: 'm', d: 1, up: 'olas más altas', dn: 'olas más bajas', lo: 'olas bajas', hi: 'olas altas', amp: 'del oleaje'},
    {n: 'Clorofila', u: 'mg/m³', d: 2, up: 'más clorofila', dn: 'menos clorofila', lo: 'poca clorofila', hi: 'mucha clorofila', amp: 'de la clorofila'},
    {n: 'Capa de mezcla', u: 'm', d: 0, up: 'mezcla más profunda', dn: 'mezcla más somera', lo: 'mezcla somera', hi: 'mezcla profunda', amp: 'de la mezcla'}],
  months: MES, letters: 'EFMAMJJASOND', year: 'Año', yearMean: 'Promedio del año', yearLabel: 'Promedio anual',
  cat: {margen: 'Márgenes y plataformas', surgencia: 'Regiones de surgencia', mar: 'Mares marginales', isla: 'Islas y archipiélagos', amp: 'Áreas marinas protegidas', polar: 'Regiones polares', abierto: 'Océano abierto'},
  cat1: {margen: 'Margen o plataforma', surgencia: 'Región de surgencia', mar: 'Mar marginal', isla: 'Isla o archipiélago', amp: 'Área marina protegida', polar: 'Región polar', abierto: 'Océano abierto'},
  basin: (b) => b, the, of, cap,
  before: (n) => to(n).slice(0, to(n).length - n.length).trim(),       // "al", "a la"…
  noData: 'sin datos',
  when: (t) => t < 0 ? 'en el promedio anual' : 'en ' + MES[t],
  meta: (area, sst, hs, chl) => `${area} km² de mar. En el promedio del año, ${[sst, hs && 'olas de ' + hs, chl && 'clorofila de ' + chl].filter(Boolean).join(', ') || 'faltan datos'}.`,
  noKin: 'Sin regiones comparables',
  kinTitle: (cmp, weak, when) => weak ? `Las menos distintas ${cmp === 'estado' ? when : 'por su ciclo'}` : cmp === 'estado' ? `Se le parecen ${when}` : 'Comparten su ciclo',
  away: (km) => km ? `a más de ${km} km` : 'a menos de 250 km',
  lag: (l) => l === 0 ? 'mismo calendario' : l <= 6 ? `su año va ${meses(l)} después` : `su año va ${meses(12 - l)} antes`,
  changes: 'Qué cambia allí: ',
  swing: (v, d) => d === 0 ? `variación ${v.amp} de amplitud parecida, con otra época o forma` : `variación ${v.amp} ${d > 0 ? 'mayor' : 'menor'}`,
  same: (v) => `${v.n.toLowerCase()} casi igual`,
  none: 'Ninguna región queda tan lejos. Prueba con una distancia menor.',
  cannot: (l) => `Faltan datos de ${l.join(', ')} para comparar esta región así. Suele ocurrir con hielo o noche polar.`,
  only: (l) => `Comparada solo con ${l.join(', ')}, las variables elegidas.`,
  weak: 'Nada se le parece mucho.',
  flat: 'Aquí el año cambia poco, así que el desfase dice poco.',
  without: (l) => `Comparada sin ${l.join(' ni ')}, porque aquí faltan esos datos.`,
  few: (n) => `Región pequeña: solo ${n} celdas de 0,25°.`,
  gaps: (l) => `Con meses sin datos: ${l.join(', ')}.`,
  eez: 'Se usa su zona económica exclusiva como aproximación.',
  logScale: 'escala logarítmica', cycleOf: (n) => 'Ciclo anual: ' + n,
  versus: 'Región con la que se compara',
  shifted: (n, l) => `En ${the(n)} el ciclo ocurre ${l <= 6 ? meses(l) + ' después' : meses(12 - l) + ' antes'}. Su trazo está desplazado para comparar la forma.`,
  scaleNote: (n) => 'Todas las regiones usan la misma escala, de la más baja a la más alta del atlas.' + (n ? ` Los meses del eje son los ${of(n)}.` : ''),
  inMonth: (m) => 'en ' + MES[m],
  table: ['Variable', 'Región'],
  orbit: (n, rank, months) => [
    'Seis variables caben mal en un dibujo. Este plano las resume en los dos gradientes que más separan a las regiones. Cada punto es una región en su promedio anual.',
    'Con el paso de los meses la región se mueve y vuelve casi al mismo lugar. Un trazo amplio indica un año de grandes cambios; uno pequeño, un mar parecido todo el año.',
    !months ? `${cap(the(n))} no tiene ningún mes con las seis variables, así que no aparece en el plano.` : months < 9 ? `${cap(the(n))} solo tiene ${meses(months)} con las seis variables. Su recorrido queda incompleto.` : `La órbita ${of(n)} es ${rank > .75 ? 'de las más amplias' : rank < .25 ? 'de las más pequeñas' : 'intermedia'}: supera en tamaño al ${Math.round(rank * 100)} % de las que tienen al menos nueve meses completos.`],
  orbitNote: (a, b) => `Análisis de componentes principales. El eje horizontal reúne el ${a} % de la variación y el vertical, el ${b} %. Los trazos se interrumpen en los meses sin datos.`,
  lensHelp: 'Mueve la lente sobre el eje. En el mapa quedan encendidos los lugares que comparten ese valor.',
  lensPar: (a, b, n) => `a una diferencia de ${a} a ${b} respecto ${of(n)}`,
  lensFam: 'en este tramo del gradiente', lensVar: (a, b) => `entre ${a} y ${b}`,
  lens: (n, q, list, more) => `${n} ${n === 1 ? 'región' : 'regiones'} ${q}${n ? ': ' + list + (more ? ` y ${more} más` : '') : ''}. `,
  absent: (n, here) => `${n === 1 ? 'Una región no aparece' : n + ' regiones no aparecen'} en esta fila por falta de datos${here ? ', entre ellas ' + the(here) : ''}.`,
  lensOff: 'Quitar la lente',
  orders: ['parecido', 'familias ambientales'],
  play: 'Recorrer el año', stop: 'Detener',
  alike: 'parecida', unlike: 'distinta', families: (k) => k + ' familias',
  moved: (t, n) => `En ${MES[t]}, ${n} regiones están en una familia distinta de la de su promedio anual.`,
  ways: ['¿Qué comparten la Patagonia central y el mar del Norte?', 'El mismo año, a seis meses de distancia: Canarias y Nazca-Desventuradas', 'Vecinos que no se parecen: el mar Negro y el Egeo', '¿A quién se parece Juan Fernández en agosto?', 'Regiones que cambian de familia durante el año'],
  factor: (x, n) => `un factor ${x} en ${n}`, amount: (x, n) => `${x} en ${n}`,
  sigma: (l) => `En la parte lineal, una unidad equivale a ${l}.`, sigmaCycle: (l) => `En la parte lineal, una unidad equivale a ${l}.`,
  silhouette: (l) => `La separación entre familias es débil (índice de silueta, de −1 a 1: ${l}). El océano cambia de forma gradual: los límites entre familias son una ayuda para mirar, no fronteras naturales.`,
  live: (n, when, first) => `${n}, ${when || 'ciclo estacional'}. ${first ? 'La menos distinta: ' + first + '.' : 'Sin regiones comparables.'}`
};
})();
