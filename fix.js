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
