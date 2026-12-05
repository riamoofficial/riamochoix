(function(){
'use strict';
var root=document.documentElement;root.classList.add('js');
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

/* Thème clair / sombre */
var th=store('riamo-theme');if(th==='dark'||th==='light')root.setAttribute('data-theme',th);
$('#themeBtn').addEventListener('click',function(){
  var cur=root.getAttribute('data-theme')||(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  var nx=cur==='dark'?'light':'dark';root.setAttribute('data-theme',nx);store('riamo-theme',nx);
});

/* Favoris (stockés sur l'appareil) */
var favs=[];try{favs=JSON.parse(store('riamo-favs')||'[]')}catch(e){favs=[]}
if(!Array.isArray(favs))favs=[];
var prods=$$('.product'),state={budget:'all',besoin:'all',fav:false};
var countEl=$('#count'),empty=$('#empty'),diff=$('#diffOnly'),favChip=$('#favChip');
function paintFavs(){
  $$('.fav').forEach(function(b){var on=favs.indexOf(b.dataset.id)>-1;b.setAttribute('aria-pressed',on?'true':'false');b.textContent=(on?'♥':'♡')+' Favori'});
  $('#favCount').textContent=favs.length;
}
$$('.fav').forEach(function(b){b.addEventListener('click',function(){
  var i=favs.indexOf(b.dataset.id);if(i>-1)favs.splice(i,1);else favs.push(b.dataset.id);
  store('riamo-favs',JSON.stringify(favs));paintFavs();if(state.fav)applyFilters();
})});
favChip.addEventListener('click',function(){
  state.fav=!state.fav;favChip.setAttribute('aria-pressed',state.fav?'true':'false');applyFilters();
});

function applyFilters(){
  var n=0,visible={};
  prods.forEach(function(p){
    var okB=state.budget==='all'||p.dataset.budget===state.budget;
    var okN=state.besoin==='all'||(' '+p.dataset.besoin+' ').indexOf(' '+state.besoin+' ')>-1;
    var okF=!state.fav||favs.indexOf(p.id)>-1;
    var show=okB&&okN&&okF;p.classList.toggle('hidden',!show);
    visible[p.id]=show;if(show)n++;
  });
  $$('[data-p]').forEach(function(c){c.classList.toggle('hidden',!visible[c.dataset.p])});
  countEl.textContent=n+' produit'+(n>1?'s':'')+' sur '+prods.length+' affiché'+(n>1?'s':'');
  empty.classList.toggle('hidden',n>0);
  updateDiff();
}
function updateDiff(){
  $$('tr[data-row]').forEach(function(r){
    var vals={},k=0;
    $$('td[data-p]',r).forEach(function(c){if(!c.classList.contains('hidden')){vals[c.textContent.trim()]=1;k++}});
    r.classList.toggle('hidden',diff.checked&&k>1&&Object.keys(vals).length===1);
  });
}
function setPressed(group,val){
  $$('[data-filter="'+group+'"]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.value===val?'true':'false')});
}
$$('[data-filter]').forEach(function(b){
  b.addEventListener('click',function(){
    state[b.dataset.filter]=b.dataset.value;setPressed(b.dataset.filter,b.dataset.value);applyFilters();
  });
});
diff.addEventListener('change',applyFilters);

/* Mini-quiz : 3 clics */
var qa={};var qres=$('#quizResult');
$$('[data-q]').forEach(function(b){
  b.addEventListener('click',function(){
    qa[b.dataset.q]=b.dataset.v;
    $$('[data-q="'+b.dataset.q+'"]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    if(qa.budget&&qa.os&&qa.need)recommend();
  });
});
function recommend(){
  var best=null,bs=-99;
  prods.forEach(function(p){
    var s=parseFloat(p.dataset.score);
    if(p.dataset.budget===qa.budget)s+=4;
    if(p.dataset.os===qa.os)s+=4;else if(p.dataset.os==='both')s+=2;
    if((' '+p.dataset.besoin+' ').indexOf(' '+qa.need+' ')>-1)s+=3;
    if(qa.os==='ios'&&p.dataset.os==='android')s-=10;
    if(qa.os==='android'&&p.dataset.os==='ios')s-=10;
    if(s>bs){bs=s;best=p}
  });
  state.budget=qa.budget;state.besoin=qa.need;setPressed('budget',qa.budget);setPressed('besoin',qa.need);applyFilters();
  qres.classList.remove('hidden');
  qres.innerHTML='Notre recommandation : <strong></strong> – <a href="#'+best.id+'">voir la fiche</a>';
  $('strong',qres).textContent=$('h3',best).textContent.replace(/^\d+\.\s*/,'');
}
$('#quizReset').addEventListener('click',function(){
  qa={};$$('[data-q]').forEach(function(x){x.setAttribute('aria-pressed','false')});qres.classList.add('hidden');
  state.budget='all';state.besoin='all';state.fav=false;favChip.setAttribute('aria-pressed','false');
  setPressed('budget','all');setPressed('besoin','all');applyFilters();
});

/* Copie du lien */
$$('.copy-link').forEach(function(b){
  b.addEventListener('click',function(){
    var u=b.dataset.url,old=b.textContent;
    function ok(){b.textContent='Lien copié ✔';setTimeout(function(){b.textContent=old},2000)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(ok,function(){window.prompt('Copiez ce lien :',u)})}
    else{window.prompt('Copiez ce lien :',u)}
  });
});

/* Guide PDF sans backend */
var g=$('#guideBtn');
if(g){g.addEventListener('click',function(){
  document.body.classList.add('print-guide');window.print();
  setTimeout(function(){document.body.classList.remove('print-guide')},500);
});}
window.addEventListener('afterprint',function(){document.body.classList.remove('print-guide')});

/* Animations d'apparition */
var rv=$$('.reveal');
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});
  rv.forEach(function(el){io.observe(el)});
}else{rv.forEach(function(el){el.classList.add('in')})}

/* Application installable + hors ligne */
var dp=null,ib=$('#installBtn');
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;ib.classList.remove('hidden')});
ib.addEventListener('click',function(){if(!dp)return;dp.prompt();dp=null;ib.classList.add('hidden')});
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}

paintFavs();applyFilters();
})();
