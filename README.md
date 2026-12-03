# 3D Lab — taller CAD en el navegador

Aplicación web estática en español. Incluye la carcasa GBA LDN V1 original (STL base, STL tapa y código SCAD). No necesita servidor de aplicación, cuentas adicionales ni API de IA.

## Publicar en GitHub Pages
1. El repositorio público del proyecto es [e27182Gatio/Stl](https://github.com/e27182Gatio/Stl).
2. El código y los modelos están en la rama `main`.
3. En **Settings → Pages → Build and deployment**, selecciona **Deploy from a branch**, `main`, `/ (root)` y guarda.
4. Cuando GitHub termine, abre la URL que muestra Pages: normalmente `https://e27182gatio.github.io/Stl/`.

También puedes probar en un equipo que tenga Python: `python -m http.server 8000` desde esta carpeta y abrir http://localhost:8000. No abras `index.html` por `file://`: los navegadores restringen módulos y fetch locales.

## Uso
- V2.0: en la cama puedes duplicar, girar 90° en X/Y/Z y apoyar la selección en Z=0. **Laminar / previsualizar** abre `print.html`, con ficha de ajustes de Artillery X2, accesos a Stratum, Kiri:Moto y Mesh:Tool, y visor local de G-code por capas. Exporta primero la disposición STL, importa manualmente en el laminador, ajusta el perfil y vuelve a importar el G-code generado. Los parámetros guardados son una ficha JSON, no un perfil compatible con el laminador. Los servicios externos pueden impedir la carga en iframe. El visor no emite órdenes a una impresora, no verifica seguridad y aproxima arcos, retracciones y tiempos. Las etiquetas TYPE/FEATURE determinan colores; las trayectorias sin etiquetas se muestran sin clasificar. Los cortes y las operaciones booleanas se realizan en Mesh:Tool, no de forma nativa. No se ha validado el G-code de máquina ni el flujo externo en un navegador real.
- V1.4: la cama es parte de la escena WebGL (perfil activo, por defecto 300 × 300 × 400 mm). Selecciona una pieza tocándola o con el selector; modo **Mover pieza** desplaza XY, **Escalar pieza** cambia proporcionalmente su geometría, **Girar cámara** y **Mover cámara** no modifican el STL. En vista casi lateral usa Superior antes de mover en XY. Pellizco/rueda y botones +/− ajustan el zoom; **Ver cama** encuadra la cama y **Ver pieza** encuadra la selección. Altura máxima muestra el volumen nominal. La base y tapa se organizan separadas por defecto; Montaje/inspección mantiene la vista explosionada. El HUD muestra dimensiones y posición mínimas XYZ. Se puede fijar la posición exacta, reorganizar, deshacer la última edición y exportar las piezas visibles juntas en un STL con sus traslaciones. El laminador puede recolocar el conjunto. La comprobación de solapes usa cajas envolventes, no geometría exacta; no genera G-code. El escalado cambia agujeros y paredes. Usa el editor paramétrico para preservar las características de la carcasa.
- V1.3: perfil Artillery Sidewinder X2 de 300 × 300 × 400 mm, boquilla nominal 0,4 mm, filamento 1,75 mm; perfil personalizado y margen XY configurable (5 mm por lado por defecto). La validación utiliza la caja envolvente de cada STL, no la altura de la vista explosionada. La cama virtual muestra su rectángulo centrado. **Descargar STL centrado** traslada la pieza a XY central y Z=0 (origen frontal izquierdo supuesto); el laminador puede recolocarla. **Reducir para que quepa** escala proporcionalmente el STL seleccionado tras confirmar. No garantiza imprimibilidad ni compatibilidad de varias piezas juntas. El perfil se guarda localmente.
- V1.2: modifica los parámetros mediante botones +/−, deslizadores o medidas numéricas. El dibujo 2D se actualiza inmediatamente. Pulsa **Actualizar 3D · base y tapa** para generar ambas piezas y descargarlas; no necesitas editar SCAD. Si falla WASM, se conserva el conjunto anterior. **Deshacer medidas** y **Restaurar medidas** cambian los parámetros; vuelve a actualizar 3D para aplicarlos a la malla.
- **Redimensionar pieza seleccionada** modifica directamente un STL en X/Y/Z y exporta el STL binario sin OpenSCAD. También escala orificios y espesores; no sustituye el editor paramétrico. Deshacer escala recupera el último conjunto previo al escalado.
- El proyecto carga la base y tapa originales automáticamente. Gira arrastrando, zoom con rueda o pellizco, muestra/oculta cada parte, cambia separación o selecciona cualquiera de las seis caras. Las medidas corresponden a la caja envolvente de las piezas visibles, incluida la separación de montaje. Las unidades STL no están codificadas; se asumen mm.
- Importa tus STL binarios/ASCII o un SCAD; el radio selecciona qué STL se descarga. El archivo exportado conserva sus coordenadas originales, no la separación visual.
- El editor OpenSCAD avanzado permite seguir renderizando base, tapa o código por separado. Elige una pieza mediante el selector de radio y expórtala.
- Puedes escribir OpenSCAD desde cero, por ejemplo `difference(){cube([30,30,10]);translate([15,15,-1])cylinder(h=12,d=8,$fn=48);}` y pulsar **Render código**. No se admiten archivos auxiliares de include/import en esta versión.
- Guardar local conserva el código, no los STL importados. Descarga el SCAD para respaldarlo.
- El visor usa WebGL nativo. El motor OpenSCAD WASM (versión de paquete 1.2.0) se descarga de jsDelivr bajo demanda en un Worker; necesita red, WebAssembly y permisos de navegador. El código SCAD se procesa en memoria local, no se envía a un servidor de renderizado. Si falla el motor, podrás continuar usando el visor y exportar el SCAD para abrirlo en OpenSCAD Playground.

## Archivos
- `index.html`, `style.css`: interfaz responsive.
- `app.js`: controles, importación, parámetros y exportación.
- `viewer.js`, `stl.js`: visor WebGL y lector STL.
- `printer.js`: perfil, validación dimensional, cama virtual y exportación centrada.
- `layout.js`: organización sobre la cama, validación de posiciones y exportación conjunta.
- `render-worker.js`: renderizado CAD con OpenSCAD WASM.
- `models/`: modelos originales de la carcasa y notas de montaje.

## Alcance
No es un editor CAD gráfico de croquis ni un servicio de IA. No repara mallas ni verifica automáticamente que un STL sea imprimible. El ajuste de la carcasa debe verificarse con componentes físicos. Los límites de los parámetros son orientativos: modificar una medida puede interferir con soportes y tornillos. El proyecto original usa una placa de 21 × 17,8 mm.

## Dependencias y referencias
- OpenSCAD WASM: https://github.com/openscad/openscad-wasm
- Paquete precompilado (GPL-2.0-or-later): https://github.com/lorenzowritescode/openscad-wasm y https://www.npmjs.com/package/openscad-wasm-prebuilt. Se descarga de forma externa; no se redistribuye en este ZIP.
- Alternativa para abrir SCAD: https://ochafik.com/openscad2/
- Proyecto electrónico: https://github.com/GB-Link/GB-Link-Switch-LDN

## Pruebas realizadas al entregar
- Sintaxis de los cuatro módulos JavaScript validada con Node.js.
- Lectura real de ambos STL con el lector del proyecto: base 34 × 76 × 13,5 mm (2044 triángulos), tapa 34 × 76 × 2,2 mm (988 triángulos).
- El navegador del entorno de desarrollo bloqueó la navegación y la red externa; las interacciones visuales y el motor WASM no se verificaron de extremo a extremo. Tras publicar, comprueba el visor y el render de un cubo antes de editar la carcasa.
