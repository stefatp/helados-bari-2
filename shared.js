const CATS={'Especiales':'Nutella,Mantecol,Tramontana,Flan,Tiramisú,Bananita Dolca,Mousse de Café,Pistachio,Menta Granizada',
'Frutas a la Crema y Mousses':'Mousse Frutos del Bosque,Frutilla a la Crema,Cereza a la Crema,Banana Split,Banana,Coco,Mousse de Maracuyá,Mousse de Limón,Mascarpone con Frutos del Bosque',
'Dulces de Leche':'Dulce de Leche con Nuez,Dulce de Leche Granizado,Dulce de Leche,Dulce de Leche Súper',
'Cremas y Sambayones':'Crema Baileys,Crema Oreo,Crema Rusa,Crema Americana,Crema Chantilly,Crema de Vainilla,Crema del Cielo,Sambayón,Sambayón con Almendras',
'Frutas al Agua':'Ananá al Champagne,Limón,Frambuesa,Limón Bari 2,Manzana,Frutilla,Ananá,Limón Tropical',
'Chocolates':'Chocolate Dubai,Chocolate Dubai Blanco,Chocolate Roche,Chocolate Bari 2,Chocolate Bariloche,Chocolate Italiano,Mousse de Chocolate,Chocolate Marroc,Chocolate,Chocolate con Almendra,Kinder,Manjar Blanco,Chocolate Blanco'};
const branch=()=>({open:true,msg:'',alias:'ALIAS.AUN.SIN.CONFIGURAR'});
let CFG={prices:{k1:23000,k05:12000,k025:7000,cono:500,envio:1000},
 flavors:Object.entries(CATS).flatMap(([c,l])=>l.split(',').map(n=>({n,c,on:true}))),
 branches:{wilde:branch(),quilmes:branch()}};
const INFO={
 wilde:{name:'Wilde',addr:'Av. Bartolomé Mitre 5829',wa:'5491173671457',hours:'Martes a sábados de 16 a 00 h. Domingos de 14 a 00 h. Lunes cerrado.',
  slots:d=>d==1?[]:d==0?[[14,24]]:[[16,24]]},
 quilmes:{name:'Quilmes',addr:'Av. Mitre 1042',wa:'5491132103874',hours:'Martes a domingos de 11 a 14 h y de 16 a 23 h. Lunes cerrado.',
  slots:d=>d==1?[]:[[11,14],[16,23]]}};
const sb=window.ENV?.url&&window.supabase?supabase.createClient(ENV.url,ENV.key):null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const money=n=>'$'+Number(n).toLocaleString('es-AR');
async function fetchCfg(){
 if(!sb)return;
 const {data}=await sb.from('config').select('data').eq('id',1).maybeSingle();
 if(data?.data?.prices)CFG=data.data;
}
