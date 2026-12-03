// Bed layout utilities. STL coordinates in mm; XY origin front-left.
export function size(p){return p.max.map((v,i)=>v-p.min[i]);}
export function arrange(parts,bed,gap=8){
 let x=gap,y=gap,row=0;const placements=[];
 for(const p of parts){const d=size(p);if(x+d[0]>bed[0]-gap&&x>gap){x=gap;y+=row+gap;row=0;}placements.push([x-p.min[0],y-p.min[1],-p.min[2]]);x+=d[0]+gap;row=Math.max(row,d[1]);}
 if(!parts.length)return placements;
 const min=[Infinity,Infinity],max=[-Infinity,-Infinity];parts.forEach((p,i)=>{for(let j=0;j<2;j++){min[j]=Math.min(min[j],p.min[j]+placements[i][j]);max[j]=Math.max(max[j],p.max[j]+placements[i][j]);}});
 const shift=min.map((v,j)=>(bed[j]-max[j]-v)/2);
 if(max.every((v,j)=>v-min[j]<=bed[j]))for(const o of placements){o[0]+=shift[0];o[1]+=shift[1];}
 return placements;
}
export function worldBox(p){const f=p.stretch||1;return {min:p.min.map((v,i)=>v+p.offset[i]),max:p.max.map((v,i)=>p.min[i]+(v-p.min[i])*f+p.offset[i])};}
export function checkLayout(parts,bed,margin=0){
 const boxes=parts.filter(p=>p.visible).map(p=>({name:p.name,...worldBox(p)}));const outside=boxes.filter(b=>b.min.some((v,i)=>v<(i<2?margin:0)-.001)||b.max.some((v,i)=>v>bed[i]-(i<2?margin:0)+.001));
 const overlaps=[];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if([0,1,2].every(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k])>.001))overlaps.push([a.name,b.name]);}
 return {outside,overlaps,count:boxes.length};
}
export function layoutSTL(parts){
 const visible=parts.filter(p=>p.visible);const n=visible.reduce((v,p)=>v+p.triangles,0);if(!n)throw Error('No hay piezas visibles.');if(n>1500000)throw Error('Demasiados triángulos para exportar juntos.');
 const buf=new ArrayBuffer(84+n*50),dv=new DataView(buf);dv.setUint32(80,n,true);let t=0;
 for(const p of visible)for(let i=0;i<p.triangles;i++){const o=84+t++*50;for(let j=0;j<3;j++)dv.setFloat32(o+j*4,p.normals[i*9+j],true);for(let j=0;j<9;j++)dv.setFloat32(o+12+j*4,p.positions[i*9+j]+p.offset[j%3],true);}
 return buf;
}
