/* ربط التطبيق بقاعدة البيانات Firebase والدخول بالحسابات */
(async function(){
if(!window.FBON||window.FB)return;
[...document.body.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim())n.remove()});
try{
const v='https://www.gstatic.com/firebasejs/10.12.2/';
const A=await import(v+'firebase-app.js'),F=await import(v+'firebase-firestore.js'),U=await import(v+'firebase-auth.js');
const app=A.initializeApp(window.FBCFG),db=(()=>{try{return F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){return F.getFirestore(app)}})(),auth=U.getAuth(app);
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

/* التصفية: تفاصيل المنتوجات وزر كشف الحساب */
var xm='',oldSettle=settle;
settle=function(){
  var h=oldSettle();
  if(!S.price||!S.members.length||(role=='member'&&!mk))return h;
  var adm_=role=='admin',list=adm_?S.members:S.members.filter(function(m){return m.id==me});
  if(!list.length)return h;
  if(!list.some(function(m){return m.id==xm}))xm=list[0].id;
  var m=list.find(function(x){return x.id==xm}),t=taken(m.id,per);
  return h+'<h2>التفاصيل وكشف الحساب</h2><div class="card">'+(adm_?'<label for="xm">العضو</label><select id="xm">'+list.map(function(x){return '<option value="'+x.id+'"'+(x.id==xm?' selected':'')+'>'+esc((x.n||'')+' '+x.name)+'</option>'}).join('')+'</select>':'<b>'+esc(m.name)+'</b>')+(t.length?t.map(function(p){return '<div class="row mute"><span>'+esc(p.t)+(p.q?' × '+fmt(p.q):'')+'</span><span>'+fmt(p.a)+' درهم</span></div>'}).join(''):'<div class="mute">ما خدا حتى منتوج</div>')+'<button class="p" data-act="xpdf" data-id="'+m.id+'">كشف الحساب PDF</button></div>';
};
document.addEventListener('change',function(e){if(e.target.id=='xm'){xm=e.target.value;render()}});

function pdf(id){if(window.stmt)window.stmt(id)}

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
};

/* الدخول والخروج */
document.addEventListener('click',async function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id=='rX'&&who){e.stopImmediatePropagation();AUTH.out();return}
  var l=b.dataset.login;if(!l)return;
  e.stopImmediatePropagation();
  if(l=='new'){newAcc();return}
  var u=v('lu'),p=v('lp');
  if(!u||!p)return say('كتب اسم الدخول والرمز السري');
  if(!window.AUTH)return say('جاري تحميل المعلومات من الإنترنت، عاود بعد لحظة. إلا بقات هاد الرسالة تأكد من الإنترنت.');
  try{await AUTH.in(mail(u),p)}catch(err){say('اسم الدخول أو الرمز غير صحيح')}
},true);
render();
})();

