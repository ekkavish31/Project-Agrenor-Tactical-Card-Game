// Writes js/town3d/r18-models.js: the names of the models in assets/village-town/3d-r18. Run after publishing R18 models.
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const names = fs.readdirSync(path.join(ROOT, 'assets/village-town/3d-r18')).filter(f => f.endsWith('.glb.gz')).map(f => f.slice(0, -7)).sort();
fs.writeFileSync(path.join(ROOT, 'js/town3d/r18-models.js'), `// Models that have an R18 version (assets/village-town/3d-r18). Another town loads these from there and the rest from 3d/ (village-3d.html urlOf).
// Rewrite after publishing models: node tools/town/list-r18-models.cjs
export const R18_MODELS = new Set([${names.map(n => `'${n}'`).join(', ')}]);\n`);
console.log(names.length);
