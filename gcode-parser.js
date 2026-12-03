// Preview only: no execution or generation of machine commands.
export function parseGcode(text,limit=1800000){
 const p=[0,0,0],known=[false,false,false],layers=new Map(),warnings=new Set();
 let unit=1,absolute=true,absE=true,e=0,feed=0,kind='extrusion',layerHint=null,current=null,filament=0,retracted=0,seconds=0,segments=0,peak=[-Infinity,-Infinity,-Infinity],low=[Infinity,Infinity,Infinity],declaredTime=null,tool=0;
 function feature(c){const v=c.toLowerCase();if(/support|soporte/.test(v))return 'support';if(/skirt|brim|raft|adhesion/.test(v))return 'adhesion';if(/infill|fill|relleno/.test(v)&&!/skin|solid|top|bottom/.test(v))return 'infill';if(/wall|perimeter|shell|external|pared/.test(v))return 'wall';if(/skin|solid|top|bottom|bridge/.test(v))return 'solid';return 'extrusion';}
 for(const raw of text.split(/\r?\n/)){
  const semi=raw.indexOf(';'),comment=semi>=0?raw.slice(semi+1).trim():'',line=(semi>=0?raw.slice(0,semi):raw).replace(/\([^)]*\)/g,'').trim().toUpperCase();
  if(/^TYPE\s*:|^FEATURE\s*:/.test(comment.toUpperCase()))kind=feature(comment);
  if(/^LAYER\s*:\s*-?\d+/i.test(comment)){layerHint=Number(comment.match(/-?\d+/)[0]);current=null;}
  if(/^LAYER_CHANGE$/i.test(comment)){layerHint=null;current=null;}
  if(/^TIME:\s*\d+(?:\.\d+)?/i.test(comment))declaredTime=Number(comment.match(/[\d.]+/)[0]);
  const cmd=line.match(/^(?:N\d+\s*)?([GMT])\s*(\d+)/);if(!cmd)continue;const g=cmd[1]+Number(cmd[2]);
  const args={};for(const m of line.slice(cmd[0].length).matchAll(/([A-Z])\s*([+-]?(?:\d+\.?\d*|\.\d+))/g))args[m[1]]=Number(m[2]);
  if(g==='G20'){unit=25.4;continue;}if(g==='G21'){unit=1;continue;}
  if(g==='G90'||g==='G91'){absolute=g==='G90';absE=absolute;continue;}if(g==='M82'||g==='M83'){absE=g==='M82';continue;}
  if(g==='G92'){['X','Y','Z'].forEach((k,i)=>{if(k in args){p[i]=args[k]*unit;known[i]=true;}});if('E'in args)e=args.E*unit;continue;}
  if(g==='G28'){known.fill(false);continue;}if(g==='M200'&&args.D!==0){warnings.add('Extrusión volumétrica: consumo en mm de filamento no fiable.');continue;}
  if(cmd[1]==='T'){if(Number(cmd[2])!==tool)warnings.add('Cambio de herramienta: estimación de extrusión aproximada.');tool=Number(cmd[2]);continue;}
  if(g==='G10'||g==='G11'){warnings.add('Retracción de firmware: estimación aproximada.');continue;}
  if(g==='G2'||g==='G3')warnings.add('Arcos G2/G3 dibujados como cuerdas; tiempos y geometría aproximados.');
  if(!['G0','G1','G2','G3'].includes(g))continue;
  if('F'in args)feed=args.F*unit;
  const old=p.slice(),wasKnown=known.every(Boolean);
  ['X','Y','Z'].forEach((k,i)=>{if(k in args){p[i]=absolute?args[k]*unit:p[i]+args[k]*unit;known[i]=known[i]||absolute;}});
  let de=0;if('E'in args){const next=absE?args.E*unit:e+args.E*unit;de=next-e;e=next;}
  if(de<0)retracted-=de;else if(de>0){const recovered=Math.min(retracted,de);retracted-=recovered;filament+=de-recovered;}
  const dist=Math.hypot(...p.map((v,i)=>v-old[i]));if(feed>0)seconds+=(dist||Math.abs(de))/feed*60;
  if(!wasKnown||dist<1e-8||!known.every(Boolean))continue;
  const extrude=de>1e-7&&Math.hypot(p[0]-old[0],p[1]-old[1])>1e-7;
  if(extrude){const key=layerHint===null?'z'+p[2].toFixed(4):'l'+layerHint;if(!layers.has(key))layers.set(key,{z:p[2],lines:[]});current=layers.get(key);for(let i=0;i<3;i++){low[i]=Math.min(low[i],old[i],p[i]);peak[i]=Math.max(peak[i],old[i],p[i]);}}
  if(!current)continue;
  if(++segments>limit)throw Error('G-code demasiado grande para la vista móvil. Reduce el tamaño del trabajo.');
  current.lines.push({a:old,b:p.slice(),type:extrude?kind:'travel'});
 }
 if(!layers.size)throw Error('No se encontraron trayectorias de extrusión compatibles.');
 if(warnings.size===0&& !Number.isFinite(seconds))warnings.add('No se pudo estimar el tiempo.');
 return {layers:[...layers.values()],filament,seconds,declaredTime,low,peak,warnings:[...warnings],segments};
}
