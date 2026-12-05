(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var prods=$$('.product'),state={budget:'all',besoin:'all'};
var countEl=$('#count'),empty=$('#empty'),diff=$('#diffOnly');

function applyFilters(){
  var n=0,visible={};
  prods.forEach(function(p){
    var okB=state.budget==='all'||p.dataset.budget===state.budget;
    var okN=state.besoin==='all'||(' '+p.dataset.besoin+' ').indexOf(' '+state.besoin+' ')>-1;
    var show=okB&&okN;p.classList.toggle('hidden',!show);
    visible[p.id]=show;if(show)n++;
  });
  $$('[data-p]').forEach(function(c){c.classList.toggle('hidden',!visible[c.dataset.p])});
  countEl.textContent=n+' produit'+(n>1?'s':'')+' sur '+prods.length+' affiché'+(n>1?'s':'');
  empty.classList.toggle('hidden',n>0);
  updateDiff(n);
}
function updateDiff(n){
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
diff.addEventListener('change',function(){applyFilters()});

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
  var best=null,bs=-1;
  prods.forEach(function(p){
    var s=parseFloat(p.dataset.score);
    if(p.dataset.budget===qa.budget)s+=4;
    if(p.dataset.os===qa.os||p.dataset.os==='both')s+=3;
    if((' '+p.dataset.besoin+' ').indexOf(' '+qa.need+' ')>-1)s+=3;
    if(qa.os==='ios'&&p.dataset.os==='android')s-=10;
    if(qa.os==='android'&&p.dataset.os==='ios')s-=10;
    if(s>bs){bs=s;best=p}
  });
  state.budget=qa.budget;state.besoin=qa.need;setPressed('budget',qa.budget);setPressed('besoin',qa.need);applyFilters();
  var name=$('h3',best).textContent;
  qres.classList.remove('hidden');
  qres.innerHTML='Notre recommandation : <strong></strong> – <a href="#'+best.id+'">voir la fiche</a>';
  $('strong',qres).textContent=name;
}
$('#quizReset').addEventListener('click',function(){
  qa={};$$('[data-q]').forEach(function(x){x.setAttribute('aria-pressed','false')});qres.classList.add('hidden');
  state={budget:'all',besoin:'all'};setPressed('budget','all');setPressed('besoin','all');applyFilters();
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

/* Guide PDF sans backend : impression « Enregistrer en PDF » */
var g=$('#guideBtn');
if(g){g.addEventListener('click',function(){
  document.body.classList.add('print-guide');window.print();
  setTimeout(function(){document.body.classList.remove('print-guide')},500);
});}
window.addEventListener('afterprint',function(){document.body.classList.remove('print-guide')});
applyFilters();
})();
