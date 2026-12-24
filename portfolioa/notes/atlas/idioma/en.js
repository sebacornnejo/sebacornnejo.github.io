/* English texts. es.js holds the same structure. */
window.ATLAS = (() => {
const BARE = /^(Humboldt:|Northern Benguela|Southern Benguela|Pacific Patagonia|Labrador and|Iceland|Hawaii|Hudson Bay|Baffin Bay|Bass Strait|Monterey Bay|Ascension|Saint|Tristan|Trindade|South Georgia|Bermuda|Madeira|Cape Verde|Jan Mayen|Svalbard|French|American|Fiji|New Caledonia|Norfolk|Palau|Clipperton|Réunion|Christmas|Amsterdam|Macquarie|Mar de|Nazca|Rapa|Motu|Diego|Burdwood|Yaganes|Papah|Rose|Lord|Ningaloo|Murray)/;
/** Region name inside a sentence: "the North Sea", but "Madeira". */
const LOW = /^(Eastern|Western|Northern|Southern|Central|Polar|Subarctic|Subantarctic|West-central)\b/;
const the = (n) => (BARE.test(n) ? '' : 'the ') + (LOW.test(n) ? n[0].toLowerCase() + n.slice(1) : n);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const plural = (n) => n + (n === 1 ? ' month' : ' months');
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const BASIN = {'Atlántico Norte': 'North Atlantic', 'Atlántico Sur': 'South Atlantic', 'Austral': 'Southern Ocean', 'Mediterráneo': 'Mediterranean', 'Pacífico Norte': 'North Pacific', 'Pacífico Sur': 'South Pacific', 'Ártico': 'Arctic', 'Índico': 'Indian Ocean'};
return {
  lang: 'en', name: 'e', dec: '.', group: ',', groupFrom: 4,
  failed: 'The atlas data could not be loaded. Reload the page to try again.',
  vars: [
    {n: 'Temperature', u: '°C', d: 1, up: 'warmer', dn: 'colder', lo: 'cold', hi: 'warm', amp: 'temperature'},
    {n: 'Salinity', u: '', d: 1, up: 'saltier', dn: 'fresher', lo: 'low salinity', hi: 'high salinity', amp: 'salinity'},
    {n: 'Mean current', u: 'm/s', d: 2, up: 'faster current', dn: 'slower current', lo: 'slow current', hi: 'fast current', amp: 'current'},
    {n: 'Waves', u: 'm', d: 1, up: 'higher waves', dn: 'lower waves', lo: 'low waves', hi: 'high waves', amp: 'wave'},
    {n: 'Chlorophyll', u: 'mg/m³', d: 2, up: 'more chlorophyll', dn: 'less chlorophyll', lo: 'low chlorophyll', hi: 'high chlorophyll', amp: 'chlorophyll'},
    {n: 'Mixed layer', u: 'm', d: 0, up: 'deeper mixing', dn: 'shallower mixing', lo: 'shallow mixing', hi: 'deep mixing', amp: 'mixing'}],
  months: MON, letters: 'JFMAMJJASOND', year: 'Year', yearMean: 'Annual mean', yearLabel: 'Annual mean',
  cat: {margen: 'Margins and shelves', surgencia: 'Upwelling regions', mar: 'Marginal seas', isla: 'Islands and archipelagos', amp: 'Marine protected areas', polar: 'Polar regions', abierto: 'Open ocean'},
  cat1: {margen: 'Margin or shelf', surgencia: 'Upwelling region', mar: 'Marginal sea', isla: 'Island or archipelago', amp: 'Marine protected area', polar: 'Polar region', abierto: 'Open ocean'},
  basin: (b) => BASIN[b] || b, the, of: (n) => 'of ' + the(n), cap,
  before: (n) => the(n).slice(0, the(n).length - n.length).trim(),
  noData: 'no data',
  when: (t) => t < 0 ? 'in the annual mean' : 'in ' + MON[t],
  meta: (area, sst, hs, chl) => `${area} km² of sea. Averaged over the year, ${[sst, hs && 'waves of ' + hs, chl && 'chlorophyll of ' + chl].filter(Boolean).join(', ') || 'data are missing'}.`,
  noKin: 'No comparable regions',
  kinTitle: (cmp, weak, when) => weak ? `Least different ${cmp === 'estado' ? when : 'in their cycle'}` : cmp === 'estado' ? `Most alike ${when}` : 'They share its cycle',
  away: (km) => km ? `more than ${km} km away` : 'less than 250 km away',
  lag: (l) => l === 0 ? 'same calendar' : l <= 6 ? `its year runs ${plural(l)} later` : `its year runs ${plural(12 - l)} earlier`,
  changes: 'What changes there: ',
  swing: (v, d) => d === 0 ? `similar ${v.amp} range, with different timing or shape` : `${d > 0 ? 'wider' : 'narrower'} ${v.amp} range`,
  same: (v) => `almost the same ${v.n.toLowerCase()}`,
  none: 'No region is that far away. Try a shorter distance.',
  cannot: (l) => `This region lacks data on ${l.join(', ')} for this comparison. Sea ice or polar night is the usual reason.`,
  only: (l) => `Compared only on ${l.join(', ')}, the chosen variables.`,
  weak: 'Nothing is very much like it.',
  flat: 'The year changes little here, so the shift means little.',
  without: (l) => `Compared without ${l.join(' or ')}, because those data are missing here.`,
  few: (n) => `Small region: only ${n} cells of 0.25°.`,
  gaps: (l) => `Some months have no data: ${l.join(', ')}.`,
  eez: 'Its exclusive economic zone is used as an approximation.',
  logScale: 'logarithmic scale', cycleOf: (n) => 'Annual cycle: ' + n,
  versus: 'Region to compare with',
  shifted: (n, l) => `In ${the(n)} the cycle runs ${l <= 6 ? plural(l) + ' later' : plural(12 - l) + ' earlier'}. Its line is shifted so the shapes can be compared.`,
  scaleNote: (n) => 'All regions share the same scale, from the lowest to the highest value in the atlas.' + (n ? ` The months on the axis are those of ${the(n)}.` : ''),
  inMonth: (m) => 'in ' + MON[m],
  table: ['Variable', 'Region'],
  orbit: (n, rank, months) => [
    'Six variables do not fit well in one drawing. This plane sums them up in the two gradients that separate regions the most. Each dot is a region in its annual mean.',
    'As the months pass, the region moves and comes back almost to the same place. A wide line means a year of large changes; a small one, a sea that stays much the same.',
    !months ? `${cap(the(n))} has no month with all six variables, so it does not appear on the plane.` : months < 9 ? `${cap(the(n))} has only ${plural(months)} with all six variables. Its path is incomplete.` : `The orbit of ${the(n)} is ${rank > .75 ? 'among the widest' : rank < .25 ? 'among the smallest' : 'intermediate'}: larger than ${Math.round(rank * 100)}% of those with at least nine complete months.`],
  orbitNote: (a, b) => `Principal component analysis. The horizontal axis holds ${a}% of the variation and the vertical one, ${b}%. Lines break in months without data.`,
  lensHelp: 'Move the lens along the axis. The places that share that value stay lit on the map.',
  lensPar: (a, b, n) => `at a difference of ${a} to ${b} from ${the(n)}`,
  lensFam: 'in this stretch of the gradient', lensVar: (a, b) => `between ${a} and ${b}`,
  lens: (n, q, list, more) => `${n} ${n === 1 ? 'region' : 'regions'} ${q}${n ? ': ' + list + (more ? ` and ${more} more` : '') : ''}. `,
  absent: (n, here) => `${n === 1 ? 'One region does' : n + ' regions do'} not appear in this row for lack of data${here ? ', including ' + the(here) : ''}.`,
  lensOff: 'Remove the lens',
  orders: ['likeness', 'environmental families'],
  play: 'Play the year', stop: 'Stop',
  alike: 'alike', unlike: 'different', families: (k) => k + ' families',
  moved: (t, n) => `In ${MON[t]}, ${n} regions belong to a different family from that of their annual mean.`,
  ways: ['What do central Patagonia and the North Sea share?', 'The same year, six months apart: the Canary Islands and Nazca-Desventuradas', 'Neighbours that are not alike: the Black Sea and the Aegean', 'Which places are like Juan Fernández in August?', 'Regions that change family during the year'],
  factor: (x, n) => `a factor of ${x} in ${n}`, amount: (x, n) => `${x} in ${n}`,
  sigma: (l) => `In the linear part, one unit equals ${l}.`, sigmaCycle: (l) => `In the linear part, one unit equals ${l}.`,
  silhouette: (l) => `The separation between families is weak (silhouette index, from −1 to 1: ${l}). The ocean changes gradually: the limits between families help the eye, they are not natural borders.`,
  live: (n, when, first) => `${n}, ${when || 'seasonal cycle'}. ${first ? 'Least different: ' + first + '.' : 'No comparable regions.'}`
};
})();
