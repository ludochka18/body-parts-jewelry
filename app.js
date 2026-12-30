const $=id=>document.getElementById(id), modal=$('modal'), tg='https://t.me/tattoo_body_parts?text=', money=n=>n.toLocaleString('ru-RU')+' ₽', svg=(d,fill=false)=>'<svg viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>',path=d=>'<path d="'+d+'"/>',heart=i=>svg(path('M12 21 3 12C-3 5 7 -1 12 6C17 -1 27 5 21 12Z'),fav.includes(i))
const types=['Все','Новинки','Декоративные топы','Кольца','Кольца-кликеры','Бананы','Штанги','Циркуляры'],sorts=['По умолчанию','Сначала дешевле','Сначала дороже','По названию','Сначала новые']
const colors={'Розовый':[27,28,47],'Фиолетовый':[17,18,32,45,97],'Голубой':[33,51,78],'Зелёный':[25,35],'Оранжевый':[7,104],'Мультиколор':[26,74,106],'Чёрный':[79,81,115],'Серый':[29],'Белый':[0,2,3,4,5,6,10,12,13,14,15,16,19,20,21,22,30,34,37,38,39,40,41,42,43,46,48,49,50,52,55,56,57,58,60,61,62,63,65,66,67,70,71,72,73,75,76,80,83,84,88,92,101,102,112,113,120,121,122,123,124,125,127,129,131],'Синий':[128]}
const stones={'Аметист':[32,45],'Гелиолит':[7],'Лабрадорит':[33,34],'Моховой агат':[35],'Опал':[78],'Опалит':[41,83,124],'Оникс':[79],'Фианит':[4,15],'Кварц':[29],'Purple Turquoise':[97],'Друза':[104],'Ракушка':[14],'Кристалл':[42,113,125]}
const groups={'Наличие':['Только в наличии'],'Вставка':Object.keys(stones),'Цвет камня':Object.keys(colors),'Цвет металла':['Серебристый','Золотистый','Чёрный металл']}
const list=products.map(([n,id,p,q=1],i)=>{
let top=i<56||i>=76&&i<107, name=(top&&![13,42,78,87,99].includes(i)?'Топ ':i>=56&&i<64?'Кликер ':i>=64&&i<=73&&i!==72?'Кольцо-кликер ':'')+n
let cat=top?2:i===74||i>=119&&i<=123?5:i===132?7:i>=124?6:name.includes('ликер')?4:3
return {i,name,id,p:p*100,q:i<76?q:0,cat,metal:[111,126].includes(i)?'Золотистый':[115,128].includes(i)?'Чёрный металл':'Серебристый',color:Object.keys(colors).find(k=>colors[k].includes(i)),stone:Object.keys(stones).find(k=>stones[k].includes(i))}})
function read(k,d){try{return JSON.parse(localStorage.getItem('bp-'+k))??d}catch{return d}}
let fav=read('fav',[]),cart=read('cart',[]),category=0,sort=0,filter=[],draft=[],comment='',current,backY=0
function persist(){try{localStorage.setItem('bp-fav',JSON.stringify(fav));localStorage.setItem('bp-cart',JSON.stringify(cart))}catch{}$('fav').textContent='Избранное  '+fav.length;$('cart').textContent='Корзина  '+qty()}
function qty(){return cart.reduce((a,b)=>a+b.q,0)}
function tab(n){document.querySelectorAll('article').forEach((a,i)=>a.classList.toggle('current',i===n));document.querySelectorAll('.tabs button').forEach((b,i)=>b.classList.toggle('active',i===n))}
function popup(title,body,w=700){modal.style.maxWidth=w+'px';modal.innerHTML='<div class="row"><h2>'+title+'</h2><button class="close" aria-label="Закрыть" onclick="modal.close()">×</button></div>'+body;if(!modal.open)modal.showModal();modal.scrollTop=0}
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
function match(f){
let query=$('query').value.toLowerCase().replace(/^№/,'').trim()
return list.filter(x=>(!category||(category===1?x.i<12:category===x.cat||category===3&&x.cat===4))&&(x.name.toLowerCase()+' '+x.id).includes(query)&&Object.values(groups).every(g=>{let chosen=f.filter(k=>g.includes(k));return !chosen.length||chosen.some(k=>k==='Только в наличии'?x.q:[x.color,x.stone,x.metal].includes(k))})).sort((a,b)=>[a.i-b.i,a.p-b.p,b.p-a.p,a.name.localeCompare(b.name,'ru'),Number(b.id)-Number(a.id)][sort])}
function card(x){let {i,name,id,p,q}=x;return `<div class="card" onclick="openItem(${i})"><img loading="lazy" src="${i}.jpg" alt="${name}"><button aria-label="В избранное" aria-pressed="${fav.includes(i)}" class="heart ${fav.includes(i)?'on':''}" onclick="event.stopPropagation();toggle(${i})">${heart(i)}</button><h3>${name}</h3><div class="row"><b class="price">${money(p)}</b><span>№ ${id}</span></div><div class="stock">${q?'В наличии · '+q+' шт.':'Нет в наличии'}</div><button class="cta">Подробнее</button></div>`}
const grid=arr=>'<div class="grid">'+arr.map(card).join('')+'</div>'
function render(){
let arr=match(filter);$('count').textContent=arr.length
$('items').innerHTML=arr.length?[true,false].map(stock=>{let part=arr.filter(x=>!!x.q===stock);return part.length?'<h2 class="group">'+(stock?'В наличии':'Нет в наличии')+' <sup>'+part.length+'</sup></h2>'+grid(part):''}).join(''):'<h2>Ничего не найдено</h2><button class="wide" onclick="reset()">Сбросить поиск и фильтры</button>'
$('sort').innerHTML=svg(path('M7 4v16m-4-4 4 4 4-4M17 20V4m-4 4 4-4 4 4'))+(sort?sorts[sort]:'Сортировка')
$('filter').innerHTML=svg(path('M2 7h4m6 0h10M2 17h10m6 0h4')+'<circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>')+'Фильтры'+(filter.length?' · '+filter.length:'')
}
function choose(n){category=n;modal.close();$('types').innerHTML=types.map((s,i)=>`<button class="${i===n?'selected':''}" onclick="choose(${i})">${s}</button>`).join('');let el=$('types').children[n];$('types').scrollLeft=el.offsetLeft-$('types').offsetLeft-50;render()}
function reset(){filter=[];sort=0;$('query').value='';choose(0)}
function choices(arr,selected,action){return '<div class="choices">'+arr.map((s,i)=>`<button class="${selected.includes(s)?'active':''}" aria-pressed="${selected.includes(s)}" onclick="${action(i,s)}">${s}</button>`).join('')+'</div>'}
function categories(){popup('Все разделы',choices(types,[types[category]],i=>'choose('+i+')'))}
function sorting(){popup('Сортировка',choices(sorts,[sorts[sort]],i=>'sort='+i+';render();modal.close()'),480)}
function filters(){draft=[...filter];popup('Фильтры',Object.entries(groups).map(([k,a])=>'<b class="accent">'+k+'</b>'+choices(a,draft,(i,s)=>"flip(this,'"+s+"')")).join('')+'<div class="row"><button onclick="filter=[];render();modal.close()">Сбросить</button><button class="primary" id="apply" onclick="filter=draft;render();modal.close()"></button></div>',900);preview()}
function flip(el,s){draft=draft.includes(s)?draft.filter(k=>k!==s):[...draft,s];el.classList.toggle('active');el.setAttribute('aria-pressed',draft.includes(s));preview()}
function preview(){$('apply').textContent='Показать · '+match(draft).length}
function toggle(i){fav=fav.includes(i)?fav.filter(n=>n!==i):[...fav,i];persist();render();if(modal.open)favorites();if($('like'))$('like').innerHTML=heart(current)}
function favorites(){popup('Избранное <sup>'+fav.length+'</sup>',(fav.length?grid(fav.map(i=>list[i])):'<p>Здесь появятся украшения, которые вы отметите сердечком.</p>')+'<button class="wide" onclick="goBack()">К каталогу</button>',1000)}
function goBack(){modal.close();if(location.hash.startsWith('#item-'))history.back();else location.hash='catalog'}
function openItem(i){modal.close();if(!$('home').hidden)backY=scrollY;history.pushState({item:i},'','#item-'+list[i].id);detail(i)}
let diameter,thick,editing
function detail(i){
current=i;diameter=thick='';editing=false;$('home').hidden=true;$('detail').hidden=false
let x=list[i],photo=i===56?'triada':i
$('detail').innerHTML=`<div style="margin-top:22px"><button onclick="goBack()">‹　К каталогу</button></div><div class="product"><img class="large" src="${photo}.jpg" alt="${x.name}" onclick="expandPhoto()"><div><div class="row"><span>№ ${x.id}</span><b class="accent">${x.q?'В наличии · '+x.q+' шт.':'Нет в наличии'}</b></div><h2>${x.name}</h2><strong class="price">${money(x.p)}</strong><p>${i===56?'Три светлых треугольника свисают с нижнего края титанового кольца. Острые вершины чередуются с мелкими круглыми вставками, как зубцы короны.':types[x.cat]}</p><div class="row"><span>Цвет и вставка</span><b>${[x.metal,x.stone||x.color].filter(Boolean).join(' · ')}</b></div>${i===56?'<div class="row"><span>Материал</span><b>Титан</b></div><div class="row"><span>Параметры</span>Диаметр 10 мм · Септум и дейс</div>':''}<div id="size"></div><div class="row" style="gap:12px"><div style="flex:1" id="buy"></div><button id="like" aria-label="Избранное" onclick="toggle(${i})">${heart(i)}</button></div></div></div>`
sizeUI();scrollTo({top:0,behavior:'instant'})
}
function expandPhoto(){popup(list[current].name,'<img class="large" onclick="modal.close()" src="'+$('detail').querySelector('img').getAttribute('src')+'">',800)}
function sizeUI(){
let x=list[current],needs=x.cat===3||x.cat===4,label=needs?'Диаметр':'Длина',done=diameter&&thick
$('size').innerHTML=x.q&&x.cat!==2?(editing?'<div class="box">Размер · '+label+', мм'+choices(needs?[6,7,8,9,10,12]:[6,8,10,12],[diameter],(i,s)=>'diameter='+s+';sizeUI()')+'Толщина, мм'+choices(['1,2','1,6'],[thick],(i,s)=>"thick='"+s+"';sizeUI()")+'<button class="plain" onclick="diameter=thick=\'\';sizeUI()">Сбросить</button></div>':'<button class="box row wide" onclick="editing=true;sizeUI()">Размер <span>'+(done?diameter+' × '+thick+' мм':label+' и толщина')+' ›</span></button>'):''
$('buy').innerHTML=!x.q?'<a class="primary" target="_blank" rel="noopener" href="'+tg+encodeURIComponent('Здравствуйте! Подскажите, когда появится '+x.name+' № '+x.id+'?')+'">Уточнить наличие</a>':editing?'<button class="primary" style="width:100%" '+(done?'':'disabled')+' onclick="editing=false;sizeUI()">Готово</button>':x.cat!==2&&!done?'<button class="primary" style="width:100%" onclick="editing=true;sizeUI()">Выбрать размер</button>':'<button class="primary" style="width:100%" onclick="add()">В корзину</button>'
}
function used(i){return cart.reduce((n,c)=>n+(c.i===i?c.q:0),0)}
function add(){let i=current,size=diameter?(list[i].cat===5?'':'Ø ')+diameter+' × '+thick+' мм':'',c=cart.find(x=>x.i===i&&x.size===size)
if(used(i)<list[i].q){if(c)c.q++;else cart.push({i,size,q:1})}else if(!c&&list[i].q===1){cart.find(x=>x.i===i).size=size}else if(!c){popup('Достигнут лимит','<p>Все доступные экземпляры уже в корзине. Уменьшите количество, чтобы выбрать другой размер.</p><button class="wide" onclick="basket()">Корзина</button>');return}basket()}
function change(j,n){let c=cart[j];if(n===0)cart.splice(j,1);else if(c.q+n>0&&(n<0||used(c.i)<list[c.i].q))c.q+=n;basket()}
function total(){return money(cart.reduce((s,c)=>s+list[c.i].p*c.q,0))}
function message(){let text='Здравствуйте! Хочу забронировать украшения в студии Body Parts:\n'+cart.map(c=>{let x=list[c.i];return [x.name,'№ '+x.id,c.size,c.q+' шт.',money(x.p*c.q)].filter(Boolean).join(' · ')}).join('\n')+'\nИтого: '+total()+(comment?'\n'+comment:'');$('text').textContent=text;$('send').href=tg+encodeURIComponent(text)}
function basket(){
persist();if(!cart.length){popup('Корзина','<p>В корзине пока нет украшений.</p><button class="wide primary" onclick="goBack()">К каталогу</button>');return}
popup('Корзина <sup>'+qty()+'</sup>',`<div class="columns"><div><div class="box"><b class="accent">Бронь в студии</b><p style="margin-top:8px">Москва, ул. Трубная, 29с1 · Без предоплаты</p></div>${cart.map(({i,q,size},j)=>{let x=list[i];return `<div class="line"><img src="${i}.jpg" alt="${x.name}"><div><div class="row"><span>№ ${x.id}　${size}</span><button aria-label="Удалить" class="close" onclick="change(${j},0)">×</button></div><h3>${x.name}</h3><div class="row"><strong class="price">${money(x.p*q)}</strong><button ${q===1?'disabled':''} onclick="change(${j},-1)">−</button>${q}<button ${used(i)>=x.q?'disabled':''} onclick="change(${j},1)">+</button></div></div></div>`}).join('')}<button class="plain" onclick="goBack()">Продолжить выбор</button></div><div><h3>Комментарий менеджеру</h3><textarea rows="4" maxlength="400" placeholder="Например, хочу примерить в субботу после 15:00" oninput="comment=this.value;message()"></textarea><div class="row"><h3>Итого · ${qty()} шт.</h3><h3>${total()}</h3></div><a id="send" class="wide primary" target="_blank" rel="noopener">Запросить бронь в Telegram</a><p style="margin-top:18px">Отправьте готовое сообщение в Telegram. Бронь действует после подтверждения менеджером.</p><details><summary>Текст сообщения</summary><pre id="text"></pre><button onclick="copyText(this)">Скопировать</button></details></div></div>`,1036);$('modal').querySelector('textarea').value=comment;message()}
async function copyText(b){try{await navigator.clipboard.writeText($('text').textContent);b.textContent='Скопировано'}catch{getSelection().selectAllChildren($('text'));b.textContent='Скопируйте выделенный текст'}}
function route(){modal.close();let x=list.find(x=>'#item-'+x.id===location.hash);if(x){if(!history.state?.item&&history.state?.item!==0){history.replaceState(null,'','#catalog');history.pushState({item:x.i},'','#item-'+x.id);backY=$('catalog').offsetTop}detail(x.i)}else{let restore=$('home').hidden;$('home').hidden=false;$('detail').hidden=true;$('detail').innerHTML='';if(restore)scrollTo({top:location.hash==='#catalog'?$('catalog').offsetTop:backY,behavior:'instant'})}}
window.onpopstate=route
$('all').innerHTML=svg(path('M7 5h14M7 12h14M7 19h14M2 5h1M2 12h1M2 19h1'))
$('searchIcon').innerHTML=svg('<circle cx="10" cy="10" r="7"/>'+path('m15 15 6 6'))
tab(0);persist();choose(0);route()
