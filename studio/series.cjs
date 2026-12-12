const fs=require('fs'),esbuild=require('esbuild')
const js=esbuild.buildSync({stdin:{contents:fs.readFileSync('main.js','utf8')+
`\nwindow.pose=(dist,phase)=>{playing=false;switchTo(phase<0?0:2);cinema=phase*13;d=dist;t=d/7.4;dirty=true;sync();};window.report=()=>({calls:renderer.info.render.calls,tri:renderer.info.render.triangles})`,resolveDir:process.cwd()},write:false,bundle:true,minify:true,format:'iife',loader:{'.webp':'dataurl'},charset:'utf8'}).outputFiles[0].text
fs.writeFileSync('QA.html',fs.readFileSync('template.html','utf8').replace('/*SOURCE*/',()=>js.replace(/<\/script/gi,'<\\/script')))
