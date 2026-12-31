const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'content', 'lessons');
const dataDir = path.join(root, 'data');
const out = path.join(dataDir, 'lessons.json');
const lessonDir = path.join(root, 'lecons');
const baseUrl = 'https://fleuve-de-savoirs.netlify.app';
if (!fs.existsSync(dir)) { console.error('Dossier des leçons introuvable :', dir); process.exit(1); }
const list = value => Array.isArray(value) ? value : value ? [value] : [];
const esc = value => String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;').replace(/'/g, '&#39;');
const href = value => { const raw = String(value || ''); return esc(encodeURI(raw.startsWith('/') ? '..' + raw : raw)); };
const files = fs.readdirSync(dir).filter(file => file.endsWith('.json')).sort();
const published = [];
const lessons = files.map(file => {
 const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
 const slug = path.basename(file, '.json');
 const lesson = { slug, level: raw.level || raw.niveau || '', subject: raw.subject || raw.sujet || '', ordre: Number(raw.ordre) || 9999, title: raw.title || raw.titre || '', intro: raw.intro || '', summary: raw.summary || raw.resume || raw['résumé'] || '', parts: list(raw.parts || raw.parties).map(p => ({ title: p.title || p.titre || '', body: p.body || p.texte || '', animation: p.animation || '', pdf: p.pdf || '', lab_subject: p.lab_subject || '' })), exercises: list(raw.exercises || raw.exercices).map(e => typeof e === 'string' ? { file: e, title: 'Exercice interactif' } : e), documents: list(raw.documents).map(d => typeof d === 'string' ? d : (d.file || d.path || '')).filter(Boolean), videos: list(raw.videos), video_urls: list(raw.video_urls || raw.liens_videos || raw.liens_videos_youtube), published: raw.published !== false };
 if (lesson.published && lesson.title && lesson.level && lesson.subject) published.push(lesson);
 return lesson;
});
lessons.sort((a,b) => a.level.localeCompare(b.level,'fr') || a.subject.localeCompare(b.subject,'fr') || a.ordre-b.ordre);
fs.mkdirSync(dataDir,{recursive:true}); fs.mkdirSync(lessonDir,{recursive:true});
fs.writeFileSync(out,JSON.stringify(lessons,null,2),'utf8');
function paragraphs(value) { return String(value || '').split(/\n+/).map(s=>s.trim()).filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join('\n'); }
for (const x of published) {
 const canonical = baseUrl+'/lecons/'+encodeURIComponent(x.slug)+'.html';
 const desc = (x.intro || x.summary || x.parts.map(p=>p.body).join(' ')).replace(/\s+/g,' ').slice(0,300);
 const sections = x.parts.map((p,i)=>'<section class="course-part"><div class="part-heading"><span class="part-number">'+String(i+1).padStart(2,'0')+'</span><h2>'+esc(p.title || 'Partie du cours')+'</h2></div><div class="part-body">'+paragraphs(p.body)+'</div>'+(p.animation?'<div class="lesson-animation"><div class="lesson-animation-toolbar"><strong>Animation interactive</strong><button class="btn btn-primary lesson-animation-fullscreen" type="button" aria-label="Ouvrir en plein écran" title="Ouvrir en plein écran">⛶ Plein écran</button></div><iframe class="lesson-animation-frame" src="'+href(p.animation)+'" title="Animation : '+esc(p.title || x.title)+'" loading="lazy" allow="fullscreen; autoplay" allowfullscreen></iframe></div>':'')+'<div class="button-row">'+(p.pdf?'<a class="btn" href="'+href(p.pdf)+'">▤ Consulter le PDF</a>':'')+'</div></section>').join('\\n');
 const exerciseLinks=x.exercises.map(e=>{const f=typeof e==='string'?e:(e.file||e.path||'');const label=typeof e==='string'?'Exercice interactif':(e.title||'Exercice interactif');return f?'<a class="resource-tile" href="'+href(f)+'"><b>✓ '+esc(label)+'</b><small>Ouvrir l’activité →</small></a>':'';}).join('\n');
 const docs=x.documents.map(f=>'<a class="resource-tile" href="'+href(f)+'">▤ Consulter le document</a>').join('\n');
 const vids=x.video_urls.map(u=>'<a class="resource-tile" href="'+esc(u)+'" target="_blank" rel="noopener">▶ Regarder la vidéo</a>').join('\n');
 const levelUrl='../niveau.html?niveau='+encodeURIComponent(x.level); const subjectUrl='../matiere.html?niveau='+encodeURIComponent(x.level)+'&amp;matiere='+encodeURIComponent(x.subject);
 const html='<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(x.title)+' | '+esc(x.level)+' | Fleuve de Savoirs</title><meta name="description" content="'+esc(desc)+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:title" content="'+esc(x.title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="../assets/style.css"><link rel="icon" href="../assets/favicon.svg"></head><body><header class="site-header"><a class="brand" href="../index.html"><span class="brand-mark">FS</span><span>FLEUVE <b>DE SAVOIRS</b><small>APPRENDRE · COMPRENDRE · RÉUSSIR</small></span></a><button class="menu-toggle" aria-label="Ouvrir le menu" aria-expanded="false">☰</button><nav class="nav"><a href="../index.html">Accueil</a><a href="'+levelUrl+'">'+esc(x.level)+'</a><a href="../divertissement.html">Divertissement</a><a href="../a-propos.html">À propos</a></nav></header><main class="page-main"><div class="breadcrumb"><a href="../index.html">Accueil</a> / <a href="'+levelUrl+'">'+esc(x.level)+'</a> / <a href="'+subjectUrl+'">'+esc(x.subject)+'</a> / <span>'+esc(x.title)+'</span></div><article class="article section-wrap"><span class="eyebrow green">COURS · '+esc(x.level.toUpperCase())+'</span><h1>'+esc(x.title)+'</h1>'+(x.intro?'<p class="article-intro">'+esc(x.intro)+'</p>':'')+(x.summary?'<div class="lesson-summary">'+esc(x.summary)+'</div>':'')+sections+(exerciseLinks?'<section class="resource-section"><span class="eyebrow green">S’ENTRAÎNER</span><h2>Exercices interactifs</h2><div class="resource-grid">'+exerciseLinks+'</div></section>':'')+(docs?'<section class="resource-section"><span class="eyebrow green">DOCUMENTATION</span><h2>Documents</h2><div class="resource-grid">'+docs+'</div></section>':'')+(vids?'<section class="resource-section"><span class="eyebrow green">APPRENDRE EN VIDÉO</span><h2>Vidéos pédagogiques</h2><div class="resource-grid">'+vids+'</div></section>':'')+'<div class="lesson-actions"><a class="btn btn-primary" href="'+subjectUrl+'">← Retour aux leçons</a></div></article></main><footer class="footer"><a class="brand footer-brand" href="../index.html"><span class="brand-mark">FS</span><span>FLEUVE <b>DE SAVOIRS</b><small>APPRENDRE · COMPRENDRE · RÉUSSIR</small></span></a><p>© Fleuve de Savoirs · Ressources pédagogiques</p></footer><script src="../assets/app.js" defer></script></body></html>';
 fs.writeFileSync(path.join(lessonDir,x.slug+'.html'),html,'utf8');
}
const staticUrls=['/','/divertissement.html','/a-propos.html','/contact.html','/confidentialite.html','/conditions-utilisation.html'];
const urls=staticUrls.concat(published.map(x=>'/lecons/'+encodeURIComponent(x.slug)+'.html'));
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+baseUrl+u+'</loc></url>').join('\n')+'\n</urlset>\n';
fs.writeFileSync(path.join(root,'sitemap.xml'),sitemap,'utf8');
console.log(lessons.length+' leçon(s) chargée(s), '+published.length+' page(s) HTML indexable(s) générée(s), '+urls.length+' URL(s) dans le sitemap.');