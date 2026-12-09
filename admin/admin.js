const app=document.querySelector('#app');
const input=(path,val,type='text')=>`<input data-p="${path}" type="${type}" ${type=='checkbox'?(val?'checked':''):`value="${esc(val)}"`}>`;
function login(){
 app.innerHTML='<h1>Panel Bari 2</h1><input id="u" type="email" placeholder="Email"><input id="p" type="password" placeholder="Contraseña"><button class="cta" id="in">Entrar</button>';
 in_();
}
function in_(){document.querySelector('#in').onclick=async()=>{
 const {error}=await sb.auth.signInWithPassword({email:u.value,password:p.value});
 error?alert('Email o contraseña incorrectos.'):panel();
}}
async function panel(){await fetchCfg();draw()}
function draw(){
 const L={k1:'1 kg',k05:'1/2 kg',k025:'1/4 kg',cono:'Cucurucho vacío',envio:'Delivery'};
 app.innerHTML=`<h1>Panel Bari 2</h1><button id="out">Salir</button>
 <h2>Precios</h2>${Object.entries(L).map(([k,t])=>`<label>${t}${input('prices.'+k,CFG.prices[k],'number')}</label>`).join('')}
 <h2>Sucursales</h2>${Object.entries(CFG.branches).map(([k,b])=>`<div class="card"><h3>${INFO[k].name}</h3><label>${input(`branches.${k}.open`,b.open,'checkbox')} Abierto (toma pedidos)</label><label>Mensaje si está cerrado${input(`branches.${k}.msg`,b.msg)}</label><label>Alias${input(`branches.${k}.alias`,b.alias)}</label></div>`).join('')}
 <h2>Gustos</h2><p>Tildado = hay stock. Para crear una categoría, escribí un nombre nuevo.</p><button id="add">Agregar gusto</button>
 <datalist id="cats">${[...new Set(CFG.flavors.map(f=>f.c))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
 ${CFG.flavors.map((f,i)=>`<div class="card"><div class="row">${input(`flavors.${i}.on`,f.on,'checkbox')}<button data-del="${i}">Borrar</button></div>${input(`flavors.${i}.n`,f.n)}<input data-p="flavors.${i}.c" list="cats" value="${esc(f.c)}"></div>`).join('')}
 <div class="sticky"><button class="cta" id="save">Guardar cambios</button></div>`;
 out.onclick=async()=>{await sb.auth.signOut();login()};
 add.onclick=()=>{CFG.flavors.unshift({n:'',c:'Especiales',on:true});draw()};
 document.querySelector('#save').onclick=async()=>{
  if(CFG.flavors.some(f=>!f.n.trim()||!f.c.trim()))return alert('Hay gustos sin nombre o categoría.');
  if(Object.values(CFG.prices).some(n=>!(n>=0)))return alert('Revisá los precios.');
  const {error}=await sb.from('config').upsert({id:1,data:CFG});
  alert(error?'No se pudo guardar: '+error.message:'Cambios guardados.');
 };
}
app.addEventListener('input',e=>{
 const t=e.target,path=t.dataset.p;if(!path)return;
 const keys=path.split('.'),last=keys.pop(),obj=keys.reduce((o,k)=>o[k],CFG);
 obj[last]=t.type=='checkbox'?t.checked:t.type=='number'?(t.value===''?NaN:+t.value):t.value;
});
app.addEventListener('click',e=>{const i=e.target.dataset.del;if(i!=null&&confirm('¿Borrar este gusto?')){CFG.flavors.splice(+i,1);draw()}});
if(!sb)app.innerHTML='<h1>Panel Bari 2</h1><p>Falta conectar Supabase. Seguí los pasos del README.</p>';
else sb.auth.getSession().then(({data})=>data.session?panel():login());
