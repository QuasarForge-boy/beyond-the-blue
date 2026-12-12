const esbuild=require('esbuild'),fs=require('fs')
const js=esbuild.buildSync({entryPoints:['main.js'],write:false,bundle:true,minify:true,format:'iife',loader:{'.webp':'dataurl'},legalComments:'inline',charset:'utf8'}).outputFiles[0].text
const html=fs.readFileSync('template.html','utf8').replace('/*SOURCE*/',()=>js.replace(/<\/script/gi,'<\\/script'))
fs.writeFileSync('../Beyond the Blue.html',html+'\n<!--\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n-->')
