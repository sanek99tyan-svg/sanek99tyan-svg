const dishes=[
 ['plov','Ташкентский плов','Горячее',15000,'400 г','Рис, говядина, морковь, чеснок и зира.'],
 ['shash-lamb','Шашлык из баранины','Мангал',17000,'250 г','Баранина на углях с маринованным луком.'],
 ['shurpa','Шурпа','Супы',12000,'450 мл','Наваристый бульон с мясом и овощами.'],
 ['achichuk','Ачичук','Салаты',6500,'180 г','Тонко нарезанные томаты, лук и зелень.'],
 ['dolma','Домашняя долма','Горячее',14000,'300 г','Виноградные листья с начинкой из мяса и риса.'],
 ['raspberry','Малиновый лимонад','Напитки',6000,'350 мл','Малина, лёд и газированная вода.']
];
const $=s=>document.querySelector(s);
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₩';
const icons={bag:'<path d="M5 7h14l1 14H4L5 7Z M9 8V6a3 3 0 0 1 6 0v2"/>',table:'<path d="M3 9h18M5 9l-1 11m15-11 1 11M8 6h8M10 3h4"/>',delivery:'<path d="M2 6h12v11H2z M14 10h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',book:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18m-14 4h4"/>',search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>'};
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[e.dataset.icon]+'</svg>');
let saved={};try{saved=JSON.parse(localStorage.getItem('sabina-menu-v1'))||{}}catch{}
let cart=Object.fromEntries(dishes.map(([id])=>[id,Math.max(0,Math.min(99,parseInt(saved.cart?.[id])||0))]));
const qr=new URLSearchParams(location.search).get('table');
const tablePage=document.body.dataset.page==='table';
const validTable=v=>/^[1-9]\d{0,2}$/.test(v);
function tableURL(number){const url=new URL('meridian-table.html',location.href);if(validTable(number))url.searchParams.set('table',number);return url}
if(!tablePage&&validTable(qr))location.replace(tableURL(qr));
let mode=tablePage?'table':'delivery';
let table=validTable(qr)?qr:'';
if(tablePage&&table)$('#tableCaption').textContent='Стол № '+table+' · Выбирайте блюда и добавляйте их в заказ.';
let selected='plov',category='Все',timer;const panel=$('#panel'),inside=$('#inside');
const total=()=>dishes.reduce((n,[id,,,price])=>n+cart[id]*price,0);
function save(){try{localStorage.setItem('sabina-menu-v1',JSON.stringify({cart,mode}))}catch{}}
function notice(message){$('#toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',1800)}
function step(id){const name=dishes.find(d=>d[0]===id)[1];return cart[id]?'<span class="step"><button data-minus="'+id+'" aria-label="Убрать порцию: '+name+'">−</button><b>'+cart[id]+'</b><button data-plus="'+id+'" aria-label="Добавить порцию: '+name+'">+</button></span>':'<button class="add" data-plus="'+id+'" aria-label="Добавить: '+name+'">+</button>'}
function render(){
 const qty=Object.values(cart).reduce((a,b)=>a+b,0);$('#count').textContent=qty;$('#floatCart').hidden=!qty;$('#floatCart').textContent='Корзина · '+qty+'  |  '+money(total());
 document.querySelectorAll('.services [data-act]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===mode));
 $('#cats').innerHTML=['Все',...new Set(dishes.map(d=>d[2]))].map(c=>'<button data-cat="'+c+'" aria-pressed="'+(category===c)+'">'+c+'</button>').join('');
 const query=$('#search').value.trim().toLowerCase();
 const choices=dishes.filter(d=>(category==='Все'||category===d[2])&&(d[1]+' '+d[5]).toLowerCase().includes(query));
 const focus=choices.find(d=>d[0]===selected)||choices[0];
 if(!focus){$('#spot').innerHTML='<p class="empty">Блюд не найдено. Измените запрос или категорию.</p>';$('#grid').innerHTML='';return}
 const [id,name,group,price,size]=focus;selected=id;
 $('#spot').innerHTML='<button class="platter" data-open="'+id+'" aria-label="Подробнее: '+name+'"><img src="img/'+id+'.webp" alt="'+name+'"></button><div class="dishcopy"><small>'+group+' · '+size+'</small><h1><button data-open="'+id+'">'+name+'</button></h1><p>'+descriptions[id]+'</p><button class="ingredients" data-open="'+id+'">Состав и подробности</button><div class="purchase"><b>'+money(price)+'</b><button class="primary" data-plus="'+id+'">＋ В заказ</button></div></div>';
 $('#grid').innerHTML=choices.map(([key,label,,cost])=>'<button class="thumb" data-select="'+key+'" aria-pressed="'+(key===id)+'"><img src="img/'+key+'.webp" alt=""><span>'+label+'</span><b>'+money(cost)+'</b></button>').join('');

}
function openPanel(markup){inside.innerHTML=markup;if(!panel.open)panel.showModal()}
const demo='<div class="demo">Демонстрация. Заявка остаётся на этом устройстве. Используйте тестовые данные.</div>';
const field=(label,attrs)=>'<label>'+label+'<input required '+attrs+'></label>';
const phone=()=>field('Телефон','type="tel" name="phone" minlength="7" maxlength="24" autocomplete="tel"');
const nameField=()=>field('Имя','name="guest" maxlength="80" autocomplete="given-name"');
function showCart(draft={}){
 const rows=dishes.filter(d=>cart[d[0]]).map(([id,name,,price])=>'<div class="row line"><div>'+name+'<small>'+money(price*cart[id])+'</small></div>'+step(id)+'</div>').join('');
 openPanel('<h2>Корзина</h2>'+(rows?rows+'<div class="row"><strong>Сумма блюд</strong><strong>'+money(total())+'</strong></div><div class="modes">'+(tablePage?[['table','За столом']]:[['table','За столом'],['delivery','На дом']]).map(([id,label])=>'<button data-mode="'+id+'" aria-pressed="'+(id===mode)+'">'+label+'</button>').join('')+'</div><form id="order">'+(mode==='table'?field('Номер стола','name="table" type="number" min="1" max="999" value="'+table+'"'):nameField()+phone()+field('Адрес доставки','name="address" autocomplete="street-address" maxlength="240"'))+'<label>Комментарий к заказу<textarea name="note" rows="2" maxlength="300"></textarea></label>'+demo+'<button class="primary">Оформить демозаказ</button></form>':'<p>Выберите блюда в меню, и они появятся здесь.</p><button class="primary" data-act="menu">Перейти к меню</button>'));
 for(const [key,value] of Object.entries(draft)){const input=$('#order')?.elements.namedItem(key);if(input)input.value=value}
}
function localDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function booking(){openPanel('<h2>Бронь стола</h2><form id="booking">'+field('Дата','type="date" name="date" min="'+localDate()+'" value="'+localDate()+'"')+field('Время','type="time" name="time"')+field('Количество гостей','name="guests" type="number" min="1" max="30" value="2"')+nameField()+phone()+demo+'<button class="primary">Оформить демобронь</button></form>')}
function draft(){return $('#order')?Object.fromEntries(new FormData($('#order'))):{}}
const descriptions={
 plov:'Говядину томят с морковью и зирой, затем добавляют рис. Он впитывает мясной бульон и остаётся рассыпчатым. Плов подают с мягким чесноком.',
 'shash-lamb':'Кусочки баранины обжаривают на шампуре до румяной корочки. Маринованный лук добавляет лёгкую кислинку и оттеняет вкус мяса.',
 shurpa:'В основе шурпы — насыщенный мясной бульон. Крупные кусочки овощей медленно варятся вместе с мясом, сохраняя форму и мягкую текстуру.',
 achichuk:'Сочные помидоры и лук нарезают тонкими ломтиками и смешивают с зеленью. Лёгкий салат хорошо дополняет плов и блюда с мангала.',
 dolma:'Мясо и рис заворачивают в виноградные листья и медленно тушат. Листья придают начинке лёгкую кислинку и пряный аромат.',
 raspberry:'Яркий ягодный лимонад на газированной воде. Сочетание малины и льда даёт свежий, слегка кисловатый вкус.'
};
let currentDish,portions;
function updatePortions(){
 const max=99-cart[currentDish[0]];
 $('#portions').textContent=portions;
 $('#fewer').disabled=portions<=1;
 $('#more').disabled=portions>=max;
 $('#addDish').disabled=!max;
 $('#addDish').textContent=max?'Добавить в заказ · '+money(portions*currentDish[3]):'В заказе уже 99 порций';
}
function showDish(id){
 currentDish=dishes.find(d=>d[0]===id);portions=1;
 const [,name,category,,size,composition]=currentDish;
 openPanel('<img class="dishPhoto" src="img/'+id+'.webp" alt="'+name+'"><small>'+category+' · '+size+'</small><h2>'+name+'</h2><p>'+descriptions[id]+'</p><h3>Состав</h3><p>'+composition+'</p><div class="row detailFoot"><span class="step"><button id="fewer" aria-label="Уменьшить количество">−</button><b id="portions"></b><button id="more" aria-label="Увеличить количество">+</button></span><button id="addDish" class="primary"></button></div>');
 updatePortions()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');const card=e.target.closest('[data-dish]');
 if(card&&(!b||b.dataset.detail)){showDish(card.dataset.dish);return}
 if(!b)return;
 if(b.dataset.open){showDish(b.dataset.open);return}
 if(b.dataset.select){selected=b.dataset.select;render();return}
 if(b.id==='more'||b.id==='fewer'){portions+=b.id==='more'?1:-1;updatePortions();return}
 if(b.id==='addDish'){cart[currentDish[0]]+=portions;save();render();panel.close();notice('Добавлено в заказ');return}
 const {act,cat,plus,minus,mode:next}=b.dataset;
 if(cat){category=cat;render();return}
 if(plus||minus||act==='heroAdd'){const id=plus||minus||'plov',data=draft();cart[id]=Math.max(0,Math.min(99,cart[id]+(minus?-1:1)));save();render();if(panel.open)showCart(data);else if(!minus)notice('Добавлено в корзину');return}
 if(next==='table'&&!tablePage){location.assign(tableURL(table));return}if(next){const data=draft();mode=next;save();render();showCart(data);return}
 if(act==='cart')showCart();if(act==='book')booking();if(act==='close')panel.close();
 if(act==='table'){location.assign(tableURL(table));return}if(act==='delivery'){mode=act;save();render();notice(act==='table'?'Заказ за столом':'Заказ на дом');$('#menu').scrollIntoView()}
 if(act==='menu'){panel.close();$('#menu').scrollIntoView()}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;const values=new FormData(f);let summary;
 if(f.id==='booking'){const dt=values.get('date')+'T'+values.get('time');if(new Date(dt)<=new Date()){f.time.setCustomValidity('Выберите будущее время');f.time.reportValidity();return}summary=values.get('date').split('-').reverse().join('.')+' в '+values.get('time')+' · Гостей: '+Number(values.get('guests'))}
 else{summary=(mode==='delivery'?'Доставка':'Стол '+Number(values.get('table')))+' · '+money(total());if(mode==='table')table=String(Number(values.get('table')));for(const id in cart)cart[id]=0;save();render()}
 openPanel('<h2>'+(f.id==='booking'?'Пример брони':'Пример заказа')+'</h2><p id="summary"></p><p class="demo">Демонстрация завершена. Ресторан не получил заявку.</p><button class="primary" data-act="menu">Вернуться в меню</button>');$('#summary').textContent=summary
});
document.addEventListener('input',e=>{if(e.target.id==='search')render();if(e.target.closest('#booking'))$('#booking').time.setCustomValidity('')});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
render();