/* ===== التخزين اليومي، المصادقة وقفل الفترات، كشف الحساب، البحث، النسخ الاحتياطي، بلا إنترنت ===== */
(function(){
S.valid=S.valid||{};
var KL={milk:'جامع الحليب',store:'المنتوجات والأدوات',acc:'المحاسِبة'};
function boss(){return role=='admin'&&!wk}
function acc(){return !!wk&&wk.kind=='acc'}
function seeAll(){return boss()||acc()}
function W(){return wk&&(S.workers.find(function(x){return x.id==wk.id})||wk)}
function sum(a,f){return a.reduce(function(t,x){return t+(f(x)||0)},0)}
function lab(k){return (k.slice(8)=='a'?'من 1 إلى 15':'من 16 إلى آخر الشهر')+' ('+k.slice(0,7)+')'}
function tb(head,rows,cls){return '<table'+(cls?' class="'+cls+'"':'')+'><tr>'+head.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>'+rows.map(function(r){return '<tr>'+r.map(function(x){return '<td>'+x+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
function doPrint(html){var el=document.getElementById('prt');if(!el){el=document.createElement('div');el.id='prt';document.body.appendChild(el)}el.innerHTML=html;window.print()}
var st=document.createElement('style');
st.textContent='@media print{#prt{direction:rtl;font-size:12px}#prt .pb{page-break-after:always;break-after:page}#prt h1{font-size:20px}#prt h2{font-size:16px;border:0}}';
document.head.appendChild(st);

/* 1) التخزين: الحليب باليوم والجهة، المنتوجات باليوم (باش ما تكبرش الوثيقة مع 200 عضو) */
function zoneOf(id){var m=S.members.find(function(x){return x.id==id});return m&&m.zone?m.zone:0}
docsOf=function(){
  var d={members:{v:S.members},tx:{v:S.tx},news:{v:S.news},cat:{v:S.cat},workers:{v:S.workers},settings:{price:S.price,trans:S.trans,pin:S.pin}};
  S.milk.forEach(function(e){var k='milk_'+String(e.d||'0000-00-00').slice(0,10)+'_z'+zoneOf(e.m);(d[k]=d[k]||{v:[]}).v.push(e)});
  S.prods.forEach(function(p){var k='prods_'+String(p.d||'0000-00-00').slice(0,10);(d[k]=d[k]||{v:[]}).v.push(p)});
  Object.keys(S.arch).forEach(function(k){d['arch_'+k]={v:S.arch[k]}});
  if(Object.keys(S.valid).length||('valid' in snap))d.valid={v:S.valid};
  return clean(d);
};
function dd(a){var s={};return a.filter(function(e){if(s[e.id])return false;s[e.id]=1;return true})}
var oA4=window.FBapply;
window.FBapply=function(docs){
  S.valid=(docs.valid&&docs.valid.v)||{};
  oA4(docs);
  S.milk=dd(S.milk);S.prods=dd(S.prods);
};
/* كل واحد يكتب غير فالوثائق ديالو */
function canW(k){
  if(boss())return true;
  var kd=wk&&wk.kind;
  if(kd=='milk')return /^milk_/.test(k);
  if(kd=='store')return /^prods_/.test(k)||k=='cat';
  if(kd=='acc')return k=='tx'||k=='valid'||/^arch_/.test(k);
  return false;
}
(function(){var n=0,t=setInterval(function(){
  if(window.FB&&window.FB.set){clearInterval(t);var os=window.FB.set;window.FB.set=function(k,d){if(!canW(k))return;return os(k,d)}}
  else if(++n>240)clearInterval(t)},250)})();

/* 2) المصادقة: ما بقاش حفظ تلقائي، الفترة كتتجمد غير مني المحاسبة تصادق */
autoArch=function(){};
pers=function(){
  var ks={};
  if(role=='member')Object.keys(S.valid).forEach(function(k){ks[k]=1});
  else{ks[ck()]=1;Object.keys(S.arch).forEach(function(k){ks[k]=1});Object.keys(S.valid).forEach(function(k){ks[k]=1});S.milk.forEach(function(e){ks[ck(e.d)]=1});S.prods.forEach(function(e){ks[ck(e.d)]=1})}
  return Object.keys(ks).sort().reverse().map(function(k){return [k,lab(k)+(k==ck()?'، الحالية':S.valid[k]?'، مصادق عليها ✅':'، غير مصادق عليها')]});
};
var oSt=settle;
settle=function(){
  if(role=='member'){
    var vs=Object.keys(S.valid||{}).sort().reverse();
    if(!vs.length)return '<h2>تصفية الحساب كل 15 يوم</h2><div class="empty">كشف الحساب كيبان هنا مني تصادق عليه المحاسبة.</div>';
    if(vs.indexOf(per)<0)per=vs[0];
  }
  var h=oSt();
  if(!seeAll()||!S.members.length)return h;
  var k=per||ck(),vv=S.valid[k];
  var c='<div class="card"><b>'+(vv?'✅ مصادق عليها من '+esc(vv.by)+' ('+esc(vv.d)+')':'⏳ ما تصادقش عليها بعد')+'</b>'+(vv?'<button class="p" data-act="xall">PDF كشوف جميع الأعضاء</button>'+(boss()?'<button class="x" data-act="xunv">إلغاء المصادقة</button>':''):'<button class="p" data-act="xval">المصادقة على هاد الفترة وقفلها</button>')+'</div>';
  var i=h.indexOf('<h2>التفاصيل');
  return i<0?h+c:h.slice(0,i)+c+h.slice(i);
};
/* قفل الفترات المصادق عليها */
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button'),a=b&&b.dataset.act;
  if(['addL','addP','delL','delP'].indexOf(a)<0)return;
  var d;
  if(a=='addL')d=v('ld')||today;else if(a=='addP')d=v('pd')||today;
  else{var x=(a=='delL'?S.milk:S.prods).find(function(z){return z.id==b.dataset.id});d=x&&x.d}
  if(d&&S.valid[ck(d)]){e.stopImmediatePropagation();e.preventDefault();say('هاد الفترة تصادق عليها وتقفلات. ما يمكنش التسجيل ولا الحذف فيها.')}
},true);

/* 3) كشف حساب المتعاون */
function stmtHTML(m,k){
  var arc=S.arch[k],pr=(arc&&arc.price)||S.price||0,ev=[],days={},vv=S.valid[k];
  S.milk.forEach(function(e){if(e.m==m.id&&inP(e.d,k)){var x=days[e.d]||(days[e.d]={am:0,pm:0});x[e.s=='pm'?'pm':'am']+=e.l}});
  Object.keys(days).forEach(function(d){var x=days[d],q=x.am+x.pm;ev.push({d:d,op:'حليب',t:'صباح '+fmt(x.am)+' / مساء '+fmt(x.pm),q:q,p:pr,db:0,cr:q*pr})});
  S.prods.forEach(function(p){if(p.m==m.id&&inP(p.d,k))ev.push({d:p.d,op:'منتوج',t:p.t,q:p.q||0,p:p.u!=null?p.u:(p.q?p.a/p.q:0),db:p.a,cr:0})});
  ev.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:(a.op=='حليب'?-1:1)});
  var L=sum(ev,function(x){return x.op=='حليب'?x.q:0}),r=row(m,k),rate=r.L?(r.tr||0)/r.L:(S.trans||0);
  if(rate>0&&L>0){var y=+k.slice(0,4),mo=+k.slice(5,7),ld=k.slice(8)=='a'?15:new Date(y,mo,0).getDate();ev.push({d:k.slice(0,7)+'-'+(ld<10?'0':'')+ld,op:'اقتطاع',t:'النقل',q:L,p:rate,db:L*rate,cr:0})}
  var net=0,DB=0,CR=0,rows=ev.map(function(x){net+=x.cr-x.db;DB+=x.db;CR+=x.cr;return [esc(x.d),x.op,esc(x.t),fmt(x.q),fmt(x.p),x.db?fmt(x.db):'',x.cr?fmt(x.cr):'',fmt(net)]});
  rows.push(['','','<b>المجموع</b>','','','<b>'+fmt(DB)+'</b>','<b>'+fmt(CR)+'</b>','<b>'+fmt(net)+'</b>']);
  var carrier=m.carrier||(S.workers.find(function(w){return w.kind=='milk'&&w.zone&&w.zone==m.zone})||{}).name||'';
  return '<div style="text-align:center"><h1 style="margin:0">تعاونية القدس</h1><h2 style="margin:2px 0">كشف حساب المتعاون</h2></div>'+(vv?'':'<p><b>⚠ مسودة: المحاسبة ما صادقاتش على هاد الفترة بعد.</b></p>')+
    '<p><b>'+esc(m.name)+'</b> — رقم الانخراط: '+esc(m.n||'')+(m.zone?' — الجهة '+m.zone:'')+'<br>الفترة: '+lab(k)+'</p>'+
    tb(['التاريخ','العملية','التفاصيل','الكمية','الثمن','مدين','دائن','الصافي'],rows)+
    '<p><b>'+(net<0?'عليه للتعاونية':'الباقي للأداء')+': '+fmt(Math.abs(net))+' درهم</b></p>'+
    tb(['الناقل','المصلحة المالية'],[[esc(carrier)||'&nbsp;',vv?esc(vv.by)+' — '+esc(vv.d):'&nbsp;']]);
}
window.stmt=function(id){var m=S.members.find(function(x){return x.id==id});if(m)doPrint(stmtHTML(m,per||ck()))};
function stmtAll(k){
  var L=S.members.filter(function(m){return S.milk.some(function(e){return e.m==m.id&&inP(e.d,k)})||S.prods.some(function(p){return p.m==m.id&&inP(p.d,k)})}).sort(function(a,b){return (a.zone||9)-(b.zone||9)||(a.n||0)-(b.n||0)});
  if(!L.length)return say('ما كاين حتى تسجيل فهاد الفترة.');
  doPrint(L.map(function(m){return '<div class="pb">'+stmtHTML(m,k)+'</div>'}).join(''));
}

