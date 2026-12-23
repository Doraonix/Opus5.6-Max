const fs=require('fs');const [,,vol,src,out]=process.argv;const B=fs.readFileSync(vol),m=JSON.parse(fs.readFileSync(vol+'.json'));
const o=[];const vi=v=>{do{let b=v&127;v>>=7;if(v)b|=128;o.push(b);}while(v);};
let i=0;while(i<B.length){let z=0;while(i<B.length&&!B[i]){z++;i++;}let s=i;while(i<B.length&&(B[i]||(i+2<B.length&&(B[i+1]||B[i+2]))))i++;vi(z);vi(i-s);for(let k=s;k<i;k++)o.push(B[k]);}
const b64=Buffer.from(o).toString('base64');const html=fs.readFileSync(src,'utf8').replace('/*__DATA__*/',`const META=${JSON.stringify(m)};const VOL="${b64}";`);fs.writeFileSync(out,html);console.log(out,(html.length/1024).toFixed(0)+'KB');
