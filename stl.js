// STL ASCII / binario. Coordenadas conservadas, sin cambio de escala.
export function parseSTL(buffer){
 const d=new DataView(buffer);let positions;
 if(buffer.byteLength>=84 && 84+50*d.getUint32(80,true)===buffer.byteLength){
  const n=d.getUint32(80,true);if(!n||n>1500000)throw Error('Cantidad de triángulos no admitida');positions=new Float32Array(n*9);
  for(let i=0;i<n;i++)for(let j=0;j<9;j++)positions[i*9+j]=d.getFloat32(84+i*50+12+j*4,true);
 }else{
  const str=new TextDecoder().decode(buffer),re=/\bvertex\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)/gi;let m,vals=[];
  while((m=re.exec(str))){vals.push(Number(m[1]),Number(m[2]),Number(m[3]));if(vals.length>13500000)throw Error('Modelo demasiado grande');}
  if(!vals.length||vals.length%9)throw Error('STL inválido o vacío');positions=Float32Array.from(vals);
 }
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],normals=new Float32Array(positions.length);
 for(let i=0;i<positions.length;i++){const v=positions[i],k=i%3;if(!Number.isFinite(v))throw Error('STL con coordenadas inválidas');min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v);}
 for(let i=0;i<positions.length;i+=9){const a=positions.subarray(i,i+3),b=positions.subarray(i+3,i+6),c=positions.subarray(i+6,i+9);const u=b.map((v,j)=>v-a[j]),v=c.map((v,j)=>v-a[j]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(v=>v/l);for(let j=0;j<3;j++)normals.set(n,i+j*3);}
 return {positions,normals,min,max,triangles:positions.length/9};
}
