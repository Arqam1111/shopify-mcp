/* FDS Collection — bill PDF.
   Each A4 page is painted on a canvas (so web fonts, the rupee sign and big
   photos all look right) and then placed into a jsPDF page. */
(function(){
const W=1240,H=1754,M=78,BOTTOM=H-170;
const PINK='#E6007E',PINK2='#FF4FA7',DEEP='#9E0058',BLUSH='#FFF4F9',GOLD='#C8962B',INK='#3A1029',GREY='#8A6678';
const F_SANS='Poppins, "Segoe UI", Roboto, Arial, sans-serif';
const F_SERIF='"Playfair Display", Georgia, "Times New Roman", serif';
const F_SCRIPT='"Great Vibes", "Brush Script MT", "Segoe Script", cursive';

function money(n){ n=Number(n)||0; return '₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2}); }
function prettyDate(iso){ const d=new Date((iso||'')+'T00:00:00'); return isNaN(d)?(iso||''):d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}); }
function rr(x,X,Y,w,h,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); }
function font(x,w,s,fam){ x.font=w+' '+s+'px '+(fam||F_SANS); }
function spacing(x,v){ try{ x.letterSpacing=v; }catch(e){} }
function wrap(x,text,maxW,maxLines){
  const words=String(text||'').split(/\s+/).filter(Boolean), out=[]; let line='';
  words.forEach(wd=>{ const t=line?line+' '+wd:wd; if(x.measureText(t).width>maxW&&line){ out.push(line); line=wd; } else line=t; });
  if(line)out.push(line);
  if(out.length>maxLines){ const k=out.slice(0,maxLines); let l=k[maxLines-1]; while(l&&x.measureText(l+'…').width>maxW)l=l.slice(0,-1); k[maxLines-1]=l+'…'; return k; }
  return out;
}
function flower(x,cx,cy,r,color,petals){
  petals=petals||5; x.save(); x.translate(cx,cy); x.fillStyle=color;
  for(let i=0;i<petals;i++){ x.rotate(Math.PI*2/petals); x.beginPath(); x.ellipse(0,-r*0.55,r*0.32,r*0.55,0,0,Math.PI*2); x.fill(); }
  x.beginPath(); x.arc(0,0,r*0.22,0,Math.PI*2); x.fillStyle='rgba(255,255,255,.85)'; x.fill(); x.restore();
}
function heart(x,cx,cy,s,color){
  x.save(); x.translate(cx,cy); x.scale(s/20,s/20); x.beginPath();
  x.moveTo(0,6); x.bezierCurveTo(-10,-2,-10,-12,-4,-13); x.bezierCurveTo(-1,-14,0,-11,0,-9);
  x.bezierCurveTo(0,-11,1,-14,4,-13); x.bezierCurveTo(10,-12,10,-2,0,6); x.closePath();
  x.fillStyle=color; x.fill(); x.restore();
}
function corner(x,cx,cy,rot){
  x.save(); x.translate(cx,cy); x.rotate(rot); x.strokeStyle=GOLD; x.lineWidth=3;
  x.beginPath(); x.arc(0,0,46,0,Math.PI/2); x.stroke();
  x.beginPath(); x.arc(0,0,30,0,Math.PI/2); x.stroke();
  x.beginPath(); x.moveTo(46,0); x.quadraticCurveTo(90,4,110,-2); x.stroke();
  x.beginPath(); x.moveTo(0,46); x.quadraticCurveTo(4,90,-2,110); x.stroke();
  flower(x,14,14,26,PINK,6);
  [[64,-8],[-8,64]].forEach(p=>{ x.beginPath(); x.arc(p[0],p[1],4,0,Math.PI*2); x.fillStyle=GOLD; x.fill(); });
  x.restore();
}
function corners(x){ corner(x,40,40,0); corner(x,W-40,40,Math.PI/2); corner(x,W-40,H-40,Math.PI); corner(x,40,H-40,-Math.PI/2); }
function background(x){
  x.fillStyle=BLUSH; x.fillRect(0,0,W,H);
  /* soft motif all over the paper */
  x.globalAlpha=.55;
  for(let r=0,y=60;y<H;y+=96,r++)for(let c=0,X=(r%2?48:0)+40;X<W;X+=96,c++)flower(x,X,y,9,'#FAD7E8',4);
  x.globalAlpha=1;
  x.strokeStyle=PINK; x.lineWidth=5; rr(x,24,24,W-48,H-48,30); x.stroke();
  x.strokeStyle='#F3A9CE'; x.lineWidth=2; x.setLineDash([10,8]); rr(x,38,38,W-76,H-76,24); x.stroke(); x.setLineDash([]);
}
function band(x,top,bottom){
  const L=44,R=W-44;
  const g=x.createLinearGradient(L,top,R,bottom); g.addColorStop(0,DEEP); g.addColorStop(.45,PINK); g.addColorStop(1,PINK2);
  x.save(); x.beginPath(); x.moveTo(L+22,top); x.lineTo(R-22,top); x.quadraticCurveTo(R,top,R,top+22); x.lineTo(R,bottom-26);
  const waves=12, step=(R-L)/waves;
  for(let i=waves;i>0;i--){ const x1=L+step*i, x0=x1-step; x.quadraticCurveTo((x0+x1)/2,bottom+(i%2?16:-6),x0,bottom-26+(i===1?0:0)); }
  x.lineTo(L,top+22); x.quadraticCurveTo(L,top,L+22,top); x.closePath();
  x.fillStyle=g; x.fill(); x.clip();
  x.globalAlpha=.10; x.fillStyle='#fff';
  x.beginPath(); x.arc(R-90,top+40,150,0,Math.PI*2); x.fill();
  x.beginPath(); x.arc(R-300,bottom+20,110,0,Math.PI*2); x.fill();
  x.globalAlpha=.18; for(let i=0;i<9;i++)flower(x,560+i*78,top+30+(i%2)*26,10,'#fff',5);
  x.restore();
}
function logoCircle(x,img,cx,cy,r){
  x.save(); x.shadowColor='rgba(80,0,40,.35)'; x.shadowBlur=24; x.shadowOffsetY=6;
  x.beginPath(); x.arc(cx,cy,r+10,0,Math.PI*2); x.fillStyle='#fff'; x.fill(); x.restore();
  x.beginPath(); x.arc(cx,cy,r+10,0,Math.PI*2); x.strokeStyle=GOLD; x.lineWidth=3; x.stroke();
  if(img){ x.save(); x.beginPath(); x.arc(cx,cy,r,0,Math.PI*2); x.clip(); x.drawImage(img,cx-r,cy-r,r*2,r*2); x.restore(); }
}
function header(x,S,logo){
  band(x,44,350);
  logoCircle(x,logo,M+112,196,108);
  const tx=M+262; x.fillStyle='#fff'; x.textBaseline='alphabetic';
  font(x,'700',78,F_SERIF); x.fillText(S.shop||'FDS Collection',tx,168);
  font(x,'500',27); x.globalAlpha=.95; x.fillText(S.tagline||'',tx,214); x.globalAlpha=1;
  font(x,'600',27); x.fillText(phonesLine(S),tx,262);
  const h=instaHandle(S.insta); if(h){ font(x,'500',25); igGlyph(x,tx,280,26,'#fff'); x.fillText(h,tx+38,302); }
}
function miniHeader(x,S,logo,b){
  band(x,44,190);
  logoCircle(x,logo,M+56,112,50);
  x.fillStyle='#fff'; font(x,'700',46,F_SERIF); x.fillText(S.shop||'FDS Collection',M+130,128);
  font(x,'600',26); x.textAlign='right'; x.fillText('Bill '+b.no+'  (continued)',W-M,124); x.textAlign='left';
}
function phonesLine(S){ return [S.phone1,S.phone2].filter(Boolean).join('   •   '); }
function instaHandle(u){ const m=String(u||'').match(/instagram\.com\/([^/?#]+)/i); return m?'@'+m[1]:''; }
function igGlyph(x,X,Y,s,color){
  x.save(); x.strokeStyle=color; x.lineWidth=Math.max(2,s/10);
  rr(x,X,Y,s,s,s*.3); x.stroke(); x.beginPath(); x.arc(X+s/2,Y+s/2,s*.24,0,Math.PI*2); x.stroke();
  x.beginPath(); x.arc(X+s*.77,Y+s*.23,s*.06,0,Math.PI*2); x.fillStyle=color; x.fill(); x.restore();
}
function starGlyph(x,cx,cy,r,color){
  x.save(); x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rad=i%2?r*.45:r; x.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad); }
  x.closePath(); x.fillStyle=color; x.fill(); x.restore();
}
function card(x,X,Y,w,h,r){
  x.save(); x.shadowColor='rgba(158,0,88,.16)'; x.shadowBlur=26; x.shadowOffsetY=8;
  rr(x,X,Y,w,h,r||26); x.fillStyle='#fff'; x.fill(); x.restore();
  rr(x,X,Y,w,h,r||26); x.strokeStyle='#F7C6DE'; x.lineWidth=2; x.stroke();
}
function label(x,t,X,Y,color){ font(x,'700',19); spacing(x,'3px'); x.fillStyle=color||PINK; x.fillText(t,X,Y); spacing(x,'0px'); }
function infoRow(x,S,b,y){
  const w=(W-2*M-30)/2, h=150;
  card(x,M,y,w,h); card(x,M+w+30,y,w,h);
  label(x,'BILLED TO',M+30,y+44);
  x.fillStyle=INK; font(x,'600',34); const nm=wrap(x,(b.customer&&b.customer.name)||'Valued customer',w-60,1)[0]; x.fillText(nm,M+30,y+92);
  x.fillStyle=GREY; font(x,'500',25); x.fillText((b.customer&&b.customer.phone)?('+91 '+b.customer.phone):'',M+30,y+128);
  const rx=M+w+60;
  label(x,'INVOICE',rx,y+44);
  x.fillStyle=PINK; font(x,'700',36); x.fillText(b.no,rx,y+92);
  x.fillStyle=GREY; font(x,'500',25); x.fillText(prettyDate(b.date),rx,y+128);
  return y+h;
}
function sectionTitle(x,t,y){
  x.fillStyle=DEEP; font(x,'700',42,F_SERIF); x.textAlign='center'; x.fillText(t,W/2,y); x.textAlign='left';
  const tw=x.measureText(t).width/2+40;
  x.strokeStyle=GOLD; x.lineWidth=2.5;
  x.beginPath(); x.moveTo(W/2-tw,y-13); x.lineTo(W/2-tw-170,y-13); x.stroke();
  x.beginPath(); x.moveTo(W/2+tw,y-13); x.lineTo(W/2+tw+170,y-13); x.stroke();
  flower(x,W/2-tw-186,y-13,14,PINK,6); flower(x,W/2+tw+186,y-13,14,PINK,6);
}
function typePill(x,type,X,Y){
  const st=type==='stitched', t=st?'STITCHED':'UNSTITCHED';
  font(x,'700',17); spacing(x,'2px'); const w=x.measureText(t).width+34;
  rr(x,X,Y,w,36,18);
  if(st){ x.fillStyle=DEEP; x.fill(); x.fillStyle='#fff'; } else { x.fillStyle='#FFE3F1'; x.fill(); x.strokeStyle=PINK; x.lineWidth=2; x.stroke(); x.fillStyle=PINK; }
  x.fillText(t,X+17,Y+25); spacing(x,'0px'); return w;
}
function numBadge(x,n,cx,cy){
  x.beginPath(); x.arc(cx,cy,24,0,Math.PI*2); x.fillStyle=PINK; x.fill();
  x.lineWidth=4; x.strokeStyle='#fff'; x.stroke();
  x.fillStyle='#fff'; font(x,'700',22); x.textAlign='center'; x.fillText(String(n),cx,cy+8); x.textAlign='left';
}
function drawPhoto(x,img,X,Y,w,h,r){
  x.save(); rr(x,X,Y,w,h,r); x.clip();
  const g=x.createLinearGradient(X,Y,X,Y+h); g.addColorStop(0,'#FFEAF4'); g.addColorStop(1,'#FBD9EA'); x.fillStyle=g; x.fillRect(X,Y,w,h);
  if(img){
    const s=Math.min(w/img.naturalWidth,h/img.naturalHeight), dw=img.naturalWidth*s, dh=img.naturalHeight*s;
    x.drawImage(img,X+(w-dw)/2,Y+(h-dh)/2,dw,dh);
  }
  x.restore();
}
/* a photo item: the picture is the hero of the card */
const PCARD_W=(W-2*M-30)/2, PHOTO_H=Math.round(PCARD_W*1.22), PCARD_H=PHOTO_H+226;
function photoCard(x,it,n,img,X,Y,w,photoH){
  const h=photoH+226; card(x,X,Y,w,h,30);
  drawPhoto(x,img,X+16,Y+16,w-32,photoH-16,22);
  numBadge(x,n,X+46,Y+46);
  const ty=Y+photoH+18;
  typePill(x,it.type,X+26,ty);
  x.fillStyle=INK; font(x,'600',29);
  wrap(x,it.name,w-52,2).forEach((l,i)=>x.fillText(l,X+26,ty+84+i*36));
  x.fillStyle=GREY; font(x,'500',24); x.fillText('Qty '+it.qty+'  ×  '+money(it.rate),X+26,Y+h-26);
  x.fillStyle=PINK; font(x,'700',36); x.textAlign='right'; x.fillText(money(it.amt),X+w-26,Y+h-24); x.textAlign='left';
  return h;
}
/* one photo only: show it as large as the page allows */
function bigCard(x,it,n,img,Y){
  const w=W-2*M, h=860, pw=640; card(x,M,Y,w,h,30);
  drawPhoto(x,img,M+18,Y+18,pw,h-36,24);
  numBadge(x,n,M+50,Y+50);
  const tx=M+pw+56, tw=w-pw-80;
  typePill(x,it.type,tx,Y+60);
  x.fillStyle=INK; font(x,'600',34); const lines=wrap(x,it.name,tw,4); lines.forEach((l,i)=>x.fillText(l,tx,Y+160+i*44));
  let yy=Y+180+lines.length*44;
  x.strokeStyle='#F7C6DE'; x.lineWidth=2; x.beginPath(); x.moveTo(tx,yy); x.lineTo(tx+tw,yy); x.stroke();
  label(x,'QUANTITY',tx,yy+52,GREY); x.fillStyle=INK; font(x,'600',32); x.fillText(String(it.qty),tx,yy+96);
  label(x,'PRICE',tx,yy+156,GREY); x.fillStyle=INK; font(x,'600',32); x.fillText(money(it.rate),tx,yy+200);
  label(x,'AMOUNT',tx,yy+260,GREY); x.fillStyle=PINK; font(x,'700',48); x.fillText(money(it.amt),tx,yy+318);
  for(let i=0;i<3;i++)flower(x,tx+tw-30-i*44,Y+h-56,12,i===1?GOLD:'#F9B8D8',6);
  return h;
}
function rowCard(x,it,n,Y){
  const w=W-2*M, h=118; card(x,M,Y,w,h,24);
  numBadge(x,n,M+50,Y+h/2);
  x.fillStyle=INK; font(x,'600',29); x.fillText(wrap(x,it.name,w-470,1)[0]||'',M+96,Y+52);
  const pw=typePill(x,it.type,M+96,Y+66);
  x.fillStyle=GREY; font(x,'500',23); x.fillText('Qty '+it.qty+'  ×  '+money(it.rate),M+96+pw+18,Y+92);
  x.fillStyle=PINK; font(x,'700',36); x.textAlign='right'; x.fillText(money(it.amt),M+w-34,Y+h/2+13); x.textAlign='left';
  return h;
}
function stamp(x,cx,cy,text,color){
  x.save(); x.translate(cx,cy); x.rotate(-0.2); x.globalAlpha=.9;
  x.strokeStyle=color; x.lineWidth=7; x.beginPath(); x.arc(0,0,118,0,Math.PI*2); x.stroke();
  x.lineWidth=2.5; x.beginPath(); x.arc(0,0,100,0,Math.PI*2); x.stroke();
  x.fillStyle=color; x.textAlign='center';
  const parts=text.split('\n');
  font(x,'800',parts.length>1?36:50); parts.forEach((p,i)=>x.fillText(p,0,(parts.length>1?-8:16)+i*42));
  for(let i=0;i<5;i++)starGlyph(x,-40+i*20,parts.length>1?64:56,7,color);
  x.restore();
}
function noteCard(x,note,X,Y,w){
  font(x,'500',25); const lines=wrap(x,note,w-60,6); const h=96+lines.length*36;
  card(x,X,Y,w,h,24);
  label(x,'NOTE',X+30,Y+46);
  x.fillStyle=INK; font(x,'500',25); lines.forEach((l,i)=>x.fillText(l,X+30,Y+88+i*36));
  return h;
}
function totalsBlock(x,b,Y){
  const rw=560, rx=W-M-rw, lw=W-2*M-rw-30;
  const pcs=b.items.reduce((s,i)=>s+(Number(i.qty)||0),0);
  const got=received(b), bal=Math.max(0,b.total-got);
  const rows=[['Items ('+pcs+(pcs===1?' pc':' pcs')+')',money(b.total),INK]];
  if(got>0&&bal>0)rows.push(['Paid',money(got),'#0E9F55']);
  const h=120+rows.length*50+(bal>0?70:0)+30;
  card(x,rx,Y,rw,h,28);
  let yy=Y+56;
  rows.forEach(r=>{ x.fillStyle=GREY; font(x,'500',26); x.fillText(r[0],rx+34,yy); x.fillStyle=r[2]; font(x,'600',28); x.textAlign='right'; x.fillText(r[1],rx+rw-34,yy); x.textAlign='left'; yy+=50; });
  x.strokeStyle='#F7C6DE'; x.lineWidth=2; x.setLineDash([8,6]); x.beginPath(); x.moveTo(rx+34,yy-18); x.lineTo(rx+rw-34,yy-18); x.stroke(); x.setLineDash([]);
  x.fillStyle=DEEP; font(x,'700',32,F_SERIF); x.fillText('Total',rx+34,yy+36);
  x.fillStyle=PINK; font(x,'800',52); x.textAlign='right'; x.fillText(money(b.total),rx+rw-34,yy+40); x.textAlign='left';
  if(bal>0){ yy+=100; rr(x,rx+20,yy-42,rw-40,58,16); x.fillStyle='#FFE1EC'; x.fill();
    x.fillStyle='#C3003F'; font(x,'600',26); x.fillText('Balance due',rx+40,yy-4); font(x,'800',32); x.textAlign='right'; x.fillText(money(bal),rx+rw-40,yy-2); x.textAlign='left'; }
  /* left side: note, then the paid / not paid stamp */
  let lh=0;
  if(b.note){ lh=noteCard(x,b.note,M,Y,lw)+24; }
  const st=bal<=0?['PAID','#0E9F55']:(got>0?['PART\nPAID','#D97706']:['NOT PAID\nYET','#D6004C']);
  const sy=Y+lh+128; stamp(x,M+lw/2,sy,st[0],st[1]);
  return Math.max(h,lh+256);
}
function thanks(x,S,Y,links){
  const w=W-2*M, h=372;
  x.save(); x.shadowColor='rgba(158,0,88,.28)'; x.shadowBlur=30; x.shadowOffsetY=10;
  const g=x.createLinearGradient(M,Y,M+w,Y+h); g.addColorStop(0,DEEP); g.addColorStop(.5,PINK); g.addColorStop(1,PINK2);
  rr(x,M,Y,w,h,40); x.fillStyle=g; x.fill(); x.restore();
  x.save(); rr(x,M,Y,w,h,40); x.clip(); x.globalAlpha=.16;
  for(let i=0;i<14;i++)heart(x,M+40+i*82,Y+30+(i%3)*14,18,'#fff');
  for(let i=0;i<14;i++)flower(x,M+60+i*82,Y+h-24-(i%2)*14,11,'#fff',5);
  x.restore();
  x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=2; rr(x,M+14,Y+14,w-28,h-28,30); x.stroke();
  x.fillStyle='#fff'; x.textAlign='center';
  font(x,'400',108,F_SCRIPT); x.fillText('Thank You',W/2,Y+116);
  heart(x,W/2+x.measureText('Thank You').width/2+34,Y+78,26,'#FFD1E8');
  font(x,'600',30); x.fillText('for shopping with '+(S.shop||'FDS Collection'),W/2,Y+198);
  font(x,'400',24); x.globalAlpha=.95; x.fillText('We hope you love your new outfit. Do visit us again soon!',W/2,Y+236); x.globalAlpha=1;
  x.textAlign='left';
  const pills=[]; const ih=instaHandle(S.insta);
  if(ih)pills.push({t:ih,url:S.insta,ig:1});
  if(S.review)pills.push({t:'Rate us on Google',url:S.review});
  const pw=440, gap=30, tot=pills.length*pw+(pills.length-1)*gap; let px=(W-tot)/2; const py=Y+270;
  pills.forEach(p=>{
    rr(x,px,py,pw,72,36); x.fillStyle='#fff'; x.fill();
    if(p.ig)igGlyph(x,px+34,py+21,30,PINK); else for(let i=0;i<3;i++)starGlyph(x,px+44+i*24,py+36,11,GOLD);
    x.fillStyle=PINK; font(x,'700',26); x.fillText(p.t,px+(p.ig?84:126),py+46);
    links.push({x:px,y:py,w:pw,h:72,url:p.url}); px+=pw+gap;
  });
  return h;
}
function footer(x,S,page,total){
  const y=H-120;
  x.strokeStyle='#F3A9CE'; x.lineWidth=2; x.beginPath(); x.moveTo(M+40,y); x.lineTo(W-M-40,y); x.stroke();
  flower(x,W/2,y,12,PINK,6);
  x.textAlign='center'; x.fillStyle=DEEP; font(x,'600',22);
  x.fillText('Call / WhatsApp:  '+phonesLine(S),W/2,y+40);
  if(S.addrOnPdf&&S.address){ x.fillStyle=GREY; font(x,'400',18); x.fillText(wrap(x,S.address,W-2*M-80,1)[0],W/2,y+68); }
  x.textAlign='right'; x.fillStyle=GREY; font(x,'500',16);
  if(total>1)x.fillText('Page '+page+' of '+total,W-M-10,H-50);
  x.textAlign='left';
}
function received(b){ return (b.payments||[]).reduce((s,p)=>s+(Number(p.amt)||0),0); }
function loadImg(src){ return new Promise(res=>{ if(!src)return res(null); const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src; }); }
async function loadFonts(){
  if(!document.fonts||!document.fonts.load)return;
  const want=['700 78px "Playfair Display"','400 112px "Great Vibes"','400 24px Poppins','500 24px Poppins','600 24px Poppins','700 24px Poppins','800 24px Poppins'];
  await Promise.race([Promise.all(want.map(f=>document.fonts.load(f).catch(()=>{}))),new Promise(r=>setTimeout(r,3500))]);
}

async function renderPages(b,S,getPhoto){
  await loadFonts();
  const logo=await loadImg(S.logo||'logo.jpg');
  const imgs=await Promise.all(b.items.map(async it=>it.photo?loadImg(await getPhoto(it.photo)):null));
  const pages=[], links=[];
  let x, y;
  const newPage=()=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; x=c.getContext('2d'); x.textBaseline='alphabetic';
    pages.push(c); background(x);
    if(pages.length===1){ header(x,S,logo); y=infoRow(x,S,b,392)+70; sectionTitle(x,'Your Shopping',y+10); y+=48; }
    else { miniHeader(x,S,logo,b); y=236; } };
  const need=h=>{ if(y+h>BOTTOM)newPage(); };
  newPage();
  const photoIdx=b.items.map((it,i)=>imgs[i]?i:-1).filter(i=>i>=0);
  if(photoIdx.length===1){
    /* only one picture: give it most of the page, plain rows for the rest */
    b.items.forEach((it,i)=>{ if(imgs[i]){ need(860); y+=bigCard(x,it,i+1,imgs[i],y)+30; } else { need(118); y+=rowCard(x,it,i+1,y)+20; } });
  }else{
    let pending=null;
    const flushPair=(a,bb)=>{ need(PCARD_H);
      if(bb){ photoCard(x,b.items[a],a+1,imgs[a],M,y,PCARD_W,PHOTO_H); photoCard(x,b.items[bb],bb+1,imgs[bb],M+PCARD_W+30,y,PCARD_W,PHOTO_H); }
      else photoCard(x,b.items[a],a+1,imgs[a],(W-PCARD_W)/2,y,PCARD_W,PHOTO_H);
      y+=PCARD_H+30; };
    b.items.forEach((it,i)=>{
      if(imgs[i]){ if(pending===null)pending=i; else { flushPair(pending,i); pending=null; } }
      else { if(pending!==null){ flushPair(pending); pending=null; } need(118); y+=rowCard(x,it,i+1,y)+20; }
    });
    if(pending!==null)flushPair(pending);
  }
  y+=10;
  const th=b.note?Math.max(380,190+Math.min(6,Math.ceil(String(b.note).length/38))*36):380;
  need(th); y+=totalsBlock(x,b,y)+40;
  need(372); const before=links.length; const ty=y; thanks(x,S,y,links);
  for(let i=before;i<links.length;i++)links[i].page=pages.length-1;
  y=ty+372;
  pages.forEach((c,i)=>{ const cx=c.getContext('2d'); footer(cx,S,i+1,pages.length); corners(cx); });
  return {pages,links};
}

window.renderBillPages=renderPages;
window.makeBillPdf=async function(b,S,getPhoto){
  const r=await renderPages(b,S,getPhoto);
  const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
  const k=210/W;
  r.pages.forEach((c,i)=>{ if(i)pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg',0.9),'JPEG',0,0,210,297,undefined,'FAST'); });
  r.links.forEach(l=>{ pdf.setPage(l.page+1); pdf.link(l.x*k,l.y*k,l.w*k,l.h*k,{url:l.url}); });
  pdf.setProperties({title:(S.shop||'FDS Collection')+' - '+b.no});
  return pdf.output('blob');
};
})();
