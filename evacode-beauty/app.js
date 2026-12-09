const products=[
 [1452467,'Curación','Lacto Aquanic Cream Mask','Крем-маска','Маски',34000,'Кремовая маска с ферментированными экстрактами. Вариант для дополнительного этапа вечернего ухода.'],
 [1452364,'Curación','Lacto Care Milk Cleansing','Очищающее молочко','Очищение',42000,'Молочко с кремовой текстурой. Наносится на сухую кожу и смывается тёплой водой.'],
 [1452401,'Curación','Lacto Care Calming Toner','Увлажняющий тонер','Тонизирование',42000,'Тонер с экстрактом центеллы и гиалуроновой кислотой для этапа после очищения.'],
 [1452441,'Curación','Lacto Care Barrier Essence','Эссенция для лица','Эссенции',34000,'Увлажняющая эссенция линии Lacto Care для ежедневного ухода.'],
 [2830967,'JOGABI','AC Control Cleansing Foam','Пенка для умывания · 150 мл','Очищение',34000,'Пенка серии AC Control для ежедневного очищения лица.'],
 [2830278,'JOGABI','AC Control Calming Cream','Крем для лица · 30 мл','Кремы',65000,'Лёгкий ежедневный крем серии AC Control для завершающего этапа ухода.'],
 [2830981,'JOGABI','CYTO9 Serum','Сыворотка · 30 мл','Сыворотки',80000,'Концентрированная сыворотка для отдельного этапа между очищением и кремом.'],
 [1527608,'TOM-TIT-TOT','Brightning X5 Serum','Сыворотка для лица','Сыворотки',51000,'Сыворотка линии X5 от корейского бренда TOM-TIT-TOT.']
].map(([sku,brand,name,type,cat,price,desc],index)=>({sku,brand,name,type,cat,price,desc,photo:photos[index]}));
const $=s=>document.querySelector(s),modal=$('#modal'),panel=$('#body');
const icons={heart:'<path d="M20.8 5.7c-2-2.2-5.3-1.9-7.3.2L12 7.5l-1.5-1.6C8.5 3.8 5.2 3.5 3.2 5.7c-2 2.3-1.6 5.3.4 7.4L12 21l8.4-7.9c2-2.1 2.4-5.1.4-7.4z"/>',search:'<circle cx="10.3" cy="10.3" r="6.8"/><path d="m15.5 15.5 5 5"/>',bag:'<path d="M4 7h16l1 14H3L4 7Zm5 1V6a3 3 0 0 1 6 0v2"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₩',product=sku=>products.find(p=>p.sku===Number(sku));
let data={};try{data=JSON.parse(localStorage.getItem('eva-edit-v1'))||{}}catch{}
const fav=new Set(products.filter(p=>data.fav?.includes?.(p.sku)).map(p=>p.sku)),cart=new Map();
products.forEach(p=>{const n=Number(data.cart?.[p.sku]);if(Number.isInteger(n)&&n>0&&n<=99)cart.set(p.sku,n)});
let cat='Все',brand='',favorites=false,timer,mode='';
const categories=['Все','Очищение','Тонизирование','Эссенции','Сыворотки','Кремы','Маски'];
const order=[0,4,7,2,1,5,3,6];
function save(){try{localStorage.setItem('eva-edit-v1',JSON.stringify({fav:[...fav],cart:Object.fromEntries(cart)}))}catch{}}
function flash(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',1600)}
function photo(p,cls=''){return '<img class="'+cls+'" src="'+p.photo+'" alt="'+p.brand+' '+p.name+'" loading="lazy" referrerpolicy="no-referrer">'}
function count(){return [...cart.values()].reduce((a,b)=>a+b,0)}
function quantityControl(p){
 const n=cart.get(p.sku)||0;
 if(!n)return '<button class="plus" data-add="'+p.sku+'" aria-label="Добавить '+p.name+'">'+icon('plus')+'</button>';
 return '<div class="qty"><button data-dec="'+p.sku+'" aria-label="Уменьшить количество '+p.name+'">−</button><b aria-live="polite">'+n+'</b><button data-add="'+p.sku+'" aria-label="Увеличить количество '+p.name+'" '+(n>=99?'disabled':'')+'>+</button></div>'
}
function render(){let query=$('#query').value.trim().toLowerCase();let visible=order.map(i=>products[i]).filter(p=>(cat==='Все'||cat===p.cat)&&(!brand||brand===p.brand)&&(!favorites||fav.has(p.sku))&&[p.name,p.brand,p.cat,p.type,String(p.sku)].join(' ').toLowerCase().includes(query));
 if($('#sort').value!=='featured')visible.sort((a,b)=>($('#sort').value==='asc'?1:-1)*(a.price-b.price));
 $('#count').textContent=count();$('#tabs').innerHTML=categories.map(c=>'<button data-cat="'+c+'" aria-pressed="'+(cat===c)+'">'+c+'</button>').join('');
 $('#context').innerHTML=(brand||favorites)?'<button class="pill" data-action="reset">'+(favorites?'Избранное':brand)+' ×</button>':'';
 $('#grid').innerHTML=visible.length?visible.map(p=>'<article class="card"><button class="visual" data-detail="'+p.sku+'" aria-label="Подробнее о '+p.name+'">'+photo(p)+'</button><button class="heart" aria-label="В избранное: '+p.name+'" aria-pressed="'+fav.has(p.sku)+'" data-fav="'+p.sku+'">'+icon('heart')+'</button><button class="info" data-detail="'+p.sku+'"><small>'+p.brand+'</small><h3>'+p.name+'</h3><span class="kind">'+p.type+'</span></button><div class="buy"><strong>'+money(p.price)+'</strong><div data-counter="'+p.sku+'">'+quantityControl(p)+'</div></div></article>').join(''):'<div class="empty"><p>'+(favorites?'В этой подборке пока нет сохранённых средств.':'Средств по этим параметрам не найдено.')+'</p><button class="outline" data-action="reset">Показать коллекцию</button></div>'}
function show(key,html){mode=key;modal.classList.toggle('fullcart',key==='cart');panel.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function close(){if(modal.open)modal.close();mode=''}
function reset(){brand='';favorites=false;cat='Все';$('#query').value=''}
function shop(){close();render();$('#shop').scrollIntoView()}
function detail(p){show('detail',photo(p,'productshot')+'<small>'+p.brand+'</small><h2 id="dialogtitle">'+p.name+'</h2><p>'+p.type+'</p><p>'+p.desc+'</p><div class="total"><span>Цена</span><strong>'+money(p.price)+'</strong></div><button class="solid full" data-add="'+p.sku+'">Добавить в корзину</button>')}
function cartView(){
 const rows=[...cart].map(([sku,n])=>{
  const p=product(sku);
  return '<article class="cartrow">'+photo(p,'cartphoto')+'<div><small>'+p.brand+'</small><h3>'+p.name+'</h3><span class="kind">'+p.type+'</span></div><strong>'+money(p.price*n)+'</strong>'+quantityControl(p)+'</article>'
 }).join('');
 const total=[...cart].reduce((sum,[sku,n])=>sum+product(sku).price*n,0);
 show('cart','<section class="cartpage"><div class="carthead"><small>EVACODE</small><h2 id="dialogtitle">Ваша корзина</h2></div>'+(rows?'<div class="cartrows">'+rows+'</div><div class="cartfoot"><div class="total"><span>Сумма товаров</span><b>'+money(total)+'</b></div><button class="solid full" data-action="close">Продолжить покупки</button></div>':'<div class="cartempty"><p>Корзина пока пуста.</p><button class="solid" data-action="shop">Перейти в каталог</button></div>')+'</section>')
}
function guide(){show('guide','<small>BEAUTY GUIDE</small><h2 id="dialogtitle">Какой этап ухода вы ищете?</h2>'+[['Очищение','Смыть макияж и очистить кожу'],['Тонизирование','Выбрать тонер после умывания'],['Сыворотки','Добавить сыворотку в уход'],['Кремы','Завершить уход кремом'],['Маски','Устроить вечер с маской']].map(([key,label])=>'<button class="option" data-guide="'+key+'">'+label+'</button>').join(''))}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.detail)detail(product(d.detail));if(d.cat){cat=d.cat;render()}if(d.brand){reset();brand=d.brand;shop()}if(d.guide){reset();cat=d.guide;shop()}
 if(d.fav){const n=Number(d.fav);if(fav.has(n))fav.delete(n);else fav.add(n);save();render()}
 if(d.add||d.dec){
  const sku=Number(d.add||d.dec),p=product(sku),qty=Math.max(0,Math.min(99,(cart.get(sku)||0)+(d.dec?-1:1)));
  if(qty)cart.set(sku,qty);else cart.delete(sku);
  save();$('#count').textContent=count();
  const counter=document.querySelector('[data-counter="'+sku+'"]');
  if(counter)counter.innerHTML=quantityControl(p);
  if(modal.open){const position=modal.scrollTop;cartView();modal.scrollTop=position}
  else if(counter){const control=counter.querySelector(d.dec&&qty?'[data-dec]':'[data-add]:not(:disabled)')||counter.querySelector('button');control.focus({preventScroll:true})}
 }
 if(d.action==='cart')cartView();if(d.action==='close')close();if(d.action==='shop')shop();if(d.action==='guide')guide();if(d.action==='reset'){reset();shop()}if(d.action==='favorites'){reset();favorites=true;shop()}if(d.action==='search'){reset();shop();$('#query').focus({preventScroll:true})}
 if(d.action==='brands')show('brands','<h2 id="dialogtitle">Бренды</h2>'+['Curación','JOGABI','TOM-TIT-TOT'].map(x=>'<button class="option" data-brand="'+x+'">'+x+'</button>').join(''))});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){const t=document.createElement('span');t.className='missing';t.textContent=e.target.alt;e.target.replaceWith(t)}},true);modal.addEventListener('close',()=>mode='');$('#query').addEventListener('input',render);$('#sort').addEventListener('change',render);render();
