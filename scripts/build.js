const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'content', 'lessons');
const out = path.join(__dirname, '..', 'data', 'lessons.json');
const lessons = fs.readdirSync(dir).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
  .filter(x => x.published !== false);
fs.writeFileSync(out, JSON.stringify(lessons, null, 2), 'utf8');
console.log(`Fleuve de Savoirs : ${lessons.length} leçon(s) publiée(s).`);
