/* ربط التطبيق بقاعدة البيانات Firebase والدخول بالحسابات */
(async function(){
if(!window.FBON||window.FB)return;
[...document.body.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim())n.remove()});
try{
const v='https://www.gstatic.com/firebasejs/10.12.2/';
const A=await import(v+'firebase-app.js'),F=await import(v+'firebase-firestore.js'),U=await import(v+'firebase-auth.js');
const app=A.initializeApp(window.FBCFG),db=F.getFirestore(app),auth=U.getAuth(app);
const fail=e=>{console.error(e);say('تعذر الاتصال أو ما عندكش الصلاحية. تأكد من الإنترنت ومن قواعد Firebase.')};
window.FB={set:(k,d)=>F.setDoc(F.doc(db,'coop',k),d).catch(fail)};
window.AUTH={
 in:(e,p)=>U.signInWithEmailAndPassword(auth,e,p),
 out:()=>U.signOut(auth).then(()=>location.reload()),
 pass:p=>U.updatePassword(auth.currentUser,p),
 create:async(e,p)=>{const a2=U.getAuth(A.getApps().find(a=>a.name=='new')||A.initializeApp(window.FBCFG,'new'));await U.createUserWithEmailAndPassword(a2,e,p);await U.signOut(a2)},
 put:(c,id,d)=>F.setDoc(F.doc(db,c,id),d).catch(fail),
 del:(c,id)=>F.deleteDoc(F.doc(db,c,id)).catch(fail)
};
U.onAuthStateChanged(auth,user=>{
 if(!user)return;
 const email=user.email;
 if(/^m\d+@/.test(email)){
  F.onSnapshot(F.doc(db,'members',email),s=>{if(!s.exists())return say('الحساب ديالك مازال ما تفعلش. سول المسؤول.');window.memberIn(s.data())},fail);
  return;
 }
 window.staffIn(email);
 F.onSnapshot(F.collection(db,'coop'),q=>{const docs={};q.forEach(d=>{docs[d.id]=d.data()});window.FBapply(docs)},fail);
 ['members','roles'].forEach(c=>F.onSnapshot(F.collection(db,c),q=>{const o={};q.forEach(d=>{o[d.id]=d.data()});window.seen(c,o)},fail));
});
}catch(e){console.error(e);say('تعذر تحميل Firebase. تأكد من الإنترنت وحدث الصفحة.')}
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

