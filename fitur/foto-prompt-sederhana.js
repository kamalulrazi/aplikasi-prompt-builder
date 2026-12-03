/* ============================================================
   FOTO · PROMPT SEDERHANA (NL)
   Hasil Prompt Foto AI punya dua versi:
   1) JSON lengkap  — default, tampil setiap kali Generate (tidak diubah sama sekali)
   2) NL sederhana  — kalimat singkat yang mudah dipahami user; tampil kalau tombol
      kecil "Versi sederhana" di kartu hasil ditekan.

   Cara kerja: versi sederhana DIBACA DARI JSON yang sedang tampil (#f-prompt-full),
   bukan dari state wizard. Jadi otomatis cocok dengan semua mode (Faceless, Template Pose,
   Produk Saja, 2–4 karakter, impor) dan tetap benar kalau hasil dibuka lagi dari Riwayat.
   Tidak ada fungsi lama yang diubah; hanya fCopy dan _fDoGenerate dibungkus.
   Mau ubah isi/kalimat versi sederhana → edit fpsBuild() di file ini saja.
   ============================================================ */
(function(){
'use strict';
var simpleOn=false;

function $(id){return document.getElementById(id);}

/* ── pemendek teks: ambil klausa pertama (sebelum " — ", ";", ":" atau titik) ── */
function short(s,max){
  s=String(s==null?'':s).replace(/\s+/g,' ').trim();
  if(!s)return '';
  s=s.split(/\s[\u2014\u2013]\s|;|:\s|\.\s/)[0].trim();
  max=max||110;
  if(s.length>max){
    var cut=s.slice(0,max),c=cut.lastIndexOf(',');
    cut=(c>40)?cut.slice(0,c):cut.slice(0,cut.lastIndexOf(' ')>0?cut.lastIndexOf(' '):max);
    s=cut.trim();
  }
  return s.replace(/[.,;:\s]+$/,'');
}
function cap(s){s=String(s||'');return s?s.charAt(0).toUpperCase()+s.slice(1):s;}
function sent(label,val){return val?(label+': '+cap(val)+'.'):'';}

/* label tipe foto di JSON (FTYPE.label) → peran dalam kalimat */
var ROLE={
  'Wajah Karakter':'the face','Outfit Lengkap':'the outfit','Baju Atasan':'the top',
  'Baju Bawahan':'the bottom','Aksesori':'the accessories','Produk':'the product',
  'Hewan / Objek':'the animal or object','Lokasi':'the location','Pose Referensi':'the pose'
};
var NUMW={two:'two',three:'three',four:'four'};

function joinAnd(a){
  if(a.length<2)return a.join('');
  return a.slice(0,-1).join(', ')+' and '+a[a.length-1];
}

/* ── pembuat kalimat sederhana dari objek JSON hasil ── */
function fpsBuild(fj){
  var sc=fj.scene||{},out=[];
  var faceless=!!fj.faceless_rule;
  var subj=String(fj.subject||'');
  var pm=String(fj.prompt||'').match(/exactly (two|three|four) people/i);
  var who;
  if(faceless)who='an outfit check with no face visible';
  else if(/single hand/i.test(subj))who='the product held in one hand, seen from a first-person view';
  else if(/^product only/i.test(subj))who='the product alone, with no person in the frame';
  else if(pm)who=NUMW[pm[1].toLowerCase()]+' people';
  else who='one person';
  out.push('A realistic photo of '+who+'.');

  /* peran tiap foto referensi */
  var refs=Array.isArray(fj.reference_photos)?fj.reference_photos:[];
  var tpl=/base template/i.test(String(fj.critical_rule||''))?String(fj.critical_rule).match(/Reference photo (\d+)/):null;
  if(refs.length){
    var groups={},order=[];
    refs.forEach(function(r){
      var role=ROLE[r.type];if(!role)return;
      if(!groups[role]){groups[role]=[];order.push(role);}
      groups[role].push(r.photo_number);
    });
    var bits=order.map(function(role){
      var n=groups[role];
      return (n.length>1?'photos ':'photo ')+joinAnd(n)+' for '+(n.length>1&&role==='the face'?'the faces':role);
    });
    if(bits.length){
      out.push('Use '+joinAnd(bits)+'.'+(refs.length>1?' Take only that element from each photo and ignore the rest.':''));
    }
  }
  if(tpl)out.push('Photo '+tpl[1]+' is the base photo: copy its pose, camera angle, lighting and mood exactly, and only swap the face and the outfit.');

  /* produk & outfit buatan AI */
  if(fj.product&&fj.product.name){
    var pl=short(fj.product.placement,90);
    out.push('The product ('+short(fj.product.name,60)+') must be clearly visible and unchanged'+(pl?', '+pl:'')+'.');
  }
  if(Array.isArray(fj.generated_outfit)){
    var ds=fj.generated_outfit.map(function(g){return short(g&&g.description,100);}).filter(Boolean);
    if(ds.length)out.push('Outfit: '+cap(ds.join(' + '))+'.');
  }

  /* suasana foto */
  var loc=short(sc.location),pose=short(String(sc.pose||'').replace(/^for every character:\s*/i,'')),cam=short(sc.camera_angle),fr=short(sc.camera_framing);
  var lit=short(sc.lighting),mood=short(sc.mood_and_tone||fj.mood_and_tone);
  var lm=String(sc.lighting||'').match(/reference photo (\d+)/);
  if(lm&&/^taken entirely/i.test(String(sc.lighting)))lit='the same as in photo '+lm[1];
  out.push(sent('Location',loc));
  out.push(sent('Pose',pose.replace(/^for every character\s*/i,'')));
  if(faceless)out.push('No face or head in the frame: crop tightly from the collarbone down to the hem of the outfit.');
  else{
    out.push(sent('Camera',fr&&cam?fr+', '+cam:(cam||fr)));
  }
  out.push(sent('Lighting',lit));
  out.push(sent('Mood',mood));
  out.push('Make it look like a natural, real photo.');
  return out.filter(Boolean).join('\n');
}

/* ── ambil JSON yang sedang tampil, jadikan teks sederhana ── */
function currentSimple(){
  var el=$('f-prompt-full');
  var raw=el?(el.textContent||'').trim():'';
  if(!raw)return {err:'Belum ada prompt. Klik Generate dulu.'};
  var fj;
  try{fj=JSON.parse(raw);}catch(e){return {err:'Prompt ini tidak bisa dibuat versi sederhananya.'};}
  if(!fj||typeof fj!=='object')return {err:'Prompt ini tidak bisa dibuat versi sederhananya.'};
  return {text:fpsBuild(fj)};
}

/* ── tampilan: JSON lengkap (default) ⇄ NL sederhana ── */
function setView(on){
  var full=$('f-out-full'),box=$('f-out-simple'),pre=$('f-prompt-simple'),btn=$('f-ver-btn');
  if(!full||!box||!pre||!btn)return;
  if(on){
    var r=currentSimple();
    if(r.err){if(typeof showToast==='function')showToast(r.err,'error');return;}
    pre.textContent=r.text;
  }
  simpleOn=!!on;
  if(!on)pre.textContent='';
  full.style.display=on?'none':'';
  box.style.display=on?'':'none';
  btn.textContent=on?'Versi lengkap (JSON)':'Versi sederhana';
  btn.setAttribute('aria-pressed',on?'true':'false');
  var lab=$('f-copy-btn');if(lab)lab.textContent='Salin Prompt';
  var dn=$('f-copy-done');if(dn)dn.classList.add('hidden');
}
window.fpsToggle=function(){setView(!simpleOn);};
window.fpsReset=function(){if(simpleOn)setView(false);};

/* ── salin: kalau versi sederhana yang tampil, salin teks sederhana; selain itu perilaku lama ── */
var origCopy=window.fCopy;
window.fCopy=function(){
  if(!simpleOn){return typeof origCopy==='function'?origCopy.apply(this,arguments):undefined;}
  var pre=$('f-prompt-simple'),btn=$('f-copy-btn');
  var text=pre?(pre.textContent||'').trim():'';
  if(!text){if(typeof showToast==='function')showToast('Belum ada prompt untuk disalin!','error');return;}
  function ok(){
    if(btn){btn.innerHTML='Tersalin!';btn.classList.add('copied');setTimeout(function(){btn.innerHTML='Salin Prompt';btn.classList.remove('copied');},2000);}
    var d=$('f-copy-done');if(d)d.classList.remove('hidden');
  }
  function fallback(){
    var ta=document.createElement('textarea');ta.value=text;
    ta.style.cssText='position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);ta.focus();ta.select();
    try{if(document.execCommand('copy'))ok();else if(typeof showToast==='function')showToast('Gagal salin — coba select manual','error');}
    catch(e){if(typeof showToast==='function')showToast('Gagal salin — coba select manual','error');}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok).catch(fallback);
  else fallback();
};

/* ── Riwayat "Simpan halaman" meng-clone #f-json-output; pastikan yang tersimpan selalu versi JSON (tanpa sisa teks sederhana) ── */
var origCollect=window._pbCollectResult;
if(typeof origCollect==='function'){
  window._pbCollectResult=function(){
    var was=simpleOn;
    if(was)setView(false);
    try{return origCollect.apply(this,arguments);}
    finally{if(was)setView(true);}
  };
}

/* ── tiap Generate baru: selalu mulai dari versi JSON (default) ── */
var origGen=window._fDoGenerate;
if(typeof origGen==='function'){
  window._fDoGenerate=function(){
    var r=origGen.apply(this,arguments);
    try{window.fpsReset();}catch(e){}
    return r;
  };
}
/* isi #f-prompt-full berubah dari jalur lain (Riwayat, draft dipulihkan) → balik ke JSON */
try{
  var src=$('f-prompt-full');
  if(src&&window.MutationObserver){
    new MutationObserver(function(){if(simpleOn)setView(false);}).observe(src,{childList:true,characterData:true,subtree:true});
  }
}catch(e){}
})();
