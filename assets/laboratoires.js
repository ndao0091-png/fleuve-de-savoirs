(()=> {
  const grid=document.getElementById("laboratory-grid");
  const filter=document.getElementById("laboratory-filter");
  const count=document.getElementById("laboratory-count");
  if(!grid)return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const subjectKind=(s,lessonTitle,partTitle)=>{
    const v=String(s||"").toLowerCase();
    if(v.includes("svt")||v.includes("vie et de la terre"))return "svt";
    const topic=(String(lessonTitle||"")+" "+String(partTitle||"")).toLowerCase();
    if(v.includes("svt")||v.includes("vie et de la terre"))return "svt";
    if(v.includes("chimie")||/acido|basique|colorim|réaction chimique|reaction chimique|solution|ph|neutralisation/.test(topic))return "chimie";
    if(v.includes("physique"))return "physique";
    return "";
  };
  const icon=k=>k==="svt"?"🧬":k==="chimie"?"⚗️":"⚛️";
  let items=[];
  function render(){
    const selected=filter.value;
    const rows=items.filter(x=>selected==="all"||x.kind===selected);
    count.textContent=rows.length+" laboratoire(s) disponible(s)";
    grid.innerHTML=rows.length?rows.map(x=>{
      const url="ressource.html?url="+encodeURIComponent(x.url)+"&titre="+encodeURIComponent(x.part)+"&type="+encodeURIComponent("Laboratoire virtuel")+"&retour="+encodeURIComponent("laboratoires.html");
      return '<article class="laboratory-card"><span class="lab-icon">'+icon(x.kind)+'</span><span class="lab-status">'+esc(x.subject)+'</span><h2>'+esc(x.part)+'</h2><p><strong>Leçon :</strong> '+esc(x.lesson)+'</p><p><strong>Niveau :</strong> '+esc(x.level||"Non précisé")+'</p><a class="btn btn-primary" href="'+url+'" style="display:inline-flex;text-decoration:none;margin-top:8px">Ouvrir le laboratoire ↗</a></article>';
    }).join(""):'<div class="empty-state"><h3>Aucun laboratoire publié dans cette discipline</h3><p>Cet espace est en développement. Les contenus seront ajoutés progressivement. Les animations déjà intégrées aux leçons restent accessibles depuis leurs leçons d’origine.</p></div>';
  }
  if(filter)filter.addEventListener("change",render);
  document.querySelectorAll("[data-lab-filter]").forEach(card=>{
    card.addEventListener("click",()=>{
      filter.value=card.dataset.labFilter;
      render();
      const target=document.getElementById("laboratory-grid");
      if(target)target.scrollIntoView({behavior:"smooth",block:"start"});
    });
  });
  fetch("data/lessons.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("Données indisponibles");return r.json();}).then(lessons=>{
    const seen=new Set();
    (Array.isArray(lessons)?lessons:[]).filter(x=>x&&x.published!==false).forEach(lesson=>{
      const kind=subjectKind(lesson.subject||lesson.sujet,lesson.title||lesson.titre,"");
      (lesson.parts||lesson.parties||[]).forEach(part=>{
        const explicitKind=String(part.lab_subject||"").toLowerCase();
        const detectedKind=["svt","chimie","physique","technologie","efs"].includes(explicitKind)?explicitKind:subjectKind(lesson.subject||lesson.sujet,lesson.title||lesson.titre,part.title||part.titre||"");
        if(!detectedKind)return;
        const url=String(part.animation||"").trim();
        if(!url)return;
        const key=url;
        if(seen.has(key))return;
        seen.add(key);
        items.push({kind:detectedKind,subject:({svt:"SVT",chimie:"Chimie",physique:"Physique",technologie:"Technologie",efs:"Économie familiale et sociale"})[detectedKind],level:lesson.level||lesson.niveau||"",lesson:lesson.title||lesson.titre||"Leçon",part:part.title||part.titre||"Laboratoire virtuel",url});
      });
    });
    render();
  }).catch(()=>{grid.innerHTML='<div class="empty-state"><h3>Bibliothèque momentanément indisponible</h3><p>Réessaie dans quelques instants.</p></div>';});
})();