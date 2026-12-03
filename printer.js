// 3D Lab V1.3: print-volume checks in mm, independent of assembly offsets.
export const X2={name:'Artillery Sidewinder X2',size:[300,300,400],nozzle:.4,filament:1.75};
export function dimensions(p){return p.max.map((v,i)=>v-p.min[i]);}
export function assess(d,limit,margin=0){
 const usable=limit.map((v,i)=>v-(i<2?2*margin:0));
 const valid=d.length===3&&d.every(v=>Number.isFinite(v)&&v>0)&&usable.every(v=>Number.isFinite(v)&&v>0);
 const axes=d.map((v,i)=>valid&&v<=usable[i]+1e-6);
 return {valid,axes,fit:valid&&axes.every(Boolean),factor:valid?Math.min(1,...d.map((v,i)=>usable[i]/v)):0,usable};
}
// Translate only; STL coordinates use an assumed front-left (0,0) bed origin.
export function centeredSTL(p,bed){
 const d=dimensions(p);if(!assess(d,bed).fit)throw Error('La pieza supera el volumen nominal.');
 const shift=[(bed[0]-d[0])/2-p.min[0],(bed[1]-d[1])/2-p.min[1],-p.min[2]];
 const n=p.triangles,buf=new ArrayBuffer(84+n*50),dv=new DataView(buf);dv.setUint32(80,n,true);
 for(let i=0;i<n;i++){const o=84+i*50;for(let j=0;j<3;j++)dv.setFloat32(o+j*4,p.normals[i*9+j],true);for(let j=0;j<9;j++)dv.setFloat32(o+12+j*4,p.positions[i*9+j]+shift[j%3],true);}
 return buf;
}
export function initPrinter({getState,download,scale,status}){
 const $=id=>document.getElementById(id);
 const select=$('printerProfile'),custom=$('printerCustom'),inputs=['X','Y','Z'].map(k=>$('printer'+k)),margin=$('printerMargin');
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('es-CL',{maximumFractionDigits:2});
 const getLimits=()=>select.value==='custom'?inputs.map(i=>Number(i.value)):[...X2.size];
 const getMargin=()=>Number(margin.value);
 const save=()=>{try{localStorage.setItem('3dlab.printer',JSON.stringify({profile:select.value,dimensions:inputs.map(i=>i.value),margin:margin.value}));}catch{}};
 try{const s=JSON.parse(localStorage.getItem('3dlab.printer')||'null');if(s){if(s.profile==='custom')select.value='custom';if(Array.isArray(s.dimensions)&&s.dimensions.length===3)inputs.forEach((i,j)=>i.value=s.dimensions[j]);if(['0','5','10'].includes(s.margin))margin.value=s.margin;}}catch{}
 function update(){
  const limits=getLimits(),m=getMargin(),{parts,selected}=getState(),p=parts[selected];
  custom.hidden=select.value!=='custom';
  $('printerName').textContent=select.value==='custom'?'Impresora personalizada':X2.name;
  $('printerSpecs').textContent=select.value==='custom'?'Perfil manual · dimensiones nominales':'Boquilla 0,4 mm · filamento 1,75 mm · extrusión directa';
  const valid=limits.every(v=>Number.isFinite(v)&&v>0&&v<=10000)&&limits.slice(0,2).every(v=>v>m*2);
  $('printerLimits').textContent=valid?limits.map(fmt).join(' × ')+' mm':'Introduce dimensiones válidas';
  const message=$('printerFit'),rows=$('printerAxes'),bed=$('printerBed');rows.replaceChildren();$('printerParts').replaceChildren();
  $('printerCenter').disabled=true;$('printerScale').disabled=true;
  if(!valid){message.textContent='Perfil no válido';message.dataset.state='bad';bed.replaceChildren();return;}
  const results=parts.map(x=>({name:x.name,d:dimensions(x)})).map(x=>({...x,a:assess(x.d,limits,m)}));
  for(const item of results){const line=document.createElement('li');line.textContent=item.name+' · '+item.d.map(fmt).join(' × ')+' mm · '+(item.a.fit?'Cabe con el margen':'Revisar dimensiones');line.dataset.state=item.a.fit?'ok':'bad';$('printerParts').append(line);}
  if(!p){message.textContent='Selecciona o importa una pieza';message.dataset.state='neutral';bed.replaceChildren();return;}
  const d=dimensions(p),a=assess(d,limits,m),nominal=assess(d,limits),rot=assess([d[1],d[0],d[2]],limits,m);
  message.textContent=a.fit?'Cabe en el volumen seleccionado':nominal.fit?'Cabe nominalmente, sin el margen elegido':rot.fit?'Puede caber girando 90° sobre Z':'Supera el volumen en esta orientación';
  message.dataset.state=a.fit?'ok':nominal.fit||rot.fit?'warn':'bad';
  $('printerSelected').textContent=p.name;
  for(let i=0;i<3;i++){const row=document.createElement('div');row.className='printerAxis';row.dataset.state=a.axes[i]?'ok':'bad';const label=document.createElement('span');label.textContent=['X · Ancho','Y · Largo','Z · Altura'][i];const value=document.createElement('strong');value.textContent=fmt(d[i])+' / '+fmt(a.usable[i])+' mm';const bar=document.createElement('progress');bar.max=100;bar.value=Math.min(100,100*d[i]/a.usable[i]);bar.setAttribute('aria-label',label.textContent);row.append(label,value,bar);rows.append(row);}
  const k=220/Math.max(limits[0],limits[1],d[0],d[1]),bw=limits[0]*k,bh=limits[1]*k,pw=d[0]*k,ph=d[1]*k,cx=150,cy=136,x=cx-bw/2,y=cy-bh/2;
  const color=a.fit?'#74dec4':'#f28b82';
  let grid='';for(let j=1;j<6;j++){grid+='<path d="M'+(x+bw*j/6)+' '+y+'v'+bh+' M'+x+' '+(y+bh*j/6)+'h'+bw+'" />';}
  bed.innerHTML='<svg viewBox="0 0 300 278" role="img" aria-label="Cama virtual con caja envolvente centrada"><rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="2" fill="#18283c" stroke="#a0b2c8" stroke-width="1.5"/><g stroke="#536981" stroke-width=".6">'+grid+'</g><rect x="'+(x+m*k)+'" y="'+(y+m*k)+'" width="'+((limits[0]-2*m)*k)+'" height="'+((limits[1]-2*m)*k)+'" fill="none" stroke="#a0b2c8" stroke-dasharray="3 3"/><rect x="'+(cx-pw/2)+'" y="'+(cy-ph/2)+'" width="'+pw+'" height="'+ph+'" fill="'+color+'" fill-opacity=".65" stroke="'+color+'" stroke-width="1.5"/><g fill="#e1eaf4" text-anchor="middle" font-size="11"><text x="150" y="15">Y '+fmt(limits[1])+' mm</text><text x="150" y="268">X '+fmt(limits[0])+' mm</text></g></svg>';
  $('printerCenter').disabled=!nominal.fit;
  $('printerScale').disabled=!a.valid||a.fit||a.factor<=0;
  $('printerScale').textContent=a.valid&&a.factor<1?'Reducir para que quepa ('+fmt(a.factor*100)+' %)':'Reducir para que quepa';
 }
 select.onchange=()=>{save();update();};for(const i of inputs)i.oninput=()=>{save();update();};margin.onchange=()=>{save();update();};
 $('printerCenter').onclick=()=>{try{const {parts,selected}=getState(),p=parts[selected];if(!p)return;download(centeredSTL(p,getLimits()),p.name.replace(/\.stl$/i,'')+'_centrada.stl');status('STL centrado en XY y apoyado en Z=0. El laminador puede recolocarlo.');}catch(e){status(e.message);}};
 $('printerScale').onclick=()=>{try{const {parts,selected}=getState(),p=parts[selected];if(!p)return;const d=dimensions(p),a=assess(d,getLimits(),getMargin());if(!a.valid||a.factor>=1)return;if(!confirm('Reducir la pieza a '+fmt(a.factor*100)+' % de su tamaño original. También cambiarán los agujeros y espesores. ¿Continuar?'))return;scale(d.map(v=>v*a.factor*.99999));update();}catch(e){status(e.message);}};
 return {update};
}
