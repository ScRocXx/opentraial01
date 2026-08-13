const $ = s => document.querySelector(s);
const cv = $('#card'), ctx = cv.getContext('2d');

const TITLES = ["CAFFEINATED BEACHSIDE ORACLE","NOCTURNAL HOT-RELOAD COWBOY","COCONUT COMPILER","SUNSET DEPLOYER",
  "TERMINAL NATIVE MYSTIC","CHAI-POWERED SHIPPER","FIBER-OPTIC WRANGLER","PROMPT ALCHEMIST","DEADLINE SURFER",
  "MERGE-CONFLICT PACIFIST","LATE-NIGHT LATENCY HUNTER","SALTWATER SYSTEMS POET"];

const state = {
  mode:'id', img:null, scale:1, offX:0, offY:0,
  name:'', role:'', handle:'', stack:'', building:'', title:'CAFFEINATED BEACHSIDE ORACLE',
  passNo: String(Math.floor(Math.random()*90)+10).padStart(3,'0')
};

/* ---------- helpers ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function dot(c,x,y,r){c.beginPath();c.arc(x,y,r,0,7);c.fill();}

function drawWordmark(c,x,y,size,light){ // HACKER गोवा HOUSE, top-left anchor
  c.textBaseline='alphabetic';
  c.font=`900 ${size}px "Playfair Display", Georgia, serif`;
  c.fillStyle= light? '#F5C518':'#F5C518';
  c.textAlign='left';
  let cx=x;
  c.fillText('HACKER',cx,y); cx+=c.measureText('HACKER').width+size*0.28;
  // गोवा pink box
  c.font=`800 ${size*0.7}px "Baloo 2", sans-serif`;
  const gw=c.measureText('गोवा').width;
  c.fillStyle='#EC1E8C'; rr(c,cx,y-size*0.78,gw+size*0.34,size*0.98,size*0.18); c.fill();
  c.fillStyle='#fff'; c.fillText('गोवा',cx+size*0.17,y-size*0.02);
  cx+=gw+size*0.34+size*0.24;
  c.font=`900 ${size}px "Playfair Display", Georgia, serif`;
  c.fillStyle='#F5C518'; c.fillText('HOUSE',cx,y);
  return cx+c.measureText('HOUSE').width;
}

function photoCover(c,cx,cy,r,round){ // draws photo (or placeholder) into a circle/rounded region radius r
  c.save();
  if(round){ c.beginPath(); c.arc(cx,cy,r,0,7); c.clip(); }
  if(state.img){
    const iw=state.img.width, ih=state.img.height;
    const base=Math.max((2*r)/iw,(2*r)/ih);
    const s=base*state.scale, dw=iw*s, dh=ih*s;
    c.drawImage(state.img, cx-dw/2+state.offX, cy-dh/2+state.offY, dw, dh);
  } else {
    c.fillStyle='#0A2E1E'; c.beginPath(); c.arc(cx,cy,r,0,7); c.fill();
    c.strokeStyle='rgba(245,197,24,.6)'; c.lineWidth=4;
    c.beginPath(); c.arc(cx,cy-r*0.18,r*0.28,0,7); c.stroke(); // head
    c.beginPath(); c.arc(cx,cy+r*0.42,r*0.5,Math.PI,0); c.stroke(); // shoulders
    c.fillStyle='rgba(245,197,24,.65)'; c.font='700 22px "Space Mono", monospace'; c.textAlign='center';
    c.fillText('YOUR PHOTO',cx,cy+r*0.78);
  }
  c.restore();
}
function dashRing(c,cx,cy,r,col){
  c.save(); c.strokeStyle=col; c.lineWidth=5; c.setLineDash([3,14]); c.lineCap='round';
  c.beginPath(); c.arc(cx,cy,r+8,0,7); c.stroke(); c.restore();
}

function goaVignette(c,x,y,w,h){ // stylized sunset + palm + water, clipped to a box
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
  // sky glow
  const g=c.createRadialGradient(x+w*0.28,y+h*0.62,10,x+w*0.28,y+h*0.62,h*0.9);
  g.addColorStop(0,'rgba(245,197,24,.30)'); g.addColorStop(.5,'rgba(236,30,140,.12)'); g.addColorStop(1,'rgba(10,46,30,0)');
  c.fillStyle=g; c.fillRect(x,y,w,h);
  // sun
  c.fillStyle='rgba(255,216,77,.5)'; c.beginPath(); c.arc(x+w*0.28,y+h*0.66,h*0.16,0,7); c.fill();
  // water lines
  c.strokeStyle='rgba(245,197,24,.22)'; c.lineWidth=3;
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(x+w*0.08,y+h*0.8+i*10);c.lineTo(x+w*0.5,y+h*0.8+i*10);c.stroke();}
  // palm silhouette
  c.strokeStyle='rgba(10,30,20,.55)'; c.lineWidth=7; c.lineCap='round';
  const px=x+w*0.62, py=y+h*0.9;
  c.beginPath(); c.moveTo(px,py); c.quadraticCurveTo(px-14,py-h*0.4,px-4,py-h*0.6); c.stroke();
  for(const a of [-0.9,-0.4,0.1,0.6]){c.beginPath();c.moveTo(px-4,py-h*0.6);c.quadraticCurveTo(px-4+Math.cos(a)*70,py-h*0.6+Math.sin(a)*40-30,px-4+Math.cos(a)*130,py-h*0.6+Math.sin(a)*70);c.stroke();}
  c.restore();
}

function barcode(c,x,y,w,h){
  c.fillStyle=state.mode==='id'?'#14201B':'#14201B';
  let cx=x; while(cx<x+w){const bw=1+Math.random()*5;c.fillRect(cx,y,bw*0.6,h);cx+=bw+ (1+Math.random()*3);}
}
function stamp(c,x,y,text){
  c.save(); c.translate(x,y); c.rotate(-0.14);
  c.strokeStyle='#EC1E8C'; c.lineWidth=3; rr(c,-8,-24,text.length*11+34,44,8); c.stroke();
  c.fillStyle='#EC1E8C'; c.beginPath(); c.arc(6,-2,5,0,7); c.fill();
  c.font='700 19px "Space Mono", monospace'; c.textAlign='left'; c.fillText(text,20,4);
  c.restore();
}

/* ---------- BUILDER ID (1080x1350) ---------- */
function drawID(){
  cv.width=1080; cv.height=1350;
  ctx.clearRect(0,0,1080,1350);
  // paper base
  ctx.fillStyle='#0D3D2A'; ctx.fillRect(0,0,1080,1350);
  // top section bg
  const grd=ctx.createLinearGradient(0,0,0,900); grd.addColorStop(0,'#114430'); grd.addColorStop(1,'#0A2E1E');
  ctx.fillStyle=grd; ctx.fillRect(0,0,1080,900);
  goaVignette(ctx,40,470,520,420);
  // perforated top strip
  ctx.fillStyle='#F5C518'; for(let x=26;x<1080;x+=30) dot(ctx,x,20,6);

  drawWordmark(ctx,60,120,58);
  // गोवा 2026 line
  ctx.font='800 40px "Baloo 2", sans-serif'; ctx.fillStyle='#EC1E8C'; ctx.textAlign='left';
  ctx.font='700 30px "Space Mono", monospace'; ctx.fillStyle='rgba(245,197,24,.85)';
  ctx.fillText('HH26 · BUILDER ACCESS · GOA',62,168);

  // postmark
  ctx.save(); ctx.translate(960,120); ctx.strokeStyle='rgba(245,197,24,.6)'; ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(0,0,58,0,7);ctx.stroke(); ctx.beginPath();ctx.arc(0,0,48,0,7);ctx.stroke();
  ctx.fillStyle='rgba(245,197,24,.85)'; ctx.font='700 13px "Space Mono", monospace'; ctx.textAlign='center';
  ctx.fillText('HACKER HOUSE',0,-6); ctx.fillText('GOA · INDIA',0,12); ctx.restore();

  // photo
  const cx=540, cy=470, r=175;
  photoCover(ctx,cx,cy,r,true); dashRing(ctx,cx,cy,r,'#F5C518');

  // side vertical text
  ctx.save(); ctx.translate(1024,470); ctx.rotate(Math.PI/2);
  ctx.font='700 20px "Space Mono", monospace'; ctx.fillStyle='#EC1E8C'; ctx.textAlign='center';
  ctx.fillText("I'M HACKING IN HACKER गोवा HOUSE · #FRAMEINGOA",0,0); ctx.restore();

  // name + title
  ctx.textAlign='center';
  ctx.font='900 74px "Playfair Display", Georgia, serif'; ctx.fillStyle='#F5C518';
  ctx.fillText((state.name||'YOUR NAME').toUpperCase(),540,730);
  ctx.font='700 26px "Space Mono", monospace'; ctx.fillStyle='#FF3DA0';
  ctx.fillText('« '+(state.title||'THE BUILDER')+' »',540,772);
  ctx.font='700 18px "Space Mono", monospace'; ctx.fillStyle='rgba(245,197,24,.7)';
  ctx.fillText((state.handle||''),540,806);

  // perforation divider
  ctx.fillStyle='#0A2E1E'; ctx.beginPath(); ctx.arc(0,900,26,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(1080,900,26,0,7); ctx.fill();
  ctx.fillStyle='rgba(245,197,24,.7)'; for(let x=44;x<1040;x+=26) dot(ctx,x,900,4);

  // ---- STUB (yellow) ----
  ctx.fillStyle='#F5C518'; ctx.fillRect(0,900,1080,390);
  ctx.textAlign='left';
  ctx.font='900 40px "Playfair Display", Georgia, serif'; ctx.fillStyle='#0D3D2A';
  ctx.fillText('THE BUILDER',60,972);
  // labels
  const lab=(t,x,y)=>{ctx.font='700 18px "Space Mono", monospace';ctx.fillStyle='#EC1E8C';ctx.fillText(t,x,y);};
  const val=(t,x,y)=>{ctx.font='700 24px "Space Mono", monospace';ctx.fillStyle='#0D3D2A';ctx.fillText((t||'').toUpperCase(),x,y);};
  lab('STACK / ROLE',60,1024); val(state.stack||state.role||'YOUR STACK / ROLE',60,1054);
  lab('BUILDING',60,1096); val(state.building||'YOUR PROJECT / IDEA',60,1126);
  ctx.font='700 22px "Space Mono", monospace'; ctx.fillStyle='#0D3D2A';
  ctx.fillText('HH GOA 2026 · GOA, INDIA',60,1210);

  // right side of stub
  ctx.strokeStyle='#EC1E8C'; ctx.lineWidth=3; rr(ctx,760,936,250,44,8); ctx.stroke();
  ctx.font='700 24px "Space Mono", monospace'; ctx.fillStyle='#EC1E8C'; ctx.textAlign='center';
  ctx.fillText('HH GOA-2026',885,967);
  ctx.font='700 18px "Space Mono", monospace'; ctx.fillStyle='#0D3D2A';
  ctx.fillText('BUILDER #'+state.passNo+'/100',885,1002);
  barcode(ctx,760,1030,250,64);
  stamp(ctx,770,1210,'BUILD · SHIP · REPEAT');

  // status strip
  ctx.fillStyle='#EC1E8C'; ctx.fillRect(0,1290,1080,60);
  ctx.font='700 20px "Space Mono", monospace'; ctx.fillStyle='#fff'; ctx.textAlign='center';
  ctx.fillText('#FRAMEINGOA   +   STATUS: BUILDING   +   LOCATION: GOA   +   MODE: SHIP',540,1328);
}

/* ---------- PROFILE FRAME (1080x1080) ---------- */
function drawPFP(){
  cv.width=1080; cv.height=1080;
  ctx.clearRect(0,0,1080,1080);
  const grd=ctx.createRadialGradient(540,560,60,540,560,760);
  grd.addColorStop(0,'#114430'); grd.addColorStop(1,'#0A2E1E');
  ctx.fillStyle=grd; ctx.fillRect(0,0,1080,1080);
  goaVignette(ctx,0,720,1080,360);

  // wordmark top
  ctx.textAlign='center';
  (function(){ // centered wordmark
    const size=52; ctx.font=`900 ${size}px "Playfair Display", Georgia, serif`;
    const a='HACKER ', b='गोवा', d=' HOUSE';
    ctx.font=`900 ${size}px "Playfair Display", Georgia, serif`; const wa=ctx.measureText(a).width;
    ctx.font=`800 ${size*0.7}px "Baloo 2", sans-serif`; const wb=ctx.measureText(b).width+size*0.34;
    ctx.font=`900 ${size}px "Playfair Display", Georgia, serif`; const wd=ctx.measureText(d).width;
    const total=wa+wb+wd; let x=540-total/2;
    ctx.textAlign='left'; ctx.font=`900 ${size}px "Playfair Display", Georgia, serif`; ctx.fillStyle='#F5C518';
    ctx.fillText(a,x,150); x+=wa;
    ctx.font=`800 ${size*0.7}px "Baloo 2", sans-serif`; ctx.fillStyle='#EC1E8C'; rr(ctx,x,150-size*0.72,wb,size*0.92,14); ctx.fill();
    ctx.fillStyle='#fff'; ctx.fillText(b,x+size*0.17,150-size*0.04); x+=wb;
    ctx.font=`900 ${size}px "Playfair Display", Georgia, serif`; ctx.fillStyle='#F5C518'; ctx.fillText(d,x,150);
  })();
  ctx.textAlign='center'; ctx.font='700 20px "Space Mono", monospace'; ctx.fillStyle='rgba(245,197,24,.8)';
  ctx.fillText('HH26 · BUILDER ACCESS · GOA',540,190);

  // big circular photo
  const cx=540, cy=560, r=310;
  // ring backing
  ctx.fillStyle='#0A2E1E'; ctx.beginPath(); ctx.arc(cx,cy,r+26,0,7); ctx.fill();
  photoCover(ctx,cx,cy,r,true);
  ctx.strokeStyle='#F5C518'; ctx.lineWidth=10; ctx.beginPath(); ctx.arc(cx,cy,r+14,0,7); ctx.stroke();
  dashRing(ctx,cx,cy,r+22,'#EC1E8C');

  // name
  if(state.name){ ctx.font='900 56px "Playfair Display", Georgia, serif'; ctx.fillStyle='#F5C518';
    ctx.fillText(state.name.toUpperCase(),540,952);}
  ctx.font='700 24px "Space Mono", monospace'; ctx.fillStyle='#FF3DA0';
  ctx.fillText('#FRAMEINGOA',540, state.name?996:960);
}

function render(){ document.fonts.ready.then(()=> (state.mode==='id'?drawID():drawPFP())); }

/* ---------- inputs ---------- */
document.querySelectorAll('.mode-btn').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.mode-btn').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); state.mode=b.dataset.mode; render();
});
const bind=(id,key)=>{$('#'+id).addEventListener('input',e=>{state[key]=e.target.value;render();});};
bind('name','name');bind('role','role');bind('handle','handle');bind('stack','stack');bind('building','building');bind('title','title');
$('#dice').onclick=()=>{state.title=TITLES[Math.floor(Math.random()*TITLES.length)];$('#title').value=state.title;render();};

