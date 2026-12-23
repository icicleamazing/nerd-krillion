/* Krillion: Deep Lore: pixel ocean scene + sound */
// ---------- SCENE ----------
const cv=$("cv"),cx=cv.getContext("2d"),rv=$("rv"),rx=rv.getContext("2d");
let S=4,W=1,H=1,PPM=.45,SOFF=0,dpr=1,vh=1;
function resize(){
  S=innerWidth<700?3:4; W=Math.ceil(innerWidth/S); H=Math.ceil(innerHeight/S); vh=innerHeight;
  cv.width=W; cv.height=H; PPM=1.8/S; SOFF=(.8-.27)*H/PPM;
  dpr=Math.min(devicePixelRatio||1,2); rv.width=72*dpr; rv.height=vh*dpr; rv.style.width="72px"; rv.style.height=vh+"px";
}
let sd=0,cam=0,depth=0,fish=[],snow=[],bub=[];
function initScene(){
  fish=[];for(let i=0;i<40;i++){const m=25+Math.pow(Math.random(),1.5)*7500;fish.push({m,x:Math.random()*W,v:(.03+Math.random()*.08)*(Math.random()<.5?-1:1),s:Math.random()<.3?2:1,g:m>1400&&Math.random()<.5});}
  snow=[];for(let i=0;i<70;i++)snow.push({x:Math.random(),y:Math.random()*H,z:.4+Math.random()*.8});
}
function drawBoat(bx,by){
  const c=cx;c.fillStyle="#0d1c2e";
  c.fillRect(bx-20,by-4,38,4);c.fillRect(bx-17,by-5,32,1);c.fillRect(bx+16,by-8,10,2);c.fillRect(bx+17,by-6,2,3);
  c.fillRect(bx-6,by-10,14,6);c.fillRect(bx-4,by-12,10,2);c.fillRect(bx-2,by-21,2,10);
  c.fillStyle="#7fb8c8";c.fillRect(bx-3,by-8,2,3);c.fillRect(bx+2,by-8,2,3);
  c.fillStyle="#ff5c7c";c.fillRect(bx-9,by-21,7,3);c.fillRect(bx-8,by-18,4,2);
}
function drawShrimp(c,x,y,t,swim,P){
  P=Object.assign({body:"#ff4a68",body2:"#e5305a",hi:"#ff8aa0",shade:"#b2203f",legs:"#ff9db2",t1:"#ff7a92",t2:"#ff5f80",eye:"#1a0a14",ant1:"#ff9db2",ant2:"#ff7a92"},P||{});
  const N=15,cxs=x+1,cys=y+3,pts=[];
  for(let i=0;i<N;i++){const u=i/(N-1),a=-.45-u*3.4,r=7-u*1.4;pts.push({u,a,x:cxs+Math.cos(a)*r,y:cys+Math.sin(a)*r,sz:Math.round(5-u*2.6)});}
  const R=(px,py,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(px),Math.round(py),w,h);};
  // legs (pleopods) under the curve
  const lw=swim?Math.round(Math.sin(t/70)):0;
  for(let i=3;i<N-1;i+=2){const p=pts[i];R(cxs+Math.cos(p.a)*(7-p.u*1.4-3.4),cys+Math.sin(p.a)*(7-p.u*1.4-3.4)+lw,1,2,P.legs);}
  // body segments, back to front so the head sits on top
  for(let i=N-1;i>=0;i--){const p=pts[i],h=p.sz>>1;
    R(p.x-h,p.y-h,p.sz,p.sz,i<5?P.body:P.body2);
    if(i%3===2)R(p.x-h,p.y-h,p.sz,1,P.hi); // back highlight
    R(p.x-h,p.y+h,p.sz,1,P.shade);               // belly shade
  }
  // tail fan
  const tp=pts[N-1],tx=tp.x,ty=tp.y;
  R(tx-4,ty,2,1,P.t1);R(tx-3,ty+1,2,2,P.t2);R(tx-1,ty+1,2,3,P.t1);R(tx+1,ty+1,2,2,P.t2);
  // head, rostrum, eye
  const hd=pts[0],hx=Math.round(hd.x),hy=Math.round(hd.y);
  R(hx+2,hy-1,3,1,P.t1);R(hx+4,hy-2,2,1,P.t1); // rostrum
  R(hx+1,hy-1,2,2,P.eye);R(hx+1,hy-1,1,1,"#ffffff"); // eye
  // antennae
  const w=Math.sin(t/260);
  for(let k=0;k<9;k++)R(hx+3+k,hy-3-Math.floor(k*.5)-(k>5?Math.round(w):0),1,1,P.ant1);
  for(let k=0;k<7;k++)R(hx+3+k,hy-2-Math.floor(k*.25)+(k>4?Math.round(w):0),1,1,P.ant2);
}
function frame(t){
  sd+=(depth-sd)*.04; if(Math.abs(depth-sd)<.4)sd=depth;
  cam+=(sd-cam)*.05; if(Math.abs(sd-cam)<.2)cam=sd;
  const surf=.27*H-cam*PPM, c=cx;
  if(surf>0){for(let y=0;y<surf+2&&y<H;y+=3){const k=Math.min(1,y/Math.max(surf,1));c.fillStyle="rgb("+((230-k*40)|0)+","+((243-k*28)|0)+","+((249-k*17)|0)+")";c.fillRect(0,y,W,3);}}
  for(let y=Math.max(0,Math.floor(surf)+1);y<H;y+=2){
    const m=(y-surf)/PPM, q=Math.round(Math.pow(Math.min(1,Math.max(0,m/8000)),.55)*32)/32;
    c.fillStyle="rgb("+((22-20*q)|0)+","+((88-82*q)|0)+","+((138-124*q)|0)+")";c.fillRect(0,y,W,2);
  }
  if(surf>-2&&surf<H){c.fillStyle="rgba(215,242,250,.85)";for(let x=0;x<W;x++)c.fillRect(x,Math.round(surf+Math.sin(x*.09+t/500)*.9),1,1);}
  if(surf>-40&&surf<H+30)drawBoat(Math.round(.27*W),Math.round(surf+Math.sin(t/700)));
  // marine snow
  c.fillStyle="rgba(255,255,255,.22)";
  for(const p of snow){const y=(((p.y-cam*PPM*p.z)%H)+H)%H; if(y>surf+2)c.fillRect(Math.floor(((p.x*W+Math.sin(t/1500+p.y)*2)%W+W)%W),Math.floor(y),1,1);}
  // fish
  for(const f of fish){
    f.x+=f.v; if(f.x>W+10)f.x=-10; if(f.x<-10)f.x=W+10;
    const y=Math.round(surf+f.m*PPM); if(y<-6||y>H+6)continue;
    const d=f.v>0?1:-1, x=Math.round(f.x), s=f.s;
    c.fillStyle=f.g?"rgba(90,200,230,.55)":"rgba(0,0,0,.5)";
    c.fillRect(x+2*s,y-s,3*s,s);c.fillRect(x+s,y,5*s,s);c.fillRect(x+2*s,y+s,3*s,s);c.fillRect(d>0?x-s:x+6*s,y-s,s,3*s);c.fillRect(d>0?x-2*s:x+7*s,y-2*s,s,5*s);
  }
  // shrimp
  let sy=surf+(sd+SOFF)*PPM; sy=Math.max(H*.35,Math.min(sy,H*.9)); sy+=Math.sin(t/400)*.8;
  const sx=Math.round(Math.max(.05*W,13));
  if(sd<depth-1&&Math.random()<.5)bub.push({x:sx+3,y:sy,l:1});
  for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.y-=.35;b.l-=.012;if(b.l<=0){bub.splice(i,1);continue;}c.fillStyle="rgba(200,235,250,"+(b.l*.6)+")";c.fillRect(Math.round(b.x),Math.round(b.y),1,1);}
  const g=c.createRadialGradient(sx,sy,1,sx,sy,14);g.addColorStop(0,"rgba(255,70,100,.35)");g.addColorStop(1,"rgba(255,70,100,0)");
  c.fillStyle=g;c.fillRect(sx-16,sy-16,32,32);
  drawShrimp(c,sx,Math.round(sy),t,sd<depth-1);
  // ruler
  rx.setTransform(dpr,0,0,dpr,0,0);rx.clearRect(0,0,72,vh);
  const sc=1.8, sC=surf*S, col="rgba(190,225,245,.6)";
  rx.fillStyle=col;rx.fillRect(66,Math.max(0,sC),1,vh);
  rx.font="10px ui-monospace,Menlo,monospace";rx.textAlign="right";rx.textBaseline="middle";
  const m0=Math.max(0,Math.floor(-sC/sc/25)*25), m1=(vh-sC)/sc;
  for(let m=m0;m<=m1;m+=25){const y=Math.round(sC+m*sc);if(y<0)continue;const mj=m%100===0;rx.fillRect(mj?56:61,y,mj?10:5,1);if(mj){rx.fillText(m+"m",52,y);}}
  const ys=sC+sd*sc; if(ys>-8&&ys<vh+8){rx.fillStyle="#ff4d7e";rx.beginPath();rx.moveTo(70,ys);rx.lineTo(80,ys-5);rx.lineTo(80,ys+5);rx.fill();}
  const de=$("dep");if(de)de.textContent=Math.round(sd).toLocaleString("en-US")+"m";
  requestAnimationFrame(frame);
}
resize(); initScene(); addEventListener("resize",()=>{resize();});
requestAnimationFrame(frame);

// ---------- SOUND ----------
let ac=null,muted=false;
function beep(f,d,type){if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type||"square";o.frequency.value=f;g.gain.value=.04;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+(d||.12));o.stop(ac.currentTime+(d||.12));}catch(e){}}
function chime(tier){for(let i=0;i<=tier;i++)setTimeout(()=>beep(300+i*90,.12),i*70);}

