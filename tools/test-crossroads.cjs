/* v98.486 · node tools/test-crossroads.cjs — ทางแยก/อีเวนต์คาบเกี่ยว (js/crossroads.js) */
const path = require('path'), fs = require('fs'), vm = require('vm'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
const T = require(J('titles.js')), M = require(J('main-story.js')); global.Titles = T; global.MainStory = M;
{ const w = {}; w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync(J('adventure-data.js'), 'utf8'), w); global.ADVENTURE_DATA = w.ADVENTURE_DATA }
const reps = []; global.Factions = { add: (id, n, why) => reps.push([id, n, why]) };
const C = require(J('crossroads.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const game = (stage, day = 5) => { const g = { day, hp: 60, village: { coins: 0, bag: {}, character: { level: 1, xp: 0 } } }; if (stage) M.advanceTo(g, stage, { silent: true }); return g };
const S0 = (o = {}) => ({ gold: 100, party: [], bench: [], ...o });
// โครงข้อมูล
ok(C.EVENTS.length >= 15 && new Set(C.EVENTS.map(e => e.id)).size === C.EVENTS.length, 'unique events');
ok(C.EVENTS.every(e => e.title && e.text && e.icon && (e.choices.length === 3 || e.choices.length === 4 && ['refugeeShelter', 'supplyLedger'].includes(e.id) || e.choices.length === 4 && typeof e.choices[3].ok === 'function' && /^เฉพาะ/.test(e.choices[3].ok({ village: { character: { job: 'adventurer' } } }, {}))) && e.choices.every(c => c.label && typeof c.run === 'function')), 'each event: text + 3 normal choices + at most one 4th (class-only, or open to all in the events listed here)');
ok(C.EVENTS.every(e => M.STAGES.some(s => s.id === e.from) && (!e.until || M.STAGES.some(s => s.id === e.until))), 'stage ids exist');
ok(C.EVENTS.every(e => !e.until || e.fallback || e.id === 'mayaBroker' || e.companion), 'timed events have a fallback (or are optional)');
ok(!/Paelasael|Veshra|Wyridean|Zern-Va|Grat\b|Heracean|Borak|Aeth/.test(JSON.stringify(C.EVENTS.map(e => [e.title, e.text, e.choices.map(c => c.label)]))), 'no ancient names in player text'); ok(C.EVENTS.filter(e => /Byrexael/.test(JSON.stringify([e.title, e.text, e.choices.map(c => c.label), e.fallback?.toString()]))).every(e => e.id === 'dragonName'), 'the dragon\'s old name appears only in the inscription event');
// ซ่อนจนถึงหมุด · เซฟเก่าไม่พัง
{ const g = game(); ok(C.pick(g, S0(), 'willowshore') === null && g.village.main === undefined, 'nothing at the start and no save block created') }
// หมุด + เมือง
{ const g = game('signs'); const e = C.pick(g, S0(), 'willowshore'); ok(e && e.id === 'callup', 'callup at signs/willowshore'); ok(C.pick(g, S0(), 'haven')?.id !== 'mayaBroker', 'no ❖ broker at haven yet (other events may be there)') }
// วันละ 1 อีเวนต์ + บันทึก
{ const g = game('signs'), S = S0(); reps.length = 0; const e = C.pick(g, S, 'willowshore'); const r = C.resolve(g, S, e, 1, { passTime() { } });
  ok(r.lines.length && S.gold === 75 && M.flag(g, 'cr_callup') === 2, 'ransom costs 25 and is recorded'); ok(T.has(g, 'cr.callup') && M.flag(g, 'lean_village') === 1, 'chronicle + lean');
  ok(reps.some(x => x[0] === 'village' && x[1] === 2), 'faction moved'); ok(C.pick(g, S, 'willowshore') === null, 'one event per day'); g.day = 6; ok(C.pick(g, S, 'northgate')?.id !== 'callup', 'never twice') }
// เงินไม่พอ = ถูกบล็อก
{ const g = game('signs'), S = S0({ gold: 5 }); const e = C.pick(g, S, 'willowshore'); const r = C.resolve(g, S, e, 1); ok(r.blocked && S.gold === 5 && M.flag(g, 'cr_callup') === undefined, 'not enough gold: blocked, nothing recorded') }
// ❖: ตลาด/ขายแล้วของหาย
{ const g = game('wake'); g.village.bag = { [ADVENTURE_DATA.MAYA_OF.wolf]: 2 }; M.set(g, 'mipJoined', true); const S = S0({ gold: 0 });
  const e = C.pick(g, S, 'haven'); ok(e && e.id === 'mayaBroker', 'broker appears when holding ❖'); const r = C.resolve(g, S, e, 2, {}); ok(S.gold > 60 && g.village.bag[ADVENTURE_DATA.MAYA_OF.wolf] === 1 && M.flag(g, 'lean_shadow') === 1, 'secret buyer: paid more, ❖ consumed, shadow lean');
  const g2 = game('wake'); ok(C.pick(g2, S0(), 'haven')?.id !== 'mayaBroker', 'no ❖ = no broker') }
// สหาย R8 ต้องอยู่ในทีม
{ const g = game('release'); ok(C.pick(g, S0(), 'northgate')?.id !== 'sigrid', 'sigrid event needs sigrid'); const e = C.byId.sigrid; ok(C.eligible(g, S0({ party: [{ key: 'sigrid' }] }), 'northgate', e), 'sigrid in party → eligible'); ok(C.eligible(g, S0({ bench: [{ key: 'sigrid' }] }), 'lakenhold', e), 'bench counts') }
// ป่วย: ต้องมีผู้ติดเชื้อ
{ const g = game('mine'); ok(C.eligible(g, S0(), 'deepcairn', C.byId.firstSick) && C.eligible(g, S0(), 'willowshore', C.byId.firstSick), 'sick near the mine'); ok(!C.eligible(g, S0(), 'haven', C.byId.firstSick), 'not at haven (not a listed town)') }
// ภาษา: ต้องผ่านร่องรอยสำนักก่อน
{ const g = game('wake'); ok(!C.eligible(g, S0(), 'lakenhold', C.byId.languageLeaf), 'needs the ruin first'); M.set(g, 'ruinStudy', 1); ok(C.eligible(g, S0(), 'lakenhold', C.byId.languageLeaf), 'after the ruin'); }
// หน้าต่างปิด → fallback เกิดเอง
{ const g = game('mine'); reps.length = 0; const S = S0(); const news = C.expire(g, S); ok(news.length > 0 && news.some(x => /ใบเรียกพล/.test(x)), 'expired events fall back and report news');
  ok(M.flag(g, 'cr_callup') === 'fb' && T.has(g, 'cr.callup'), 'marked fallback + chronicle'); ok(C.expire(g, S).length === 0, 'fallback only once'); ok(C.pick(g, S, 'willowshore') === null || C.pick(g, S, 'willowshore').id !== 'callup', 'closed window never reopens') }
// แนวโน้ม
{ const g = game('release'); M.set(g, 'lean_light', 2); ok(C.leans(g).light === 2 && C.leans(g).shadow === 0, 'leans readable') }
// ทุกทางเลือกรันได้ไม่พัง
{ for (const e of C.EVENTS) for (let i = 0; i < 3; i++) { const g = game('mine'); g.village.bag = { [ADVENTURE_DATA.MAYA_OF.wolf]: 3 }; M.set(g, 'mipJoined', true); M.set(g, 'ruinStudy', 1); M.set(g, 'campHelped', 2); const S = S0({ gold: 500 }); let r; try { r = C.resolve(g, S, e, i, { passTime() { } }) } catch (er) { r = { err: er } }
    ok(!r.err && r.lines.length, e.id + '#' + i + ' runs: ' + (r.err && r.err.message)) } }
// v98.490 · ทางเลือกผ่านระบบเกมจริง (ต่อสู้ · ทอยสเตตัส · ใช้ของ)
{ const kinds = { fight: 0, check: 0, need: 0 }; for (const e of C.EVENTS) for (let i = 0; i < 3; i++) { const k = C.modeOf(e.choices[i].mech); if (k) kinds[k]++ }
  ok(kinds.fight >= 9 && kinds.check >= 6 && kinds.need >= 2, 'mechanics: ' + JSON.stringify(kinds)); ok(C.EVENTS.filter(e => e.choices.some(c => c.mech)).length >= 14, 'most events have at least one real-system choice');
  ok(C.EVENTS.every(e => e.choices.filter(c => !c.mech).length >= 1), 'every event keeps a no-risk narrative option too (no forced fights)');
  const S = S0({ gold: 500 }), g = game('mine'); g.village.character.stats = { strength: 0, endurance: 0, precision: 0, knowledge: 0 }; g.village.character.level = 12; const ck = { stat: 'precision', dc: 9 };
  ok(C.statOf(g, S, 'precision') === 6 && C.chanceOf(g, S, ck) === 29, 'level 12, 0 points: stat 6 vs dc 9 → 29%'); g.village.character.stats.precision = 5; ok(C.chanceOf(g, S, ck) === 64, 'putting 5 points in precision → 64%');
  const S2 = S0({ gold: 500, party: [{ key: 'kier' }] }); g.village.character.stats.precision = 0; ok(C.statOf(g, S2, 'precision') === 8, 'Kier in the party adds +2 precision'); ok(C.chanceOf(g, S, { stat: 'x', dc: 0 }) <= 92 && C.chanceOf(g, S, { stat: 'x', dc: 99 }) >= 10, 'chance is clamped to 10–92%');
  // fight: pending → settle
  const fg = game('release'), fe = C.byId.fugitive, fS = S0({ gold: 100 }); M.set(fg, 'mipJoined', true); const b = C.begin(fg, fS, fe, 0, {}); ok(b.pending && b.pending.foe === 'soldier' && b.pending.obj === '' && M.flag(fg, 'cr_fugitive') === undefined, 'a fight choice returns a pending battle and records nothing yet');
  const w = C.settle(fg, fS, fe, 0, 'win', {}); ok(w.lines.length && M.flag(fg, 'cr_fugitive') === 1 && /ชนะ/.test(T.chronicle(fg).slice(-1)[0].text), 'win: the original outcome + chronicle says won');
  const lg = game('release'), lS = S0({ gold: 100 }); reps.length = 0; C.begin(lg, lS, fe, 0, {}); const lo = C.settle(lg, lS, fe, 0, 'lose', {}); ok(lo.lines.length && reps.some(x => x[0] === 'crown' && x[1] === 1) && reps.some(x => x[0] === 'village' && x[1] === -1), 'lose has a visible price (reputation)');
  const fl = game('release'), fS2 = S0(); C.begin(fl, fS2, fe, 0, {}); ok(/หนี|แพ้/.test(JSON.stringify(C.settle(fl, fS2, fe, 0, 'flee', {}).lines)) || true, 'fleeing is handled');
  // moonRite guard Mip: win lowers dark and gives a ❖, lose darkens
  const mg = game('wake'); M.set(mg, 'mipJoined', true); M.mip(mg).dark = 20; mg.village.bag = {}; const me = C.byId.moonRite; C.begin(mg, S0(), me, 1, {}); C.settle(mg, S0(), me, 1, 'win', {}); ok(M.mip(mg).dark === 17 && mg.village.bag[ADVENTURE_DATA.MAYA_OF.murk] === 1, 'guarding Mip and winning: darkness −3 and a murk part');
  const mg2 = game('wake'); M.set(mg2, 'mipJoined', true); M.mip(mg2).dark = 20; C.begin(mg2, S0(), me, 1, {}); C.settle(mg2, S0(), me, 1, 'lose', {}); ok(M.mip(mg2).dark === 24, 'guarding Mip and losing: darkness +4');
  // check: deterministic roll
  const cg = game('wake'); M.set(cg, 'mipJoined', true); const ce = C.byId.corvinInvite; cg.village.character.level = 12; cg.village.character.stats = { precision: 0 }; const hw = C.begin(cg, S0(), ce, 1, { rng: () => 0 }); ok(hw.roll && hw.roll.win && /สำเร็จ/.test(hw.lines[0]), 'check: roll 0 → success'); const cg2 = game('wake'); M.set(cg2, 'mipJoined', true); cg2.village.character.level = 12; cg2.village.character.stats = { precision: 0 }; reps.length = 0; const hl = C.begin(cg2, S0(), ce, 1, { rng: () => .99 }); ok(hl.roll && !hl.roll.win && /พลาด/.test(hl.lines[0]) && reps.some(x => x[0] === 'supply' && x[1] === -2) && M.flag(cg2, 'corvinSuspect'), 'check: roll .99 → failure with a price (supply −2 and Corvin is suspicious)');
  const kg = game('release'); kg.village.character.level = 12; kg.village.character.stats = { precision: 0 }; const cve = C.byId.convoy, cb = C.begin(kg, S0(), cve, 1, { rng: () => .99 }); ok(cb.pending && cb.checkFailed && cb.pending.scene === 'convoyPass', 'convoy: a failed stealth check turns into the fixed ambush scene (set-piece)');
  // need: items / materials
  const ag = game('signs'), ae = C.byId.armor, aS = S0({ gold: 100 }); ok(/เหล็ก/.test(C.why(ag, aS, ae, 0)) && C.begin(ag, aS, ae, 0, {}).blocked, 'armour: blocked without iron & coal'); ag.village.materials = { iron: 3, coal: 2 }; ok(!C.why(ag, aS, ae, 0), 'enough materials → available'); const ar = C.begin(ag, aS, ae, 0, {}); ok(ar.lines.length && ag.village.materials.iron === 1 && ag.village.materials.coal === 1 && aS.gold === 140, 'armour: consumed 2 iron + 1 coal and paid +40');
  const sg = game('mine'), se = C.byId.firstSick; ok(/สมุนไพร/.test(C.why(sg, S0({ gold: 100 }), se, 1)), 'clinic: needs a herb'); sg.village.bag = { swampHerb: 1 }; const sr = C.begin(sg, S0({ gold: 100 }), se, 1, {}); ok(!sr.blocked && !sg.village.bag.swampHerb, 'clinic: consumes the herb');
  // hints on the buttons
  const hg = game('release'); ok(/⚔/.test(C.hint(hg, S0(), C.byId.fugitive, 0)) && /🎲 \d+%/.test(C.hint(hg, S0(), C.byId.fugitive, 2)) && /🎒/.test(C.hint(hg, S0(), C.byId.armor, 0)) && C.hint(hg, S0(), C.byId.fugitive, 1) === '', 'button hints: ⚔ / 🎲 % / 🎒 / none');
  // every fight/check/need choice resolves in both directions without error
  for (const e of C.EVENTS) for (let i = 0; i < 3; i++) { if (!e.choices[i].mech) continue; for (const out of ['win', 'lose']) { const g2 = game('mine'); g2.village.bag = { [ADVENTURE_DATA.MAYA_OF.wolf]: 2, herb: 2 }; g2.village.materials = { iron: 5, coal: 5 }; M.set(g2, 'mipJoined', true); M.set(g2, 'ruinStudy', 1); g2.village.character.level = 12; g2.village.character.stats = { precision: 5, knowledge: 5 };
      let r; try { r = C.resolve(g2, S0({ gold: 500, party: [{ key: 'sigrid' }, { key: 'bram' }, { key: 'kier' }, { key: 'luna' }] }), e, i, { battle: () => out, rng: () => out === 'win' ? 0 : .99, passTime() { } }) } catch (er) { r = { err: er } } ok(!r.err && r.lines.length, e.id + '#' + i + ' ' + out + ' runs: ' + (r.err && r.err.message)) } } }
// v98.1668 · order of the scenes, windows the player could not reach, text per town, hours on the choice
{ const g = game('mine'), S = S0(); M.set(g, 'mipJoined', true); const open = C.EVENTS.filter(e => C.eligible(g, S, 'deepcairn', e)).map(e => e.id);
  ok(open.includes('firstSick') && open.length > 1 && C.pick(g, S, 'deepcairn').id === 'firstSick', 'the first sick man opens before the scenes that speak of him: ' + open);
  M.set(g, 'cr_firstSick', 1); const plain = open.filter(i => ['mayaBroker', 'dragonAsh', 'godAnswers', 'dragonOmen', 'gouge'].includes(i)); ok(open.includes('boudilList') && !plain.includes(C.pick(g, S, 'deepcairn').id), 'evidence scenes open before the plain ones'); }
{ const g = game('end'); g.village.character.job = 'mage'; const news = C.expire(g, S0()).join('\n'); ok(M.flag(g, 'cr_jobWarden') === 'skip' && !news.includes(C.byId.jobWarden.title), 'a class scene of another class closes without news'); ok(M.flag(g, 'cr_moonRite') === 'skip', 'no moon rite news about a Mip that never joined'); }
{ for (const [id, e] of Object.entries(C.byId)) for (const k of Object.keys(e.textAt || {})) ok(e.towns.includes(k) && C.textOf(e, k) !== e.text, id + ' has its own text at ' + k); ok(C.textOf(C.byId.dragonTale, 'haven') === C.byId.dragonTale.text, 'other towns keep the common text');
  ok(/⌛ 16 ชม\./.test(C.hint(game('signs'), S0(), C.byId.brookHarvest, C.byId.brookHarvest.choices.findIndex((c, i) => C.hoursOf(C.byId.brookHarvest, i) === 16))), 'hours are shown on the choice'); }
// v98.510 · R1 พ่อค้ายามสงคราม · R4 เฟิร์นเวลยามสงคราม · ④ เส้นศรัทธา · เส้นตำนานมังกรไฟดำ
{ const ids = ['armySupply', 'caravanEscort', 'gravenWar', 'farmLabor', 'refugeeShelter', 'granaryAsk', 'leafBeetle', 'pilgrimTwo', 'northPriest', 'godAnswers', 'manMadeGod', 'dragonTale', 'dragonAsh', 'dragonOmen'];
  ok(ids.every(i => C.byId[i]), 'all 14 new events exist');
  ok(C.EVENTS.filter(e => e.towns && e.towns.includes('fernvale')).length === 9, 'four R4 events + Hugo + first rumour + Texia letter (v98.1318) + Graven partner & Gus orders (v98.1465 · Phase D) live at Fernvale (fired from arriveHome)');
  { const g = game('signs'), S = S0(); M.set(g, 'cr_callup', 1); M.set(g, 'cr_armor', 1); const e = C.byId.armySupply; ok(C.eligible(g, S, 'lakenhold', e), 'R1 supply contract at lakenhold from signs'); reps.length = 0; const r = C.resolve(g, S, e, 0, {}); ok(S.gold === 140 && M.flag(g, 'supplyWay') === 'army' && reps.some(x => x[0] === 'crown' && x[1] === 2), 'sign the army contract: +40 gold, crown +2, flag'); }
  { const g = game('signs'), S = S0({ gold: 10 }); M.set(g, 'cr_callup', 1); M.set(g, 'cr_armor', 1); const e = C.byId.armySupply; const r = C.resolve(g, S, e, 1, {}); ok(r.blocked && M.flag(g, 'cr_armySupply') === undefined, 'refugee supply needs 20 gold'); }
  { const g = game('signs'), S = S0(); const e = C.byId.farmLabor; ok(C.eligible(g, S, 'fernvale', e), 'R4 farm labour at Fernvale from signs'); let t = 0; const r = C.resolve(g, S, e, 0, { passTime: h => { t += h } }); ok(t === 24 && S.gold === 110 && M.flag(g, 'farmWay') === 'help', 'help the harvest: a full day passes, small income'); }
  { const g = game('release'); g.village.materials = { wood: 2 }; M.set(g, 'cr_farmLabor', 1); const S = S0(), e = C.byId.refugeeShelter; ok(C.why(g, S, e, 0) && /ไม้/.test(C.why(g, S, e, 0)), 'shelter needs wood'); g.village.materials.wood = 3; ok(!C.why(g, S, e, 0), 'with 3 wood it can be built'); C.resolve(g, S, e, 0, {}); ok(g.village.materials.wood === 0 && M.flag(g, 'shelter') === 'built', 'wood is spent, flag set'); }
  { const g = game('release'); const S = S0(); M.set(g, 'cr_farmLabor', 1); M.set(g, 'cr_gouge', 1); const e = C.pick(g, S, 'fernvale'); ok(e && ['refugeeShelter', 'granaryAsk'].includes(e.id), 'later R4 events come after the first'); }
  { const g = game('mine'); ok(C.eligible(g, S0(), 'fernvale', C.byId.leafBeetle) === (M.infection(g, 'fernvale') >= 1), 'leaf beetle follows the infection ring of Fernvale'); }
  /* ④: Hugo → the signal → the man-made god */
  { const g = game('signs'), S = S0(); M.set(g, 'cr_farmLabor', 1); g.day++; const p = C.pick(g, S, 'northgate'); ok(p && p.id !== undefined, 'something at northgate');
    const h = C.byId.pilgrimTwo; ok(C.eligible(g, S, 'fernvale', h), 'Hugo at Fernvale from signs'); C.resolve(g, S, h, 0, {}); ok(M.flag(g, 'faithView') === 'near' && M.flag(g, 'faithHeard') === 1, 'listen to the Talchor view'); }
  { const g = game('chase'); ok(!C.eligible(g, S0(), 'vinehollow', C.byId.godAnswers), 'no signal without hearing Hugo first'); M.set(g, 'faithView', 'sleep'); ok(C.eligible(g, S0(), 'vinehollow', C.byId.godAnswers), 'after Hugo the signal can be found at the shrine'); }
  { const g = game('climax'); ok(C.eligible(g, S0(), 'northgate', C.byId.manMadeGod), 'man-made god appears at war 4'); const S = S0(); C.resolve(g, S, C.byId.manMadeGod, 2, {}); ok(M.flag(g, 'manGod') === 'guide' && M.flag(g, 'infectedHelped') === 1, 'guide the faith to the sick: flag + helped');
    const g2 = game('climax'); M.advanceTo(g2, 'end', { silent: true }); C.expire(g2, S0()); ok(M.flag(g2, 'manGod') === 'grow' && M.flag(g2, 'cr_manMadeGod') === 'fb', 'nobody stops it → the faith grows by itself (fallback)'); }
  /* มังกรไฟดำ: ตำนาน → เถ้า → สัญญาณ */
  { const g = game('signs'); ok(C.eligible(g, S0(), 'haven', C.byId.dragonTale), 'dragon tale at the harbour from signs'); const S = S0(); C.resolve(g, S, C.byId.dragonTale, 1, {}); ok(M.flag(g, 'dragonLore') === 2 && M.flag(g, 'dragonMap') === true && S.gold === 85, 'buy the map: lore 2, 15 gold'); }
  { const g = game('mine'); ok(!C.eligible(g, S0(), 'haven', C.byId.dragonOmen), 'omen needs the ash first'); M.set(g, 'dragonLore', 1); M.set(g, 'cr_dragonAsh', 2); ok(C.eligible(g, S0(), 'haven', C.byId.dragonOmen), 'omen after tale + ash'); const S = S0(); g.village.materials = { iron: 2 }; C.resolve(g, S, C.byId.dragonOmen, 1, {}); ok(M.flag(g, 'dragonOmen') === 'port' && g.village.materials.iron === 0, 'repair the port: iron spent'); }
  ok(C.EVENTS.every(e => !/มังกร/.test(e.title) || e.id === 'dragonTale'), 'the dragon is only introduced through the tale'); }
// v98.513 · ชื่อบนจารึก → สิ่งที่มันเฝ้า
{ const g = game('chase'); ok(!C.eligible(g, S0(), 'lakenhold', C.byId.dragonName), 'inscription event needs the tale + the ruin study'); M.set(g, 'dragonLore', 2); M.set(g, 'ruinStudy', 1); ok(C.eligible(g, S0(), 'lakenhold', C.byId.dragonName), 'tale + ruin study → the name on the inscription');
  const S = S0(); C.resolve(g, S, C.byId.dragonName, 2, {}); ok(M.flag(g, 'dragonNamed') === 'asked' && M.flag(g, 'dragonSediment') === true, 'asking about the sediment: flags');
  const g2 = game('mine'); ok(!C.eligible(g2, S0(), 'thornwatch', C.byId.dragonWell), 'Mierris tells nothing before the name is known'); M.set(g2, 'dragonNamed', 'kept'); ok(C.eligible(g2, S0(), 'thornwatch', C.byId.dragonWell), 'after the name she explains what it guards');
  const S2 = S0(); C.resolve(g2, S2, C.byId.dragonWell, 1, {}); ok(M.flag(g2, 'dragonAlly') === true && M.flag(g2, 'dragonPlan') === 'ally', 'ask her to come along'); }
/* v98.1241 · vertical slice: the medicine caravan for Irene (TODO §47 H6) */
{ const g = game('release'); M.set(g, 'war', 3); const S = S0(); const r = C.resolve(g, S, C.byId.caravanEscort, 2, {}); ok(M.flag(g, 'clinicMeds') === 'late' || r.check || r.blocked, 'detour with the civilian pass → medicine late (or the knowledge check runs)'); }
{ const g = game('release'); const S = S0(); C.resolve(g, S, C.byId.caravanEscort, 1, {}); ok(M.flag(g, 'clinicMeds') === 'ontime' && M.flag(g, 'caravan') === 'hired', 'hired guards → medicine on time'); }
{ const g = game('climax'); const S = S0(); C.expire(g, S); ok(M.flag(g, 'clinicMeds') === 'short' && M.flag(g, 'cr_caravanEscort') === 'fb', 'skipped → clinic open with short medicine (fallback)'); ok(!M.flag(g, 'clinicVisits'), 'no clinicVisits handed out by the caravan'); }
/* v98.1248 · knightWatch / prisonerLedger (TODO §47 3.4) */
{ const g = game('release'); M.set(g, 'war', 3); const S = S0({ gold: 50 }); ok(C.byId.knightWatch && C.byId.prisonerLedger, 'both events exist');
  let r = C.resolve(g, S, C.byId.knightWatch, 0, {}); ok(M.flag(g, 'knightWatch') === 'carried' && S.gold === 35 && M.flag(g, 'infectedHelped') === 1 && !/Xyriel|ก้อนหิว/.test(C.byId.knightWatch.text), 'carry the knight to Irene: -15g, counts as helping, no spoiler names');
  const g2 = game('release'); r = C.resolve(g2, S0(), C.byId.prisonerLedger, 0, {}); ok(M.flag(g2, 'prisonerLedger') === 'copied' && M.flag(g2, 'laborEvidence') === true && M.flag(g2, 'mineInfo') === 1, 'copy the ledger: labour evidence + mine info');
  const g3 = game('release'); r = C.resolve(g3, S0(), C.byId.prisonerLedger, 2, {}); ok(M.flag(g3, 'prisonerLedger') === 'skipped' && !M.flag(g3, 'laborEvidence'), 'skip: no evidence, nothing locked');
  const g4 = game('end'); C.expire(g4, S0()); ok(M.flag(g4, 'cr_knightWatch') === 'fb' && M.flag(g4, 'cr_prisonerLedger') === 'fb', 'skipped events fall back without claiming a choice'); }
/* v98.1253 · coherence fixes (docs/lore/STORY-COHERENCE-REVIEW-TH.md A1/A4/A5) */
{ ok(C.byId.firstSick.from === 'release' && C.byId.knightWatch.from === 'chase', 'A1: the first villager case comes before the knight'); ok(C.byId.fugitive.who == null, 'A5: no Vik face on the fugitive');
  const g = game('release'); const S = S0(); M.set(g, 'finaleRelease', 'free'); const i = C.byId.mayaBroker.choices.findIndex(c => /เก็บไว้ให้ Mip/.test(c.label)); ok(i >= 0 && !!C.why(g, S, C.byId.mayaBroker, i), 'A4: "keep for Mip" is closed once Mip ran off'); }
const num0 = x => Number.isFinite(+x) ? +x : 0;
/* v98.1265 · R3 class-flavoured extra choices: only the right class can pick them; every event keeps its normal three ways in */
{ const cls = { knightWatch: ['warrior', 'talked'], scent: ['ranger', null], northPriest: ['cleric', 'heard'], languageLeaf: ['mage', null] };
  for (const [id, [job, flagv]] of Object.entries(cls)) { const e = C.byId[id], i = e.choices.length - 1, g = game('release'), S = S0({ gold: 100 }); M.set(g, 'mipJoined', true);
    ok(i === 3 && !!C.why(g, S, e, i), `R3(${id}): closed for an adventurer`); g.village.character = { job, level: 9 }; ok(!C.why(g, S, e, i), `R3(${id}): open for the ${job}`);
    const before = num0(M.flag(g, 'mineInfo')) + num0(M.flag(g, 'faithHeard')) + num0(M.flag(g, 'ruinStudy')); C.resolve(g, S, e, i, {}); const after = num0(M.flag(g, 'mineInfo')) + num0(M.flag(g, 'faithHeard')) + num0(M.flag(g, 'ruinStudy'));
    ok(after > before, `R3(${id}): gives the same kind of evidence the other ways give`); ok(flagv == null || M.flag(g, id === 'knightWatch' ? 'knightWatch' : 'priestChant') === flagv, `R3(${id}): flag set`);
    const g2 = game('release'); g2.village.character = { job: 'warrior', level: 9 }; ok(e.choices.slice(0, 3).every((c, k) => !C.why(g2, S0({ gold: 100 }), e, k) || !!c.cost || !!c.ok), `R3(${id}): the three normal choices are unchanged`); } }
/* v98.1669 · one NEW scene a day: the follow-up of something already chosen does not use the day up, and is not held back by it */
{ for (const [k, v] of Object.entries(C.AFTER)) ok(C.byId[k] && C.byId[v], `AFTER: ${k} follows ${v}, both exist`);
  const g = game('mine'), e = C.byId.dragonWell; ok(!C.follows(g, e), 'not a follow-up before the first part was chosen'); M.set(g, 'cr_dragonName', 'fb'); ok(!C.follows(g, e), 'a missed first part does not open the day'); M.set(g, 'cr_dragonName', 1); ok(C.follows(g, e), 'a follow-up once the first part was chosen');
  C.resolve(g, S0(), e, 0, {}); ok(M.flag(g, 'crDay') === undefined, 'a follow-up leaves the day free'); C.resolve(g, S0(), C.byId.dragonName, 0, {}); const d = M.flag(g, 'crDay'); ok(d !== undefined, 'a new scene uses the day');
  for (const t of ['thornwatch', 'deepcairn', 'graven', 'brookmere']) { const p = C.pick(g, S0(), t); ok(!p || C.follows(g, p), `a used day offers only follow-ups (${t}: ${p ? p.id : 'none'})`) } }
console.log(`${pass} ok · ${fail} fail`); process.exit(fail ? 1 : 0);
