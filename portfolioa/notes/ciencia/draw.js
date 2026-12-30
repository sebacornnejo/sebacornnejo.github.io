const svg=(v,d,c="")=>'<svg class="'+c+'" viewBox="'+v+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+d+'</svg>';
const mark='<img alt="" width="52" height="42" src="art/marca.svg">';
const burst=svg("0 0 36 36",'<path stroke-width="3.4" d="m18 2 1 32m-16-13 30-5M7 7l23 22M8 31 28 5M3 14l30 8M13 3l11 30M4 27l28-18M12 33l11-30"/>','burst');
const menuIcon=svg("0 0 28 19",'<path d="M1 4h26M1 14h26"/>');
const closeIcon=svg("0 0 26 26",'<path d="M4 4l18 18M22 4 4 22"/>');
const openBook=svg("0 0 26 22",'<path d="M13 5Q9 2 2 3v15q6-1 11 2 5-3 11-2V3q-7-1-11 2v15"/>');
const tick=svg("0 0 23 23",'<path d="m3 12 5.5 5.5L20 5"/>');
const add=svg("0 0 20 20",'<path d="M10 3v14M3 10h14"/>');
const line=svg("0 0 389 30",'<path stroke="none" fill="currentColor" d="M1 22Q16 16 85 10 203 -2 337 5C356 6 390 11 386 16Q385 18 375 16C261 5 106 12 22 25Q-4 30 1 22Z"/><path d="M34 25C134 13 306 7 369 21M80 16C190 4 303 5 358 8"/>','stroke');
const pictures=[
'<path d="M34 7a26 26 0 1 1-3 .4M24 8c-14 17-10 38 4 51M41 8C54 22 52 45 36 59M6 32q27 2 53-1M12 17q16 9 42-1M12 49q17-11 43-1M33 6q-2 29 0 53"/><path d="M9 31C17 3 54 4 58 27" opacity=".45" stroke-width="4"/>',
'<path d="M2 51c7-6 10 3 15 0s8 3 15 0 8 3 14 0 7 1 14 0M6 58q5-2 11 0t10 0m12 0q8-3 15 0M11 47 4 34l31 1 26-7-12 19M11 33l-1-14h12v15m-10-15-3-6 14 .3-1 5M16 13V6m-4 3h9M26 34v-9l26-1v6M39 24v9m-9-8v-8h16l1 6m-33 3h3M7 39c17 0 32 2 47-5"/><path d="M12 43q20 2 39-3" stroke-width="5" opacity=".55"/>',
'<path d="M5 45 3 30l11-8 11 9M8 29v17m10-3V33h-5v10M22 27l15-12 14 13M26 25v18m19-18v16m-13 1V30l7 .4v12M43 20l-.4-7h4l.4 11M2 48c23-10 48 1 60-4M4 56c6 3 11-4 16-1s10-2 17 0 14-4 22-1M7 12l5 2 4-5M51 10l4 2 5-5M54 40l1-11m-4 6q2-6 7-1m-1-5 4 5"/><path opacity=".43" stroke-width="4" d="m25 26 12-9 11 8"/>',
'<path d="m23 6 19-1m-16 1 1 19-18 28q-2 5 5 5l37-1q7 0 3-7L38 25V6M17 41q8-7 16-3t13 0M31 14h5m-5 6 4-.2m-4 6h4M23 46a2 2 0 1 0 1-1m15 5a3 3 0 1 0-1 1M50 17l7-6M9 15l8 5M7 28h6"/><path stroke-width="5" opacity=".4" d="M14 54l12-2m5 1h20"/>'
].map(d=>svg('0 0 64 64',d,'glyph'));
const sparkle=svg("0 0 30 38",'<path fill="currentColor" stroke="none" d="M15 0C16 15 17 17 30 19C17 20 16 23 15 38C13 22 12 20 0 19C13 17 14 16 15 0"/>');
const stars='<span class="twinkle" aria-hidden="true">'+sparkle+sparkle+sparkle+'</span>';
const curls=svg("0 0 140 32",'<path d="M2 14C23 12 29 1 33 5S27 20 43 15c20-7 27-15 26-8S57 23 81 14q46-17 28-4t28-1M22 24c18-5 16 4 33 1s22-5 33-1 19-2 27-3"/>','curls');

const water=svg('0 0 560 342',`
<g stroke-width="2">
<path fill="#073e2a" stroke="none" d="M219 267 340 167q21-3 31 20l48-66q17-11 25 2l31 36 48 69 19 50q-122-21-207 7Z"/>
<path fill="var(--lime)" stroke="none" d="M267 243q71-85 77-80l27 26-29-10-25 45 6-22Zm110-40 32-67 23-23 32 32-30-9-9 24-7-14Z"/>
<path d="m194 272 55-21q30-40 40-34l48-59q8-6 21 13l18 15m-21 16 65-90q9-14 24 9l51 69 44 41m-140-87 11 1 5 9 14-24 16 7 14-2m-154 64 18 1 11-16 6 2"/>
<path d="M78 278C130 238 214 255 276 272S395 263 462 274 522 271 536 273" stroke="var(--green)" stroke-width="12"/>
<path d="M12 261c45 2 45-13 62-10s-9 12 4 12 33-18 40-8-4 10 12 8 30-9 52-7q63 9 106 4m-235 30c104-12 167 9 233 0m-218 15 88 3m70-4 123-7"/>
<path d="M435 173c-83 26 74 26-18 48s29 31-133 42" stroke="var(--green)" stroke-width="6"/>
<path d="M427 171c-79 29 81 22-13 47s25 24-132 43" />
<path d="M297 242v-23l14-11 14 11v16m-18 5v-13h5l1 11m15-8v-15l9-6 8 5v13m12-4v-20m-10 6q7-24 16-6"/><path transform="translate(0 26)" d="M226 234l-48-.2-13-10 68-3ZM186 221l2-10 15-3 6 13m0-1-3-34 11 4-11 4"/>
<g class="node n0"><path fill="var(--pink)" stroke="none" d="M65 90C51 17 146 5 156 81c6 53-86 72-91 9"/><path d="M59 87c-7-73 104-74 105-8s-103 80-105 5M45 31l9 10M100 9l2 12m67 11 9-12m0 65 20-4M31 83l11-2m16 48-12 15m55 2-3 19m56-40 14 15"/></g>
<g class="node n1"><path stroke="var(--green)" d="M61 220c-36-38 28-26 7-61m41 67q-15-12 8-28t5-32m23 49q-1-14 15-22t7-32M56 164l10-9 11 6m35 13 8-12 12 7m24 1 9-13 10 5"/></g>
<g class="node n2"><path d="M237 79c19-33 52-16 57-24 14-27 51-33 51-15 22-32 49-15 36-1 28-10 41 11 15 21C374 71 309 65 263 81"/>
<path stroke="var(--green)" d="m316 88-8 16m27-24-17 41m33-32-15 36m35-46-9 26m25-24-9 22"/></g>
<g class="node n3"><path d="M476 220q-30 44-94 52t-99 13m20-12-24 12 19 7" stroke="var(--lime)" stroke-dasharray="6 6"/></g>
<path class="drift" stroke-dasharray="4 9" d="M174 106Q217 74 263 44m-20-1 20 1-9 16"/>
</g>`,'cycleArt');
