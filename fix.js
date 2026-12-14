/* ربط التطبيق بقاعدة البيانات Firebase */
(async function(){
if(!window.FBON||window.FB)return;
[...document.body.childNodes].forEach(n=>{if(n.nodeType===3)n.remove()});
try{
const v='https://www.gstatic.com/firebasejs/10.12.2/';
const A=await import(v+'firebase-app.js');
const F=await import(v+'firebase-firestore.js');
const db=F.getFirestore(A.initializeApp(window.FBCFG));
window.FB={set:(k,d)=>F.setDoc(F.doc(db,'coop',k),d).catch(e=>{console.error(e);say('تعذر الحفظ على الإنترنت. تأكد من الاتصال وعاود.')})};
F.onSnapshot(F.collection(db,'coop'),q=>{const docs={};q.forEach(d=>{docs[d.id]=d.data()});window.FBapply(docs)},e=>{console.error(e);say('تعذر الاتصال بقاعدة البيانات. تأكد من الإنترنت ومن إعدادات Firebase.')});
}catch(e){console.error(e);say('تعذر تحميل Firebase. تأكد من الإنترنت.')}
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

/* الجهات، المحاسِبة، المخزون، مجموع 15 يوم والسنة */
(function(){
var yr=today.slice(0,4);
function boss(){return role=='admin'&&!wk}
function W(){return wk&&(S.workers.find(function(x){return x.id==wk.id})||wk)}
function acc(){return !!wk&&wk.kind=='acc'}
function seeAll(){return boss()||acc()}
function sum(a,f){return a.reduce(function(t,x){return t+(f(x)||0)},0)}
function opt(val,txt,sel){return '<option value="'+val+'"'+(String(val)==String(sel)?' selected':'')+'>'+txt+'</option>'}
function zsel(t,x){return '<div class="row" style="margin:6px 0"><span style="flex:1">'+esc(x.name)+'</span><select style="width:auto" data-z="'+t+'" data-id="'+x.id+'">'+opt('','بلا جهة',x.zone||'')+[1,2,3].map(function(z){return opt(z,'الجهة '+z,x.zone)}).join('')+'</select></div>'}
function tbl(head,rows){return '<table><tr>'+head.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>'+rows.map(function(r){return '<tr>'+r.map(function(x){return '<td>'+x+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}

/* توزيع الأعضاء والعمال على الجهات */
var oMembers=members;
members=function(){
  var h=oMembers();if(!boss())return h;
  var cw=S.workers.filter(function(w){return w.kind=='milk'});
  return h+'<h2>توزيع الجهات</h2><div class="card"><b>عمال الحليب</b>'+(cw.length?cw.map(function(w){return zsel('w',w)}).join(''):'<div class="mute">زيد العمال أولا</div>')+'</div><div class="card"><b>الأعضاء</b>'+S.members.map(function(m){return zsel('m',m)}).join('')+'</div>';
};
var oMilk=milk;
milk=function(){
  if(!wk||wk.kind!='milk')return oMilk();
  var z=W().zone,M=S.members,L=S.milk;
  var mine=M.filter(function(m){return z&&m.zone==z});
  if(!mine.length)return '<h2>الحليب</h2><div class="empty">ما كاين حتى عضو فالجهة ديالك. المسؤول خاصو يحدد الجهة.</div>';
  S.members=mine;S.milk=L.filter(function(e){return mine.some(function(m){return m.id==e.m})});
  try{return '<div class="mute">الجهة '+z+'</div>'+oMilk()}finally{S.members=M;S.milk=L}
};

wkUI=function(){
  var R={milk:'جامع الحليب',store:'المنتوجات والأدوات',acc:'المحاسِبة'};
  return '<h2>العمال</h2><div class="card"><label for="wn">الاسم</label><input id="wn"><label for="wt">المهمة</label><select id="wt">'+Object.keys(R).map(function(k){return opt(k,R[k])}).join('')+'</select><label for="wp">الرمز السري (4 أرقام على الأقل)</label><input id="wp" type="password" inputmode="numeric"><button class="p" data-act="addW">إضافة</button></div>'+S.workers.map(function(w){return '<div class="card row"><div><b>'+esc(w.name)+'</b><div class="mute">'+R[w.kind]+'</div></div><span><button class="x" data-act="setWP" data-id="'+w.id+'">تغيير الرمز</button><button class="x" data-act="delW" data-id="'+w.id+'">حذف</button></span></div>'}).join('')+'<h2>قائمة الأعضاء</h2>';
};

/* المنتوجات والأدوات الفلاحية مع المخزون */
function sold(t){return sum(S.prods.filter(function(p){return p.t==t}),function(p){return p.q})}
function left(c){return c.q==null?null:c.q-(sold(c.t)-(c.base||0))}
var oProds=prods;
prods=function(){
  var h=oProds();if(!(boss()||(wk&&wk.kind=='store')))return h;
  return h+'<h2>المخزون</h2>'+S.cat.map(function(c){return '<div class="card row"><span>'+esc(c.t)+'<div class="mute">'+(c.k=='tool'?'أداة فلاحية':'منتوج')+'</div></span><b>'+(left(c)==null?'غير محدد':fmt(left(c)))+'</b></div>'}).join('')+
  '<div class="card"><b>إضافة منتوج أو أداة</b><label for="xn">الاسم</label><input id="xn"><label for="xk">النوع</label><select id="xk">'+opt('prod','منتوج')+opt('tool','أداة فلاحية')+'</select><label for="xpr">الثمن (درهم)</label><input id="xpr" type="number" min="0" step="any"><label for="xq">الكمية</label><input id="xq" type="number" min="0" step="any"><button class="p" data-act="xadd">إضافة</button></div>'+
  (S.cat.length?'<div class="card"><label for="xs">زيادة فالمخزون</label><select id="xs">'+S.cat.map(function(c){return opt(c.id,esc(c.t))}).join('')+'</select><input id="xsq" type="number" min="0" step="any" placeholder="الكمية"><button class="p" data-act="xstock">زيد</button></div>':'');
};

/* مجموع السنة */
function inY(y){return S.milk.filter(function(e){return e.d.slice(0,4)==y})}
function zoneRows(list){return [1,2,3].map(function(z){return ['الجهة '+z,fmt(sum(list,function(e){var m=S.members.find(function(x){return x.id==e.m});return m&&m.zone==z?e.l:0}))]})}
function yearHTML(){
  var L=inY(yr),ms=S.members;
  if(!seeAll()){L=L.filter(function(e){return e.m==me});ms=ms.filter(function(m){return m.id==me})}
  var months=[];for(var i=1;i<=12;i++){var p=yr+'-'+(i<10?'0':'')+i,s=sum(L,function(e){return e.d.slice(0,7)==p?e.l:0});if(s)months.push([p,fmt(s)])}
  return '<h3>المجموع: '+fmt(sum(L,function(e){return e.l}))+' لتر</h3>'+tbl(['العضو','لتر'],ms.map(function(m){return [esc(m.name),fmt(sum(L,function(e){return e.m==m.id?e.l:0}))]}))+(seeAll()?tbl(['الجهة','لتر'],zoneRows(L)):'')+tbl(['الشهر','لتر'],months);
}
var oSettle=settle;
settle=function(){
  var h=oSettle();if(!S.members.length||(role=='member'&&!mk))return h;
  var ys={};ys[today.slice(0,4)]=1;S.milk.forEach(function(e){ys[e.d.slice(0,4)]=1});
  return h+(seeAll()?'<button class="p" data-act="xp15">PDF مجموع 15 يوم</button>':'')+'<h2>طوطال السنة</h2><div class="card"><select id="yr">'+Object.keys(ys).sort().reverse().map(function(y){return opt(y,y,yr)}).join('')+'</select>'+yearHTML()+(seeAll()?'<button class="p" data-act="xpy">PDF السنة</button>':'')+'</div>';
};
function print(title,body){var el=document.getElementById('prt');if(!el){el=document.createElement('div');el.id='prt';document.body.appendChild(el)}el.innerHTML='<h1>تعاونية القدس</h1><h2>'+title+'</h2>'+body;window.print()}
function pdf15(){
  var k=per||ck(),L=S.milk.filter(function(e){return inP(e.d,k)});
  var rows=S.members.map(function(m){var r=row(m,k);return [esc(m.name),m.zone||'',fmt(r.L),fmt(r.val),fmt(r.D),fmt(r.tr||0),fmt(r.rest)]});
  print((k.slice(8)=='a'?'من 1 إلى 15':'من 16 إلى آخر الشهر')+' ('+k.slice(0,7)+')',tbl(['العضو','الجهة','لتر','القيمة','المنتوجات','النقل','الباقي'],rows)+tbl(['الجهة','لتر'],zoneRows(L))+'<h3>مجموع التعاونية: '+fmt(sum(L,function(e){return e.l}))+' لتر</h3>');
}

var oRender=render,atab='q';
render=function(){
  var want=tab;oRender();
  if(!acc())return;
  atab=want=='a'||want=='q'?want:atab;tab=atab;
  document.getElementById('nav').innerHTML=[['q','التصفية'],['a','المحاسبة']].map(function(t){return '<button data-tab="'+t[0]+'"'+(tab==t[0]?' aria-current="page"':'')+'>'+t[1]+'</button>'}).join('');
  var main=document.getElementById('main');main.innerHTML=tab=='a'?accounts():settle();
  [].forEach.call(main.querySelectorAll('#pc,#ptr,label[for=pc],label[for=ptr],[data-act=setPrice]'),function(x){x.remove()});
};
/* المسؤول: الإضافة للائحة كتكون من الاستمارة الجديدة */
var r2=render;
render=function(){r2();var c=document.getElementById('cn');if(c)c.closest('.card').remove()};

document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id=='yr'){yr=t.value;render();return}
  if(!t.dataset.z||!boss())return;
  var x=(t.dataset.z=='w'?S.workers:S.members).find(function(a){return a.id==t.dataset.id});
  if(x){x.zone=+t.value||0;t.blur();save();render()}
});
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button'),a=b&&b.dataset.act;
  if(['xadd','xstock','xp15','xpy','addT'].indexOf(a)<0||(a=='addT'&&!acc()))return;
  e.stopImmediatePropagation();
  if(a=='xp15'){if(seeAll())pdf15();return}
  if(a=='xpy'){if(seeAll())print('حصيلة سنة '+yr,yearHTML());return}
  if(a=='addT'){var x=parseFloat(v('ta'));if(!(x>0)||!v('tl'))return;S.tx.push({k:v('tk'),t:v('tl')+' ('+wk.name+')',a:x,d:v('td')||today})}
  else{
    if(!(boss()||(wk&&wk.kind=='store')))return;
    if(a=='xadd'){var n=v('xn'),p=parseFloat(v('xpr')),q=parseFloat(v('xq'));if(!n||!(p>=0))return say('اكتب الاسم والثمن');if(cat(n))return say('هاد الاسم كاين من قبل');var c={id:uid(),t:n,p:p,k:v('xk')};if(q>=0){c.q=q;c.base=sold(n)}S.cat.push(c)}
    else{var it=S.cat.find(function(c){return c.id==v('xs')}),add=parseFloat(v('xsq'));if(!it||!(add>0))return;if(it.q==null){it.q=0;it.base=sold(it.t)}it.q+=add}
  }
  save();render();
},true);
render();
})();
