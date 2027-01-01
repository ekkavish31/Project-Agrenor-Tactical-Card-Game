'use strict';
// Offline production only. Never modify the input sprites or the live runtime directory.
const assert = require('node:assert/strict');
const path = require('node:path');
const { root, output, W, H, jobs, chars, ne, parts, make, draw, asset, replaceHead, loadImage, fs, sharp } = require('./layers.cjs');
const front = require('./collars.cjs');
const grade = require('./grade.cjs');
const runtime = require('./runtime.cjs');
const sheet = require('./sheets.cjs');
const fit = JSON.parse(fs.readFileSync(root + 'Hood/fit.json', 'utf8'));
const directions = ['SW', 'NE'];
const raw = {width: W, height: H, channels: 4};
const read = file => sharp(file).ensureAlpha().raw().toBuffer();

async function checkLayer(file, width, height) {
  const meta = await sharp(root + file).metadata();
  assert(meta.hasAlpha && meta.width === width && meta.height === height, file);
}

// The fitted head is already shaded. The rim and wrap are independent authoring
// layers and must not be drawn over it again. Keep the original shoulder seam.
async function fitRogue(d, i) {
  const name = chars[i], view = d + '/' + name;
  const [left, top, width, height] = fit.placements[d][i];
  const bottom = fit.crown[d + name].lockY;
  assert(left >= 0 && left + width <= W && top >= 0 && bottom > top && bottom <= top + height && top + height <= H);
  const file = 'Heads/' + view + '.png';
  await checkLayer(file, width, height);
  if (d === 'SW') {
    for (const part of ['Rim', 'Wrap']) await checkLayer('Layers/' + part + '/' + name + '.png', width, height);
  }
  const head = await read(root + file);
  const base = await read(root + view + '/Rogue.png');
  for (let y = top; y < bottom; y++) {
    const p = y * W * 4, q = (y - top) * width * 4;
    base.fill(0, p, p + W * 4);
    head.copy(base, p + left * 4, q, q + width * 4);
  }
  await sharp(base, { raw }).png().toFile(output + view + '/Rogue.png');
}

async function fitKier() {
  const file = root + 'Inputs/Own-Clothes.png', own = await loadImage(file);
  const base = await loadImage(root + 'Inputs/Warrior.png');
  const canvas = make(), x = canvas.getContext('2d');
  x.drawImage(base, 0, 0);
  replaceHead(x, base, own, 'NE', 2, 2);
  draw(x, asset.fn, 441, 568, 275, 99, 3, 6);
  const pixels = Buffer.from(x.getImageData(0, 0, W, H).data.buffer);
  const target = output + 'NE/Kier/Warrior.png';
  await grade(pixels, own, file, target, 'NE', 2, 2, ne[2]);
  const corrected = await read(target), body = await read(root + 'NE/Kier/Warrior.png');
  for (let y = 541; y < 688; y++) {
    const p = (y * W + 391) * 4;
    corrected.copy(body, p, p, p + 384 * 4);
  }
  await sharp(body, { raw }).png().toFile(target);
}

async function build() {
  assert.deepEqual(fit.characters, chars);
  assert.deepEqual(fit.canvas, [W, H]);
  assert(!fs.existsSync(output) || !fs.readdirSync(output).length, 'Choose an empty output folder');
  await parts();
  for (const key of ['SW', 'SW-Rim', 'NE', 'Wrap']) await loadImage(root + 'Hood/' + key + '.png');
  for (const d of directions) for (const [i, name] of chars.entries()) {
    const dir = d + '/' + name + '/';
    fs.mkdirSync(output + dir, {recursive: true});
    for (const job of jobs.slice(1)) {
      await checkLayer(dir + job + '.png', W, H);
      if (d === 'NE' && job !== 'Rogue') fs.copyFileSync(root + dir + job + '.png', output + dir + job + '.png');
    }
    await fitRogue(d, i);
  }
  await front();
  await fitKier();
  let count = 0;
  for (const d of directions) for (const n of chars) for (const job of jobs.slice(1)) {
    const f = [d, n, job + '.png'].join('/');
    const expected = await read(root + f), actual = await read(output + f);
    if (!actual.equals(expected)) {
      console.error('Pixel differences:', f);
    } else count++;
  }
  console.log('Approved HD matches', count, '/ 96');
  const files = await runtime();
  assert.equal(files.length, 96);
  const game = path.resolve(__dirname, '../../../assets');
  // Compare replaced SW outfits to their V24 baseline, not the newer live files.
  const archived = require('./v24-runtime-hashes.json');
  const same = files.filter(f => {
    const rel = path.relative(output, f).split(path.sep).join('/');
    const data = fs.readFileSync(f);
    if (archived[rel]) return require('node:crypto').createHash('sha256').update(data).digest('hex') === archived[rel];
    return data.equals(fs.readFileSync(path.join(game, rel)));
  });
  console.log('Byte-identical WebPs', same.length, '/ 96');
  for (const d of directions) await sheet(d);
  assert.equal(count, 96);
  assert.equal(same.length, 96);
}
build().catch(e => { console.error(e); process.exitCode = 1 });
