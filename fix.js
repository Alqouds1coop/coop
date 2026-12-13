(async function(){
if(!window.FBON||window.FB)return;
[...document.body.childNodes].forEach(n=>{if(n.nodeType==3)n.remove()});
try{
const v='https://www.gstatic.com/firebasejs/10.12.2/';
const A=await import(v+'firebase-app.js');
const F=await import(v+'firebase-firestore.js');
const db=F.getFirestore(A.initializeApp(window.FBCFG));
window.FB={set:(k,d)=>F.setDoc(F.doc(db,'coop',k),d).catch(()=>say('تعذر الحفظ. تأكد من الإنترنت.'))};
F.onSnapshot(F.collection(db,'coop'),q=>{const o={};q.forEach(d=>{o[d.id]=d.data()});window.FBapply(o)},()=>say('تعذر الاتصال بقاعدة البيانات.'));
}catch(e){say('تعذر تحميل Firebase. تأكد من الإنترنت.')}
})();
/* تعاونية القدس: PDF لكل عضو، حذف البريد، تغيير الأثمنة */
(function(){
var st=document.createElement('style');
st.textContent='#prt{display:none}@media print{:root,body{background:#fff!important;padding:0!important}body>*{display:none!important}#prt{display:block!important;color:#000;padding:10px}#prt table{width:100%;border-collapse:collapse;margin:8px 0}#prt td,#prt th{border:1px solid #555;padding:4px 6px;text-align:start}}';
document.head.appendChild(st);

function isBoss(){return role=='admin'&&!wk}
function taken(id,k){return S.prods.filter(function(p){return p.m==id&&inP(p.d,k)}).sort(function(a,b){return a.d<b.d?-1:1})}
function table(head,rows){return '<table><tr>'+head.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>'+rows.map(function(r){return '<tr>'+r.map(function(x){return '<td>'+x+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}

/* التصفية: تفاصيل المنتوجات وزر PDF */
var oldSettle=settle;
settle=function(){
  var h=oldSettle();
  if(!S.price||!S.members.length||(role=='member'&&!mk))return h;
  var list=role=='admin'?S.members:S.members.filter(function(m){return m.id==me});
  return h+'<h2>التفاصيل وملف PDF</h2>'+list.map(function(m){
    var t=taken(m.id,per);
    return '<div class="card"><b>'+esc(m.name)+'</b>'+(t.length?t.map(function(p){return '<div class="row mute"><span>'+esc(p.t)+(p.q?' × '+fmt(p.q):'')+'</span><span>'+fmt(p.a)+' درهم</span></div>'}).join(''):'<div class="mute">ما خدا حتى منتوج</div>')+'<button class="p" data-act="xpdf" data-id="'+m.id+'">تحميل PDF</button></div>';
  }).join('');
};

function pdf(id){
  var m=S.members.find(function(x){return x.id==id});if(!m)return;
  var k=per||ck(),r=row(m,k),days={};
  S.milk.forEach(function(e){if(e.m==m.id&&inP(e.d,k)){var d=days[e.d]||(days[e.d]={am:0,pm:0});d[e.s=='pm'?'pm':'am']+=e.l}});
  var el=document.getElementById('prt');
  if(!el){el=document.createElement('div');el.id='prt';document.body.appendChild(el)}
  el.innerHTML='<h1>تعاونية القدس</h1><p><b>'+esc(m.name)+'</b>، رقم الانخراط '+(m.n||'')+'<br>الفترة: '+(k.slice(8)=='a'?'من 1 إلى 15':'من 16 إلى آخر الشهر')+' ('+k.slice(0,7)+')</p>'+
    '<h3>الحليب (لتر)</h3>'+table(['التاريخ','الصباح','المساء','المجموع'],Object.keys(days).sort().map(function(d){var x=days[d];return [d,fmt(x.am),fmt(x.pm),fmt(x.am+x.pm)]}))+
    '<h3>المنتوجات</h3>'+table(['التاريخ','المنتوج','الكمية','الثمن (درهم)'],taken(m.id,k).map(function(p){return [esc(p.d),esc(p.t),fmt(p.q||0),fmt(p.a)]}))+
    '<h3>الحساب</h3>'+table(['البيان','المبلغ'],[['مجموع الحليب',fmt(r.L)+' لتر'],['قيمة الحليب',fmt(r.val)+' درهم'],['اقتطاع المنتوجات',fmt(r.D)+' درهم'],['اقتطاع النقل',fmt(r.tr||0)+' درهم'],[r.rest<0?'عليه للتعاونية':'الباقي للأداء','<b>'+fmt(Math.abs(r.rest))+' درهم</b>']]);
  window.print();
}

/* البريد: المسؤول يقدر يحذف */
news=function(){
  var h='<h2>البريد والاستدعاءات</h2>';
  if(role=='admin')h+='<div class="card"><label for="nt">العنوان</label><input id="nt"><label for="nb">النص</label><textarea id="nb" rows="3"></textarea><label>المرسل إليهم (ألغ التحديد عمن لا تريد)</label>'+S.members.map(function(m){return '<label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" class="rc" value="'+m.id+'" checked style="width:auto"> '+esc(m.name)+'</label>'}).join('')+'<button class="p" data-act="addN">إرسال</button></div>';
  var L=S.news.filter(function(n){return role=='admin'||!n.to||n.to.map(String).indexOf(String(me))>-1});
  if(!L.length)return h+'<div class="empty">لا توجد رسائل حاليا.</div>';
  return h+L.slice().reverse().map(function(n){return '<div class="card"><b>'+esc(n.t)+'</b><div class="mute">'+esc(n.d)+'</div><p style="margin:6px 0 0;white-space:pre-wrap">'+esc(n.b)+'</p>'+(isBoss()?'<button class="x" data-act="xrmN" data-i="'+S.news.indexOf(n)+'">حذف الرسالة</button>':'')+'</div>'}).join('');
};

/* المنتوجات: تغيير الثمن */
var oldProds=prods;
prods=function(){
  var h=oldProds();
  if(!isBoss()||!S.cat.length)return h;
  return '<div class="card"><label for="xc">تغيير ثمن منتوج</label><select id="xc">'+S.cat.map(function(c){return '<option value="'+c.id+'">'+esc(c.t)+' ('+fmt(c.p)+' درهم)</option>'}).join('')+'</select><label for="xp">الثمن الجديد (درهم)</label><input id="xp" type="number" min="0" step="any" inputmode="decimal"><button class="p" data-act="xsetC">حفظ الثمن</button></div>'+h;
};

document.addEventListener('click',async function(e){
  var b=e.target.closest&&e.target.closest('button'),a=b&&b.dataset.act;
  if(a!='xpdf'&&a!='xrmN'&&a!='xsetC')return;
  e.stopImmediatePropagation();
  if(a=='xpdf')return pdf(b.dataset.id);
  if(!isBoss())return;
  if(a=='xrmN'){var n=S.news[+b.dataset.i];if(!n||!await yes('حذف هذه الرسالة؟'))return;var i=S.news.indexOf(n);if(i<0)return;S.news.splice(i,1)}
  else{var c=S.cat.find(function(x){return x.id==v('xc')}),p=parseFloat(v('xp'));if(!c||!(p>=0))return;c.p=p}
  save();render();
},true);

/* العضو يدخل مباشرة لصفحة الحساب ديالو */
var oldRender=render,last=null;
render=function(){if(mk&&last!==mk.id){tab='q'}last=mk?mk.id:null;oldRender()};
render();
})(); 
