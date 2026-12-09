const SIZES={k1:['1 kg',4],k05:['1/2 kg',3],k025:['1/4 kg',3]};
let S={b:null,view:'home',cart:[],cono:0,vaso:0,draft:null,edit:-1,cat:'Todos',q:'',mode:'',pay:'',exact:'',cash:'',calle:'',num:'',piso:''};
try{Object.assign(S,JSON.parse(sessionStorage.getItem('bari2')))}catch{}
const $=s=>document.querySelector(s);
const save=()=>{try{sessionStorage.setItem('bari2',JSON.stringify(S))}catch{}};
const closed=()=>S.b&&!CFG.branches[S.b].open;
const subtotal=()=>S.cart.reduce((t,p)=>t+CFG.prices[p.size],0)+S.cono*CFG.prices.cono;
const total=()=>subtotal()+(S.mode=='delivery'?CFG.prices.envio:0);
const available=n=>CFG.flavors.some(f=>f.n==n&&f.on);
const opt=(k,v,t)=>`<button class="${S[k]==v?'on':''}" data-a="set" data-k="${k}" data-v="${v}">${t}</button>`;
const field=(k,ph,extra='')=>`<input data-k="${k}" placeholder="${ph}" aria-label="${ph}" value="${esc(S[k])}" ${extra}>`;
function inHours(){
 const d=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Argentina/Buenos_Aires'}));
 const h=d.getHours()+d.getMinutes()/60;
 return INFO[S.b].slots(d.getDay()).some(([a,z])=>h>=a&&h<z);
}
function notice(){
 if(!S.b)return'';
 if(closed())return`<div class="warn"><b>${INFO[S.b].name} no está tomando pedidos ahora.</b><br>${esc(CFG.branches[S.b].msg)}<br>Podés ver los sabores o cambiar de sucursal.</div>`;
 return inHours()?'':`<div class="warn">Estás fuera del horario de ${INFO[S.b].name}. ${INFO[S.b].hours}</div>`;
}
function flavorList(){
 const d=S.draft,full=d.f.length>=SIZES[d.size][1];
 return CFG.flavors.filter(f=>(S.cat=='Todos'||f.c==S.cat)&&f.n.toLowerCase().includes(S.q.toLowerCase())).map(f=>{
  const sel=d.f.includes(f.n);
  return`<button class="${sel?'on':''}" data-a="flavor" data-v="${esc(f.n)}" ${!sel&&(full||!f.on)?'disabled':''}>${sel?'✓ ':''}${esc(f.n)}${f.on?'':'<br><small>Sin stock</small>'}</button>`}).join('')||'<p>No encontramos ese gusto.</p>';
}
const potes=()=>S.cart.map((p,i)=>`<div class="card"><div class="row"><b>Pote ${SIZES[p.size][0]}</b><b>${money(CFG.prices[p.size])}</b></div>${esc(p.f.join(', '))}${p.obs?`<br><small>Obs: ${esc(p.obs)}</small>`:''}<div class="row"><button data-a="edit" data-v="${i}">Editar</button><button data-a="del" data-v="${i}">Eliminar</button></div></div>`).join('');
const stepper=(k,t)=>`<div class="row"><span>${t}</span><span><button data-a="qty" data-k="${k}" data-v="-1" aria-label="Quitar">−</button> <b>${S[k]}</b> <button data-a="qty" data-k="${k}" data-v="1" aria-label="Sumar">+</button></span></div>`;
const views={
 home:()=>`<div class="hero"><div><h1>Helado artesanal desde 1992</h1><p>Armá tu pote y pedilo por WhatsApp. Menú exclusivo de helados.</p></div><b>🍨</b></div>
 <h2>Elegí tu pote</h2>${Object.entries(SIZES).map(([k,[n,m]])=>`<button class="size" data-a="new" data-v="${k}"><span><b>${n}</b><br><small>Hasta ${m} gustos</small></span><b>${money(CFG.prices[k])}</b></button>`).join('')}
 ${S.cart.length?`<div class="sticky"><button class="cta" data-a="go" data-v="checkout">Ver mi pedido (${S.cart.length}) ${money(subtotal())}</button></div>`:''}`,
 build:()=>{const d=S.draft,[n,m]=SIZES[d.size];return`<button data-a="go" data-v="home">Volver</button><h2>Pote de ${n}</h2><p aria-live="polite"><b>Elegiste ${d.f.length} de ${m} gustos</b></p><progress max="${m}" value="${d.f.length}" style="width:100%;accent-color:#F59E0B"></progress>
 ${field('q','Buscar gusto','type="search"')}<div class="chips">${['Todos',...new Set(CFG.flavors.map(f=>f.c))].map(c=>opt('cat',esc(c),esc(c))).join('')}</div>
 <div class="flavors" id="list">${flavorList()}</div>
 <textarea data-k="obs" placeholder="Observaciones del pote (opcional). Ej: más dulce de leche que limón">${esc(d.obs)}</textarea>
 <div class="sticky"><button class="cta" data-a="add" ${!d.f.length||closed()?'disabled':''}>${S.edit<0?'Agregar al pedido':'Guardar cambios'} ${money(CFG.prices[d.size])}</button></div>`},
 checkout:()=>`<h2>Tu pedido</h2>${potes()||'<p>Todavía no agregaste potes.</p>'}<button data-a="go" data-v="home">Agregar otro pote</button>
 <div class="card"><h3>¿Sumás algo para acompañar?</h3><small>Se envían vacíos, aparte de los potes.</small>${stepper('cono',`Cucuruchos (${money(CFG.prices.cono)} c/u)`)}${stepper('vaso','Vasitos (gratis)')}</div>
 <div class="row"><b>Subtotal</b><b>${money(subtotal())}</b></div>
 <h3>Entrega</h3><div class="row">${opt('mode','retiro','Retiro en el local ($0)')}${opt('mode','delivery',`Delivery (+${money(CFG.prices.envio)})`)}</div>
 ${S.mode=='delivery'?field('calle','Calle')+field('num','Número')+field('piso','Piso / Dpto (opcional)'):''}
 <h3>Pago</h3><div class="row">${opt('pay','efectivo','Efectivo')}${opt('pay','transfer','Transferencia')}</div>
 ${S.pay=='efectivo'?`<div class="row">${opt('exact','si','Pago justo')}${opt('exact','no','Necesito cambio')}</div>${S.exact=='no'?field('cash','¿Con cuánto abonás?','type="number" inputmode="numeric"'):''}`:''}
 ${S.pay=='transfer'?`<div class="card">Alias de ${INFO[S.b]?.name}:<h3>${esc(CFG.branches[S.b]?.alias)}</h3><button data-a="copy">Copiar alias</button><p>Recordá enviar el comprobante por WhatsApp apenas envíes tu pedido.</p></div>`:''}
 <div class="sticky"><div class="row"><h3>Total</h3><h3>${money(total())}</h3></div><button class="cta" data-a="send" ${!S.cart.length||closed()?'disabled':''}>Enviar pedido por WhatsApp</button></div>`};
