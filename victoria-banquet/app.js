const $=s=>document.querySelector(s);
const dishes=[
 ['Утиная грудка с вишней','Утиная грудка, вишня, мясной соус, зелень.','Обжаренная грудка с хрустящей кожицей и вишнёвым соусом.'],
 ['Гребешок с зелёным яблоком','Гребешок, зелёное яблоко, травяное масло, укроп.','Тонко нарезанный гребешок с сочным яблоком и ароматным маслом.'],
 ['Томлёная говяжья щека','Говяжья щека, картофель, сливочное масло, мясной соус, зелень.','Мягкое мясо медленного томления на картофельном креме.'],
 ['Павлова с малиной','Яичный белок, сахар, сливки, ваниль, малина.','Воздушная меренга с ванильным кремом и свежими ягодами.']
];
const packs={70000:[2,3],90000:[1,0,3],120000:[1,0,2,3]};
const labels=['Событие','Меню','Рассадка','Итог'];
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₩';
const state={date:'',time:'18:00',guests:20,rate:0,tables:[],layoutGuests:0};
let step=0,selected=0,moving=false,openRate=0,resumeStep=0;
function nowSeoul(){const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const val=k=>parts.find(p=>p.type===k).value;return val('year')+'-'+val('month')+'-'+val('day')+'T'+val('hour')+':'+val('minute')}
const portions=['240 г','110 г','280 г','140 г'];
const glyph={date:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/>',time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3q3 1 3 5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>'};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+glyph[name]+'</svg>'}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='victoria-banquet-draft-v3';
try{const d=JSON.parse(localStorage.getItem(storageKey));if(d&&/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&/^\d{2}:\d{2}$/.test(d.time)&&Number.isInteger(d.guests)&&d.guests>=1&&d.guests<=300&&Array.isArray(d.tables)&&d.tables.length<=25&&d.tables.every(t=>Number.isFinite(t.x)&&Number.isFinite(t.y)&&t.x>=8&&t.x<=92&&t.y>=8&&t.y<=92&&Number.isInteger(t.seats)&&t.seats>=1&&t.seats<=12&&typeof t.label==='string')){Object.assign(state,{date:d.date,time:d.time,guests:d.guests,rate:packs[d.rate]?d.rate:0,tables:d.tables});resumeStep=d.date+'T'+d.time>nowSeoul()?(state.rate&&state.tables.length?3:2):1;openRate=state.rate}}catch{}
function saveDraft(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{const hint=$('#savehint');if(hint)hint.textContent='Браузер не разрешил сохранить схему.'}}
function freshLayout(){let n=Math.min(25,Math.ceil(state.guests/8)),left=state.guests;const cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols);state.tables=[];for(let i=0;i<n;i++){const seats=Math.ceil(left/(n-i));state.tables.push({x:(i%cols+.5)*100/cols,y:(Math.floor(i/cols)+.5)*100/rows,seats,label:''});left-=seats}}
function freePoint(){let best={x:50,y:50},distance=-1;for(let x=10;x<=90;x+=10)for(let y=10;y<=90;y+=10){const near=Math.min(...state.tables.map(t=>(x-t.x)**2+(y-t.y)**2));if(near>distance){distance=near;best={x,y}}}return best}
function seats(){return state.tables.reduce((n,t)=>n+t.seats,0)}
function tableName(i){return i===0?'Главный стол':'Стол '+i}
function board(preview=false){const tables=state.tables.map((t,i)=>{const tag=preview?'div':'button';let chairs='';for(let n=0;n<t.seats;n++)chairs+='<i style="--a:'+n*360/t.seats+'deg"></i>';return '<'+tag+' class="roundtable '+(i===0?'principal':'')+'" style="left:'+t.x+'%;top:'+t.y+'%" '+(preview?'':'data-table="'+i+'"')+' aria-label="'+safe(tableName(i)+' '+t.label+', мест '+t.seats)+'">'+chairs+'<span>'+safe(t.label||tableName(i))+'</span><small>'+t.seats+'</small></'+tag+'>'}).join('');return '<div class="floorplan '+(preview?'readonly':'')+'">'+tables+'</div>'+(preview?'<ul class="legend">'+state.tables.map((t,i)=>'<li>'+tableName(i)+(t.label?' · '+safe(t.label):'')+' · '+t.seats+' мест</li>').join('')+'</ul>':'')}
function editTable(i){selected=i;const t=state.tables[i];$('#detail').innerHTML='<h2>'+tableName(i)+'</h2><form id="tableform"><label>Подпись стола<input id="tablelabel" maxlength="60" placeholder="Родители невесты" value="'+safe(t.label)+'"></label><label>Количество стульев<input id="tablechairs" type="number" min="1" max="12" step="1" required value="'+t.seats+'"></label><div class="actions">'+(i?'<button type="button" class="ghost" data-delete>Убрать стол</button>':'')+'<button class="gold">Сохранить</button></div></form>';$('#dish').showModal()}
let drag=null,skipClick=false;
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-table]');if(!b||!e.isPrimary||e.button!==0)return;const i=Number(b.dataset.table),t=state.tables[i];drag={b,i,pointer:e.pointerId,x:e.clientX,y:e.clientY,ox:t.x,oy:t.y,rect:b.parentNode.getBoundingClientRect(),moved:false};b.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!drag||drag.pointer!==e.pointerId)return;const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<4)return;d.moved=true;const t=state.tables[d.i];t.x=clamp(d.ox+100*dx/d.rect.width,8,92);t.y=clamp(d.oy+100*dy/d.rect.height,8,92);d.b.style.left=t.x+'%';d.b.style.top=t.y+'%';d.b.style.zIndex=2});
function finishDrag(e){if(!drag||drag.pointer!==e.pointerId)return;if(drag.moved){skipClick=true;setTimeout(()=>skipClick=false,0);saveDraft()}drag.b.style.zIndex='';drag=null}
document.addEventListener('pointerup',finishDrag);document.addEventListener('pointercancel',finishDrag);
document.addEventListener('keydown',e=>{const b=e.target.closest('[data-table]');const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!b||!dirs[e.key])return;e.preventDefault();const t=state.tables[Number(b.dataset.table)],[dx,dy]=dirs[e.key];t.x=clamp(t.x+dx,8,92);t.y=clamp(t.y+dy,8,92);b.style.left=t.x+'%';b.style.top=t.y+'%';saveDraft()});
function frame(title,body){return '<section class="page"><div class="steps">'+labels.map((l,i)=>'<span class="'+(i+1===step?'on':'')+'" '+(i+1===step?'aria-current="step"':'')+'>'+l+'</span>').join('')+'</div><div class="eyebrow">VICTORIA</div><h1>'+title+'</h1>'+body+'</section>'}
function actions(next){return '<div class="actions"><button type="button" class="ghost" data-back>Назад</button>'+next+'</div>'}
function render(){let html;
 if(step===0)html='<section class="cover"><div><div class="eyebrow">БАНКЕТНЫЙ ЗАЛ</div><h1>Ваш вечер<br><em>в Victoria</em></h1><button class="gold" data-start>Заказать банкет</button></div></section>';
 if(step===1)html=frame('Ваше событие','<form id="event"><div class="eventcard"><div class="eventphoto"></div><div class="eventfields"><label><span>'+icon('date')+'Дата банкета</span><input id="date" type="date" required min="'+nowSeoul().slice(0,10)+'" value="'+state.date+'"></label><label><span>'+icon('time')+'Время начала</span><input id="time" type="time" required value="'+state.time+'"></label><label class="guestfield"><span>'+icon('people')+'Количество гостей</span><span class="counter"><button type="button" data-guests="-1" aria-label="Меньше гостей">'+icon('minus')+'</button><input id="guests" type="number" min="1" max="300" step="1" required value="'+state.guests+'"><button type="button" data-guests="1" aria-label="Больше гостей">'+icon('plus')+'</button></span></label></div></div>'+actions('<button class="gold">Выбрать меню</button>')+'</form>');
 if(step===2)html=frame('Выберите меню','<p class="hint">Стоимость на одного гостя. Блюда и фотографии демонстрационные.</p><div class="packages">'+Object.entries(packs).map(([r,ids])=>'<details '+(Number(r)===openRate?'open':'')+'><summary>'+money(+r)+' <small>/ гость '+(state.rate==r?'· выбрано':'')+'</small>'+icon('down')+'</summary><div class="interior">'+ids.map(i=>'<button class="dishrow" data-dish="'+i+'"><img src="img/dish-'+i+'.webp" alt=""><span><b>'+dishes[i][0]+'</b><small>'+portions[i]+' · 1 порция</small></span>'+icon('right')+'</button>').join('')+'<button class="gold" data-rate="'+r+'">Выбрать за '+money(+r)+'</button></div></details>').join('')+'</div>'+actions(state.rate?'<button class="gold" data-layout>К рассадке</button>':''));
 if(step===3)html=frame('Расстановка столов','<div class="floorbar"><span>'+state.tables.length+' / 25 столов</span><button class="ghost" data-add '+(state.tables.length>=25?'disabled':'')+'>'+icon('plus')+' Добавить стол</button></div><p class="hint">Перетащите стол пальцем или мышью. Нажмите на него, чтобы указать подпись и число стульев.</p>'+board()+'<p id="seatstat" role="status"></p><small class="hint" id="savehint">Схема сохраняется на этом устройстве.</small>'+actions('<button class="gold" data-total>Итоговая цена</button>'));
 if(step===4)html=frame('Ваш банкет','<div class="panel">'+[['Дата и время',state.date.split('-').reverse().join('.')+' · '+state.time],['Количество гостей',state.guests],['Меню на гостя',money(state.rate)],['Столы / места',state.tables.length+' / '+seats()]].map(([l,v])=>'<div class="sumrow"><span>'+l+'</span><strong>'+v+'</strong></div>').join('')+'<p>'+packs[state.rate].map(i=>dishes[i][0]).join(' · ')+'</p><div class="total"><div>Итого за меню<br><small>'+state.guests+' × '+money(state.rate)+'</small></div><strong>'+money(state.guests*state.rate)+'</strong></div></div><h2 style="margin:24px 0 12px">План зала</h2>'+board(true)+'<p class="hint">Предварительный расчёт. Доступность даты и дополнительные услуги подтверждает администратор.</p>'+actions('<button class="gold" data-print>Сохранить в PDF / печать</button>'));
 $('#app').innerHTML=html;if(step===3)stat()}