/* الدخول: المسؤول بالإيمايل، العامل بـ a1، العضو برقم الانخراط */
(function(){
var BOSS='khalidaitlhcen4@gmail.com',DOM='@coop-alqods.app',who='',isMember=false,have={members:null,roles:null},timer=null;
function mail(x){x=x.trim().toLowerCase();return x.indexOf('@')>0?x:(/^\d+$/.test(x)?'m'+x:x)+DOM}
function memberDoc(m){
  var me_=Object.assign({},m);delete me_.pin;var cw=S.workers.find(function(w){return w.kind=='milk'&&w.zone&&w.zone==m.zone});if(cw)me_.carrier=cw.name;
  var arch={};Object.keys(S.arch).forEach(function(k){arch[k]={price:S.arch[k].price,rows:S.arch[k].rows.filter(function(r){return r.m==m.id})}});
  return clean({members:[me_],milk:S.milk.filter(function(e){return e.m==m.id}),prods:S.prods.filter(function(p){return p.m==m.id}),news:S.news,cat:S.cat,arch:arch,valid:S.valid||{},price:S.price,trans:S.trans});
}
function publish(){
  clearTimeout(timer);timer=setTimeout(function(){
    if(!window.AUTH||!window.FBREADY||isMember||!have.members||!have.roles)return;
    var ms={},rs={};
    S.members.forEach(function(m){if(m.acc)ms[m.acc]=memberDoc(m)});
    S.workers.forEach(function(w){if(w.acc)rs[w.acc]={r:w.kind}});
    Object.keys(ms).forEach(function(k){if(canon(ms[k])!==canon(have.members[k]||null))AUTH.put('members',k,ms[k])});
    if(who!==BOSS)return;
    Object.keys(rs).forEach(function(k){if(canon(rs[k])!==canon(have.roles[k]||null))AUTH.put('roles',k,rs[k])});
    Object.keys(have.members).forEach(function(k){if(!ms[k])AUTH.del('members',k)});
    Object.keys(have.roles).forEach(function(k){if(!rs[k])AUTH.del('roles',k)});
  },900);
}
window.seen=function(c,o){have[c]=o;publish()};
var oSave=save;save=function(){if(isMember)return;oSave();publish()};
window.staffIn=function(email){who=email;if(email===BOSS){role='admin';wk=null;adm=true;tab='m'}render()};
window.memberIn=function(d){isMember=true;who='m';Object.assign(S,d,{tx:[],workers:[]});window.FBREADY=true;mk=S.members[0];me=mk.id;role='member';wk=null;render()};
var oApply=window.FBapply;
window.FBapply=function(docs){
  oApply(docs);
  if(who&&who!==BOSS){var w=S.workers.find(function(x){return x.acc===who});if(!w){say('هاد الحساب ما بقاش مفعل');setTimeout(AUTH.out,2500);return}wk=w;role='admin';mk=null}
  publish();
};
homeUI=function(){return '<div style="text-align:center;padding:16px 0"><div style="font-size:56px">🐄🥛</div><h2>الدخول</h2></div><div class="card"><label for="lu">رقم الانخراط (للعضو) أو اسم الدخول</label><input id="lu" autocomplete="username" autocapitalize="none" dir="ltr"><label for="lp">الرمز السري</label><input id="lp" type="password" autocomplete="current-password" dir="ltr"><button class="p" data-login="1">دخول</button></div>'};
goLogin=goMember=goAdmin=goWorker=function(){var i=document.getElementById('lu');if(i)i.focus()};

/* حسابات العمال والأعضاء */
function accUI(){
  var p=S.workers.map(function(w){return ['w:'+w.id,w.name+(w.acc?' — '+w.acc.split('@')[0]+' ✅':'')]}).concat(S.members.map(function(m){return ['m:'+m.id,(m.n||'')+' '+m.name+(m.acc?' ✅':'')]}));
  return '<h2>حسابات الدخول</h2><div class="card"><label for="au">الشخص</label><select id="au">'+p.map(function(x){return '<option value="'+x[0]+'">'+esc(x[1])+'</option>'}).join('')+'</select><label for="ap">الرمز السري (6 على الأقل)</label><input id="ap" dir="ltr"><button class="p" data-login="new">تفعيل الحساب</button></div>';
}
async function newAcc(){
  var s=v('au').split(':'),p=v('ap');if(p.length<6)return say('الرمز خاصو 6 أرقام أو حروف على الأقل');
  var x=(s[0]=='w'?S.workers:S.members).find(function(a){return a.id==s[1]});if(!x)return;
  if(x.acc)return say('عندو حساب من قبل: '+x.acc.split('@')[0]+'. إلا نسى الرمز، مسح الحساب من Firebase Authentication.');
  try{
    var id;
    if(s[0]=='m'){id='m'+x.n+DOM;await AUTH.create(id,p)}
    else{for(var u=1;u<60;u++){id='a'+u+DOM;try{await AUTH.create(id,p);break}catch(e){if(e.code!='auth/email-already-in-use')throw e}}}
    x.acc=id;save();render();say('تفعل الحساب. اسم الدخول: '+(s[0]=='m'?x.n:id.split('@')[0]));
  }catch(e){say('تعذر تفعيل الحساب: '+(e.code||e.message))}
}
var oM=members;members=function(){return oM()+(role=='admin'&&!wk?accUI():'')};
chgPin=async function(){var n=await ask('الرمز السري الجديد ديالك (6 على الأقل)');if(!n||n.length<6)return;try{await AUTH.pass(n);say('تم تغيير الرمز')}catch(e){say('خرج وعاود دخل، ومن بعد بدل الرمز')}};

var oR=render;render=function(){
  oR();var $=function(i){return document.getElementById(i)};
  $('rA').style.display=$('rW').style.display='none';$('rM').style.display=who?'none':'';$('rM').textContent='دخول';$('rX').style.display=who?'':'none';
  /* الرموز القديمة ما بقاتش مستعملة */
  ['mc','wp'].forEach(function(i){var e=$(i);if(e&&e.style){e.value=String(Math.random()).slice(2,12);e.style.display='none';var l=document.querySelector('label[for='+i+']');if(l)l.style.display='none'}});
  [].forEach.call(document.querySelectorAll('[data-act=setMP],[data-act=setWP]'),function(b){b.remove()});
};
document.addEventListener('click',async function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id=='rX'){e.stopImmediatePropagation();if(window.AUTH)AUTH.out();return}
  if(!b.dataset.login)return;
  if(b.dataset.login=='new'){if(who===BOSS)newAcc();return}
  if(!window.AUTH)return say('مازال كيتحمل، عاود من بعد لحظة');
  try{await AUTH.in(mail(v('lu')),v('lp'))}catch(x){say('اسم الدخول أو الرمز غير صحيح')}
},true);
render();
})();