function render(){
 if(S.view=='build'&&!S.draft)S.view='home';
 $('#branch').textContent=S.b?`📍 ${INFO[S.b].name} (cambiar)`:'Elegir sucursal';
 $('#app').innerHTML=notice()+views[S.view]();
 $('#modal').innerHTML=S.b?'':`<div class="modal"><div><h2>¿A qué sucursal querés pedir?</h2>${Object.entries(INFO).map(([k,i])=>`<button class="size" data-a="branch" data-v="${k}"><span><b>${i.name}</b><br><small>${i.addr}<br>${CFG.branches[k].open?'':'Cerrado temporalmente'}</small></span></button>`).join('')}</div></div>`;
 save();
}
function send(){
 const miss=S.cart.flatMap(p=>p.f).filter(n=>!available(n));
 const err=miss.length?`Sin stock: ${[...new Set(miss)].join(', ')}. Editá ese pote.`:!S.mode?'Elegí retiro o delivery.':S.mode=='delivery'&&!(S.calle.trim()&&S.num.trim())?'Completá calle y número.':!S.pay?'Elegí la forma de pago.':S.pay=='efectivo'&&!S.exact?'Indicá si pagás justo o necesitás cambio.':S.pay=='efectivo'&&S.exact=='no'&&!(+S.cash>=total())?`El monto tiene que ser de al menos ${money(total())}.`:'';
 if(err)return alert(err);
 const m=['🍦 *PEDIDO HELADOS BARI 2*',`📍 Sucursal: ${INFO[S.b].name}`,'',
 ...S.cart.flatMap((p,i)=>[`*Pote ${i+1}: ${SIZES[p.size][0]}* (${money(CFG.prices[p.size])})`,...p.f.map(n=>'• '+n),...(p.obs?['📝 '+p.obs]:[]),'']),
 ...(S.cono?[`🍦 Cucuruchos vacíos: ${S.cono} (${money(S.cono*CFG.prices.cono)})`]:[]),
 ...(S.vaso?[`🥤 Vasitos vacíos: ${S.vaso} (gratis)`]:[]),
 S.mode=='delivery'?`🛵 Delivery: ${S.calle} ${S.num}${S.piso?', '+S.piso:''} (envío ${money(CFG.prices.envio)})`:'🏪 Retiro en el local',
 S.pay=='transfer'?`💳 Transferencia al alias ${CFG.branches[S.b].alias} (envío el comprobante)`:S.exact=='si'?'💵 Efectivo, pago justo':`💵 Efectivo, pago con ${money(S.cash)} (vuelto ${money(S.cash-total())})`,
 '',`💰 *TOTAL: ${money(total())}*`].join('\n');
 location.href=`https://wa.me/${INFO[S.b].wa}?text=${encodeURIComponent(m)}`;
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-a]');if(!t)return;
 const {a,k,v}=t.dataset,view=S.view;
 if(a=='branch')S.b=v;
 if(a=='change')S.b=null;
 if(a=='go')S.view=v;
 if(a=='set')S[k]=v;
 if(a=='new')Object.assign(S,{view:'build',draft:{size:v,f:[],obs:''},edit:-1,q:'',cat:'Todos'});
 if(a=='edit')Object.assign(S,{view:'build',draft:structuredClone(S.cart[v]),edit:+v,q:'',cat:'Todos'});
 if(a=='del')S.cart.splice(+v,1);
 if(a=='qty')S[k]=Math.max(0,S[k]+ +v);
 if(a=='flavor'){const f=S.draft.f,i=f.indexOf(v);i<0?f.push(v):f.splice(i,1)}
 if(a=='add'){S.edit<0?S.cart.push(S.draft):S.cart[S.edit]=S.draft;S.draft=null;S.view='checkout'}
 if(a=='copy'){const al=CFG.branches[S.b].alias;navigator.clipboard.writeText(al).then(()=>t.textContent='✓ Alias copiado',()=>prompt('Copiá el alias:',al));return}
 if(a=='send')return send();
 render();if(view!=S.view)scrollTo(0,0);
});
document.addEventListener('input',e=>{
 const k=e.target.dataset.k;if(!k)return;
 if(k=='obs')S.draft.obs=e.target.value;else S[k]=e.target.value;
 if(k=='q')$('#list').innerHTML=flavorList();
 save();
});
$('#foot').innerHTML=Object.values(INFO).map(i=>`<div class="card"><h3>Sucursal ${i.name}</h3>${i.addr}<br>${i.hours}<br><br><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(i.addr+', '+i.name+', Buenos Aires')}">Ver en Google Maps</a></div>`).join('')+'<a class="btn" target="_blank" rel="noopener" href="https://instagram.com/heladosbari2?igshid=wpbqw3k41agu">Seguinos en Instagram</a>';
const refresh=()=>fetchCfg().then(render);
render();refresh();
sb?.channel('cfg').on('postgres_changes',{event:'*',schema:'public',table:'config'},refresh).subscribe();
document.addEventListener('visibilitychange',()=>document.hidden||refresh());
