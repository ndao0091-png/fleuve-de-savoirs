
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'content', 'lessons');
const out = path.join(__dirname, '..', 'data', 'lessons.json');

if (!fs.existsSync(dir)) {
  console.error('Dossier des leçons introuvable :', dir);
  process.exit(1);
}

const list = value => Array.isArray(value) ? value : value ? [value] : [];

const lessons = fs.readdirSync(dir)
  .filter(file => file.endsWith('.json'))
  .map(file => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')))
  .map(raw => ({
    slug: raw.slug || '',
    level: raw.level || raw.niveau || '',
    subject: raw.subject || raw.sujet || '',
    ordre: Number(raw.ordre) || 9999,
    title: raw.title || raw.titre || '',
    intro: raw.intro || '',
    summary: raw.summary || raw.resume || raw['résumé'] || '',
    parts: list(raw.parts || raw.parties).map(p => ({
      title: p.title || p.titre || '',
      body: p.body || p.texte || '',
      animation: p.animation || '',
      pdf: p.pdf || ''
    })),
    exercises: list(raw.exercises || raw.exercices).map(e =>
      typeof e === 'string' ? { file: e } : e
    ),
    documents: list(raw.documents).map(d =>
      typeof d === 'string' ? d : (d.file || d.path || '')
    ).filter(Boolean),
    videos: list(raw.videos),
    video_urls: list(raw.video_urls || raw.liens_videos || raw.liens_videos_youtube),
    published: raw.published !== false
  }));
lessons.sort((a, b) =>
  (Number(a.ordre) || 9999) - (Number(b.ordre) || 9999)
);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(lessons, null, 2), 'utf8');

console.log(`${lessons.length} leçon(s) chargée(s).`);
