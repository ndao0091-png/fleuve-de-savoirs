const LEVELS=["Sixième","Cinquième","Quatrième","Troisième","Seconde","Première","Terminale"];
const SUBJECTS=["Sciences de la Vie et de la Terre (SVT)","Sciences physiques"];
const ICONS=["🌱","🔎","🔬","🧭","⚗️","📘","🎓"];
const $=s=>document.querySelector(s), P=new URLSearchParams(location.search), q=k=>P.get(k)||"", E=encodeURIComponent;
let lessons=[];
function initMenu(){const b=$(".menu-toggle"),n=$(".nav");if(b&&n)b.addEventListener("click",()=>{const o=n.classList.toggle("open");b.setAttribute("aria-expanded",String(o));});const y=$("#year");if(y)y.textContent=new Date().getFullYear();}
function home(){const g=$("#level-grid");if(!g)return;g.innerHTML=LEVELS.map((v,i)=>`<a class="level-card ${i===3?"featured":""}" href="matiere.html?niveau=${E(v)}&matiere=${E(SUBJECTS[0])}"><span class="level-number">0${i+1}</span><span class="level-icon">${ICONS[i]}</span><h3>${v}</h3><p>Accéder aux ressources de la classe</p><span class="card-arrow">Explorer →</span></a>`).join("");}
function level(){const g=$("#subjects");if(!g)return;const v=q("niveau")||"Troisième";$("#level-title").textContent=v;$("#crumb").textContent=v;document.title=v+" | Fleuve de Savoirs";const available=(v==="Quatrième"||v==="Troisième")?SUBJECTS:SUBJECTS.filter(s=>s===SUBJECTS[0]||lessons.some(x=>x.level===v&&x.subject===s));g.innerHTML=available.map(s=>`<a class="subject-card" href="matiere.html?niveau=${E(v)}&matiere=${E(s)}"><span class="subject-symbol">${s===SUBJECTS[0]?"🧬":"⚛️"}</span><h3>${s}</h3><p>Voir les cours et les activités</p><span class="card-arrow">Consulter →</span></a>`).join("")||'<div class="empty-state"><h3>Les matières arrivent bientôt.</h3><p>Les ressources de ce niveau sont en préparation.</p></div>';}
function subject(){const list=$("#lessons");if(!list)return;const v=q("niveau")||"Troisième",s=q("matiere")||SUBJECTS[0];$("#subject-title").textContent=s+" · "+v;$("#subject-crumb").textContent=s;$("#subject-subtitle").textContent="Cours et ressources pour la classe de "+v+".";$("#level-link").href="niveau.html?niveau="+E(v);$("#level-link").textContent=v;const rows=lessons.filter(x=>x.level===v&&x.subject===s).sort((a,b)=>(Number(a.ordre)||9999)-(Number(b.ordre)||9999));list.innerHTML=rows.length?rows.map((x,i)=>`<a class="lesson-row" href="lecons/${E(x.slug)}.html"><span class="lesson-index">${String(i+1).padStart(2,"0")}</span><span><b>${x.title||""}</b><small>${x.intro||x.summary||"Cours et ressources pédagogiques"}</small></span><strong>→</strong></a>`).join(""):'<div class="empty-state"><h3>Les leçons arrivent bientôt.</h3><p>Cette rubrique attend tes cours, animations, exercices, PDF et vidéos.</p></div>';}
function resourceURL(url,title,type,back){return "ressource.html?url="+E(url)+"&titre="+E(title)+"&type="+E(type)+"&retour="+E(back);}
function button(label,url,primary=false){return url?`<a class="resource-button ${primary?"primary":""}" href="${url}">${label} <span>↗</span></a>`:"";}
function formatArticle(text){
  const escapeHTML = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const inline = s => escapeHTML(s).replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\*(.*?)\*/g,"<em>$1</em>");
  return String(text || "").split("\n").map(line => {
    const s = line.trim();
    if (!s) return "";
    if (/^### /.test(s)) return `<h3>${inline(s.slice(4))}</h3>`;
    if (/^## /.test(s)) return `<h2>${inline(s.slice(3))}</h2>`;
    if (/^# /.test(s)) return `<h2>${inline(s.slice(2))}</h2>`;
    if (/^[-*] /.test(s)) return `<p>• ${inline(s.slice(2))}</p>`;
    if (/^\d+\. /.test(s)) return `<p>${inline(s)}</p>`;
    return `<p>${inline(s)}</p>`;
  }).join("");
}
function lesson(){if(!$("#lesson-title"))return;const x=lessons.find(a=>a.slug===q("slug"));if(!x){$("#lesson-title").textContent="Leçon introuvable";return;}document.title=x.title+" | Fleuve de Savoirs";$("#lesson-title").textContent=x.title;$("#lesson-intro").textContent=x.intro||"";$("#lesson-summary").textContent=x.summary||"";const back="matiere.html?niveau="+E(x.level)+"&matiere="+E(x.subject);$("#lesson-level-link").href="niveau.html?niveau="+E(x.level);$("#lesson-level-link").textContent=x.level;$("#lesson-subject-link").href=back;$("#lesson-subject-link").textContent=x.subject;$("#lesson-back").href=back;
$("#lesson-parts").innerHTML=(x.parts||[]).map((p,i)=>`<section class="course-part"><div class="part-heading"><span class="part-number">${String(i+1).padStart(2,"0")}</span><h2>${p.title||"Partie du cours"}</h2></div><div class="part-body">${formatArticle(p.body)}</div>${p.animation?`<div class="lesson-animation"><div class="lesson-animation-toolbar"><strong>Animation interactive</strong><button class="btn btn-primary lesson-animation-fullscreen" type="button" aria-label="Ouvrir en plein écran" title="Ouvrir en plein écran">⛶ Plein écran</button></div><iframe class="lesson-animation-frame" src="${p.animation}" title="Animation : ${p.title||x.title}" loading="lazy" allow="fullscreen; autoplay" allowfullscreen></iframe></div>`:""}<div class="button-row">${p.pdf?button("▤ Consulter le PDF",p.pdf):""}</div></section>`).join("");
let out="";if((x.exercises||[]).length)out+=`<section class="resource-section"><span class="eyebrow green">S’ENTRAÎNER</span><h2>Exercices interactifs</h2><div class="resource-grid">${x.exercises.map(e=>`<a class="resource-tile" href="${resourceURL(e.file,e.title||"Exercice","Exercice",back)}"><b>✓ ${e.title||"Exercice interactif"}</b><small>Ouvrir l’activité →</small></a>`).join("")}</div></section>`;
if((x.documents||[]).length)out+=`<section class="resource-section"><span class="eyebrow green">DOCUMENTATION</span><h2>Documents PDF</h2><div class="button-row">${x.documents.map(d=>button("▤ Consulter le PDF",d)).join("")}</div></section>`;
if((x.videos||[]).length||(x.video_urls||[]).length)out+=`<section class="resource-section"><span class="eyebrow green">APPRENDRE EN VIDÉO</span><h2>Vidéos pédagogiques</h2><div class="video-grid">${(x.videos||[]).map(v=>`<video controls preload="metadata" playsinline src="${v}"></video>`).join("")}${(x.video_urls||[]).map(u=>`<a class="resource-tile" href="${u}" target="_blank" rel="noopener">▶ Regarder la vidéo</a>`).join("")}</div></section>`;$("#lesson-resources").innerHTML=out;}
function initLessonAnimationFullscreen(){
 const update=()=>{
  document.querySelectorAll(".lesson-animation").forEach(box=>{
   const active=document.fullscreenElement===box||document.webkitFullscreenElement===box||box.classList.contains("is-fullscreen");
   const btn=box.querySelector(".lesson-animation-fullscreen");if(!btn)return;
   btn.textContent=active?"×":"⛶ Plein écran";
   btn.setAttribute("aria-label",active?"Quitter le plein écran":"Ouvrir en plein écran");
   btn.setAttribute("title",active?"Quitter le plein écran":"Ouvrir en plein écran");
   btn.classList.toggle("is-close",active);
  });
 };
 document.querySelectorAll(".lesson-animation-fullscreen").forEach(btn=>{
  if(btn.dataset.fullscreenReady)return;btn.dataset.fullscreenReady="1";
  btn.addEventListener("click",async()=>{
   const box=btn.closest(".lesson-animation");if(!box)return;
   const active=document.fullscreenElement===box||document.webkitFullscreenElement===box||box.classList.contains("is-fullscreen");
   try{
    if(active){
     if(document.exitFullscreen)await document.exitFullscreen();
     else if(document.webkitExitFullscreen)document.webkitExitFullscreen();
     box.classList.remove("is-fullscreen");
    }else if(box.requestFullscreen)await box.requestFullscreen();
    else if(box.webkitRequestFullscreen)box.webkitRequestFullscreen();
    else {box.classList.toggle("is-fullscreen");}
   }catch(e){alert("Impossible de modifier le mode plein écran dans ce navigateur.");}
   update();
  });
 });
 ["fullscreenchange","webkitfullscreenchange"].forEach(name=>document.addEventListener(name,update));
 update();
}
function resource(){const f=$("#resource-frame");if(!f)return;const url=q("url"),wrap=document.querySelector(".viewer-wrap"),btn=$("#fullscreen-button");$("#resource-title").textContent=q("titre")||"Ressource pédagogique";$("#viewer-type").textContent=q("type")||"Activité interactive";f.src=url;$("#resource-back").href=q("retour")||"index.html";if(btn){btn.textContent="⛶ Plein écran";btn.addEventListener("click",async()=>{try{const target=wrap||f;if(target.requestFullscreen)await target.requestFullscreen();else if(f.requestFullscreen)await f.requestFullscreen();else throw new Error("unsupported");}catch(e){alert("Le plein écran n’est pas disponible dans ce navigateur. Utilise la croix du navigateur pour quitter le plein écran.");}});}}

function renderHomePublications(){
 const grid=$("#home-publications");if(!grid)return;
 const available=lessons.filter(x=>x&&x.published!==false&&x.title&&x.slug);
 const score=x=>{
  const parts=Array.isArray(x.parts)?x.parts:[];
  return parts.filter(p=>p&&p.animation).length*5
   +(Array.isArray(x.exercises)?x.exercises.length:0)*4
   +(Array.isArray(x.videos)?x.videos.length:0)*3
   +(Array.isArray(x.video_urls)?x.video_urls.length:0)*3
   +(Array.isArray(x.documents)?x.documents.length:0)*2
   +parts.filter(p=>p&&String(p.body||"").trim()).length;
 };
 // Mettre en avant le quart des leçons les plus riches en ressources pédagogiques.
 const count=Math.ceil(available.length/4);
 const rows=available.map((x,i)=>({x,i,score:score(x)}))
  .sort((a,b)=>b.score-a.score||a.i-b.i)
  .slice(0,count).map(item=>item.x);
 if(!rows.length){grid.innerHTML='<p class="publication-empty">Les prochains cours seront bientôt présentés ici.</p>';return;}
 const iconForLesson=x=>{
  const text=String([x.title,x.intro,x.summary].filter(Boolean).join(" "))
   .normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase();
  // Les règles les plus précises passent avant les thèmes plus généraux.
  const rules=[
   [/rein|excretion urinaire|urinaire|appareil urinaire|nephron|filtration renale/,"🫘"],
   [/tectonique|plaque lithospherique|derive des continents|seisme|volcan|faille|collision des plaques/,"🌋"],
   [/etape buccale|buccal|digestion|bouche|salive|aliment|tube digestif/,"👄"],
   [/activite cardiaque|pression arterielle|cardiaque|coeur|cardio|circulation sanguine|rythme cardiaque/,"❤️"],
   [/muscle|musculaire|squelette|contraction|locomotion|mouvement/,"💪"],
   [/sang|sanguin|hematie|globule rouge|artere|veine|circulation|transfusion|groupe sanguin/,"🩸"],
   [/respiration|pulmonaire|poumon|ventilation|echange gazeux/,"🫁"],
   [/cerveau|encephale|nerveux|neurone|reflexe|synapse|moelle epiniere|stimulation/,"🧠"],
   [/cellule|cellulaire|bacterie|virus|microscope|mitose|chromosome/,"🔬"],
   [/reproduction|fecondation|embryon|appareil reproducteur|puberte/,"🧬"],
   [/plante|vegetal|photosynthese|fleur|germination|racine|feuille/,"🌱"],
   [/terre|roche|geologie|sol|paysage|erosion|metamorphisme/,"🌍"],
   [/ecosysteme|environnement|biodiversite|chaine alimentaire/,"🌿"],
   [/nutrition|alimentation|besoin de l'organisme|carence/,"🍎"],
   [/energie|electricite|circuit|mecanique|force|mouvement/,"⚡"],
   [/chimie|reaction chimique|atome|molecule|solution/,"⚗️"]
  ];
  const match=rules.find(([pattern])=>pattern.test(text));
  return match?match[1]:"📘";
 };
 grid.innerHTML=rows.map(x=>'<a class="publication-card" href="lecons/'+encodeURIComponent(x.slug)+'.html"><div class="publication-art" aria-hidden="true">'+iconForLesson(x)+'</div><div class="publication-body"><span class="publication-meta">'+String(x.subject||"Cours").replace(/</g,"&lt;").replace(/>/g,"&gt;")+' · '+String(x.level||"").replace(/</g,"&lt;").replace(/>/g,"&gt;")+'</span><h3>'+String(x.title).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")+'</h3></div></a>').join("");
}

async function start(){initMenu();home();try{const r=await fetch("data/lessons.json",{cache:"no-store"});if(r.ok)lessons=await r.json();}catch(e){console.error(e);}renderHomePublications();level();subject();lesson();initLessonAnimationFullscreen();resource();}
start();
