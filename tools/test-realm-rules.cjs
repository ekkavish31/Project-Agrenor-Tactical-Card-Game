/* v98.1308 · node tools/test-realm-rules.cjs — TODO §48.7 step 4: what the borders do on the world map (js/realm-rules.js + its hooks in js/world-map.js) */
const fs = require('fs'), path = require('path'), J = f => path.join(__dirname, '..', 'js', f); global.window = global; global.location = undefined;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const RR = require(J('realm-rules.js'));
/* crossing */
ok(RR.crossing('aldren', 'aldren') === null, 'no crossing inside one realm');
ok(RR.crossing('aldren', 'riverConf', { road: true }).toll === RR.TOLL.riverConf, 'a road into the federation passes a post and pays');
ok(RR.crossing('aldren', 'riverConf', { road: false }).toll === 0, 'off the road there is no post (no toll)');
ok(RR.crossing('riverConf', 'aldren', { road: true }).toll === 0 && RR.crossing('riverConf', 'aldren', { road: true }).kind === 'home', 'Talchor lets its own people through for free');
ok(RR.crossing('aldren', 'autoE', { road: true }).toll === 0, 'the autonomous foothills keep no posts (M7 · M14)');
ok(RR.crossing('aldren', null).kind === 'leave', 'leaving into unclaimed land');
{ const x = RR.crossing('aldren', 'frostmere', { road: true, war: 2 }); ok(x.ask && x.kind === 'enemy' && x.toll === RR.TOLL.frostmere, 'Nuleth at war asks first (and its road post asks a lot)') }
ok(!RR.crossing('aldren', 'frostmere', { road: true, war: 0 }).ask, 'no war (after the ending) → an ordinary border');
ok(RR.crossing('aldren', 'saltHaven', { road: true }).toll < RR.TOLL.frostmere, 'the trade city asks little');
/* danger */
ok(RR.danger({ realm: 'aldren', nearTown: 20, frontier: 10 }) < 1, 'safer near a town of the realm');
ok(RR.danger({ realm: 'aldren', nearTown: 200, frontier: 1 }) > 1, 'riskier on the frontier');
ok(RR.danger({ realm: null }) > RR.danger({ realm: 'aldren' }), 'unclaimed land is riskier than a kingdom');
ok(RR.danger({ realm: 'frostmere', war: 3 }) > RR.danger({ realm: 'frostmere', war: 0 }) && RR.danger({ realm: 'frostmere', war: 4 }) > RR.danger({ realm: 'frostmere', war: 2 }), 'Nuleth at war is riskier, more so as the war grows');
ok(RR.danger({ realm: 'aldren', front: 30, war: 4 }) > RR.danger({ realm: 'aldren', front: 30, war: 1 }), 'the war line heats up with the war');
/* foe */
ok(RR.foe({ realm: 'frostmere', war: 2, roll: .1 }, 'wolf') === 'nulethSoldier' && RR.foe({ realm: 'frostmere', war: 2, roll: .9 }, 'wolf') === 'wolf', 'inside Nuleth at war some ambushes are soldiers');
ok(RR.foe({ realm: 'aldren', front: 20, war: 3, roll: .2 }, 'wolf') === 'nulethSoldier' && RR.foe({ realm: 'aldren', front: 20, war: 1, roll: .2 }, 'wolf') === 'wolf', 'patrols at the front only once the war is loud (war ≥ 2)');
ok(RR.foe({ realm: 'aldren', front: 500, war: 4, roll: 0 }, 'bat') === 'bat', 'far from the war, beasts stay beasts');
/* the world: quest destinations are not inside the enemy kingdom */
require(J('world-norchorthal.js')); require(J('world-norchorthal-k2.js')); const WSc = require(J('world-scale.js')); const G = require(J('world-gen.js')); require(J('story-map-world.js')); const RM = require(J('realm-map.js'));
const w = G.generate(3), R = RM.realms(w, WSc.geo);
for (const d of w.dests) ok(R.get(d.c + ',' + d.r) !== 'frostmere', 'quest place ' + d.id + ' is not in Nuleth (' + R.get(d.c + ',' + d.r) + ')');
/* hooks */
const WM = fs.readFileSync(J('world-map.js'), 'utf8'), HT = fs.readFileSync(path.join(__dirname, '..', 'world-map.html'), 'utf8');
ok(/RealmRules\.crossing\(/.test(WM) && /RealmRules\.danger\(rc\)/.test(WM) && /RealmRules\.foe\(rc,/.test(WM) && /realm-rules\.js/.test(HT), 'world map uses the rules');
ok(/ไม่มีค่าผ่านด่าน/.test(WM) && /'ถอยกลับ'/.test(WM), 'no money → turned back · enemy land → can turn back');
ok(/nulethSoldier: \{ name: 'ทหารลาดตระเวนนูเลท'/.test(fs.readFileSync(J('town-battle.js'), 'utf8')), 'the Nuleth patrol foe exists in battle (not ทาลชอร์ royal soldiers)');
/* v98.1318 · สัตว์ทมิฬ: infected forms of existing beasts, more of them near the mine as the story's infection grows */
{ const TB = fs.readFileSync(J('town-battle.js'), 'utf8');
  for (const id of ['blightWolf', 'blightBat', 'blightApe']) {
    const definition = TB.split('\n').find(line => line.trimStart().startsWith(id + ':')) || '';
    const hasPair = ['', '-back'].every(suffix => fs.existsSync(path.join(__dirname, '..', 'assets', 'enemies', id + suffix + '.webp')));
    ok(definition.includes('ทมิฬ') && definition.includes("el: 'dark'") &&
      definition.includes("img: '" + id + "'") && !definition.includes('standIn: true') && hasPair,
    id + ' is a dark infected beast with its own front and back art');
  }
  ok(/function infAt\(t\)/.test(WM) && /Math\.floor\(km \/ \(150 \* KR\)\)/.test(WM) && /blightFoe\(t, /.test(WM), 'world map: infection by distance from Deepcairn picks blight beasts') }
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
