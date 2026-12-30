'use strict';
const $=id=>document.getElementById(id);
let en=new URLSearchParams(location.search).get('lang')==='en';
const t=(es,eng)=>en?eng:es;
const lang=()=>en?'en':'es';
const num=n=>String(n).replace('.',t(',','.'));
const keys=['hilo','memoria','hora','medir','bahia','datos','asamblea','cultura'];
const micro=i=>'<span class="micro">0'+(i+1)+'<i>/</i>'+chapters()[i]+'</span>';
const title=()=>t('¿De quién es la ciencia?','Who owns science?');
const offline=()=>call('html',t('Descargar el ensayo (HTML)','Download the essay (HTML)'));
const pdfURL=()=>t('manifiesto.pdf','manifesto.pdf');
const pdfLink=()=>`<a class="start" href="${pdfURL()}" download="${t('manifiesto','manifesto')}.pdf">${t('Descargar el manifiesto (PDF)','Download the manifesto (PDF)')}</a>`;
const logo=()=>'<a class="brand" href="#portada">'+mark+t('Notas del océano','Ocean Notes')+'</a>';
const call=(fn,s,cl='small')=>'<button class="'+cl+'" type="button" data-action="'+fn+'">'+s+'</button>';
const sourceBtn=(s=t('Fuentes y notas','Sources and notes'))=>call('sources',s);
const unescoGuide='https://unesdoc.unesco.org/ark:/48223/pf0000397182';
const socialEcology='https://drive.google.com/file/d/1t5qcx2jnzAHSFgEH7tvpt3TxrStuLtrt/view?usp=sharing';
const external=(link,text,inline=false)=>'<a '+(inline?'class="small" ':'')+'target="_blank" rel="noopener noreferrer" href="'+link+'">'+text+'</a>';
const stats=()=>[
['71',t('de la superficie del planeta está cubierta por el océano.','of Earth’s surface is covered by the ocean.'),t('Superficie','Surface area'),t('El Atlántico, el Pacífico y los demás océanos que nombramos en los mapas forman un solo océano conectado. El 71 % es una aproximación de su extensión sobre toda la superficie de la Tierra.','The Atlantic, Pacific and the other oceans on our maps form one connected ocean. It covers about 71 % of Earth’s total surface.'),'NOAA','https://oceanservice.noaa.gov/facts/howmanyoceans.html'],
['>80',t('del comercio mundial de mercancías, por volumen, viaja por mar.','of world trade in goods by volume travels by sea.'),t('Comercio marítimo','Seaborne trade'),t('Es una medida del volumen de mercancías que se comercian entre países. Si midiéramos su valor en dinero o incluyéramos los servicios, estaríamos respondiendo otra pregunta.','This measures the volume of goods traded between countries. Measuring their monetary value or including services would answer a different question.'),'UNCTAD · 2025','https://unctad.org/news/shipping-data-unctad-releases-new-seaborne-trade-statistics'],
[num(38.1),t('de la población mundial vivía a 100 km o menos de la costa en 2018.','of people worldwide lived within 100 km of the coast in 2018.'),t('Población costera','Coastal population'),t('El límite que elegimos cambia la respuesta. En 2018, unos 2.860 millones de personas vivían a 100 km o menos de la costa. Con una franja de 50 km, la proporción se reduce a cerca del 29 %.','Where we draw the boundary matters. In 2018 about 2.86 billion people lived within 100 km of a shoreline. Narrow the strip to 50 km and the share falls to about 29 %.'),'Scientific Reports · 2024','https://doi.org/10.1038/s41598-024-73287-x'],
[num(1.1),t('del gasto en I+D fue a ciencias oceánicas, en promedio, entre 2013 y 2021.','of R&D spending went to ocean science on average from 2013 to 2021.'),t('Inversión científica','Research spending'),t('La ONU estimó el porcentaje medio del gasto interno bruto en investigación y desarrollo dedicado a las ciencias oceánicas en los países que aportaron datos. La muestra varió según el año. Cada cifra de la portada tiene una base distinta. La superficie del océano por sí sola no nos dice cuánto invertir.','The UN estimated the average share of gross domestic spending on research and development devoted to ocean science in reporting countries. Countries varied by year. Each figure on the cover uses a different denominator. Ocean area alone cannot tell us what to spend.'),t('ONU · ODS 14.a.1 · 2023','UN · SDG 14.a.1 · 2023'),'https://unstats.un.org/sdgs/report/2023/extended-report/Extended-Report_Goal-14.pdf#page=10']
];
function cover(){
return `<header><div class="wrap nav">${logo()}<nav class="navtools" aria-label="${t('Navegación','Navigation')}">
${call('sources',t('Fuentes','Sources'),'navsource')}
<div class="languages" role="group" aria-label="${t('Idioma','Language')}"><button lang="es" data-action="es" aria-pressed="${!en}" aria-label="Español">ES</button><span>/</span><button lang="en" data-action="en" aria-pressed="${en}" aria-label="English">EN</button></div>
<span class="sep"></span><button class="idx" data-action="index" aria-label="${t('Índice','Contents')}" aria-haspopup="dialog"><span>${t('Índice','Contents')}</span>${menuIcon}</button></nav><div class="progress"></div></div></header>
<main class="wrap">
<div class="hero" id="portada">
<div class="intro">
<div class="kicker">${burst}${t('Océano y sociedad','Ocean and society')}</div>
<h1>${t('<span class="l">¿De quién es</span><span class="l">la <em>ciencia'+line+'</em>?</span>','<span class="l">Who owns</span><span class="l"><em>science'+line+'</em>?</span>')}</h1>
<p class="sub">${t('El conocimiento como herramienta para transformar el territorio que habitamos.','Knowledge as a tool to transform the places we call home.')}</p>
<div class="actions"><a class="start" href="#pregunta">${openBook}${t('Leer el ensayo','Read the essay')}</a><span class="time">${t('12 min de lectura','12 min read')}</span></div>
</div>
<div class="plate"><img src="art/cover.webp" fetchpriority="high" width="1419" height="1108" alt="${t('Desde una pequeña embarcación, una persona observa con binoculares una gran ola verde frente a un sol fucsia.','A person with binoculars watches a great green wave from a small boat against a hot pink sun.')}">${stars}</div>
</div>
<div class="facts">${stats().map(([n,s],i)=>`<button class="fact" data-fact="${i}" aria-controls="detail" aria-expanded="${state.fact===i}"><span class="row">${pictures[i]}<span class="number">${n.replace('>','&gt;')}<sup>%</sup></span></span><span class="caption">${s}${add}</span></button>`).join('')}</div>
<div class="extra" hidden id="detail" aria-live="polite"></div>`;
}
function fact(){
document.querySelectorAll('[data-fact]').forEach((b,i)=>b.setAttribute('aria-expanded',i===state.fact));
const el=$('detail');el.hidden=state.fact<0;
if(!el.hidden){let a=stats()[state.fact];el.innerHTML='<h3>'+a[2]+'</h3><div><p>'+a[3]+'</p><div class="captioned">'+external(a[5],a[4])+'</div></div>'}
}
const opts=(key,items,label)=>'<div class="switch" role="group" aria-label="'+label+'">'+items.map((s,i)=>'<button data-key="'+key+'" data-opt="'+i+'" aria-pressed="'+(state[key]===i)+'">'+s+'</button>').join('')+'</div>';
const ans=(h,p)=>'<h3>'+h+'</h3><p>'+p+'</p>';

