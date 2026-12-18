const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'content', 'lessons');
const out = path.join(__dirname, '..', 'data', 'lessons.json');

if (!fs.existsSync(dir)) {
  console.error('Dossier des leçons introuvable :', dir);
  process.exit(1);
}

const lessons = fs.readdirSync(dir)
  .filter(file => file.endsWith('.json'))
  .map(file => JSON.parse(
    fs.readFileSync(path.join(dir, file), 'utf8')
  ));

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(lessons, null, 2), 'utf8');

console.log(`${lessons.length} leçon(s) chargée(s).`);
