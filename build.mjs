import {build} from "esbuild";
import {readFileSync,writeFileSync} from "node:fs";

const read=path=>readFileSync(path,"utf8");
const uri=(file,mime)=>"data:"+mime+";base64,"+readFileSync("public/"+file).toString("base64");
const assets={
  "/favicon.svg":uri("favicon.svg","image/svg+xml"),
  "/ribbon.webp":uri("ribbon.webp","image/webp"),
  "/nexora.webp":uri("nexora.webp","image/webp"),
  "/nexora-night.webp":uri("nexora-night.webp","image/webp"),
};
const bundle=await build({
  stdin:{contents:`
    import {createRoot} from 'react-dom/client';
    import Portfolio from './app/page';
    import Nexora from './app/nexora/page';
    import Guide from './app/api-guide/page';
    const view=new URLSearchParams(location.search).get('view');
    const Page=view==='nexora'?Nexora:view==='api-guide'?Guide:Portfolio;
    createRoot(document.getElementById('app')).render(<Page/>);
  `,resolveDir:process.cwd(),loader:'tsx'},
  jsx:'automatic', bundle:true, write:false, minify:true, target:['es2022'],
  define:{'process.env.NODE_ENV':'"production"'},
  loader:{'.css':'empty'},
  plugins:[{name:'page-links',setup(ctx){
    ctx.onLoad({filter:/\.tsx$/},args=>({
      loader:'tsx',
      contents:read(args.path)
       .replaceAll('href="/nexora','href="?view=nexora')
       .replaceAll('href="/api-guide','href="?view=api-guide')
       .replaceAll('href="/"','href="?"')
    }));
  }}]
});
let js=bundle.outputFiles[0].text;
for(const [file,data] of Object.entries(assets))js=js.replaceAll('"'+file+'"','"'+data+'"');
let css=read("app/globals.css")+'\n'+read("app/nexora/workspace.css");
for(const file of ['sans.woff','bold.woff','mono.woff'])css=css.replaceAll('/'+file,uri(file,'font/woff'));
const credits=read("THIRD_PARTY.txt").replaceAll('--','—');
const html=`<!doctype html>
<html lang="en" data-static>
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Abi Tena — Full-Stack Developer</title>
<meta name="description" content="Explore Abi Tena's projects and try Nexora, an interactive booking and marketplace demo.">
<link rel="icon" href="${assets['/favicon.svg']}">
<style>${css}</style>
<script>try{if(localStorage.getItem('abi-theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}</script>
</head><body>
<div id="app"><h1>Abi Tena</h1><p>Full-Stack Developer · Addis Ababa, Ethiopia</p><noscript>Enable JavaScript to open the portfolio and Nexora demo.</noscript></div>
<script>${js.replace(/<\/script/gi,'<\\/script')}</script>
<!--
${credits}
-->
</body></html>`;
writeFileSync("index.html",html);
console.log("Built index.html ("+Buffer.byteLength(html)+" bytes)");
