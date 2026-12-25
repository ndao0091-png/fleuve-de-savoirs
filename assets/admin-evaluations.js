(()=>{"use strict";
const $=id=>document.getElementById(id),ADMIN="ndao0091@gmail.com";let token="",refreshToken="",items=[],editing=null;
const fields=[["k1","eval-k1-file","eval-k1-current"],["k2","eval-k2-file","eval-k2-current"],["m1","eval-m1-file","eval-m1-current"],["m2","eval-m2-file","eval-m2-current"]];
function say(id,msg){$(id).textContent=msg;}
async function refresh(){if(!refreshToken)return false;const body=new URLSearchParams({grant_type:"refresh_token",refresh_token:refreshToken});const r=await fetch("/.netlify/identity/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});const d=await r.json().catch(()=>({}));if(!r.ok||!d.access_token)return false;token=d.access_token;refreshToken=d.refresh_token||refreshToken;return true;}
async function api(url,options={}){const send=()=>fetch(url,{...options,headers:{authorization:"Bearer "+token,...(options.body instanceof FormData?{}:{"content-type":"application/json"}),...(options.headers||{})}});let r=await send();if(r.status===401&&await refresh())r=await send();const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Erreur serveur ("+r.status+")");return d;}
async function upload(file){const fd=new FormData();fd.append("file",file);const d=await api("/api/uploads",{method:"POST",body:fd});return d.path;}
function points(id){const n=Number($(id).value);if(!Number.isFinite(n)||n<0)return NaN;return n;}
function reset(){editing=null;$("eval-form").reset();$("eval-duration").value=60;$("eval-form-title").textContent="Créer une évaluation";$("eval-save").textContent="Enregistrer l'évaluation";$("eval-exam-file").required=true;$("eval-exam-current").textContent="Aucun fichier importé";}
async function load(){say("eval-status","Chargement des évaluations…");const d=await api("/api/evaluations");items=d.evaluations||[];render();say("eval-status",items.length+" évaluation(s) enregistrée(s).");}
function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){const list=$("eval-list");list.innerHTML="";if(!items.length){list.textContent="Aucune évaluation pour le moment.";return;}items.forEach(x=>{const el=document.createElement("article");el.className="eval-item";const info=document.createElement("div");info.innerHTML="<strong>"+esc(x.title)+"</strong><small>"+esc(x.level)+" · "+esc(x.className)+" · "+Number(x.duration)+" min · "+(x.published?"Publiée":"Brouillon")+"</small>";const actions=document.createElement("div");actions.className="eval-actions";const edit=document.createElement("button");edit.className="btn btn-secondary";edit.textContent="Modifier";edit.onclick=()=>editItem(x);actions.append(edit);const results=document.createElement("button");results.className="btn btn-secondary";results.textContent="Résultats";results.onclick=()=>loadResults(x);actions.append(results);if(x.published){const share=document.createElement("button");share.className="btn btn-primary";share.textContent="Partager WhatsApp";share.onclick=()=>{const url=location.origin+"/passer-evaluation.html?id="+encodeURIComponent(x.id);const msg="Bonjour, voici le lien du devoir : "+x.title+"\n"+url;window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener");};actions.append(share);}el.append(info,actions);list.append(el);});}

async function loadResults(ev){
 const target=$("eval-results");target.textContent="Chargement des tentatives…";
 try{
  const d=await api("/api/evaluations?results="+encodeURIComponent(ev.id));const sessions=d.sessions||[];
  if(!sessions.length){target.textContent="Aucune tentative enregistrée pour cette évaluation.";return;}
  target.innerHTML="";
  const hasGrade=s=>s.grade!==null&&s.grade!==undefined&&s.grade!==""&&Number.isFinite(Number(s.grade));
  const gradeOf=s=>Number(Number(s.grade).toFixed(2));
  const graded=sessions.filter(hasGrade);
  const average=graded.length?graded.reduce((sum,s)=>sum+gradeOf(s),0)/graded.length:0;
  const pass=graded.filter(s=>gradeOf(s)>=10).length;
  const summary=document.createElement("div");summary.className="eval-status";
  summary.textContent="Tentatives : "+sessions.length+" · Copies notées : "+graded.length+" · Moyenne : "+(graded.length?average.toFixed(2):"—")+"/20 · Réussite (≥10/20) : "+(graded.length?Math.round(pass/graded.length*100):0)+" %";
  target.append(summary);
  const exportBar=document.createElement("div");exportBar.className="eval-actions";exportBar.style.margin="12px 0";
  const csv=document.createElement("button");csv.type="button";csv.className="btn btn-secondary";csv.textContent="Exporter Excel (CSV)";
  csv.onclick=()=>{const rows=[["Nom","Prénom","Classe","Établissement","Début","Statut","Sorties","Maîtrise /5","Méthodologie /15","Note /20"],...sessions.map(s=>[s.lastName,s.firstName,s.className,s.establishment,new Date(s.startedAt).toLocaleString("fr-FR"),s.status,(s.incidents||[]).length,s.scores?Number(s.scores.k1||0)+Number(s.scores.k2||0):"",s.scores?Number(s.scores.m1||0)+Number(s.scores.m2||0):"",hasGrade(s)?gradeOf(s):""] )];const csvText="\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(";")).join("\r\n");const blob=new Blob([csvText],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="resultats-"+ev.id+".csv";a.click();URL.revokeObjectURL(url);};
  const pdf=document.createElement("button");pdf.type="button";pdf.className="btn btn-secondary";pdf.textContent="Imprimer / PDF";pdf.onclick=()=>{const w=window.open("","_blank");if(!w)return;const body=sessions.map(s=>"<tr><td>"+esc(s.lastName)+" "+esc(s.firstName)+"</td><td>"+esc(s.className)+"</td><td>"+esc(s.status)+"</td><td>"+(hasGrade(s)?gradeOf(s)+"/20":"Note non disponible")+"</td></tr>").join("");w.document.write("<!doctype html><html lang='fr'><meta charset='utf-8'><title>Résultats</title><style>body{font:14px Arial;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #bbb;padding:8px;text-align:left}h1{font-size:20px}</style><h1>"+esc(ev.title)+" — Relevé des résultats</h1><p>"+summary.textContent+"</p><table><thead><tr><th>Élève</th><th>Classe</th><th>Statut</th><th>Note</th></tr></thead><tbody>"+body+"</tbody></table><script>window.onload=()=>window.print()<\\/script></html>");w.document.close();};
  exportBar.append(csv,pdf);target.append(exportBar);
  sessions.forEach(s=>{
   const card=document.createElement("article");card.className="eval-item";
   const info=document.createElement("div");const when=new Date(s.startedAt).toLocaleString("fr-FR");
   info.innerHTML="<strong>"+esc(s.lastName)+" "+esc(s.firstName)+"</strong><small>"+esc(s.className)+" · "+esc(s.establishment)+" · "+when+" · "+esc(s.status)+"</small><small>Sorties : "+(s.incidents||[]).length+" · Note : "+(Number.isFinite(s.grade)?s.grade+"/20":"À corriger")+"</small>";
   const controls=document.createElement("div");controls.className="eval-actions";
   const grade=document.createElement("button");grade.className="btn btn-primary";if(!ev.examFile&&!hasGrade(s)){grade.textContent="Corriger";grade.onclick=()=>openGrading(s,ev,target);controls.append(grade);}card.append(info,controls);target.append(card);
  });
 }catch(e){target.textContent=e.message;}
}
function openGrading(s,ev,target){
 target.innerHTML="";
 const box=document.createElement("article");box.className="eval-item";box.style.display="block";
 const heading=document.createElement("h3");heading.textContent="Correction : "+s.firstName+" "+s.lastName;box.append(heading);
 const answerTitle=document.createElement("h4");answerTitle.textContent="Réponses enregistrées";box.append(answerTitle);const answerView=document.createElement("pre");answerView.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;background:#f4f7f4;border-radius:10px;padding:12px;font-size:12px;max-height:320px;overflow:auto";answerView.textContent=JSON.stringify(s.answers||{},null,2);box.append(answerView);const form=document.createElement("form");form.className="eval-form";
 const titles=[["k1","Partie 1 · Exercice 1"],["k2","Partie 1 · Exercice 2"],["m1","Partie 2 · Exercice 1"],["m2","Partie 2 · Exercice 2"]];
 titles.forEach(([key,label])=>{const wrap=document.createElement("label");wrap.textContent=label+" — / "+ev.exercises[key].points;const input=document.createElement("input");input.type="number";input.min="0";input.max=String(ev.exercises[key].points);input.step="0.25";input.required=true;input.value=s.scores?.[key]??"0";input.id="score-"+key;wrap.append(input);form.append(wrap);});
 const note=document.createElement("p");note.className="eval-help";note.textContent="Les réponses enregistrées sont conservées côté serveur. Attribue les points après lecture des réponses dans le fichier de l’exercice.";form.append(note);
 const actions=document.createElement("div");actions.className="eval-actions";
 const save=document.createElement("button");save.type="submit";save.className="btn btn-primary";save.textContent="Enregistrer la note";
 const back=document.createElement("button");back.type="button";back.className="btn btn-secondary";back.textContent="Retour aux résultats";back.onclick=()=>loadResults(ev);
 actions.append(save,back);form.append(actions);form.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{const scores={};titles.forEach(([key])=>scores[key]=Number($("score-"+key).value));const d=await api("/api/evaluations",{method:"POST",body:JSON.stringify({action:"grade",sessionId:s.id,scores})});note.textContent="Note enregistrée : "+d.grade+"/20";await loadResults(ev);}catch(err){note.textContent=err.message;save.disabled=false;}};box.append(form);target.append(box);
}
function editItem(x){editing=x;$("eval-title").value=x.title;$("eval-subject").value=x.subject;$("eval-level").value=x.level;$("eval-class").value=x.className;$("eval-duration").value=x.duration;$("eval-deadline").value=x.deadline||"";$("eval-instructions").value=x.instructions||"";$("eval-published").checked=!!x.published;$("eval-exam-file").required=false;$("eval-exam-current").textContent=x.examFile?"Fichier actuel : "+x.examFile:"Ancienne évaluation (format précédent)";$("eval-form-title").textContent="Modifier l'évaluation";$("eval-save").textContent="Enregistrer les modifications";window.scrollTo({top:0,behavior:"smooth"});}
$("eval-login-form").onsubmit=async e=>{e.preventDefault();const b=$("eval-login-button");b.disabled=true;say("eval-login-message","Connexion…");try{const body=new URLSearchParams({grant_type:"password",username:$("eval-email").value.trim(),password:$("eval-password").value});const r=await fetch("/.netlify/identity/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});const d=await r.json().catch(()=>({}));if(!r.ok||!d.access_token)throw Error(d.msg||d.error_description||"Identifiants incorrects.");const p=await fetch("/.netlify/identity/user",{headers:{authorization:"Bearer "+d.access_token}});const user=await p.json().catch(()=>({}));if(!p.ok||String(user.email||"").toLowerCase()!==ADMIN)throw Error("Ce compte n'est pas autorisé.");token=d.access_token;refreshToken=d.refresh_token||"";$("eval-login").classList.add("eval-hidden");$("eval-dashboard").classList.remove("eval-hidden");$("eval-password").value="";await load();}catch(err){say("eval-login-message",err.message);}finally{b.disabled=false;}};
$("eval-save").addEventListener("click",()=>{say("eval-status","Clic détecté : préparation de l’enregistrement…");});
$("eval-form").onsubmit=async e=>{e.preventDefault();const b=$("eval-save");b.disabled=true;try{let examFile=editing?.examFile||"";const chosen=$("eval-exam-file").files[0];if(chosen){if(!/\.html?$/i.test(chosen.name))throw Error("Le fichier doit être au format HTML.");if(chosen.size>4*1024*1024)throw Error("Le fichier HTML ne doit pas dépasser 4 Mo.");say("eval-status","Import de "+chosen.name+"…");examFile=await upload(chosen);}if(!examFile)throw Error("Importe le fichier HTML complet du devoir.");const data={id:editing?.id,title:$("eval-title").value.trim(),subject:$("eval-subject").value,level:$("eval-level").value,className:$("eval-class").value.trim(),duration:Number($("eval-duration").value),deadline:$("eval-deadline").value||null,instructions:$("eval-instructions").value,examFile,published:$("eval-published").checked};if(!data.title||!data.className||data.duration<5||data.duration>240)throw Error("Vérifie le titre, la classe et la durée (5 à 240 minutes).");say("eval-status","Enregistrement…");await api("/api/evaluations",{method:editing?"PUT":"POST",body:JSON.stringify(data)});reset();await load();say("eval-status","Évaluation enregistrée.");}catch(err){say("eval-status",err.message);}finally{b.disabled=false;}};
$("eval-exam-file").addEventListener("change",e=>{
 const f=e.target.files&&e.target.files[0];
 $("eval-exam-current").textContent=f?"Fichier sélectionné : "+f.name+" ("+(f.size/1024/1024).toFixed(2)+" Mo)":"Aucun fichier sélectionné";
 say("eval-status",f?"Fichier prêt à être importé. Clique sur « Enregistrer l’évaluation ».":"Sélectionne le fichier HTML du devoir.");
});
$("eval-exam-file").addEventListener("change",e=>{
 const f=e.target.files&&e.target.files[0];
 $("eval-exam-current").textContent=f?"Fichier sélectionné : "+f.name+" ("+(f.size/1024/1024).toFixed(2)+" Mo)":"Aucun fichier importé";
 if(f&&!/\.html?$/i.test(f.name)) say("eval-status","Erreur : sélectionne un fichier .html ou .htm.");
 else if(f&&f.size>4*1024*1024) say("eval-status","Erreur : le fichier dépasse la limite de 4 Mo.");
 else if(f) say("eval-status","Fichier prêt à être importé. Clique sur « Enregistrer l’évaluation ».");
});
window.__fleuveSaveHandlerReady=true;
$("eval-new").onclick=()=>{reset();window.scrollTo({top:0,behavior:"smooth"});};$("eval-cancel").onclick=reset;$("eval-logout").onclick=()=>{token="";refreshToken="";location.reload();};reset();
})();