const state={fact:-1,error:5,season:0,record:0,shift:50,slope:5,layer:0,deal:2,choice:0,leaf:0,notes:Array(10).fill('')};
// Keep a working copy in this tab only. Storage can be disabled or unavailable offline.
const draftKey='ocean-notes:ciencia:v1';
let sessionOK=false;
try {
 const prior=JSON.parse(sessionStorage.getItem(draftKey));
 if(Array.isArray(prior)&&prior.length===state.notes.length&&prior.every(v=>typeof v==='string'&&v.length<=1600))state.notes=prior;
 sessionStorage.setItem(draftKey,JSON.stringify(state.notes));
 sessionOK=true;
}catch{}
function remember(){
 try{
  if(state.notes.some(Boolean))sessionStorage.setItem(draftKey,JSON.stringify(state.notes));
  else sessionStorage.removeItem(draftKey);
 }catch{sessionOK=false}
}
const chapters=()=>[
t('Todo comienza observando','It starts with observation'),
t('La memoria del territorio','The memory of a place'),
t('De la observación a la evidencia','From observation to evidence'),
t('Lo que hace un científico','What scientists do'),
t('Un océano que podemos investigar','An ocean we can investigate'),
t('El conocimiento y el poder','Knowledge and power'),
t('Investigar para decidir','Research to inform decisions'),
t('Una cultura científica popular','A scientific culture rooted in the community')];
const questions=()=>[
t('¿Cuánto sabes del lugar donde vives sin haber estudiado ciencias?','How much do you know about the place you live, even without studying science?'),
t('¿Qué ocurre cuando perdemos el conocimiento acumulado por generaciones?','What happens when we lose the knowledge gathered over generations?'),
t('¿Cómo sabemos si aquello que percibimos está ocurriendo realmente?','How can we tell whether what we sense is really happening?'),
t('¿Para qué necesitamos instrumentos, experimentos, modelos y estadísticas?','Why do we need instruments, experiments, models and statistics?'),
t('¿Qué podemos descubrir combinando nuestras observaciones con tecnología científica?','What can we discover by combining our observations with scientific tools?'),
t('¿Quién decide qué se investiga y quién tiene acceso a los resultados?','Who decides what gets studied and who has access to the results?'),
t('¿Cómo puede una comunidad utilizar evidencia científica para defender su territorio?','How can a community use scientific evidence to defend the place it calls home?'),
t('¿Cómo construimos colectivamente una sociedad capaz de comprender y transformar su entorno?','How can we build a society that can understand and change its surroundings together?')];
const art={
 steps:[t.bind(null,'Una abuela y una niña miran desde la escalera el sendero que llega al pueblo.','A grandmother and a child look from the steps towards the village path.')],
 net:[t.bind(null,'Una red de algodón, dos peces y una rama de algodón.','A cotton fishing net, two fish and a cotton boll.')],
 table:[t.bind(null,'Cuatro personas discuten un mapa sentadas a la misma altura.','Four neighbours seated around a map in conversation.')],
 coast:[t.bind(null,'Dos personas reconstruyen la costa en un mapa.','Two people trace their coast on a map.')],
 night:[t.bind(null,'Dos niños y una persona adulta comparten un hallazgo a la orilla del mar.','Two children and an adult share a discovery by the ocean.')],
 orbit:[t.bind(null,'Un satélite observa el océano desde el espacio.','A satellite looking at the ocean.')],
 cover:[t.bind(null,'Una pequeña embarcación y una ola que se eleva al sol.','A small boat and a wave rising against the sun.')]
};
const asset=file=>'art/'+file+'.webp';
const pic=file=>`<figure class="plate"><img src="${asset(file)}" alt="${art[file][0]()}" loading="lazy" width="${file==='orbit'?1254:file==='cover'?1419:1448}" height="${file==='orbit'?1254:file==='cover'?1108:1086}"></figure>`;
const para=(...s)=>s.map(x=>'<p>'+x+'</p>').join('');
const stage=(i,content)=>`<section class="chapter" id="${keys[i]}" aria-labelledby="section${i}"><div class="opener">${micro(i)}<h2 id="section${i}">${questions()[i]}</h2></div>${content}</section>`;
const duo=(a,b,rev=false)=>`<div class="spread duo ${rev?'reverse':''}"><div class="copy">${a}</div><div class="visual">${b}</div></div>`;
const pause=s=>`<div class="pause">${curls}<p>${s}</p></div>`;
const aside=(h,s,ref='')=>`<aside class="context"><h3>${h}</h3><div>${s}${ref?sourceBtn(ref):''}</div></aside>`;
const draftOrder=[0,1,2,3,9,4,5,6,7,8];
const promptList=()=>[
 t('¿Qué has notado en un lugar que conoces bien?','What have you noticed in a place you know well?'),
 t('¿Quién lo recuerda de otra manera? ¿Qué registro podrían recuperar?','Who remembers it differently? What record might you recover?'),
 t('¿Qué pregunta querrían responder juntos?','What question would you like to answer together?'),
 t('¿Qué compararían? ¿Qué resultado les haría cambiar de opinión?','What would you compare? What finding would change your mind?'),
 t('¿Qué puede aportar el barrio y qué apoyo científico pedirían?','What can local people contribute and what scientific help would you seek?'),
 t('¿Quién define las prioridades, custodia los datos y recibe crédito por el trabajo?','Who sets priorities, looks after the data and receives credit?'),
 t('¿Qué quieren pedir, proponer o cambiar, y a quién?','What do you want to request, propose or change, and with whom?'),
 t('¿En qué fecha se reunirán para evaluar lo que cambió? ¿Cómo lo sabrán?','When will you meet to review what changed? How will you know?'),
 t('¿Qué quieren aprender a hacer juntos y a quién se lo enseñarán?','What do you want to learn together, and who will you teach?'),
 t('¿Cómo podrían poner a prueba su explicación? ¿Qué tendrían que medir y qué dejarían igual?','How could you test your explanation? What would you measure and what would you keep the same?')];
const hints=()=>[
 t('En mi barrio, cada vez que…','In my neighbourhood, whenever…'),
 t('Una persona, una foto, una marca en una pared…','A neighbour, a photograph, a mark on a wall…'),
 t('¿En qué lugares, desde cuándo, con qué frecuencia…?','Where, since when, how often…?'),
 t('Una segunda explicación que vale la pena poner a prueba…','An alternative explanation worth testing…'),
 t('Un mapa de recorridos, un laboratorio, una serie histórica…','A route map, a laboratory, a historical record…'),
 t('Un acuerdo para usar los datos sin exponer a nadie…','An agreement that protects people while allowing use of the data…'),
 t('Proponemos que…','We propose that…'),
 t('Volveremos a comparar…','We will compare…'),
 t('Por ejemplo, interpretar los resultados de un análisis de agua.','For instance, how to interpret water quality results.'),
 t('Podríamos repetir la observación a la misma hora…','We could repeat the observation at the same time…')];
const xfield=(i,where='body')=>`<label class="entry" for="${where}${i}">${promptList()[i]}<textarea id="${where}${i}" data-note="${i}" rows="2" maxlength="1600" placeholder="${hints()[i]}"></textarea></label>`;
const notes=(list,prev=-1)=>`<details class="notebook" id="note${list[0]}"><summary>${openBook}<span>${t('Tu territorio','Your place')}<span class="subtitle">${promptList()[list[0]]}</span></span>${add}</summary><div class="noteinner">${prev>=0?'<blockquote class="echo" data-echo="'+prev+'"></blockquote>':''}${list.map(i=>xfield(i)).join('')}<div class="nfoot"><span>${t('Opcional · Solo en esta pestaña','Optional · Only in this tab')}</span>${call('journal',t('Ver mi borrador','Read my draft'))}</div></div></details>`;
const chapterIntro=()=>`<div id="pregunta" class="essay"><div class="lead">
${burst}<h2>${t('¿Qué pasaría si quienes habitan un territorio pudieran investigar lo que les preocupa y usar ese conocimiento para <em>transformarlo</em>?','What if the people who live in a place could investigate what concerns them and use that knowledge to <em>change it</em>?')}</h2>
${para(t('El océano ocupa más de dos tercios del planeta. Podemos medirlo desde el espacio. Aun así, para saber qué significa que una playa se vuelva más angosta hay que preguntarle a alguien que necesite cruzarla.','The ocean covers more than two thirds of our planet. We can measure it from space. Yet to understand what a narrower beach means, we have to ask someone who needs to cross it.'),
t('Esta es la historia de una comunidad que quiso hacer valer lo que sabía. La caleta y sus datos son ficticios. En cada capítulo puedes escribir otra historia, la de tu territorio, y llevarte tus propias preguntas para discutirlas con otras personas.','This is the story of a community that wanted its knowledge to count. The village and its data are fictional. In each chapter you can write another story, about your own place, and take your questions to a conversation with others.'))}
</div>`;
function first(){
return stage(0,duo(`<blockquote class="voice">${t('«Yo iba a la escuela por la playa. ¿Por qué tú das toda esa vuelta?»','“I used to walk to school along the beach. Why do you go the long way round?”')}</blockquote>`+para(
 t('Elena le hace esa pregunta a su nieta, Inés, desde lo alto de una escalera. Inés señala el último peldaño. Cuando sale de casa, algunas mañanas el agua ya lo cubre. Esos días tiene que subir hasta la carretera.','Elena asks her granddaughter Inés this question from the top of the steps. Inés points to the bottom step. On some mornings the water already covers it when she leaves home. On those days she has to walk up to the road.'),
 t('La municipalidad acaba de presentar el nuevo paseo costero. En el plano hay estacionamientos, miradores y una línea continua donde termina la arena. El camino a la escuela no figura.','The town has just unveiled plans for a new waterfront. The map shows parking spaces, lookouts and an unbroken line along the back of the beach. The route to school is missing.'),
 t('A quienes dibujaron el plano se les escapó algo que Inés aprendió camino a la escuela, mañana tras mañana. Sabe dónde se interrumpe el paso, a qué hora ocurre y quiénes tienen que dar la vuelta. ¿Qué faltaría en un mapa de tu barrio si nadie te lo preguntara?','The mapmakers missed something Inés learned on her way to school, morning after morning. She knows where the water cuts off the path, when it happens and who has to take the long way round. What would a map of your neighbourhood leave out if nobody asked you?')),pic('steps'))+
notes([0])+`<details class="detour"><summary>${t('¿Y si vivo lejos del mar?','What if I live far from the sea?')}</summary>${duo(para(t('Piensa en una gota en la ventana. Parte del agua de esa lluvia pudo evaporarse del océano y viajar en el aire hacia el interior. Si siguiéramos la energía que puso en marcha ese viaje, llegaríamos al Sol.','Think of a drop on your window. Some of that rain may have evaporated from the sea and travelled inland through the air. Follow the energy behind that journey and it leads you to the Sun.'),t('La Tierra pertenece a un sistema solar en una galaxia entre muchas. De vuelta en tu ventana, esa gota de lluvia te conecta con el océano, los ríos y la atmósfera. Hasta la pregunta sobre el origen de la vida nos lleva de nuevo al agua. ¿Fuentes hidrotermales marinas, pequeñas lagunas u otros ambientes? Sigue abierta.','Earth belongs to a solar system in one galaxy among many. Back at your window, that raindrop connects you to the ocean, rivers and atmosphere. Even the question of how life began brings us back to water. Deep-sea vents, small ponds or other settings? It is still an open question.'))+sourceBtn(),water)}</details>`);
}
function memory(){
return stage(1,duo(para(
 t('Hace unos cinco mil años, los habitantes de Áspero, en la costa peruana, pescaban con redes de algodón e intercambiaban productos con las comunidades del valle del río Supe. La relación entre río y océano también tiene una historia humana.','Some five thousand years ago, the people of Áspero on the Peruvian coast fished with cotton nets and traded with communities along the Supe River valley. The connection between river and ocean has a human history too.'),
 t('Podemos conservar una red miles de años. Hay cosas que cuesta más guardar. ¿Cómo se elegía el lugar donde echarla? ¿Quién enseñaba a leer el agua? ¿Qué habría que preguntarle a la persona que la usaba?','We can preserve a net for thousands of years. Some things are harder to keep. How did people choose where to cast it? Who taught them to read the water? What would we ask the person who used it?'))+sourceBtn(t('Áspero · Evidencia arqueológica','Áspero · Archaeological evidence')),pic('net'),true)+
`<div class="reading"><h3>${t('Lo que falta en una fotografía','What a photograph leaves out')}</h3>${para(
 t('Con una foto pasa algo parecido. Puede durar décadas y, aun así, perderse un detalle que solo recuerda quien la tomó. En la caleta de Inés, dos familias prestan sus fotos. En una se ve a los niños caminando sobre la arena. En la otra, el agua toca la escalera. Alguien propone llevarlas a la municipalidad como prueba de que la playa se ha achicado.','Much the same can happen with a photograph. The print can last for decades while a detail only the photographer remembers slips away. In Inés’s village, two families lend their photographs. One shows children walking across the sand. In the other, water reaches the steps. Someone suggests taking them to the town council as proof that the beach has shrunk.'),
 t('Elena reconoce a los niños de la primera foto. Se acuerda de algo que nadie había escrito al dorso.','Elena recognises the children in the first photo. She remembers something no one wrote on the back.'))}</div>
<div class="album">${[0,1].map(i=>`<figure>${snapshot(i)}<figcaption>${i?2025:2005} · ${i?t('El mismo acceso','The same steps'):t('Escalera de la escuela','School steps')}</figcaption></figure>`).join('')}</div>
<div class="captioned center">${t('Ilustraciones de la historia ficticia','Illustrations of the fictional story')}</div>
<details class="reveal"><summary>${t('¿Qué recordó Elena?','What did Elena remember?')}${add}</summary><blockquote class="voice">${t('«Esa foto la saqué a la salida. Se habían quedado a jugar. A la mañana el agua nos llegaba a los pies».','“I took that picture after school. They stayed to play. That morning the water came right up to our feet.”')}</blockquote>${para(t('La hija de Elena encuentra el negativo con la fecha. Elena y su hija comparan la hora de salida de la escuela con el registro de mareas de ese día. La foto antigua coincide con marea baja y la reciente, con marea alta. Es posible que parte de la diferencia se deba al momento en que se tomó cada foto.','Elena’s daughter finds the dated negative. Together, Elena and her daughter check the time school let out against the tide record for that day. The older picture coincides with low tide, the recent one with high tide. The timing could explain part of the difference.'))}</details>`+
pause(t('Dos fotos tomadas con mareas distintas dejan una duda. Las familias hacen una pregunta más precisa. ¿Con qué frecuencia cubre el agua el último peldaño a la hora de entrar a clases?','Two photos taken at different tides leave a doubt. The families ask a more precise question. How often is the bottom step under water on the way to school?'))+notes([1,2],0));
}