/* 4) المحاسبة: حذف العمليات */
accounts=function(){
  var h='<h2>المحاسبة</h2>';
  if(role!='admin')return h+'<div class="empty">هذا القسم مخصص للمسؤولين فقط.</div>';
  var i=0,o=0;S.tx.forEach(function(t){if(t.k=='in')i+=t.a;else o+=t.a});
  h+='<div class="card"><div class="mute">الرصيد</div><div class="big">'+fmt(i-o)+' <span style="font-size:18px">درهم</span></div><div class="row mute" style="margin-top:6px"><span>المداخيل <b class="in">'+fmt(i)+'</b></span><span>المصاريف <b class="out">'+fmt(o)+'</b></span></div></div>';
  h+='<div class="card"><label for="tk">النوع</label><select id="tk"><option value="in">مدخول</option><option value="out">مصروف</option></select><label for="tl">البيان</label><input id="tl"><label for="ta">المبلغ (درهم)</label><input id="ta" type="number" min="0" inputmode="decimal"><label for="td">التاريخ</label><input id="td" type="date" value="'+today+'"><button class="p" data-act="addT">حفظ العملية</button></div>';
  if(!S.tx.length)return h+'<div class="empty">لا توجد عمليات بعد.</div>';
  return h+S.tx.slice().sort(function(a,b){return b.d<a.d?-1:1}).slice(0,30).map(function(t){return '<div class="card row"><div>'+esc(t.t)+'<div class="mute">'+esc(t.d)+'</div></div><span class="'+t.k+'">'+(t.k=='in'?'+':'−')+fmt(t.a)+'</span>'+(seeAll()?'<button class="x" data-act="xdelT" data-i="'+S.tx.indexOf(t)+'">حذف</button>':'')+'</div>'}).join('');
};

