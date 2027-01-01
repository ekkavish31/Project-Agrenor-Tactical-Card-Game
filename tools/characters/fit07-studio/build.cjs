'use strict';
// Rebuild the offline editor without starting a server or changing the game.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const root = path.join(__dirname, '../../../assets/characters/source-hd/class-equipment/fit-07');
const studio = path.join(root, 'v27/studio');
const read = name => fs.readFileSync(path.join(studio, name));
const { names, order, jobs, anchors, collars, mapping } = JSON.parse(read('metadata.json'));
const output = path.resolve(process.argv[2] || 'Agrenor-Fit07-Studio-V27.html');

async function build() {
  const pics = {}, motion = {}, masks = {}, parts = {};
  for (const [i, name] of names.entries()) {
    const pack = JSON.parse(read(name + '.json'));
    parts[i] = pack.masks;
    Object.assign(motion, pack.motion);
  }
  for (const [key, { hd }] of Object.entries(mapping)) {
    const [who, job] = key.split('-');
    const { data, info } = await sharp(path.join(root, hd)).trim({ threshold: 1 })
      .webp({ quality: 88, alphaQuality: 94, effort: 3, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });
    pics[key] = [-info.trimOffsetLeft || 0, -info.trimOffsetTop || 0,
      info.width, info.height, data.toString('base64')];
    if (+job) {
      masks[key] = parts[who][key];
      assert(masks[key], 'Missing selection map ' + key);
    }
  }
  assert.equal(Object.keys(pics).length, 168);
  assert.equal(Object.keys(masks).length, 144);
  assert.equal(Object.values(motion).flat().length, 646);
  let html = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  for (const weight of [400, 700]) {
    html = html.replace('##' + weight + '##', () => read(weight + '.woff2').toString('base64'));
  }
  const data = { jobs, order, names, pics, motion, anchors, masks, collars };
  html = html.replace('##DATA##', () => JSON.stringify(data))
    .replace('##JS##', () => fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'));
  fs.writeFileSync(output, html, { flag: 'wx' });
  console.log('Created', output, fs.statSync(output).size, 'bytes');
}
build().catch(err => { console.error(err); process.exitCode = 1 });