function snapshot(i){
const y=i?147:192;
return svg('0 0 425 244',`<g stroke-width="1.65">
<path stroke="#555" d="M6 101V7l394 1M420 76l-1 159-360 3m-55-38 1-92"/>
<path fill="${i?'#fb429f':'#bdff48'}" stroke="none" d="M275 98c-35-45 43-86 55-32q3 25-10 34Z"/>
<path d="M12 98q0-4 13-8l23-15 32-8 2-14 13-8 10 9 1 12 11 5 16-2 33 14 32 4 15 10m-69-13h227M200 52q9-5 14 2 2-7 11-8m-99-16 9 4 6-6m-43 57 9-57h8l5 52M107 27l5-9 8 10" opacity=".9"/>
<path d="M16 64h34v22h29v20h29v21h32v21h32M12 149l152 1 197 49" stroke-width="2.3"/>
<path stroke="#008362" stroke-width="15" d="M237 107q111 10 155-2m-182 12q119 15 196-1M155 135l240-2"/>
<path d="M113 105l286-1m-175 11c89 6 90-3 142-3M180 125l59 3m-13 9 155-6"/>
<path stroke="none" fill="#005944" d="M162 131 404 126 406 209 342 207Q280 196 152 ${y}l-27-15Z"/>
<path stroke="var(--green)" stroke-width="7" d="M399 ${y+17}Q316 ${y-2} 172 ${y+3}T69 ${y-8}"/>
<path d="M403 ${y+12}C309 ${y-10} 281 ${y+18} 198 ${y-2}S121 ${y+15} 63 ${y-14}m211-9q17 9 42-3m53 10 23-3M63 222l84-5m33-5-26 4m-88-49 24-1"/>
${i?'':'<path d="M190 159l5-19 7 22m-17-15 16-3m-6-5a4 4 0 1 0-1 0M211 167l7-15 5 17m-10-16 13 6m-8-8a4 4 0 1 0-1 0"/>'}
</g>`);
}
const photographs=[2005,2025].flatMap((year,j)=>[0,1].flatMap(high=>Array.from({length:6},(_,d)=>({year,high,d:d+1,wet:Boolean(high&&(j?[0,2,3,5]:[3]).includes(d)),blur:Boolean(j&&high&&d===5)}))));
function counts(){
 return [2005,2025].map(year=>{
 const rows=photographs.filter(p=>p.year===year&&(!state.season||p.high===state.season-1)&&(!state.record||!p.blur));
 return {year,n:rows.length,w:rows.filter(p=>p.wet).length,rows};
 });
}
const ratio=z=>z.w+t(' de ',' of ')+z.n;
function evidence(){
return stage(2,`<div class="reading">${para(t('Una profesora guardó un trabajo de sus alumnos de 2005. Durante el invierno habían fotografiado la escalera a las ocho de la mañana. En 2025 otro curso repitió el trabajo. Entre los dos archivos consiguen comparar doce mañanas de cada invierno, seis con marea alta y seis con marea baja.','A teacher kept a class project from 2005. Her students had photographed the steps at eight in the morning that winter. In 2025 another class repeated the project. The two archives give them twelve comparable mornings each winter, six at high tide and six at low tide.'),
 t('Ponte en el lugar de las familias. Si alguien dijera «es que ahora sacaron más fotos con marea alta», ¿cómo podrías comprobarlo?','Put yourself in the families’ place. If someone said “they just took more pictures at high tide this time”, how could you check?'))}</div>
<div class="labgrid records"><figure><div class="chartcap"><span>${t('El último peldaño · 08:00','The bottom step · 08:00')}</span><span>${t('Simulación','Simulation')}</span></div>
<div id="calendar"></div><figcaption class="key"><span><b>≈</b>${t('Cubierto','Covered')}</span><span><b>–</b>${t('Seco','Dry')}</span><span><b>?</b>${t('Foto borrosa','Blurred photo')}</span></figcaption></figure>
<div><h3>${t('Compara mañanas parecidas','Compare similar mornings')}</h3>
${opts('season',[t('Todas','All'),t('Marea baja','Low tide'),t('Marea alta','High tide')],t('Marea','Tide'))}
<label class="uncertain"><input id="record" type="checkbox" ${state.record?'checked':''}>${t('Excluir una foto borrosa de 2025','Exclude one blurry photo from 2025')}</label>
<div class="answer" id="evidence" aria-live="polite"></div></div></div>
<div class="reading">${para(t('Al separar las fotos por marea, se ve algo que el promedio oculta. En bajamar el escalón siempre está seco. En pleamar aparece cubierto más veces en 2025, incluso si excluimos la imagen dudosa. Esa comparación aporta evidencia de lo que Inés había notado, al menos en las mañanas que quedaron registradas.','Sorting the photos by tide reveals something the average hides. In the low-tide photos, the step is always dry. At high tide it appears under water more often in 2025, even if we leave out the blurry image. The comparison gives us evidence for what Inés noticed, at least on the mornings someone took a picture.'),
 t('¿Y el resto del invierno? A Inés le faltan los días sin foto, los años intermedios y los registros de oleaje de cada día. Si solo hubieran fotografiado los días en que se mojaban los zapatos, ¿cómo habrían contado las veces en que sí pudieron cruzar?','What about the rest of the winter? Inés has no record of the days without photos, the years in between or how big the waves were each day. If everyone had photographed only the days they got their shoes wet, how would they count the times they could get across?'))}
<details class="methods"><summary>${t('Revisar las 24 observaciones y descargar los datos','Review all 24 records and download the data')}</summary>
${para(t('Cada símbolo representa una foto. El grupo clasificó la foto borrosa como cubierta. Excluirla quita una observación tanto del total como del recuento de peldaños cubiertos. Las categorías de marea son amplias. No se conoce la altura exacta de cada ola.','Each symbol represents a photo. The group coded the blurry one as covered. Excluding it removes one observation from both the total and the covered count. Tide categories are broad. The precise height of each wave is unknown.'))}
<table><caption>${t('Archivo completo simulado · Peldaño cubierto','Full simulated archive · Covered step')}</caption><thead><tr><th>${t('Invierno','Winter')}</th><th>${t('Bajamar','Low tide')}</th><th>${t('Pleamar','High tide')}</th><th>${t('Total','Total')}</th></tr></thead><tbody><tr><td>2005</td><td>0/6</td><td>1/6</td><td>1/12</td></tr><tr><td>2025</td><td>0/6</td><td>4/6*</td><td>4/12*</td></tr></tbody></table><div class="captioned">${t('* Incluye la foto borrosa.','* Includes the blurry photo.')}</div>
${call('csv',t('Descargar el archivo completo (.csv)','Download the full archive (.csv)'),'outline')}</details></div>`+notes([3],2));
}
function updateRecord(){
 const [past,now]=counts();
 $('calendar').innerHTML=[past,now].map(z=>`<div class="winter"><div>${z.year} <span>${ratio(z)}</span></div>
 ${[0,1].map(b=>{let rows=z.rows.filter(x=>x.high===b);return !rows.length?'':`<div class="tiderow"><span>${b?t('Alta','High'):t('Baja','Low')}</span><div>${rows.map(x=>`<i class="${x.wet?'wet':''}" aria-label="${x.blur?t('Dudosa','Unclear'):x.wet?t('Cubierto','Covered'):t('Seco','Dry')}">${x.blur?'?':x.wet?'≈':'–'}</i>`).join('')}</div></div>`}).join('')}</div>`).join('');
 const text=[t('En los dos inviernos hay seis fotos de bajamar y en todas el peldaño está seco. ¿Qué pasa si miras solo las de marea alta?','Each winter has six low-tide photos, and the step is dry in every one. What happens if you look only at the high-tide photos?'),t('Con marea baja, esas mañanas se veía el escalón en ambos inviernos. Con estas fotos solas, la preocupación de Inés pasaría inadvertida.','At low tide the step was visible on those mornings in both winters. These pictures alone would have missed Inés’s concern.'),t('La diferencia se concentra en las mañanas de marea alta. '+(state.record?'Aun quitando la foto borrosa, quedan tres mañanas con agua en el peldaño.':'Una foto es dudosa. Prueba excluirla. ¿Se sostiene la comparación?'),'The difference is concentrated on high-tide mornings. '+(state.record?'Even without the blurred photo there are three mornings with water on the step.':'One picture is unclear. Try excluding it. Does the comparison hold?'))][state.season];
 $('evidence').innerHTML=ans(ratio(past)+' · '+ratio(now),text+(state.season===1&&state.record?t(' La foto borrosa es de pleamar.',' The blurred photo is at high tide.'):''));
}
function toolsChapter(){
 return stage(3,`<div class="reading">${para(t('Una oceanógrafa visita la escuela y le muestra a Inés cómo se mide el nivel del mar en el puerto. Inés, a su vez, la lleva a la escalera y le señala hasta dónde tiene que llegar el agua para cortarle el paso. Por separado, cada una ve media pregunta. Juntas acuerdan qué medir y dónde hacerlo.','An oceanographer visits the school and shows Inés how to measure sea level in the harbour. Inés takes her to the steps and shows her how high the water has to rise to block the path. Each sees only half the question on her own. Together they decide what to measure and where.'))}</div>
<div class="methodsgrid">
<div><h3>${t('El instrumento','The instrument')}</h3>${para(t('Un mareógrafo registra el nivel del mar respecto de una referencia fija. El grupo sincroniza los relojes y mide la altura del escalón con la misma referencia. Una ola puede alcanzar el escalón aunque el nivel registrado en el puerto esté por debajo.','A tide gauge records sea level relative to a fixed reference. The group synchronises clocks and measures the step against the same reference. A wave can reach the step even if the harbour gauge reads lower.'))}</div>
<div><h3>${t('El experimento','The experiment')}</h3>${para(t('En la escuela inclinan una bandeja con arena y agregan agua sin mover la arena. Marcan hasta dónde llega. Luego cambian la inclinación y repiten la misma subida. Así aíslan el efecto de la pendiente.','At school they tilt a tray of sand and add water without moving the sand. They mark its reach, change the slope and repeat the same rise. This isolates the effect of slope.'))}</div></div>
<div class="labgrid tray"><figure><div id="profile"></div><figcaption class="captioned">${t('Corte de la bandeja · Escala vertical exagerada','Tray cross-section · Vertical scale exaggerated')}</figcaption></figure><div><h3>${t('El modelo','The model')}</h3>
${para(t('Imagina una playa con una pendiente constante. Sube el nivel del agua y luego cambia la pendiente sin volver a tocar el nivel.','Picture a beach with a constant slope. Raise the water level, then change the slope while keeping the water level fixed.'))}
${[['shift',0,80,5,t('Subida del agua','Water rise')],['slope',2,10,1,t('Pendiente','Slope')]].map(([id,min,max,step,l])=>`<label class="ruler" for="${id}">${l}<output id="${id}Out"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${state[id]}"></label>`).join('')}
<div class="answer" id="reach" aria-live="polite"></div></div></div>
<div class="reading">${para(t('El agua puede avanzar varios metros sin que se haya perdido arena. El modelo nos da una explicación posible para una foto. En una playa real también cambian el oleaje y la forma del fondo. Habría que medir el perfil de la playa para saber si perdió sedimento.','Water can advance several metres without any loss of sand. The model gives us one possible explanation for a photograph. Waves and bed shape also change on a real beach. We would need beach profiles to investigate sediment loss.'))}
<h3>${t('La estadística','Statistics')}</h3>
${para(t('La profesora pregunta cuántas mañanas distintas representan las fotos. Seis fotos de una misma tormenta pueden decir menos sobre un invierno que seis días repartidos entre varios meses. Ninguna prueba estadística recupera los días que nadie observó.','The teacher asks how many distinct mornings the pictures represent. Six photos from a single storm can tell us less about a winter than six days spread across several months. No statistical test brings back days that nobody observed.'),
t('Para estimar con qué frecuencia se corta el paso, acuerdan registrar todas las mañanas de clase, llueva o no, y documentar las ausencias. Para la pregunta de Inés, ese cambio de método vale tanto como conseguir un instrumento. Cada herramienta responde a una pregunta distinta. Ninguna decide por sí sola qué vale la pena medir.','To estimate how often access is interrupted, they agree to log every school morning, rain or shine, and document gaps. For Inés’s question, this change in method matters as much as getting an instrument. Each tool answers a different question. None can decide on its own what is worth measuring.'))}</div>`+notes([9],3));
}
function model(){
 const {slope:s,shift:h}=state,d=h/s;
 const u=100+9.6*d, y=208-1.35*h;
 const start=208+1.35*s*4, span=Math.min(41,154/(1.35*s)),end=208-1.35*s*span,edge=100+span*9.6;
 $('profile').innerHTML=svg('0 0 560 287',`<path fill="#033e32" stroke="none" d="M4 ${y}H${u}L100 208 61.6 ${start}H4Z"/><path fill="#07543c" stroke="none" d="M61.6 ${start} ${edge} ${end}H550V264H61.6Z"/><path d="M61.6 ${start} ${edge} ${end}H544" stroke-width="3"/><path d="M5 208h95" stroke-dasharray="6 6"/><path stroke="var(--green)" d="M2 ${y}H${u}" stroke-width="4"/><path d="M100 75V208M${u} 75V${y}" stroke-dasharray="4 5" stroke="#a4a5a1"/><path stroke="var(--pink)" stroke-width="3" d="M100 66H${u}M100 61v11m${u-100} 0v-11"/><path stroke="var(--lime)" d="M40 208V${y}m-6 0h12M34 208h12"/><circle cx="${u}" cy="${y}" r="6" fill="var(--pink)" stroke="none"/><g fill="var(--paper)" font-size="21" stroke="none"><text x="${Math.max(108,(100+u)/2)}" y="48" text-anchor="middle">${num(+d.toFixed(1))} m</text><text x="26" y="251">${h} cm</text><text x="420" y="248">${s} %</text></g>`);
 $('shiftOut').textContent=h+' cm';$('slopeOut').textContent=s+' %';
 $('reach').innerHTML=ans(num(+d.toFixed(1))+t(' m de avance horizontal',' m of horizontal movement'),t('Una pendiente del '+s+' % significa que la playa sube '+s+' cm por cada metro horizontal. Para calcular el avance, dividimos '+h+' cm por '+s+' cm por metro.','A slope of '+s+' % means the beach rises '+s+' cm for every horizontal metre. To find how far the water moves, divide '+h+' cm by '+s+' cm per metre.'));
}


function together(){
return stage(4,duo(para(
t('El municipio responde que el ancho medio de la playa apenas cambió. Inés tiene fotos del agua en el peldaño. ¿Pueden tener razón ambos?','The town replies that average beach width has barely changed. Inés has photos of water on the step. Could both be right?'),
t('Imagina que la universidad comparte dos conjuntos de imágenes satelitales, de los inviernos de 2005 y 2025. Las familias señalan dónde está la escalera y por dónde caminan. Juntos miden desde las mismas referencias en tierra hasta el borde del agua, corrigiendo por marea.','Imagine the university shares two sets of satellite images, from the winters of 2005 and 2025. Families mark the steps and their walking route. Together they measure from the same landmarks to the waterline, adjusting for tides.'))+sourceBtn(t('Cómo se mide la costa desde el espacio','Measuring the coast from space')),pic('orbit'),true)+
`<div class="labgrid overlap"><figure><div class="chartcap"><span>${t('Ancho de playa · m','Beach width · m')}</span><span>${t('Datos simulados','Simulated data')}</span></div><div id="shoreline"></div><figcaption id="legend2"></figcaption></figure>
<div><h3>${t('¿Qué ve cada uno?','What does each person see?')}</h3>${opts('layer',[t('Promedio','Average'),t('Por sector','By section'),t('Con las familias','With families')],t('Combinar fuentes','Combine sources'))}<div class="answer" id="combine" aria-live="polite"></div></div></div>
<div class="reading">${para(t('El municipio describía la playa entera. Las familias, en cambio, preguntaban por el lugar donde cruzan cada mañana. Un promedio puede ser correcto y dejar fuera a todas las personas afectadas.','The town was describing the whole beach, while the families were asking about the spot where they cross each morning. An average can be correct and still leave out every person affected.'),
t('Si el barrio solo recibe el promedio, ¿de quién son los datos? Para comprobar qué pasó frente a la escalera, las familias necesitan las mediciones de cada tramo. ¿Cuánto cambiaría el resultado si desplazáramos unos metros la línea que trazó el programa?','If all the neighbourhood gets is the average, who owns the data? To check what happened at the steps, families need the measurements for each section. How would the result change if the software placed the line a few metres to either side?'))}
<details class="methods"><summary>${t('¿Cuánto importa el error de medición?','How much does measurement error matter?')}</summary>
<label for="error" class="ruler">${t('Posible error de cada ancho','Possible error in each width')}<output id="errorOut"></output><input id="error" type="range" min="0" max="12" step="1" value="${state.error}"></label>
<div id="bounds" aria-live="polite"></div>
${para(t('Calculamos los extremos suponiendo que cada ancho puede variar dentro del margen elegido. Es una prueba de sensibilidad. El margen es hipotético, no un intervalo de confianza ni la precisión de un satélite específico. El ejemplo usa tres sectores del mismo largo y compara dos inviernos. No identifica la causa del cambio.','We compute extremes by allowing each width to vary within the chosen margin. This is a sensitivity test. The margin is hypothetical, not a confidence interval or the precision of a particular satellite. The example uses three equal-length sections and two winters. It cannot identify the cause of the change.'))}</details></div>`+
aside(t('Una cámara que ya está en el bolsillo','A camera already in your pocket'),para(t('En el proyecto real CoastSnap, la gente fotografía playas desde un soporte fijo. Se miden rocas y edificios que aparecen en las imágenes para poder comparar la posición de la costa. Esa técnica serviría para una nueva pregunta de Inés. ¿Cuánto tarda en volver la arena después de una marejada?','In the real CoastSnap project, people photograph beaches from a fixed cradle. Surveyors measure landmarks in the frame so that shoreline positions can be compared. This could help answer a new question from Inés. How long does sand take to return after a storm?')),t('Conocer CoastSnap','About CoastSnap'))+notes([4],2));
}
const bands=[[34,40],[40,24],[31,41]];
function paintBands(){
 const mode=state.layer,vals=mode?bands:[[35,35]],labels=mode?[t('Norte','North'),mode===2?t('Escalera','Steps'):t('Centro','Centre'),t('Sur','South')]:[t('Playa','Beach')];
 $('shoreline').innerHTML=vals.map(([v,w],i)=>`<div class="bars ${mode===2&&i===1?'marked':''}"><div>${labels[i]}<span>${w-v>0?'+':''}${w-v} m</span></div>${[v,w].map((n,j)=>`<div class="bar"><span>${j?2025:2005}</span><i style="width:${n*1.57}%"></i>${n} m</div>`).join('')}</div>`).join('');
 $('legend2').textContent=mode===2?t('Las familias ubicaron la escalera en el sector central.','Families located the steps in the central section.'):mode?t('Tres sectores de igual longitud.','Three sections of equal length.'):t('Media de tres sectores de igual longitud.','Average across three sections of equal length.');
 $('combine').innerHTML=ans(...[
 [t('35 metros en ambos inviernos','35 metres in both winters'),t('El informe municipal podría terminar aquí. ¿Cambiaría tu lectura si pudieras ver cada tramo de playa?','The town’s report could end here. Would seeing each part of the beach change your reading?')],
 [t('Lo que el promedio esconde','What the average hides'),t('En el norte hay 6 m más y en el sur 10 m más. En el centro hay 16 m menos. Aún falta un dato que los vecinos pueden aportar. ¿Por dónde cruzan las personas?','The north gains 6 m and the south gains 10 m. The centre loses 16 m. One piece of information residents can supply is still missing. Where do people cross?')],
 [t('El lugar que importa','The place that matters'),t('El paso está en el único tramo que se estrechó en la simulación. Las fotos muestran cuándo se cubrió el peldaño. El satélite permite comparar ese tramo con el resto de la playa. Son dos observaciones compatibles, insuficientes para explicar la causa.','The crossing lies in the only section that narrowed in the simulation. The photos show when water reached the step. The satellite compares that stretch with the rest. The observations are consistent but cannot explain the cause.')]][mode]);
}
function bounds(){
 const e=state.error,lo=16-2*e,hi=16+2*e;
 $('errorOut').textContent='±'+e+' m';
 $('bounds').innerHTML=para(t('La reducción estimada de 16 m en el centro podría estar entre '+lo+' y '+hi+' m. ','The estimated 16 m narrowing in the centre could range from '+lo+' to '+hi+' m. ')+(lo>0?t('Incluso en este extremo, el tramo sería más estrecho.','Even at this extreme, the section would be narrower.'):t('El intervalo incluye el cero. Con este margen, las imágenes solas ya no permiten asegurar que se estrechó.','The range includes zero. With this margin the images alone cannot establish that it narrowed.')));
}
function power(){
return stage(5,duo(`<blockquote class="voice">${t('«Nos pidieron las fotos. ¿Podemos ver el informe antes de que aprueben el paseo?»','“They asked us for pictures. Can we see the report before they approve the waterfront plan?”')}</blockquote>`+
para(t('Para hacer esa comparación, Elena necesita ver los datos por sector. En la portada del informe lee los nombres de la consultora y la universidad. El archivo escolar figura como «otras fuentes». Para consultar los datos necesita una contraseña que nadie en la escuela tiene.','To make that comparison Elena needs the figures for each section. She finds the consultancy and the university on the report cover. The school archive appears under “other sources”. The data require a password nobody at the school has.'),
t('Pensemos en el 1,1 % de la portada. Importa cuánto invertimos en conocer el océano. También importa quién puede orientar ese dinero y quién puede usar los resultados que ayudó a producir.','Remember the 1.1 % on the cover. How much we invest in understanding the ocean matters. So does who directs that money and who can use the results they helped produce.')),pic('coast'))+
`<div class="reading"><h3>${t('La misma investigación, tres acuerdos','One study, three agreements')}</h3>
${para(t('Cambia las condiciones de participación. Fíjate en quién puede corregir el plano antes de que se tome una decisión.','Change the terms of participation. Notice who can correct the map before any decision is made.'))}
${opts('deal',[t('Recibir el informe','Receive the report'),t('Aportar fotos','Contribute photos'),t('Compartir decisiones','Share decisions')],t('Acuerdo de investigación','Research agreement'))}<div id="terms" class="terms" aria-live="polite"></div>
${para(t('Participar no tiene que significar hacerlo todo. Hay personas que solo quieren prestar una foto y otras que quieren interpretar los datos y discutir el diseño del paseo. El problema aparece cuando se les pide trabajo gratuito durante años y nunca se les ofrece la posibilidad de decidir.','Taking part doesn’t mean having to do everything. Some people just want to lend a photograph. Others want to interpret the data and challenge the waterfront plan. The problem arises when people are asked for years of unpaid work without ever being offered a say.'))}</div>
<div class="reading"><h3>${t('¿Qué se puede exigir desde el principio?','What can people ask for from the start?')}</h3>
${para(t('La guía de la Comisión Oceanográfica Intergubernamental de la UNESCO recoge una posibilidad concreta. La ciudadanía puede liderar proyectos, formular la pregunta, diseñar el método, interpretar los resultados y participar en las decisiones. También pide reconocer las contribuciones en las publicaciones.','UNESCO’s Intergovernmental Oceanographic Commission describes a concrete possibility. Citizens can lead projects, frame the question, design the method, interpret findings and take part in decisions. The guide also calls for contributions to be credited in publications.'),
t('En la caleta, eso podría significar reservar horas pagadas para digitalizar el archivo, entregar al barrio una copia utilizable y discutir los resultados en la escuela antes de la audiencia. Las familias decidirían sobre la publicación de sus fotos.','In the village, this could mean paying for time spent digitising the archive, giving neighbours a usable copy and discussing the results at school before the hearing. Families would decide about publication of their photographs.'))}
<details class="methods"><summary>${t('Acceso, consentimiento y reconocimiento','Access, consent and credit')}</summary>
${para(t('Los principios FAIR orientan cómo encontrar, consultar, combinar y reutilizar datos. Se puede documentar que existe una foto sin publicar rostros de niños ni revelar lugares sensibles. Hay que acordar quién autoriza cada uso y cómo reconocer el trabajo sin exponer a nadie.','FAIR principles address how to find, access, combine and reuse data. A photograph can be catalogued without publishing children’s faces or revealing sensitive locations. Agree on who authorises each use and how to give credit without exposing people.'),
t('En materia de datos indígenas, CARE pone en primer plano el beneficio colectivo, la autoridad de los pueblos para controlar sus datos, la responsabilidad y la ética. Publicar un archivo en internet no sustituye esos acuerdos.','For Indigenous data, CARE foregrounds collective benefit, authority to control, responsibility and ethics. Publishing a file online cannot substitute for those agreements.'))}</details>
${external(unescoGuide,t('Guía de la COI-UNESCO · Principios 1, 4 y 8','IOC-UNESCO guide · Principles 1, 4 and 8'),true)}</div>`+notes([5],2));
}
function agreements(){
 const rows=[
 [t('La consultora define el ancho medio como única medida.','The consultancy chooses average width as the only measure.'),t('Se publica un resumen después de votar el proyecto.','A summary appears after the vote.'),t('Las familias conocen el resultado demasiado tarde para discutir el trazado.','Families learn the result too late to debate the route.')],
 [t('La universidad elige los sectores y solicita fotos.','The university selects sections and requests pictures.'),t('La escuela aporta el archivo. Solo el equipo contratado recibe la base completa.','The school contributes its archive. Only the contractors get the full dataset.'),t('El estudio gana información. La escuela sigue sin poder comprobar el cálculo.','The study gains information. The school still cannot check the calculation.')],
 [t('La escuela, las familias y la universidad acuerdan medir tanto la playa como el acceso.','The school, families and university agree to study both beach width and access.'),t('Cada grupo conserva una copia acordada, aprende a leerla y decide qué se puede publicar.','Each group keeps an agreed copy, learns how to read it and helps decide what can be published.'),t('Antes de la votación, cualquiera de los grupos puede mostrar un error o publicar una interpretación distinta con sus fundamentos.','Before the vote, any group can point out an error or publish a different interpretation with its reasoning.')]];
 const labels=[t('La pregunta','The question'),t('El archivo','The archive'),t('La decisión','The decision')];
 $('terms').innerHTML=rows[state.deal].map((s,i)=>'<div><span>'+labels[i]+'</span><p>'+s+'</p></div>').join('');
}
function collective(){
return stage(6,`<div class="reading">${para(
t('La audiencia es el jueves. Las familias quieren que el proyecto garantice un trayecto a la escuela. Todavía no saben si el cambio de la playa será permanente. ¿Cuánto hace falta saber para pedir que un camino que existe aparezca en el plano?','The hearing is on Thursday. Families want the project to preserve a route to school. They still do not know whether the beach change will last. How much do they need to know to ask for an existing path to appear on a map?'),
t('Una abuela quiere que se reconozca el recorrido. Otras familias necesitan resolver el viaje de mañana. A quienes pescan allí les preocupa que una obra cambie la playa. Los mismos datos admiten distintas prioridades.','One grandmother wants the route acknowledged. Other families need to solve tomorrow’s journey. Fishers worry that construction could change the beach. The same evidence can inform different priorities.'))}</div>
<div class="hearing"><div class="chartcap"><span>${t('Propuesta para discutir','Proposal for discussion')}</span><span>${t('Caso ficticio','Fictional case')}</span></div>
${opts('choice',[t('Corregir el plano','Correct the map'),t('Acordar otro trayecto','Arrange another route'),t('Revisar la obra','Review construction')],t('Prioridad de la comunidad','Community priority'))}
<div id="request" aria-live="polite"></div>
${call('example',t('Descargar este ejemplo','Download this example'),'outline')}</div>
<div class="reading">${para(t('El plano corregido sería un primer resultado. Falta volver en invierno. ¿Quién sigue dando la vuelta por la carretera? ¿Cuánto demora ahora? Si las personas que más necesitaban el paso siguen sin poder usarlo, habrá que revisar la decisión.','A corrected map would be a first result. Come back in winter. Who still takes the road? How long does it take now? If the people most dependent on the path are still unable to use it, the decision needs to be revisited.'))}</div>`+
aside(t('Rincón, Puerto Rico','Rincón, Puerto Rico'),para(t('En 2019, la organización local Surfrider contó cómo voluntarios, estudiantes y una agrupación costera recogían y analizaban muestras de agua. Junto con la Universidad de Princeton, el grupo instaló diez carteles en playas de la zona. Un código permitía consultar los últimos resultados allí mismo.','In 2019 the local Surfrider chapter described how volunteers, students and a coastal group collected and tested water samples. Working with Princeton University, the chapter installed ten beach signs. A code on each sign let beachgoers check the latest results on the spot.'),t('Es una decisión que suele quedar fuera del método científico. ¿En qué lugar necesita alguien tener el resultado a mano?','One decision often gets left out of the methods section. Where does someone actually need the result?')),t('Leer el caso documentado','Read the documented case'))+notes([6,7],2)+
pause(t('La escuela quiere conservar algo más que el plano corregido. ¿Qué tendría que quedar en el barrio para que, dentro de cinco años, otro curso pueda comprobar si valió la pena cambiarlo?','The school wants to keep more than a corrected map. What would another class need to have in the neighbourhood five years from now to find out if the change was worthwhile?')));
}
function request(){
 const [a,b]=counts(),which=[t('En las mañanas observadas a las ocho','In the 8 am photos'),t('En las fotos tomadas a las ocho con marea baja','In the 8 am photos taken at low tide'),t('En las fotos tomadas a las ocho con marea alta','In the 8 am photos taken at high tide')][state.season];
 const result=which+t(', el agua cubre el peldaño en '+ratio(a)+' registros de 2005 y '+ratio(b)+' de 2025. ',', water covers the step in '+ratio(a)+' records from 2005 and '+ratio(b)+' from 2025. ')+(state.season===1?t('Si miramos solo la bajamar, dejamos fuera las interrupciones de pleamar.','Looking only at low tide overlooks interruptions at high tide.'):state.record?t('Excluimos la foto borrosa.','We excluded the blurred photograph.'):t('Una foto de 2025 es dudosa.','One 2025 photograph is uncertain.'));
 const reason=t('El promedio de la playa es 35 m en ambos inviernos. La estimación frente al acceso pasa de 40 a 24 m. ','The beach average is 35 m in both winters. The estimate at the steps goes from 40 to 24 m. ')+(state.error>=8?t('Con un margen de ±'+state.error+' m por medición, no podemos descartar que el ancho sea el mismo.','At ±'+state.error+' m per measurement, we cannot rule out an unchanged width.'):t('Incluso con un margen de ±'+state.error+' m por medición, la diferencia mínima es de '+(16-2*state.error)+' m. Desconocemos la causa y la frecuencia anual de las interrupciones.','Even allowing ±'+state.error+' m per measurement, the minimum difference is '+(16-2*state.error)+' m. We do not know the cause or how often the path is interrupted each year.'));
 const access=[
  t('La consultora entregaría su informe después de la votación. Hoy podemos presentar las fotos de la escuela. Pedimos conocer los cálculos y tener tiempo para revisarlos antes de votar.','The consultants would release their report after the vote. We can present our school photographs today. We ask to see the calculations and have time to review them before the vote.'),
  t('La escuela aportó las fotos. Sin acceso a la base completa, no podemos verificar el promedio que cita el municipio. Solicitamos los datos por sector y el método de cálculo.','The school contributed the photographs. Without the full dataset we cannot verify the average cited by the town. We request the figures for each section and the calculation method.'),
  t('Revisamos las mediciones junto con la universidad. Al ubicar en el mapa el camino que usamos, encontramos algo que el promedio municipal deja fuera.','We reviewed the measurements with the university. Mapping our route revealed something the town’s average leaves out.')+' '+reason
 ][state.deal];
 const choices=[
 [t('Pedimos que el camino figure en el proyecto.','We ask that the project include the path.'),t('Antes de votar, publiquen un plano con el recorrido que identificaron las familias y un plazo para presentar correcciones.','Before the vote, publish a map with the route families identified and allow time for corrections.'),t('El mapa hará visible el uso del lugar. Por sí mismo no resuelve los días sin paso. Comprueben en la próxima versión si el acceso quedó incorporado.','This will make the route visible but will not solve interruptions. Check the next draft to see whether the access was included.')],
 [t('Pedimos una alternativa para llegar a la escuela.','We ask for another way to reach school.'),t('Proponemos que la escuela y el municipio acuerden con las familias un recorrido alternativo accesible y evalúen sus tiempos de viaje durante el invierno.','We propose that the school, town and families agree on an accessible alternative and measure travel times over winter.'),t('Un desvío puede trasladar el costo a quienes caminan. Comparen el tiempo extra y los días de clase perdidos para cada sector del barrio.','A detour can shift the burden onto walkers. Compare added time and missed school days across neighbourhoods.')],
 [t('Pedimos revisar el diseño antes de aprobarlo.','We ask to review the design before approval.'),t('Solicitamos que se comparen opciones de trazado con y sin obra, se publiquen los supuestos y se convoque una revisión abierta con quienes usan la costa.','Compare routes with and without construction, publish the assumptions and hold an open review with people who use the coast.'),t('Las fotos son anteriores al proyecto. No prueban que esa obra vaya a causar erosión. La revisión lleva tiempo y el acceso necesita una respuesta mientras tanto.','The photographs predate the project. They cannot prove that the proposed works would cause erosion. A review takes time, and access still needs attention meanwhile.')]];
 const c=choices[state.choice];$('request').innerHTML='<h3>'+c[0]+'</h3>'+para(result,access,c[1])+'<div class="answer">'+para(c[2])+'</div><div class="captioned">'+t('La propuesta cambia con las fotos que eliges y con el acceso que el barrio tenga a los datos. Si comparte las decisiones, también cuenta el margen de error.','The proposal depends on which photos you choose and what data the community can access. When decisions are shared, the margin of error also matters.')+' <a href="#hora">'+t('Revisar fotos','Review photos')+'</a> · <a href="#bahia">'+t('Revisar anchos','Review widths')+'</a> · <a href="#datos">'+t('Cambiar el acuerdo','Change the agreement')+'</a></div>';
}


art.moon=[()=>t('Dos personas con una red de pesca miran la Luna y las estrellas.','Two fishers with a net look up at the Moon and the stars.')];
art.signal=[()=>t('La señal de una boya oceanográfica se desvanece antes de llegar a las casas de la caleta.','The signal from an oceanographic buoy fades before reaching the homes of a fishing village.')];
art.secchi=[()=>t('Dos personas miden la transparencia del agua desde un muelle. Una baja un disco de Secchi y la otra toma notas.','Two people measure water clarity from a pier. One lowers a Secchi disk while the other takes notes.')];
function folios(){
 return [
 ['moon',
 t('Mucho antes de que existieran los satélites, los laboratorios y las universidades, las personas ya observaban el océano. Conocían sus ciclos, reconocían sus cambios y transmitían sus experiencias de generación en generación.','Long before satellites, laboratories and universities, people were already observing the ocean. They knew its rhythms, recognised its changes and passed their experiences from one generation to the next.')],
 ['signal',
 t('Hoy disponemos de instrumentos capaces de observar nuestro planeta desde el espacio, explorar sus profundidades y reconstruir su pasado. Sin embargo, gran parte de ese conocimiento continúa siendo inaccesible para quienes habitan los territorios que estudiamos.','Today we have instruments that can observe our planet from space, explore its depths and reconstruct its past. Yet much of that knowledge remains beyond the reach of the people who live in the places we study.'),
 t('¿Qué significado tiene conocer el aumento de la temperatura del océano si las comunidades que dependen de él carecen de herramientas para comprender sus consecuencias?','What does knowing how much the ocean has warmed mean if the communities that depend on it lack the tools to understand the consequences?')],
 ['table',
 t('¿Qué valor social tiene identificar un problema ambiental si quienes lo experimentan diariamente permanecen excluidos de las decisiones que determinarán su futuro?','What social value is there in identifying an environmental problem if those who experience it every day are excluded from the decisions that will shape their future?'),
 t('La ciencia constituye una de las herramientas más poderosas que hemos desarrollado colectivamente para comprender nuestra realidad. Aprender a formular preguntas, cuestionar afirmaciones, contrastar evidencias y reconocer nuestras incertidumbres también nos permite cuestionar las decisiones que otros toman en nuestro nombre.','Science is one of the most powerful tools we have built together to understand our world. Learning to ask questions, challenge claims, weigh evidence and acknowledge uncertainty also helps us question the decisions others make on our behalf.')],
 ['secchi',
 t('Una sociedad científicamente formada puede exigir explicaciones, identificar contradicciones, construir alternativas y participar conscientemente en la transformación de su entorno.','A scientifically literate society can demand explanations, identify contradictions, develop alternatives and make informed choices about how to change its surroundings.'),
 t('Defender la ciencia implica también compartir la capacidad de hacer ciencia.','Defending science also means sharing the ability to do science.')],
 ['night',
 t('Desde las escuelas, las caletas, los barrios, las organizaciones territoriales, las cooperativas, las universidades y los centros de investigación podemos construir una cultura científica y ecológica que nazca de las necesidades de las propias comunidades.','In schools, fishing villages, neighbourhoods, grassroots organisations, cooperatives, universities and research centres, we can build a scientific and ecological culture that grows out of communities’ own needs.'),
 t('Porque comprender el mundo que habitamos es también adquirir la capacidad de transformarlo.','Because understanding the world we inhabit also gives us the power to change it.')]
 ];
}
function finish(){
 const demo=`<div class="reading">${para(
 t('Pensemos en dos finales para la caleta. En el primero, el municipio corrige el plano y la escuela devuelve los archivos a la consultora. Dentro de cinco años, cuando llegue otro proyecto, las familias tendrán que empezar de nuevo.','Imagine two endings for the village. In the first, the town corrects the map and the school returns the files to the consultants. Five years later, when another project comes along, the families will have to start over.'),
 t('En el segundo, se corrige el mismo plano. Además, la biblioteca guarda una copia de los registros autorizados. La universidad forma a dos generaciones de estudiantes en el análisis de las imágenes. El municipio financia las mediciones y hay una fecha pública para discutir cada invierno lo que muestran, incluso cuando contradicen lo que todos esperaban.','In the second, the same map is corrected. The library also keeps a copy of the authorised records. The university teaches two generations of students to analyse the images. The town funds measurements and sets a public date each winter to discuss what they show, even when the findings surprise everyone.'),
 t('El resultado de la primera votación fue idéntico. Lo que cambió fue quién tiene la capacidad de intervenir en la siguiente. Esa capacidad no llega desde arriba, como un regalo.','The first vote had the same outcome. What changed is who has the power to shape the next one. That power isn’t a gift handed down from above.'))}</div>
<div class="opening bookchin">${curls}<blockquote>${t('«Tiene que ser el fruto de una cultura popular, de una cultura política y ecológica difundida por el pueblo».','“It must grow out of a popular culture, a political and ecological culture spread by the people themselves.”')}</blockquote><div class="captioned">Murray Bookchin · ${t('Ecología social','Social ecology · Translated from Spanish')}</div></div>
<div class="reading">${para(t('La guía de la UNESCO propone maneras de compartir la investigación. Bookchin lleva la discusión al terreno político. ¿Qué poder conserva una comunidad para organizarse y cambiar las condiciones en que vive?','UNESCO’s guide describes ways to share the work of research. Bookchin takes the discussion a step further with a political question. What power does a community retain to organise and change the conditions it lives in?'),
 t('Podemos defender al mismo tiempo los salarios de quienes investigan, el presupuesto de una universidad pública y el derecho de un barrio a cuestionar sus conclusiones. Hace falta tiempo pagado para medir, enseñar y volver a discutir. Hace falta también que la comunidad pueda emprender una investigación que nadie le encargó.','We can defend researchers’ salaries, funding for public universities and a neighbourhood’s right to challenge their conclusions at the same time. Measuring, teaching and revisiting findings takes paid time. Communities also need the freedom to start an investigation nobody commissioned.'))}
${external(socialEcology,t('Bookchin y la ecología social','Bookchin and social ecology'),true)}</div>
${notes([8],0)}
<div class="endtools">${call('journal',t('Reunir mis preguntas','Bring my questions together'),'start')}<span>${t('Tu borrador se puede editar, imprimir y descargar.','You can edit, print and download your draft.')}</span></div>`;
 return stage(7,demo)+`<section id="manifiesto" class="manifest">
<div class="opener"><div class="kicker">${burst}${t('Manifiesto','Manifesto')}</div><h2>${t('Una cultura científica <em>popular</em>','Science in the hands <em>of the people</em>')}</h2>
<div class="paperTools">${pdfLink()}${call('print',t('Imprimir las cinco hojas','Print the five pages'))}<a href="#hoja1">${t('Leer desde el inicio','Read from the beginning')}</a></div></div>
${folios().map(([file,...paragraphs],i)=>`<article class="leaf" id="hoja${i+1}"><div class="leafmark"><span>${t('Notas del océano','Ocean Notes')}</span><span>${t('Manifiesto','Manifesto')} &nbsp; 0${i+1} / 05</span></div>
${duo(para(...paragraphs),pic(file),i%2===0)}
</article>`).join('')}
</section>
<div class="last">${curls}<h2>${t('Quizás la mejor manera de conseguir que una sociedad defienda la ciencia sea conseguir que la reconozca como <em>una capacidad propia.</em>','Perhaps the best way for a society to defend science is for people to recognise it as <em>something they can do themselves.</em>')}</h2>
${call('journal',t('Abrir mi borrador','Open my draft'),'outline')}</div></div></main>
<footer class="wrap"><div class="row">${logo()}<div>${offline()}${sourceBtn(t('Fuentes y créditos','Sources and credits'))}<a href="https://sebacornnejo.github.io/portfolioa/#ocean-notes">${t('Más notas del océano','More ocean notes')}</a><a href="#portada">${t('Volver a la portada','Back to cover')}</a></div></div></footer>`;
}
function journal(){
return `<div class="journal"><p>${t('Una conversación para empezar en tu barrio, escuela o caleta. Puedes cambiar cualquier respuesta o dejar espacios para completarlos con otras personas.','A conversation to start in your neighbourhood, school or harbour. You can change any answer or leave room for other people to complete the draft with you.')}</p>
<p class="captioned">${sessionOK?t('Tus respuestas se guardan en esta pestaña y no se envían. Descárgalas antes de cerrarla.','Your answers stay in this tab and are never sent. Download them before closing it.'):t('Descarga tus respuestas antes de recargar o cerrar. No se envían.','Download your answers before reloading or closing. They are never sent.')}</p>
${draftTools()}
${draftOrder.map(i=>xfield(i,'side')).join('')}
${draftTools()}
${call('clearNotes',t('Borrar mis respuestas','Clear my answers'))}</div>`;
}
function draftTools(){
 return `<div class="endtools">${call('saveNotes',t('Descargar borrador (TXT)','Download draft (TXT)'),'start')}${call('printNotes',t('Imprimir o guardar en PDF','Print or save as PDF'),'outline')}</div>`;
}
function shadeNotes(){
 document.querySelectorAll('[data-note]').forEach(b=>{if(b!==document.activeElement)b.value=state.notes[+b.dataset.note]});
 document.querySelectorAll('[data-echo]').forEach(b=>{const message=state.notes[+b.dataset.echo].trim();b.textContent=message;b.hidden=!message});
}
function exportNotes(paper=false){
 const heading=t('Nuestra investigación · Borrador para conversar','Our investigation · Discussion draft');
 const pts=draftOrder.map(i=>[promptList()[i],state.notes[i].trim()||'_________________________________']);
 if(!paper){saveFile([heading,...pts.map(p=>p.join('\n'))].join('\n\n'),t('preguntas_de_mi_territorio.txt','community_questions.txt'));return}
 drawer.close();
 const node=document.querySelector('.printNotes');
 node.innerHTML='<h2>'+heading+'</h2>';
 for(let [q,v] of pts){const line=document.createElement('article');const a=document.createElement('h3'),b=document.createElement('p');a.textContent=q;b.textContent=v;line.append(a,b);node.append(line)}
 document.body.classList.add('printingNotes');window.print();
}
window.addEventListener('afterprint',()=>{
 if(document.body.classList.contains('printingNotes')){
  document.body.classList.remove('printingNotes');
  document.querySelector('.printNotes').replaceChildren();
  openDrawer('journal');
 }
});

function sources(){
 const items=[
 ...stats().map(([n,s,h,d,c,l])=>[l,c,h+' · '+n+' %',d]),
 ['https://www.usgs.gov/centers/new-york-water-science-center/science/hydrologic-cycle','USGS · Hydrologic Cycle',t('Del océano a la lluvia','From ocean to rain'),t('El dibujo representa una de las muchas rutas posibles del agua.','The illustration traces one of many possible water pathways.')],
 ['https://www.nasa.gov/general/how-did-life-begin-on-earth-we-asked-a-nasa-scientist-episode-42/','NASA · 2023',t('El origen de la vida','The origin of life'),t('Las fuentes hidrotermales y las lagunas se presentan como hipótesis.','Hydrothermal vents and ponds are hypotheses.')],
 ['https://zonacaral.gob.pe/es/ruta-caral/zona-arqueologica-aspero/','Zona Arqueológica Caral · Perú',t('Áspero y el valle de Supe','Áspero and the Supe valley'),external('https://www.gob.pe/institucion/caral/noticias/189237-dia-del-pescador-la-tecnologia-pesquera-en-peru-hace-5-mil-anos',t('Redes y tecnología pesquera hace cinco mil años.','Fishing gear and nets five thousand years ago.'))],
 ['https://www.unsw.edu.au/research/wrl/projects-and-research/coastsnap','CoastSnap · UNSW Sydney',t('Una fotografía repetida','Repeat photography'),t('Puntos de control, posición de cámara y seguimiento comunitario de la costa.','Control points, camera position and community monitoring of coastlines.')],
 ['https://pubs.usgs.gov/publication/ofr20251054/full','USGS · Open-File Report 2025–1054',t('Cómo interpretar la línea de agua','Interpreting the waterline'),t('Líneas de costa derivadas de imágenes, datum, mareas y efectos del oleaje. El modelo de la bandeja usa geometría de una pendiente constante.','Shorelines derived from imagery, reference levels, tides and wave effects. The tray model uses simple geometry on a constant slope.')],
 ['https://www.surfrider.org/news/rincon-chapter-installs-water-quality-signage-at-local-beaches','Surfrider Foundation · 2019',t('Rincón, Puerto Rico','Rincón, Puerto Rico'),t('Fuente directa de la organización que instaló los carteles con apoyo de la Universidad de Princeton.','First-hand account from the organisation that installed the signs with help from Princeton University.')],
 [unescoGuide,'Ocean Decade Citizen Science Data Sharing Guidelines · 2026',t('COI de la UNESCO · Serie 73','IOC of UNESCO · Series 73'),t('Participación y caso EEKN, pp. 6–8. Principios FAIR y CARE, pp. 9–10. Control de calidad, p. 15. Reconocimiento, p. 21. CARE aborda específicamente la gobernanza de los datos indígenas. La propuesta de la caleta es una interpretación editorial.','Participation and EEKN, pp. 6–8. FAIR and CARE, pp. 9–10. Quality control, p. 15. Credit, p. 21. CARE specifically addresses Indigenous data governance. The bay exercise is an editorial interpretation.')],
 ['https://tal.teias.org/es/m/mb/murray-bookchin-nosotros-los-verdes-nosotros-los-anarquistas.html','Murray Bookchin · Nosotros los verdes, nosotros los anarquistas',t('Ecología social','Social ecology'),t('Pasaje sobre cultura popular, sección «Ningún regalo de Parte del Estado». La aplicación a la investigación oceánica es una lectura propia del ensayo.','Passage on popular culture, under “Ningún regalo de Parte del Estado”. English rendering from the Spanish passage. The link to ocean research is our interpretation.')+'<br>'+external(socialEcology,'Ecología social. Apuntes desde un anarquismo verde (PDF)')]
 ];
 return items.map(([url,c,h,d])=>'<article><h3>'+h+'</h3><p>'+d+'</p>'+external(url,c)+'</article>').join('')+'<article><h3>'+t('Sobre esta edición','About this edition')+'</h3><p>'+t('La caleta, la escuela, Elena, Inés, el proyecto y todas las mediciones son ficticios. Los capítulos 03 a 05 usan datos simulados. Los casos de Áspero, CoastSnap y Rincón están documentados. Las ilustraciones son interpretaciones artísticas generadas con IA.','The village, school, Elena, Inés, waterfront plan and all measurements are fictional. Chapters 03–05 use simulated data. Áspero, CoastSnap and Rincón are documented examples. The illustrations are AI-generated artistic interpretations.')+'</p><p>'+t('Inspiración visual','Visual inspiration')+' · Bread &amp; Butter, <em>Butter Party</em> (ALFA, 1981, ALR-25003). '+external('https://github.com/sebacornnejo/butter-party-visual-grammar','Butter Party Visual Grammar')+'.</p></article>';
}


const drawer=$('drawer');
function openDrawer(mode,id){
 const menu=mode==='index';
 const content=mode==='journal'?journal():menu?'<nav>'+['portada',...keys].map((id,i)=>'<a href="#'+id+'"><span>'+(i?'0'+i:burst)+'</span>'+(i?chapters()[i-1]:t('Portada','Cover'))+'</a>').join('')+'<a href="#manifiesto"><span>'+curls+'</span>'+t('Manifiesto ilustrado','Illustrated manifesto')+'</a></nav>'+call('journal',t('Mi borrador','My draft'))+sourceBtn(t('Fuentes y créditos','Sources and credits'))+'<div class="small offline">'+offline()+'</div>':sources();
 drawer.innerHTML='<div class="topdrawer"><h2 id="drawerTitle">'+(mode==='journal'?t('Tu territorio','Your place'):menu?t('Índice','Contents'):t('Fuentes y créditos','Sources and credits'))+'</h2><button class="close" data-action="close" aria-label="'+t('Cerrar','Close')+'">'+closeIcon+'</button></div>'+content;
 if(!drawer.open)drawer.showModal();drawer.scrollTop=0;shadeNotes();
 drawer.querySelector('.close').focus({preventScroll:true});
 if(!menu && id){const idx={hilo:4,memoria:6,medir:8,bahia:7,datos:10,asamblea:9,cultura:11}[id];const target=drawer.querySelectorAll('article')[idx];if(target)drawer.scrollTop=target.offsetTop-drawer.querySelector('.topdrawer').offsetHeight}
}
drawer.onclick=e=>{if(e.target.closest('a[href^="#"]')||(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left))drawer.close()};
function saveFile(s,name,mime='text/plain'){
 const data=URL.createObjectURL(new Blob(['\ufeff',s],{type:mime+';charset=utf-8'}));
 const a=document.createElement('a');a.href=data;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(data),10000);
}
function changeLanguage(next){
 if(next===en)return;
 const ids=['portada','pregunta',...keys,'manifiesto','hoja1','hoja2','hoja3','hoja4','hoja5'];const current=ids.filter(k=>$(k).getBoundingClientRect().top<innerHeight*.4).pop()||ids[0];
 const before=$(current).getBoundingClientRect().top;
 const wasOpen=[...document.querySelectorAll('details')].map(d=>d.open);
 const fraction=(parseFloat(getComputedStyle(document.querySelector('header')).height)-before)/$(current).offsetHeight;
 const stayTop=scrollY<4;
 en=next;const url=new URL(location);url.searchParams.set('lang',lang());
 try{history.replaceState(null,'',url)}catch{}
 render();
 document.querySelectorAll('details').forEach((d,i)=>d.open=wasOpen[i]);
 const restore=()=>window.scrollTo({top:stayTop?0:scrollY+$(current).getBoundingClientRect().top+fraction*$(current).offsetHeight-document.querySelector('header').offsetHeight,behavior:'instant'});
 restore();requestAnimationFrame(restore);
 document.querySelector('[data-action="'+lang()+'"]').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {action,key,opt,fact:f,place}=b.dataset;
 if(action==='index'||action==='sources'||action==='journal')openDrawer(action,b.closest('section')?.id);
 if(action==='close')drawer.close();
 if(action==='html'){
   const name='notas_del_oceano_ciencia.html';
   const prev=b.textContent;b.disabled=true;b.textContent=t('Preparando el ensayo…','Preparing the essay…');
   fetch(name).then(r=>{if(!r.ok)throw Error();return r.text()}).then(raw=>{
    if(!raw.includes('data:image/webp'))throw Error();
    saveFile(raw,name,'text/html');
   }).catch(()=>{const a=document.createElement('a');a.href=name;a.download=name;a.click()}).finally(()=>{b.textContent=prev;b.disabled=false});
 }
 if(action==='es'||action==='en')changeLanguage(action==='en');

 if(action==='csv'){
 const csv=t('invierno,hora,marea,foto_en_grupo,cubierto,borrosa,simulada','winter,time,tide,within_group_id,covered,blurred,simulated')+'\n'+photographs.map(x=>[x.year,'08:00',x.high?t('alta','high'):t('baja','low'),x.d,+x.wet,+x.blur,1].join(',')).join('\n');
 saveFile(csv,t('escalera_datos_simulados.csv','steps_simulated_records.csv'),'text/csv');
 }
 if(key){state[key]=+opt;document.querySelectorAll('[data-key="'+key+'"]').forEach(el=>el.setAttribute('aria-pressed',el===b));({season:updateRecord,deal:agreements,layer:paintBands,choice:request})[key]();if(key==='season'||key==='deal')request()}
 if(f!==undefined){state.fact=state.fact===+f?-1:+f;fact()}
 if(action==='saveNotes'||action==='printNotes')exportNotes(action==='printNotes');
 if(action==='clearNotes'&&confirm(t('¿Borrar todas tus respuestas de esta pestaña?','Clear all your answers in this tab?'))){
  state.notes.fill('');remember();shadeNotes();
 }
 if(action==='print'){document.body.classList.remove('printingNotes');document.querySelectorAll('.leaf img').forEach(im=>im.loading='eager');Promise.all([...document.querySelectorAll('.leaf img')].map(el=>el.decode().catch(()=>{}))).then(()=>window.print())}
 if(action==='example')saveFile(t('Caso ficticio · Ejemplo de discusión con datos simulados','Fictional case · Discussion example with simulated data')+'\n\n'+[...$('request').querySelectorAll('h3,p')].map(p=>p.textContent).join('\n\n')+'\n\n'+(state.deal===2?t('Margen simulado por medición','Simulated margin per measurement')+' ±'+state.error+' m':''),t('ejemplo_ficticio_de_la_caleta.txt','fictional_bay_example.txt'));
});
document.addEventListener('input',e=>{
 const b=e.target;
 if(['shift','slope'].includes(b.id)){state[b.id]=+b.value;model()}
 if(b.id==='error'){state.error=+b.value;bounds();request()}
 if(b.id==='record'){state.record=+b.checked;updateRecord();request()}
 if(b.dataset.note!==undefined){state.notes[+b.dataset.note]=b.value;remember();shadeNotes()}
});
function render(){
 document.documentElement.lang=lang();document.title=title()+' · '+t('Notas del océano','Ocean Notes');
 $('issue').innerHTML=cover()+chapterIntro()+first()+memory()+evidence()+toolsChapter()+together()+power()+collective()+finish();
 fact();updateRecord();model();paintBands();bounds();agreements();request();shadeNotes();paint();
}

const root=document.documentElement;
let turnY=0;
function paint(){
 const max=Math.max(0,root.scrollHeight-innerHeight);
 const y=Math.min(max,Math.max(0,scrollY));
 const bar=document.querySelector('.progress');
 if(bar)bar.style.transform='scaleX('+(max?y/max:0)+')';
 return y;
}
function readScroll(){
 const y=paint();
 if(drawer.open)return;
 root.classList.remove('peek-nav');
 // Trigger on accumulated travel so tiny trackpad corrections cannot toggle the masthead.
 const folded=root.classList.contains('reading-mode');
 turnY=folded?Math.max(turnY,y):Math.min(turnY,y);
 if(y<=5 || (folded?turnY-y>=36:y-turnY>=20)){
  root.classList.toggle('reading-mode',y>5&&!folded);
  turnY=y;
 }
}
window.addEventListener('scroll',readScroll,{passive:true});
window.addEventListener('resize',paint);
document.addEventListener('pointermove',ev=>{
 if(ev.pointerType!=='mouse'||ev.buttons||drawer.open||!root.classList.contains('reading-mode'))return;
 if(ev.clientY<=7)root.classList.add('peek-nav');
 else if(root.classList.contains('peek-nav')&&ev.clientY>document.querySelector('header').offsetHeight+8)root.classList.remove('peek-nav');
},{passive:true});
root.addEventListener('pointerleave',()=>root.classList.remove('peek-nav'));
new ResizeObserver(paint).observe($('issue'));
render();
if(location.hash)document.fonts.ready.then(()=>$(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}));
