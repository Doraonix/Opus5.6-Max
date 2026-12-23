// Procedural galloping horse silhouette. Units: withers height = 1, facing +x, y up, ground y=0.
(function(G){
  const TAU=Math.PI*2;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const mod1=x=>((x%1)+1)%1;
  // periodic-safe catmull-rom through keyed points [q,x,y]
  function key(K,q){
    let i=0; while(i<K.length-2 && q>K[i+1][0]) i++;
    const p1=K[i],p2=K[i+1],p0=K[Math.max(0,i-1)],p3=K[Math.min(K.length-1,i+2)];
    const t=(q-p1[0])/(p2[0]-p1[0]);
    const out=[];
    for(let c=1;c<3;c++){
      const m1=(p2[c]-p0[c])/((p2[0]-p0[0])||1)*(p2[0]-p1[0]);
      const m2=(p3[c]-p1[c])/((p3[0]-p1[0])||1)*(p2[0]-p1[0]);
      const t2=t*t,t3=t2*t;
      out.push((2*t3-3*t2+1)*p1[c]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[c]+(t3-t2)*m2);
    }
    return out;
  }
  const FORE={st:0.24,a:[0.80,0],b:[0.10,0],sw:[[0,.10,0],[.12,-.02,.12],[.30,.00,.33],[.48,.22,.46],[.66,.52,.42],[.84,.83,.24],[1,.80,0]]};
  const HIND={st:0.25,a:[0.02,0],b:[-.86,0],sw:[[0,-.86,0],[.10,-1.0,.15],[.26,-.95,.34],[.46,-.62,.36],[.66,-.26,.27],[.86,.05,.13],[1,.02,0]]};
  function hoof(L,ph){ ph=mod1(ph);
    if(ph<L.st){const s=ph/L.st; return {x:lerp(L.a[0],L.b[0],s),y:0,stance:true,q:s};}
    const q=(ph-L.st)/(1-L.st); const p=key(L.sw,q); return {x:p[0],y:Math.max(0,p[1]),stance:false,q};
  }
  function ik(ax,ay,tx,ty,l1,l2,bend){
    let dx=tx-ax,dy=ty-ay,d=Math.hypot(dx,dy); const m=(l1+l2)*.9995; 
    if(d>m){tx=ax+dx/d*m;ty=ay+dy/d*m;dx=tx-ax;dy=ty-ay;d=m;}
    const mn=Math.abs(l1-l2)*1.02; if(d<mn){d=mn;}
    const a=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
    const b=Math.atan2(dy,dx)+bend*a;
    return {x:ax+Math.cos(b)*l1,y:ay+Math.sin(b)*l1,tx,ty};
  }
  // tapered limb
  function limb(c,x1,y1,r1,x2,y2,r2){
    const a=Math.atan2(y2-y1,x2-x1);
    c.beginPath(); c.arc(x1,y1,r1,a+Math.PI/2,a-Math.PI/2+TAU); c.arc(x2,y2,r2,a-Math.PI/2,a+Math.PI/2); c.closePath(); c.fill();
  }
  function blob(c,pts){ // closed catmull-rom
    c.beginPath(); const n=pts.length;
    for(let i=0;i<n;i++){const p0=pts[(i+n-1)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
      if(i===0)c.moveTo(p1[0],p1[1]);
      c.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]);}
    c.closePath(); c.fill();
  }
  function rot(px,py,ox,oy,a){const s=Math.sin(a),k=Math.cos(a);return [ox+(px-ox)*k-(py-oy)*s, oy+(px-ox)*s+(py-oy)*k];}
  G.drawHorse=function(c,phase){
    const ph=mod1(phase);
    // body motion
    const pitch=0.075*Math.sin(TAU*(ph-0.02));       // front up while hinds drive
    const bob=0.030*Math.sin(TAU*(ph-0.62));
    const T=(x,y)=>{const r=rot(x,y,0,.8,pitch);return [r[0],r[1]+bob];};
    // legs, far pair first; all black so order is irrelevant
    const legs=[['h',0.00],['h',0.13],['f',0.33],['f',0.47]];
    for(const [k,off] of legs){
      if(k==='f'){
        const h=hoof(FORE,ph-off); const [ex,ey]=T(.36,.60);
        // fetlock from hoof: pastern slopes back-up when on ground, curls when swinging
        const curl=h.stance?lerp(2.35,1.35,h.q):lerp(1.2,3.6,Math.sin(Math.min(1,h.q*1.25)*Math.PI)*.75+.08);
        const pl=.105; const fx=h.x+Math.cos(curl)*pl*(h.stance?1:-1)*(h.stance?1:-1), fy=h.y+.035+Math.abs(Math.sin(curl))*pl*.9;
        const kn=ik(ex,ey,fx,fy,.285,.225,1);
        limb(c,ex,ey,.088,kn.x,kn.y,.039); limb(c,kn.x,kn.y,.036,kn.tx,kn.ty,.026); limb(c,kn.tx,kn.ty,.031,h.x,h.y+.04,.026);
        limb(c,h.x-.012,h.y+.03,.03,h.x+.03,h.y+.022,.022);
      } else {
        const h=hoof(HIND,ph-off); const [hx,hy]=T(-.40,.78);
        const curl=h.stance?lerp(2.3,1.2,h.q):lerp(1.0,2.2,Math.sin(h.q*Math.PI));
        const pl=.105; const fx=h.x+Math.cos(curl)*pl, fy=h.y+.035+Math.abs(Math.sin(curl))*pl*.9;
        const a=.27,b=.30,d=.25;
        const m=ik(hx,hy,fx,fy,a+d,b,1);           // u has length a+d, v has length b
        const ux=(m.x-hx)/(a+d),uy=(m.y-hy)/(a+d);
        const vx=(m.tx-m.x)/b,vy=(m.ty-m.y)/b;
        const sx=hx+ux*a,sy=hy+uy*a,kx=sx+vx*b,ky=sy+vy*b;
        limb(c,hx,hy,.165,sx,sy,.098); limb(c,sx,sy,.092,kx,ky,.043); limb(c,kx,ky,.040,m.tx,m.ty,.029); limb(c,m.tx,m.ty,.033,h.x,h.y+.04,.027);
        limb(c,h.x-.012,h.y+.03,.03,h.x+.03,h.y+.022,.022);
      }
    }
    // torso
    const B=[[.30,1.0],[.14,.955],[-.06,.945],[-.24,.975],[-.40,.985],[-.53,.93],[-.60,.83],[-.575,.70],[-.44,.62],[-.26,.585],[-.02,.545],[.20,.515],[.38,.53],[.515,.61],[.56,.72],[.54,.84],[.44,.96]].map(p=>T(p[0],p[1]));
    blob(c,B);
    // neck + head: nods opposite to pitch
    const nod=-0.10+0.10*Math.sin(TAU*(ph-0.30));
    const N=(x,y)=>{const r=rot(x,y,.40,.85,nod);return T(r[0],r[1]);};
    blob(c,[[.24,.985],[.36,1.07],[.52,1.19],[.70,1.295],[.80,1.33],[.86,1.27],[.82,1.17],[.72,1.06],[.63,.92],[.56,.76],[.46,.72],[.32,.82]].map(p=>N(p[0],p[1])));
    blob(c,[[.76,1.335],[.84,1.345],[.92,1.29],[1.02,1.205],[1.115,1.125],[1.135,1.075],[1.105,1.04],[1.05,1.045],[.97,1.09],[.885,1.115],[.81,1.15],[.765,1.23]].map(p=>N(p[0],p[1])));
    // ears
    c.beginPath(); let e=[[.775,1.33],[.775,1.415],[.835,1.345]].map(p=>N(p[0],p[1])); c.moveTo(...e[0]);c.lineTo(...e[1]);c.lineTo(...e[2]);c.fill();
    // mane
    for(let i=0;i<6;i++){const t=i/5; const b0=N(lerp(.36,.72,t),lerp(1.06,1.30,t)); const w=.09+.03*Math.sin(TAU*(ph*1+i*.17));
      const t1=[b0[0]-.10-w*.6,b0[1]+.035+.045*Math.sin(TAU*(ph+i*.13))]; const b1=N(lerp(.36,.72,t)+.075,lerp(1.06,1.30,t)+.02);
      c.beginPath();c.moveTo(b0[0],b0[1]-.03);c.quadraticCurveTo(b0[0]-.04,b0[1]+.05,t1[0],t1[1]);c.quadraticCurveTo(b1[0]-.03,b1[1]+.06,b1[0],b1[1]);c.fill();}
    // tail
    const [tx,ty]=T(-.57,.90); const n=14; let L=[],R=[];
    for(let i=0;i<=n;i++){const t=i/n; const x=tx-t*.56, y=ty+.05*Math.sin(t*2.2)+t*t*-.13+.055*t*Math.sin(TAU*(ph*1-t*.8)); const w=.028+.055*Math.sin(Math.min(1,t*1.15)*Math.PI)*(1-t*.25); L.push([x,y+w]);R.push([x-.02*t,y-w]);}
    c.beginPath();c.moveTo(...L[0]);for(const p of L)c.lineTo(...p);for(const p of R.reverse())c.lineTo(...p);c.closePath();c.fill();
  };
})(typeof window!=='undefined'?window:globalThis);
