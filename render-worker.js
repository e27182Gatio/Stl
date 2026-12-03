// Worker separado: permite cancelar incluso si la geometría tarda.
self.onmessage=async ({data})=>{try{
 self.postMessage({log:'Descargando/inicializando OpenSCAD WASM…'});
 const {createOpenSCAD}=await import('https://cdn.jsdelivr.net/npm/openscad-wasm-prebuilt@1.2.0/dist/openscad.js');
 const engine=await createOpenSCAD({print:s=>self.postMessage({log:String(s)}),printErr:s=>self.postMessage({log:String(s)})});
 const instance=engine.getInstance();instance.FS.writeFile('/input.scad',data.code);
 self.postMessage({log:'Calculando geometría…'});
 instance.callMain(['/input.scad','--enable=manifold','-o','/output.stl']);
 const bytes=instance.FS.readFile('/output.stl');const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);self.postMessage({buffer},[buffer]);
 }catch(e){self.postMessage({error:String(e?.message||e)});}};
