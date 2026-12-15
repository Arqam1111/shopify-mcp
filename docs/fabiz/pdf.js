/* Shop bill PDF (one page).
   The page is painted on a canvas (web fonts, the rupee sign, big photos) and
   placed into a single A4 jsPDF page. Photo sizes adapt so every bill fits one page. */
(function(){
const W=1240,H=1754,M=80,CW=W-2*M;
const BC=(window.BRAND&&window.BRAND.colors)||{};
const PINK=BC.pink||'#E6007E',DEEP=BC.deep||'#9E0058',INK='#2E0F22',GREY='#8A6E7E',LINE='#F2D9E6',TINT='#FFF5FA',GOLD='#C8962B';
const F_SANS='Poppins, "Segoe UI", Roboto, Arial, sans-serif';
const F_SERIF='"Playfair Display", Georgia, "Times New Roman", serif';
const F_SCRIPT='"Great Vibes", "Brush Script MT", "Segoe Script", cursive';

function money(n){ n=Number(n)||0; return '₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2}); }
function prettyDate(iso){ const d=new Date((iso||'')+'T00:00:00'); return isNaN(d)?(iso||''):d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}); }
function rr(x,X,Y,w,h,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); }
function font(x,w,s,fam){ x.font=w+' '+s+'px '+(fam||F_SANS); }
function spacing(x,v){ try{ x.letterSpacing=v; }catch(e){} }
function fit(x,t,maxW){ t=String(t||''); if(x.measureText(t).width<=maxW)return t; while(t&&x.measureText(t+'…').width>maxW)t=t.slice(0,-1); return t+'…'; }
function wrap(x,text,maxW,maxLines){
  const words=String(text||'').split(/\s+/).filter(Boolean), out=[]; let line='';
  words.forEach(wd=>{ const t=line?line+' '+wd:wd; if(x.measureText(t).width>maxW&&line){ out.push(line); line=wd; } else line=t; });
  if(line)out.push(line);
  if(out.length>maxLines){ const k=out.slice(0,maxLines); k[maxLines-1]=fit(x,k[maxLines-1]+' …',maxW); return k; }
  return out;
}
function hline(x,X1,X2,Y,color,dash){ x.save(); x.strokeStyle=color||LINE; x.lineWidth=2; if(dash)x.setLineDash(dash); x.beginPath(); x.moveTo(X1,Y); x.lineTo(X2,Y); x.stroke(); x.restore(); }
function label(x,t,X,Y,color,align){ font(x,'600',17); spacing(x,'2.5px'); x.fillStyle=color||GREY; x.textAlign=align||'left'; x.fillText(t,X,Y); x.textAlign='left'; spacing(x,'0px'); }
function igGlyph(x,X,Y,s,color){
  x.save(); x.strokeStyle=color; x.lineWidth=Math.max(2,s/11);
  rr(x,X,Y,s,s,s*.3); x.stroke(); x.beginPath(); x.arc(X+s/2,Y+s/2,s*.24,0,Math.PI*2); x.stroke();
  x.beginPath(); x.arc(X+s*.77,Y+s*.23,s*.06,0,Math.PI*2); x.fillStyle=color; x.fill(); x.restore();
}
function star(x,cx,cy,r,color){
  x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rad=i%2?r*.45:r; x.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad); }
  x.closePath(); x.fillStyle=color; x.fill();
}
function phonesLine(S){ return [S.phone1,S.phone2].filter(Boolean).join('  •  '); }
function instaHandle(u){ const m=String(u||'').match(/instagram\.com\/([^/?#]+)/i); return m?'@'+m[1]:''; }
function received(b){ return (b.payments||[]).reduce((s,p)=>s+(Number(p.amt)||0),0); }
function loadImg(src){ return new Promise(res=>{ if(!src)return res(null); const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src; }); }
async function loadFonts(){
  if(!document.fonts||!document.fonts.load)return;
  const want=['700 52px "Playfair Display"','400 64px "Great Vibes"','400 22px Poppins','500 22px Poppins','600 22px Poppins','700 22px Poppins'];
  await Promise.race([Promise.all(want.map(f=>document.fonts.load(f).catch(()=>{}))),new Promise(r=>setTimeout(r,3500))]);
}

function header(x,S,b,logo){
  const g=x.createLinearGradient(0,0,W,0); g.addColorStop(0,DEEP); g.addColorStop(1,PINK);
  x.fillStyle=g; x.fillRect(0,0,W,14);
  const ls=112, ly=58;
  if(logo){ x.save(); rr(x,M,ly,ls,ls,24); x.clip(); x.drawImage(logo,M,ly,ls,ls); x.restore(); rr(x,M,ly,ls,ls,24); x.strokeStyle=LINE; x.lineWidth=2; x.stroke(); }
  const tx=M+ls+30;
  x.fillStyle=DEEP; font(x,'700',50,F_SERIF); x.fillText(S.shop||(window.BRAND&&window.BRAND.shop)||'',tx,ly+52);
  x.fillStyle=GREY; font(x,'500',21); x.fillText(S.tagline||'',tx,ly+86);
  font(x,'500',20); x.fillText(phonesLine(S),tx,ly+114);
  label(x,'INVOICE',W-M,ly+22,PINK,'right');
  x.textAlign='right'; x.fillStyle=INK; font(x,'700',38); x.fillText(b.no,W-M,ly+70);
  x.fillStyle=GREY; font(x,'500',21); x.fillText(prettyDate(b.date),W-M,ly+104); x.textAlign='left';
  hline(x,M,W-M,212);
  /* billed to + paid status */
  label(x,'BILLED TO',M,252);
  const nm=(b.customer&&b.customer.name)||'Valued customer', ph=(b.customer&&b.customer.phone)?'+91 '+b.customer.phone:'';
  x.fillStyle=INK; font(x,'600',30); const nmf=fit(x,nm,620); x.fillText(nmf,M,294);
  if(ph){ const w=x.measureText(nmf).width; x.fillStyle=GREY; font(x,'500',22); x.fillText(ph,M+w+20,293); }
  const bal=Math.max(0,b.total-received(b)), got=received(b);
  const st=bal<=0?['PAID','#0E9F55','#E5F6EC']:(got>0?['PART PAID','#C2410C','#FFF1E6']:['NOT PAID YET','#D6004C','#FFE6EF']);
  font(x,'700',19); spacing(x,'2px'); const sw=x.measureText(st[0]).width+44;
  rr(x,W-M-sw,256,sw,46,23); x.fillStyle=st[2]; x.fill(); x.strokeStyle=st[1]; x.lineWidth=2; x.stroke();
  x.fillStyle=st[1]; x.textAlign='center'; x.fillText(st[0],W-M-sw/2,286); x.textAlign='left'; spacing(x,'0px');
  hline(x,M,W-M,328);
}

function drawPhoto(x,img,X,Y,w,h){
  x.save(); rr(x,X,Y,w,h,18); x.clip(); x.fillStyle=TINT; x.fillRect(X,Y,w,h);
  if(img){ const s=Math.min(w/img.naturalWidth,h/img.naturalHeight), dw=img.naturalWidth*s, dh=img.naturalHeight*s;
    x.drawImage(img,X+(w-dw)/2,Y+(h-dh)/2,dw,dh); }
  x.restore(); rr(x,X,Y,w,h,18); x.strokeStyle=LINE; x.lineWidth=2; x.stroke();
}
/* choose columns so the photos are as big as possible while everything stays on one page */
function gridPlan(n,availH,TXT,G){
  let best=null;
  for(let cols=1;cols<=6;cols++){
    const rows=Math.ceil(n/cols), cw=(CW-G*(cols-1))/cols;
    const raw=(availH-rows*TXT-(rows-1)*G)/rows; if(raw<70)continue;
    const boxW=Math.min(cw,raw*0.78), ph=Math.min(raw,boxW*1.38);
    if(!best||boxW>best.boxW*1.03)best={cols,rows,boxW,ph};
  }
  if(!best){ const cols=6, rows=Math.ceil(n/cols), w=(CW-G*5)/6; best={cols,rows,boxW:w,ph:Math.max(60,(availH-rows*TXT)/rows)}; }
  return best;
}
function photoGrid(x,list,imgs,top,availH){
  const G=26, TXT=n=>n, txtH=84;
  const p=gridPlan(list.length,availH,txtH,G);
  const gridW=p.cols*p.boxW+(p.cols-1)*G, sx=M+(CW-gridW)/2;
  const big=p.boxW>=420, nameF=big?26:(p.boxW>=260?22:19), amtF=big?30:(p.boxW>=260?24:20);
  list.forEach((it,k)=>{
    const c=k%p.cols, r=Math.floor(k/p.cols);
    const inRow=Math.min(p.cols,list.length-r*p.cols);
    const rowW=inRow*p.boxW+(inRow-1)*G, rx=M+(CW-rowW)/2;
    const X=rx+c*(p.boxW+G), Y=top+r*(p.ph+txtH+G);
    drawPhoto(x,imgs[k],X,Y,p.boxW,p.ph);
    x.fillStyle=INK; font(x,'600',nameF); x.fillText(fit(x,it.name,p.boxW-6),X+3,Y+p.ph+34);
    x.fillStyle=GREY; font(x,'500',nameF-4); x.fillText(it.qty+' × '+money(it.rate),X+3,Y+p.ph+70);
    x.fillStyle=PINK; font(x,'700',amtF); x.textAlign='right'; x.fillText(money(it.amt),X+p.boxW-3,Y+p.ph+70); x.textAlign='left';
  });
  return p.rows*(p.ph+txtH)+(p.rows-1)*G;
}
function rowList(x,list,top,rowH){
  list.forEach((it,i)=>{
    const y=top+i*rowH, mid=y+rowH/2+8;
    x.fillStyle=INK; font(x,'600',Math.min(24,rowH*0.45)); x.fillText(fit(x,it.name,CW-460),M+4,mid);
    x.fillStyle=GREY; font(x,'500',Math.min(21,rowH*0.4)); x.textAlign='right'; x.fillText(it.qty+' × '+money(it.rate),W-M-220,mid);
    x.fillStyle=PINK; font(x,'700',Math.min(26,rowH*0.48)); x.fillText(money(it.amt),W-M-4,mid); x.textAlign='left';
    hline(x,M,W-M,y+rowH,LINE);
  });
  return list.length*rowH;
}
function bottomBlock(x,S,b,top,links){
  hline(x,M,W-M,top);
  const pcs=b.items.reduce((s,i)=>s+(Number(i.qty)||0),0), got=received(b), bal=Math.max(0,b.total-got);
  /* totals — right */
  const tw=450, tx=W-M-tw, rows=[['Items ('+pcs+(pcs===1?' pc':' pcs')+')',money(b.total),INK]];
  if(got>0&&bal>0)rows.push(['Paid',money(got),'#0E9F55']);
  if(bal>0)rows.push(['Balance due',money(bal),'#D6004C']);
  const th=56+rows.length*44+96;
  rr(x,tx,top+30,tw,th,22); x.fillStyle=TINT; x.fill();
  let y=top+30+52;
  rows.forEach(r=>{ x.fillStyle=GREY; font(x,'500',22); x.fillText(r[0],tx+30,y); x.fillStyle=r[2]; font(x,'600',24); x.textAlign='right'; x.fillText(r[1],tx+tw-30,y); x.textAlign='left'; y+=44; });
  hline(x,tx+30,tx+tw-30,y-14,'#F1C2D9',[7,6]);
  x.fillStyle=DEEP; font(x,'700',30,F_SERIF); x.fillText('Total',tx+30,y+46);
  x.fillStyle=PINK; font(x,'800',50); x.textAlign='right'; x.fillText(money(b.total),tx+tw-30,y+50); x.textAlign='left';
  /* note + thank you — left */
  const lw=CW-tw-50; let ly=top+64;
  if(b.note){ label(x,'NOTE',M,ly); x.fillStyle=INK; font(x,'500',21); wrap(x,b.note,lw,2).forEach((l,i)=>x.fillText(l,M,ly+34+i*30)); ly+=110; }
  x.fillStyle=PINK; font(x,'400',64,F_SCRIPT); x.fillText('Thank you!',M,ly+44);
  x.fillStyle=GREY; font(x,'500',21); x.fillText('for shopping with '+(S.shop||(window.BRAND&&window.BRAND.shop)||'')+' — visit again soon',M,ly+84);
  let px=M; const py=ly+108, pills=[];
  const ih=instaHandle(S.insta); if(ih)pills.push({t:ih,url:S.insta,ig:1}); if(S.review)pills.push({t:'Rate us on Google',url:S.review});
  pills.forEach(p=>{
    font(x,'600',20); const w=x.measureText(p.t).width+(p.ig?78:112);
    rr(x,px,py,w,50,25); x.strokeStyle=PINK; x.lineWidth=2; x.stroke();
    if(p.ig)igGlyph(x,px+20,py+12,26,PINK); else for(let i=0;i<3;i++)star(x,px+30+i*22,py+25,10,GOLD);
    x.fillStyle=PINK; font(x,'600',20); x.fillText(p.t,px+(p.ig?58:94),py+33);
    links.push({x:px,y:py,w:w,h:50,url:p.url}); px+=w+16;
  });
  return Math.max(30+th, ly+108+50-top);
}
function bottomHeight(b){ return b.note?370:300; }
function footer(x,S){
  const y=H-96; hline(x,M,W-M,y);
  x.textAlign='center'; x.fillStyle=DEEP; font(x,'600',20); x.fillText('Call / WhatsApp:  '+phonesLine(S),W/2,y+38);
  if(S.addrOnPdf&&S.address){ x.fillStyle=GREY; font(x,'400',16); x.fillText(fit(x,S.address,CW),W/2,y+64); }
  x.textAlign='left';
  const g=x.createLinearGradient(0,0,W,0); g.addColorStop(0,DEEP); g.addColorStop(1,PINK); x.fillStyle=g; x.fillRect(0,H-12,W,12);
}

async function renderPages(b,S,getPhoto){
  await loadFonts();
  const logo=await loadImg(S.logo||'logo.jpg');
  const imgs=await Promise.all(b.items.map(async it=>it.photo?loadImg(await getPhoto(it.photo)):null));
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.textBaseline='alphabetic';
  x.fillStyle='#fff'; x.fillRect(0,0,W,H);
  const links=[];
  header(x,S,b,logo);
  const withP=[], withPImg=[], noP=[];
  b.items.forEach((it,i)=>{ if(imgs[i]){ withP.push(it); withPImg.push(imgs[i]); } else noP.push(it); });
  const top=360, bh=bottomHeight(b), bottomTop=H-110-bh;
  let space=bottomTop-30-top;
  let rowH=56; if(noP.length){ const maxRows=withP.length?space*0.45:space; rowH=Math.max(30,Math.min(56,maxRows/noP.length)); }
  const listH=noP.length?noP.length*rowH+(withP.length?30:0):0;
  let y=top;
  if(withP.length){ y+=photoGrid(x,withP,withPImg,y,space-listH)+30; }
  if(noP.length){ y+=rowList(x,noP,y,rowH); }
  bottomBlock(x,S,b,Math.min(bottomTop,Math.max(top+300,y+16)),links);
  footer(x,S);
  links.forEach(l=>l.page=0);
  return {pages:[c],links};
}

window.renderBillPages=renderPages;
window.makeBillPdf=async function(b,S,getPhoto){
  const r=await renderPages(b,S,getPhoto);
  const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
  const k=210/W;
  pdf.addImage(r.pages[0].toDataURL('image/jpeg',0.9),'JPEG',0,0,210,297,undefined,'FAST');
  r.links.forEach(l=>pdf.link(l.x*k,l.y*k,l.w*k,l.h*k,{url:l.url}));
  pdf.setProperties({title:(S.shop||(window.BRAND&&window.BRAND.shop)||'')+' - '+b.no});
  return pdf.output('blob');
};
})();
