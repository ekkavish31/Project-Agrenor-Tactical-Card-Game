// node build.cjs → index.html (inlines data.json, paint.json and tex.json into src.html)
const fs = require('fs'), path = require('path'), D = __dirname;
const src = fs.readFileSync(path.join(D, 'src.html'), 'utf8');
const rd = f => fs.readFileSync(path.join(D, f), 'utf8');
fs.writeFileSync(path.join(D, 'index.html'), src.replace('/*DATA*/', () => rd('data.json')).replace('/*PAINT*/', () => rd('paint.json')).replace('/*TEX*/', () => rd('tex.json')));