/* 5) الحليب: المسؤول ما كيسجلش، وبحث عن العضو بدل اللائحة الطويلة */
var qv='',qm='';
function vm(){if(wk&&wk.kind=='milk'){var z=W().zone;return z?S.members.filter(function(m){return m.zone==z}):[]}return S.members}
function srchRes(){
  var q=qv.trim().toLowerCase();if(!q)return '';
  var rs=vm().filter(function(m){return String(m.name).toLowerCase().indexOf(q)>-1||String(m.n||'')==q}).slice(0,8);
  if(!rs.length)return '<div class="empty">ما لقيت حتى عضو.</div>';
  return rs.map(function(m){return '<div class="card row"><span>'+esc(m.n||'')+' — '+esc(m.name)+'</span><button class="x" data-act="xsel" data-id="'+m.id+'">عرض</button></div>'}).join('');
}
function memDetail(){
  var m=vm().find(function(x){return x.id==qm});if(!m)return '';
  var k=ck(),L=S.milk.filter(function(e){return e.m==m.id&&inP(e.d,k)}).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:(a.s=='pm'?-1:1)});
  return '<div class="card"><b>'+esc((m.n||'')+' '+m.name)+'</b><div class="mute">'+lab(k)+' — المجموع: '+fmt(sum(L,function(e){return e.l}))+' لتر</div></div>'+
    (L.length?L.map(function(e){return '<div class="card row"><div>'+esc(e.d)+'<div class="mute">'+(e.s=='pm'?'المساء':'الصباح')+'</div></div><b>'+fmt(e.l)+' لتر</b>'+(S.valid[ck(e.d)]?'':'<button class="x" data-act="delL" data-id="'+e.id+'">حذف</button>')+'</div>'}).join(''):'<div class="empty">ما تسجل حتى حليب فهاد الفترة.</div>');
}
var oMk=milk;
milk=function(){
  var h=oMk();
  if(role!='admin')return h;
  if(boss())h=h.replace(/<div class="card"><label for="lm">[\s\S]*?data-act="addL">تسجيل الحليب<\/button><\/div>/,'<div class="card mute">تسجيل الحليب كيدير غير الجامع. المسؤول كيتفرج وكيحذف الأخطاء.</div>');
  var cuts=['<h2>حسب العضو (15 يوم)</h2>','<h2>آخر التسجيلات</h2>','<div class="empty">لا توجد تسجيلات للحليب بعد.</div>'].map(function(x){return h.indexOf(x)}).filter(function(i){return i>=0});
  if(cuts.length)h=h.slice(0,Math.min.apply(null,cuts));
  if(!vm().length)return h;
  return h+'<h2>بحث عن عضو</h2><div class="card"><input id="qs" placeholder="الاسم أو رقم الانخراط" autocomplete="off" value="'+esc(qv)+'"></div><div id="qres">'+srchRes()+'</div>'+memDetail();
};
document.addEventListener('input',function(e){if(e.target.id=='qs'){qv=e.target.value;var r=document.getElementById('qres');if(r)r.innerHTML=srchRes()}});

