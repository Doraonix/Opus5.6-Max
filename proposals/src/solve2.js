// solve in 4 parallel pages (each gets a band of slices), write raw bits
const { chromium } = require('playwright');const fs=require('fs');
(async()=>{ const o=Object.assign({N:176,NZ:104,K:64,th1:24,th2:66,S:.80,HH:1.46,R:1.02,D:1.25,mu:30,c0:1,coh:.55,tol:.03,ph0:.0,cyc:.97,refine:2,rb:1.5,far:2.2},JSON.parse(process.argv[3]||'{}'));
 const b=await chromium.launch(); const J=4; const t=Date.now();
 const parts=await Promise.all([...Array(J)].map(async(_,j)=>{const c=await b.newContext();const p=await c.newPage();p.on('pageerror',e=>console.log(e.message)); await p.goto('file://'+__dirname+'/solve2.html'); // interleaved bands sized by expected work
   const cuts=[0,.42,.62,.80,1].map(f=>Math.round(f*o.NZ)); return p.evaluate(q=>solveAll(q),{...o,z0:cuts[j],z1:cuts[j+1]});}));
 const bits=Buffer.concat(parts.map(p=>Buffer.from(p.b64,'base64'))); fs.writeFileSync(process.argv[2],bits); fs.writeFileSync(process.argv[2]+'.json',JSON.stringify(o));
 const S=parts.reduce((a,p)=>({need:a.need+p.stat.need,left:a.left+p.stat.left,fd:a.fd+p.stat.fd,picks:a.picks+p.stat.picks}),{need:0,left:0,fd:0,picks:0}); console.log(process.argv[2],(Date.now()-t)/1000+'s','leak',(S.left/S.need).toFixed(3),'falseDark/K/NZ',(S.fd/o.K/o.NZ).toFixed(1),'bins of',o.N,'picks',S.picks);
 await b.close(); })();