function stat(){const diff=state.guests-seats();$('#seatstat').className=diff?'warning':'stat';$('#seatstat').textContent='Гостей: '+state.guests+' · Стульев: '+seats()+(diff>0?' · Добавьте мест: '+diff:diff<0?' · Уберите лишние места: '+(-diff):' · Все гости размещены')}
function go(n){step=n;moving=false;saveDraft();render();window.scrollTo(0,0)}
function layout(){if(!state.tables.length)freshLayout();go(3)}
function detail(i){const d=dishes[i];$('#detail').innerHTML='<img src="img/dish-'+i+'.webp" alt="'+d[0]+'"><h2>'+d[0]+'</h2><p>'+d[2]+'</p><div class="weight">'+portions[i]+' · 1 порция</div><h3>Ингредиенты</h3><p>'+d[1]+'</p>';$('#dish').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button,a.brand');if(!b)return;const a=b.dataset;
 if(b.classList.contains('brand')){e.preventDefault();go(0)}
 if('start'in a)go(resumeStep||1);if('back'in a)go(step-1);
 if('dish'in a)detail(+a.dish);if(b.id==='close')$('#dish').close();
 if('rate'in a){state.rate=openRate=+a.rate;layout()}if('layout'in a)layout();
 if('guests'in a){const g=$('#guests');g.value=clamp((Number(g.value)||1)+Number(a.guests),1,300)}
 if('table'in a&&!skipClick)editTable(Number(a.table));
 if('add'in a&&state.tables.length<25){const pos=freePoint();state.tables.push({...pos,seats:clamp(state.guests-seats(),1,12),label:''});saveDraft();render();editTable(state.tables.length-1)}
 if('delete'in a&&selected>0){state.tables.splice(selected,1);selected=0;$('#dish').close();saveDraft();render()}
 if('total'in a){if(seats()===state.guests)go(4);else $('#seatstat').scrollIntoView({block:'center'})}
 if('print'in a)window.print()
});
document.addEventListener('input',e=>{if(step===1)$('#time').setCustomValidity('')});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='tableform'){const t=state.tables[selected];t.label=$('#tablelabel').value.trim();t.seats=Number($('#tablechairs').value);$('#dish').close();saveDraft();render();return}if(e.target.id!=='event')return;const date=$('#date').value,time=$('#time').value;if(date+'T'+time<=nowSeoul()){$('#time').setCustomValidity('Выберите будущее время по Сеулу');$('#time').reportValidity();return}state.date=date;state.time=time;state.guests=Number($('#guests').value);go(2)});
render();