/* 6) نسخة احتياطية */
function backup(){
  var nop=function(a){return a.map(function(x){var c=Object.assign({},x);delete c.pin;return c})};
  var d=clean({date:today,members:nop(S.members),workers:nop(S.workers),milk:S.milk,prods:S.prods,tx:S.tx,news:S.news,cat:S.cat,arch:S.arch,valid:S.valid,price:S.price,trans:S.trans});
  var b=new Blob([JSON.stringify(d)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download='qods-backup-'+today+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},5000);
}
var oMem=members;
members=function(){var h=oMem();return boss()?'<div class="card row"><span>نسخة احتياطية من كل المعلومات</span><button class="x" data-act="xbk">تنزيل</button></div>'+h:h};

/* 7) الأزرار الجديدة */
document.addEventListener('click',async function(e){
  var b=e.target.closest&&e.target.closest('button'),a=b&&b.dataset.act;
  if(['xsel','xval','xunv','xall','xbk','xdelT'].indexOf(a)<0)return;
  e.stopImmediatePropagation();
  if(a=='xsel'){qm=b.dataset.id;render();return}
  if(a=='xbk'){if(boss())backup();return}
  if(a=='xall'){if(seeAll())stmtAll(per||ck());return}
  if(a=='xdelT'){if(!seeAll())return;var t=S.tx[+b.dataset.i];if(!t||!await yes('حذف هذه العملية؟'))return;var i=S.tx.indexOf(t);if(i<0)return;S.tx.splice(i,1);save();render();return}
  if(a=='xval'){
    if(!seeAll())return;var k=per||ck();
    if(!S.price)return say('المسؤول خاصو يحدد ثمن اللتر أولا');
    if(!await yes(k>=ck()?'هاد الفترة مازال ما سالتش. واش متأكد بغيتي تصادق عليها وتقفلها؟':'المصادقة كتقفل الفترة: ما بقى يمكن لا تسجيل لا حذف. واش نكمل؟'))return;
    if(!S.arch[k])S.arch[k]={price:S.price,rows:S.members.map(function(m){return calc(m,k,S.price)})};
    S.valid[k]={by:wk?wk.name:'المسؤول',d:today};save();render();return;
  }
  if(a=='xunv'){
    if(!boss())return;var k2=per;
    if(!S.valid[k2]||!await yes('إلغاء المصادقة؟ غادي تتحل الفترة ويتعاود الحساب بالثمن الحالي.'))return;
    delete S.valid[k2];delete S.arch[k2];delete snap['arch_'+k2];if(window.AUTH)window.AUTH.del('coop','arch_'+k2);save();render();return;
  }
},true);

/* 8) اسم العامل، وبلا إنترنت */
var oR4=render;
render=function(){oR4();if(wk){var m=document.getElementById('main');if(m)m.insertAdjacentHTML('afterbegin','<div class="card row"><b>👤 '+esc(wk.name)+'</b><span class="mute">'+(KL[wk.kind]||'')+'</span></div>')}};
var bn=document.createElement('div');
bn.style.cssText='position:fixed;top:0;left:0;right:0;z-index:98;background:#A8362B;color:#fff;text-align:center;padding:6px 8px;font-size:14px;display:none';
bn.textContent='📴 ما كاين إنترنت. التسجيلات كتتحفظ فالتيليفون وغادي تتبعت مني ترجع الإنترنت.';
document.body.appendChild(bn);
function net(){bn.style.display=navigator.onLine?'none':'block'}
window.addEventListener('online',net);window.addEventListener('offline',net);net();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
render();
})();