$('#zoom').addEventListener('input',e=>{state.scale=e.target.value/100;render();});
$('#reset').onclick=()=>{state.scale=1;state.offX=0;state.offY=0;$('#zoom').value=100;render();};

/* upload */
const drop=$('#drop'), fileEl=$('#file'), detected=$('#detected');
drop.onclick=()=>fileEl.click();
drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')fileEl.click();};
['dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over');}));
['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('over');}));
drop.addEventListener('drop',e=>{if(e.dataTransfer.files[0])loadFile(e.dataTransfer.files[0]);});
fileEl.addEventListener('change',e=>{if(e.target.files[0])loadFile(e.target.files[0]);});

async function loadFile(file){
  detected.textContent='[…] reading photo';
  try{
    const isHeic=/heic|heif/i.test(file.type)||/\.hei[cf]$/i.test(file.name);
    let blob=file;
    if(isHeic && window.heic2any){ detected.textContent='[…] converting HEIC'; blob=await heic2any({blob:file,toType:'image/jpeg',quality:0.92}); }
    const url=URL.createObjectURL(blob);
    const img=new Image();
    img.onload=()=>{state.img=img;state.scale=1;state.offX=0;state.offY=0;$('#zoom').value=100;
      detected.textContent='[+] BUILDER DETECTED';setTimeout(()=>detected.textContent='',1600);render();};
    img.onerror=()=>{detected.textContent="couldn't read that file — try a JPG or PNG";};
    img.src=url;
  }catch(err){detected.textContent="couldn't read that file — try a JPG or PNG";}
}

/* drag to reposition */
let dragging=false, lx=0, ly=0;
function ptr(e){const t=e.touches?e.touches[0]:e;return{x:t.clientX,y:t.clientY};}
cv.addEventListener('pointerdown',e=>{if(!state.img)return;dragging=true;cv.classList.add('grabbing');const p=ptr(e);lx=p.x;ly=p.y;});
window.addEventListener('pointermove',e=>{if(!dragging)return;const p=ptr(e);const rect=cv.getBoundingClientRect();const k=cv.width/rect.width;
  state.offX+=(p.x-lx)*k;state.offY+=(p.y-ly)*k;lx=p.x;ly=p.y;render();});
window.addEventListener('pointerup',()=>{dragging=false;cv.classList.remove('grabbing');});

/* toast */
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);}

/* download */
$('#download').onclick=()=>{
  cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);
    a.download='hhgoa-2026-'+((state.name||'builder').toLowerCase().replace(/\s+/g,'-'))+'.png';a.click();
    toast('Saved your HH Goa pass');},'image/png');
};

/* share to X */
const CAPTION="Locked in for Hacker House Goa 2026 🌴 28–31 Oct · Goa. Here's my builder pass. #FrameInGoa hhgoa.com";
$('#share').onclick=()=>{
  cv.toBlob(async b=>{
    const file=new File([b],'hhgoa-2026.png',{type:'image/png'});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      try{ await navigator.share({files:[file],text:CAPTION}); return; }catch(e){}
    }
    // desktop fallback: copy image + open intent
    try{ await navigator.clipboard.write([new ClipboardItem({'image/png':b})]); toast('Image copied — paste it into your tweet'); }
    catch(e){ toast('Downloaded — attach it to your tweet'); const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='hhgoa-2026.png';a.click(); }
    window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(CAPTION),'_blank');
  },'image/png');
};

/* first paint (redraw once fonts arrive so canvas text uses them) */
render();
document.fonts.ready.then(render);
setTimeout(render,600);