/* كشف حساب المتعاون: كيتحسب أوتوماتيك ملي تسالي فترة 15 يوم */
(function(){
var sel=null;
var st=document.createElement('style');
st.textContent='#prt .kp{page-break-after:always;font-size:13px}#prt .kp:last-child{page-break-after:auto}#prt .kh{text-align:center;font-weight:bold;font-size:21px}#prt .ks{font-size:18px;text-decoration:underline}#prt .kf{display:flex;justify-content:space-between;font-weight:bold;margin:14px 0 2px}#prt table.kt,#prt table.kb{border-collapse:collapse;width:100%;table-layout:fixed;margin:0}#prt .kt th,#prt .kt td{border:1px solid #000;padding:2px 3px;font-size:11px;white-space:nowrap}#prt .kt td{border-top:1px dotted #777;border-bottom:1px dotted #777}#prt .kt th{background:#ddd;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}#prt .kt1{font-weight:bold;margin:12px 0 3px}#prt table.kb{width:65%;margin-inline-start:auto;margin-inline-end:0}#prt .kb td{border:1px solid #000;text-align:center;font-weight:bold}#prt .kg{width:45%;margin-inline-start:auto;text-align:center}';
document.head.appendChild(st);
function two(n){return (n<10?'0':'')+n}
function dmy(d){return d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4)}
function money(n){return '<bdi dir="ltr">'+Number(n||0).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function prev(k){
  var y=+k.slice(0,4),m=+k.slice(5,7);
  if(k.slice(8)!='a')return k.slice(0,8)+'a';
  if(--m<1){m=12;y--}
  return y+'-'+two(m)+'-b';
}
function last(k){return k.slice(8)=='a'?15:new Date(+k.slice(0,4),+k.slice(5,7),0).getDate()}
function span(k){var p=k.slice(0,7)+'-';return 'من '+dmy(p+(k.slice(8)=='a'?'01':'16'))+' إلى '+dmy(p+two(last(k)))}
function periods(){
  var o={},now=ck();
  S.milk.concat(S.prods).forEach(function(e){
    var k=e.d.slice(0,7)+'-'+(+e.d.slice(8,10)<=15?'a':'b');if(k<now)o[k]=1;
  });
  Object.keys(S.arch||{}).forEach(function(k){if(k<now)o[k]=1});
  o[prev(now)]=1;
  return Object.keys(o).sort().reverse().concat(now);
}
function code(k){return (k.slice(8)=='a'?'1':'2')+k.slice(5,7)+k.slice(2,4)}
function sheet(m,k){
  var r=row(m,k),end=dmy(k.slice(0,7)+'-'+two(last(k))),sum=0;
  var L=r.L||0,D=r.D||0,tr=r.tr||0;
  var took=S.prods.filter(function(p){return p.m==m.id&&inP(p.d,k)}).sort(function(a,b){return a.d<b.d?-1:1}).map(function(p){
    sum+=p.a||0;
    var c=(S.cat||[]).find(function(x){return x.t==p.t});
    return [dmy(p.d),esc(p.t),c&&c.k=='tool'?'أداة فلاحية':'منتوج',p.q?fmt(p.q):'',p.q?money(p.a/p.q):'',money(p.a)];
  });
  if(Math.abs(D-sum)>0.005)took.push([end,'اقتطاعات أخرى','','','',money(D-sum)]);
  var lines=[[end,'','منتوج الحليب',fmt(L),L?money(r.val/L):'','',money(r.val)],[end,'','مصاريف نقل الحليب',fmt(L),L?money(tr/L):'',money(tr),'']];
  var w=S.workers.find(function(x){return x.kind=='milk'&&x.zone&&x.zone==m.zone}),car=w?w.name:(m.carrier||'');
  function grid(cols,rows){return '<table class="kt"><tr>'+cols.map(function(c){return '<th style="width:'+c[1]+'%">'+c[0]+'</th>'}).join('')+'</tr>'+rows.map(function(x){return '<tr>'+x.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
  return '<div class="kp"><div class="kh">التعاونية الفلاحية القدس</div><div class="kh ks">كشف حساب المتعاون</div>'+
    '<div class="kf"><span>'+(m.n||'')+' / '+esc(m.name)+'</span><span>الفترة / '+code(k)+'</span></div><div>'+span(k)+'</div>'+
    '<div class="kt1">الحليب</div>'+grid([['التاريخ',14],['العملية',10],['التفاصيل',31],['الكمية',10],['الثمن',10],['ما عليه',13],['ما له',12]],lines)+
    '<div class="kt1">الاقتطاعات: المنتوجات والأعلاف والأدوات الفلاحية</div>'+
    grid([['التاريخ',15],['المنتوج / الأداة',31],['النوع',16],['الكمية',10],['ثمن الوحدة',13],['المبلغ',15]],took.length?took:[['','ما خدا حتى منتوج ف هاد الفترة','','','',money(0)]])+
    '<div class="kt1">الحساب</div><table class="kb">'+
    [['قيمة الحليب (ما له)',r.val],['اقتطاع نقل الحليب',tr],['اقتطاع المنتوجات والأدوات',D],['مجموع الاقتطاعات',D+tr],[r.rest<0?'الباقي عليه للتعاونية':'الواجب أداؤه',Math.abs(r.rest)]].map(function(x){return '<tr><td>'+x[0]+'</td><td>'+money(x[1])+'</td></tr>'}).join('')+'</table>'+
    '<p>المرجو التأكد من حسابكم قبل الإنصراف ... و شكرا</p>'+(car?'<p><b>الناقل</b> &nbsp; '+esc(car)+'</p>':'')+
    '<div class="kg">التعاونية الفلاحية القدس<br>المصلحة المالية<br>'+dmy(today)+'</div></div>';
}
function show(html){
  var el=document.getElementById('prt');
  if(!el){el=document.createElement('div');el.id='prt';document.body.appendChild(el)}
  el.innerHTML=html;window.print();
}
function all(){return (role=='admin'&&!wk)||(!!wk&&wk.kind=='acc')}
var old=settle;
settle=function(){
  var h=old().replace(/<button class="p" data-act="xpdf"[^>]*>تحميل PDF<\/button>/g,'');
  if(!S.price||!S.members.length||(role=='member'&&!mk)||(!all()&&role!='member'))return h;
  var V=S.valid||{},mem=!all(),P=mem?Object.keys(V).sort().reverse():periods();
  if(!P.length)return '<div class="card"><b>📄 كشف الحساب</b><div class="mute">مازال المحاسبة ما صادقاتش على الفترة.</div></div>'+h;
if(P.indexOf(sel)<0){if(mem)sel=P[0];else{var has=function(k){return S.milk.concat(S.prods).some(function(e){return inP(e.d,k)})};sel=has(prev(ck()))||!has(ck())?prev(ck()):ck()}}
  var list=all()?S.members:S.members.filter(function(m){return m.id==me});
  var ok=V[sel],btn=mem?'':ok?'<div class="mute">✅ مصادق عليه بتاريخ '+dmy(ok)+'</div><button class="x" data-act="xunval">إلغاء المصادقة</button>':'<button class="p" data-act="xval">✅ المصادقة على هاد الفترة</button>';
  return '<div class="card"><b>📄 كشف الحساب</b><label for="ks">الفترة</label><select id="ks">'+P.map(function(k){return '<option value="'+k+'"'+(k==sel?' selected':'')+'>'+span(k)+(k==ck()?' (مازال ما سالاتش)':'')+'</option>'}).join('')+'</select>'+
    (all()?'<select id="km">'+list.map(function(m){return '<option value="'+m.id+'">'+(m.n||'')+' '+esc(m.name)+'</option>'}).join('')+'</select><button class="p" data-act="xk1">كشف هاد العضو PDF</button><button class="p" data-act="xkall">كشوفات جميع الأعضاء PDF</button>'
    :'<button class="p" data-act="xk1">تحميل الكشف ديالي PDF</button>')+btn+'</div>'+h;
};
document.addEventListener('change',function(e){if(e.target.id=='ks'){sel=e.target.value;e.target.blur();render()}});
function setValid(k,on){
  var V=Object.assign({},S.valid);if(on)V[k]=today;else delete V[k];
  S.valid=V;if(window.AUTH)AUTH.put('coop','valid',V);save();render();
}
var apply=window.FBapply;
if(apply)window.FBapply=function(docs){
  var rest=Object.assign({},docs);delete rest.valid;
  S.valid=docs.valid||{};apply(rest);S.valid=docs.valid||{};render();
};
document.addEventListener('click',async function(e){
  var b=e.target.closest&&e.target.closest('button'),a=b&&b.dataset.act;
  if(a!='xk1'&&a!='xkall'&&a!='xval'&&a!='xunval')return;
  e.stopImmediatePropagation();
  if(a=='xval'||a=='xunval'){
    var k=sel;if(!all())return;
    if(await yes(a=='xunval'?'إلغاء المصادقة؟':(k>=ck()?'هاد الفترة مازال ما سالاتش. ':'')+'المصادقة على الفترة '+span(k)+'؟'))setValid(k,a=='xval');
    return;
  }
  if(a=='xkall'){if(all())show(S.members.map(function(m){return sheet(m,sel)}).join(''));return}
  var id=all()?v('km'):me,m=S.members.find(function(x){return x.id==id});
  if(m)show(sheet(m,sel));
},true);
render();
})();

/* المسؤول: مسح عمليات المحاسبة */
(function(){
var r=render;
render=function(){
  r();
  var main=document.getElementById('main');
  if(!(role=='admin'&&!wk)||tab!='a'||!main||!S.tx||!S.tx.length)return;
  main.insertAdjacentHTML('beforeend','<div class="card"><b>🗑️ مسح العمليات</b><select id="zx">'+S.tx.map(function(t,i){return '<option value="'+i+'">'+t.d+' | '+esc(t.t)+' | '+fmt(t.a)+'</option>'}).join('')+'</select><button class="x" data-act="xdel1">مسح هاد العملية</button><button class="x" data-act="xdelall">تصفير المحاسبة (مسح كلشي)</button></div>');
};
document.addEventListener('click',async function(e){
  var b=e.target.closest&&e.target.closest('button'),a=b&&b.dataset.act;
  if(a!='xdel1'&&a!='xdelall')return;
  e.stopImmediatePropagation();
  if(!(role=='admin'&&!wk))return;
  var t=S.tx[+v('zx')];
  if(!(await yes(a=='xdelall'?'غادي تمسح جميع عمليات المحاسبة وما غاديش ترجع. متأكد؟':'مسح هاد العملية؟')))return;
  if(a=='xdelall')S.tx=[];else S.tx=S.tx.filter(function(x){return x!==t});
  save();render();
},true);
render();
})();

/* تسجيل الحليب عند العمال فقط، ماشي عند المسؤول */
(function(){
var r=render;
render=function(){
  r();
  if(!(role=='admin'&&!wk))return;
  [].forEach.call(document.querySelectorAll('#main button'),function(b){
    if(b.textContent.trim()=='تسجيل الحليب'){var c=b.closest('.card');if(c)c.remove()}
  });
};
render();
})();

/* آخر التسجيلات: بحث بالعضو بلاصة اللائحة الطويلة */
(function(){
var pick='';
function boss_(){return role=='admin'&&!wk}
function mine(){return wk&&wk.kind=='milk'?S.members.filter(function(m){return m.zone==wk.zone}):S.members}
function opts(q){return '<option value="">اختار العضو</option>'+mine().filter(function(m){return ((m.n||'')+' '+m.name).indexOf(q)>-1}).map(function(m){return '<option value="'+m.id+'"'+(m.id==pick?' selected':'')+'>'+(m.n||'')+' '+esc(m.name)+'</option>'}).join('')}
function rows(){
  if(!mine().some(function(m){return m.id==pick}))return '';
  var L=S.milk.filter(function(e){return e.m==pick&&inP(e.d,ck())}).sort(function(a,b){return a.d<b.d?1:-1});
  if(!L.length)return '<div class="mute">ما كاين حتى تسجيل ف هاد الفترة.</div>';
  return L.map(function(e){return '<div style="display:flex;justify-content:space-between;align-items:center"><span>'+e.d+' '+(e.s=='pm'||e.s=='المساء'?'المساء':'الصباح')+'</span><b>'+fmt(e.l)+' لتر</b><button class="x" data-act="xmd" data-i="'+S.milk.indexOf(e)+'">حذف</button></div>'}).join('');
}
function orphans(){return S.milk.filter(function(e){return !S.members.some(function(m){return m.id==e.m})})}
var r=render;
render=function(){
  r();
  if(role=='member')return;
  var h=[].find.call(document.querySelectorAll('#main h2,#main h3'),function(x){return x.textContent.trim()=='آخر التسجيلات'});
  if(!h)return;
  while(h.nextElementSibling)h.nextElementSibling.remove();
  var n=boss_()?orphans().length:0;
  h.insertAdjacentHTML('afterend','<div class="card"><input id="mq" placeholder="قلب بالرقم ولا السمية"><select id="mp">'+opts('')+'</select><div id="ml">'+rows()+'</div></div>'+
    (n?'<div class="card"><div class="mute">'+n+' تسجيلات ديال أعضاء ما بقاوش كاينين.</div><button class="x" data-act="xorph">مسحهم</button></div>':''));
};
document.addEventListener('input',function(e){if(e.target.id=='mq')document.getElementById('mp').innerHTML=opts(e.target.value.trim())});
document.addEventListener('change',function(e){if(e.target.id=='mp'){pick=e.target.value;document.getElementById('ml').innerHTML=rows()}});
document.addEventListener('click',async function(e){
  var b=e.target.closest&&e.target.closest('button'),a=b&&b.dataset.act;
  if(a!='xmd'&&a!='xorph')return;
  e.stopImmediatePropagation();
  if(a=='xorph'){
    if(!boss_()||!S.members.length)return;
    var gone=orphans();
    if(!(await yes('مسح '+gone.length+' تسجيلات ديال أعضاء ممسوحين؟ ما غاديش ترجع.')))return;
    S.milk=S.milk.filter(function(x){return gone.indexOf(x)<0});
  }else{
    var t=S.milk[+b.dataset.i];
    if(!t||!(await yes('حذف '+t.l+' لتر ديال '+t.d+'؟')))return;
    S.milk=S.milk.filter(function(x){return x!==t});
  }
  save();render();
},true);
render();
})();

/* الحليب كيتخزن باليوم والجهة، باش الجامعين ما يمسحوش خدمة بعضياتهم */
(function(){
var od=docsOf;
docsOf=function(){
  var d=od(),zone={},g={};
  Object.keys(d).forEach(function(k){if(/^milk_/.test(k))delete d[k]});
  S.members.forEach(function(m){zone[m.id]=m.zone||0});
  S.milk.forEach(function(e){var k='milk_'+(e.d||'0000-00-00')+'_'+(zone[e.m]||0);(g[k]=g[k]||{v:[]}).v.push(e)});
  return Object.assign(d,clean(g));
};
})();
