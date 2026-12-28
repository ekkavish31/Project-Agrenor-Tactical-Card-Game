/* Run with node tools/test-road-art.cjs from the game checkout. */
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const read = name => fs.readFileSync(__dirname + '/../js/' + name + '.js', 'utf8');
const m = require('../data/asset-manifest.json');
class Image {
  set src(value) { this.url = value; this.complete = true; this.naturalWidth = 384; this.naturalHeight = 384 }
}
const c = vm.createContext({ Image, ASSET_MANIFEST: m, console });
c.window = c;
for (const name of ['char-size', 'village-life', 'villager-draw', 'road-encounters']) vm.runInContext(read(name), c);
const A = c.RoadEncounters;
const fresh = () => ({ day: 8, food: 2, potions: 2, gold: 10, fatigue: 9, cleared: {} });
const file = p => { assert(m.assets.some(a => a.file === p), p); assert(fs.existsSync(__dirname + '/../' + p), p) };
const world = read('world-map');
vm.runInContext('const S = {fatigue:0};' + world.slice(world.indexOf('  const reactions ='), world.indexOf('  let talkB =')), c);
for (const [key, beats] of Object.entries({
  kier:['win','low'], bram:['fight','tired'], luna:['night','hungry'], mil:['camp','fight'], sigrid:['fight','low'],
  ren:['fight','tired'], nadia:['fight','hungry'], orla:['win','hungry'], olwen:['night','tired'], berg:['win','low']
})) {
  for (const [i, beat] of beats.entries()) {
    const im = c.reaction({ key, hp: beat === 'low' ? 1 : 10, max:10 }, beat);
    assert.equal(im.url, 'assets/characters/reactions/' + key + '-' + i + '.webp'); file(im.url);
  }
}
for (const [id, workplace] of Object.entries({may:'market', hilda:'npc13', ella:'market', tess:'market', lin:'square', mira:'square'})) {
  const look = c.VillageLife.P[id].look;
  const pose = (time, more) => {
    const opt = { face:'SW', workplace, ...more }, drawn = [];
    const g = new Proxy({}, { get: (_, k) => k === 'drawImage' ? im => drawn.push(im.url) : () => {} });
    c.VillagerDraw(g, look, 0, 0, time, opt);
    return drawn[0];
  };
  const paths = new Set();
  for (let t=0; t<5000; t+=250) paths.add(pose(t));
  assert.equal(paths.size, 2);
  for (const url of paths) { assert(url.includes('/routines/'+id+'-')); file(url) }
  assert.equal(pose(0), pose(0,{face:'SE'}));
  for (const opt of [{walking:true},{face:'NW'},{act:'sleep'},{workplace:'healer'}]) assert(!paths.has(pose(0,opt)));
}
(async()=>{
  const t = { c:2, r:4, biome:'forest' }, key = '2,4';
  const roll = (...xs) => () => xs.shift();
  const seen = new Set();
  for (const biome of ['forest','grass','hills']) for (const choice of [0,.9]) seen.add(A.pick(fresh(),{...t,biome},key,1,roll(0,choice)));
  assert.deepEqual(seen,new Set(['ambush','lost-camp','treasure','traveler']));
  for (const x of [{poi:{}},{enc:{}},{biome:'snow'}]) assert.equal(A.pick(fresh(),{...t,...x},key,1,roll(0,0)),null);
  for(const [id, options] of Object.entries({
    ambush:[{food:4},{radius:3}], 'lost-camp':[{fatigue:0},{radius:3}],
    treasure:[{gold:28},{potions:3}], traveler:[{food:1,radius:4},{potions:1,gold:30}]
  })) for (const choice of ['0','1','leave']) {
    const s=fresh(), wanted={...fresh(), ...options[choice], cleared:{[key]:true},roadStopDay:8};
    const result=await A.visit(id,s,t,key,'S',async (title,o)=>{
      assert.equal(o.who,'S'); assert.equal(o.bg,'assets/scenes/roads/'+id+'.webp');file(o.bg);
      assert(!o.options.find(a=>a.value===choice).disabled);return choice;
    },(x,y,n)=>{assert.deepEqual([x,y],[2,4]);s.radius=n});
    assert(result);assert.deepEqual(s,wanted);
    const saved=JSON.parse(JSON.stringify(s));
    assert.equal(A.pick(saved,t,'3,4',1,roll(0,0)),null);
    saved.day++;assert.equal(A.pick(saved,t,key,1,roll(0,0)),null);
    assert.equal(A.pick(saved,t,'3,4',1,roll(0,0)),'lost-camp');
  }
  const empty={...fresh(),food:0,potions:0};
  assert.equal(await A.visit('traveler',empty,t,key,'B',async(_,o)=>{
    assert(o.options[0].disabled && o.options[1].disabled && !o.options[2].disabled);return '1'
  }),null);
  assert.equal(empty.gold,10);assert.deepEqual(empty.cleared,{});
  const s=fresh(), take=()=>A.visit('treasure',s,t,key,'B',async()=> '0');
  await Promise.all([take(),take()]);assert.equal(s.gold,28);
  console.log('PASS 20 reactions, 12 routine frames, 4 stops and 12 choices, resources, saves and replay protection');
})().catch(e=>{ console.error(e);process.exitCode=1 });
