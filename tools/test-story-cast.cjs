/* v98.485 · node tools/test-story-cast.cjs — ตัวละคร/สถานที่ของเนื้อเรื่องหลักบนแผนที่โลก (js/story-cast.js + ต่อกับ town-services) */
const path = require('path'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
const T = require(J('titles.js')), M = require(J('main-story.js')), SC = require(J('story-cast.js')); const ST = require(J('settlements.js'));
global.Titles = T; global.MainStory = M; global.Factions = { add() {} };
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const game = () => ({ day: 3, hp: 60, village: { coins: 0, character: { level: 1, xp: 0 } } });
const names = (g, town) => SC.locals(g, town, ST.LOCALS[town] || []).map(x => x[0]);
// ก่อนถึงหมุด ไม่เห็นตัวละครใหม่ · เซฟเก่าไม่พัง
{ const g = game(); ok(!names(g, 'lakenhold').includes('นายพลคอร์วิน แธเรล'), 'corvin hidden at start'); ok(g.village.main === undefined, 'reading creates no save block');
  ok(SC.services(g, 'northgate').length === 0 && SC.services(g, 'thornwatch').length === 0, 'no story spots at the start');
  ok(names(g, 'lakenhold').includes('อาจารย์ซีลัส') && names(g, 'deepcairn').includes('โบดิล'), 'existing locals stay') }
// ตามหมุด
{ const g = game(); M.advanceTo(g, 'signs', { silent: true });
  ok(names(g, 'lakenhold').includes('นายพลคอร์วิน แธเรล') && names(g, 'northgate').includes('พี่น้องเฮลกา'), 'corvin + helga appear at signs');
  ok(!names(g, 'thornwatch').includes('ลอร์ริก') && !names(g, 'thornwatch').includes('เมียร์ริส'), 'rangers not yet');
  ok(SC.services(g, 'northgate').some(s => s.key === 'st:news') && SC.services(g, 'northgate').some(s => s.key === 'st:camp'), 'news board + refugee camp at war 2');
  ok(!SC.services(g, 'deepcairn').some(s => s.key === 'st:pit'), 'mine mouth not yet');
  M.advanceTo(g, 'wake', { silent: true }); ok(!names(g, 'thornwatch').includes('ลอร์ริก') && names(g, 'thornwatch').includes('ชายเสื้อคลุมดำ') && SC.services(g, 'thornwatch').some(s => s.key === 'st:ruin'), 'shadow hunter at wake is still a stranger (C7) + ruin at wake'); { const h = JSON.parse(JSON.stringify(g)); M.advanceTo(h, 'release', { silent: true }); ok(names(h, 'thornwatch').includes('ลอร์ริก'), 'his name from release') }
  const lorrikEarly = JSON.stringify(SC.locals(g, 'thornwatch', ST.LOCALS.thornwatch).find(x => x[0] === 'ลอร์ริก')); ok(!/Duum/.test(lorrikEarly), 'no Vaelari name before release');
  M.advanceTo(g, 'release', { silent: true }); ok(names(g, 'thornwatch').includes('เมียร์ริส') && names(g, 'deepcairn').includes('เซอร์ดาร์เรน') && SC.services(g, 'deepcairn').some(s => s.key === 'st:pit'), 'light ranger + knight + mine mouth at release');
  ok(/Duum'Lorien/.test(JSON.stringify(SC.locals(g, 'thornwatch', ST.LOCALS.thornwatch).find(x => x[0] === 'ลอร์ริก'))), 'Vaelari name after release');
  ok(SC.locals(g, 'deepcairn', ST.LOCALS.deepcairn).find(x => x[0] === 'โบดิล')[2].length > ST.LOCALS.deepcairn.find(x => x[0] === 'โบดิล')[2].length, 'existing local gets war lines') }
// v98.1278 · H9 อิงริด (ผู้อพยพจากช่องเขา) = ผู้หญิงในทางแยก sickRefugee · ทอร์เบนพูดแทนเมื่อแม่ถูกแยกไป
{ const g = game(); const ing = () => SC.locals(g, 'northgate', ST.LOCALS.northgate || []).find(x => x[3] === 'ingrid');
  const torben = () => SC.locals(g, 'northgate', ST.LOCALS.northgate || []).find(x => x[3] === 'torben');
  ok(!ing() && !torben(), 'ingrid hidden at start'); M.advanceTo(g, 'signs', { silent: true }); ok(ing() && ing()[0] === 'อิงริด', 'ingrid at northgate from signs');
  ok(!/นูเลท|สัญชาติ|สังกัด/.test(JSON.stringify(ing())), 'ingrid does not state a nation');
  M.set(g, 'campHelped', 1); ok(ing()[2].some(t => /ขนมปัง/.test(t)), 'ingrid remembers the camp food');
  M.set(g, 'cr_sickRefugee', 3); ok(!ing() && torben()?.[0] === 'ทอร์เบน' && /แม่ไปอยู่/.test(torben()[2][0]) && SC.face('torben').src.endsWith('/torben-neutral.webp'), 'walked past → only her son speaks with his portrait');
  M.set(g, 'cr_sickRefugee', 1); ok(ing()[2].some(t => /พยุงข้าไปหาหมอ/.test(t)), 'helped → she thanks the hero');
  M.set(g, 'cr_sickRefugee', 'fb'); ok(!ing() && !!torben(), 'window closed after meeting her → sent away');
  M.set(g, 'ending', 'third'); ok(ing()[2].some(t => /หิมะละลาย … คราวนี้/.test(t)), 'post-ending line') }
// ใช้งานปุ่ม
{ const g = game(); M.advanceTo(g, 'release', { silent: true }); const S = { gold: 50 }, ctx = { passTime() { } };
  let r = SC.run(g, 'thornwatch', 'st:ruin', S, ctx); ok(r.lines.length && M.flag(g, 'ruinStudy') === 1 && T.has(g, 'site.ruin'), 'ruin step 1 + chronicle');
  SC.run(g, 'thornwatch', 'st:ruin', S, ctx); r = SC.run(g, 'thornwatch', 'st:ruin', S, ctx); ok(M.flag(g, 'ruinStudy') === 3 && r.lines.some(l => /ครบชุดแรก/.test(l)), 'ruin completes at 3'); SC.run(g, 'thornwatch', 'st:ruin', S, ctx); ok(M.flag(g, 'ruinStudy') === 3, 'capped at 3');
  r = SC.run(g, 'deepcairn', 'st:pit', S, ctx); ok(M.flag(g, 'pitSeen') === true && T.has(g, 'site.mine'), 'mine mouth seen + chronicle');
  r = SC.run(g, 'northgate', 'st:news', S, ctx); ok(r.lines.length >= 2, 'news lists signs'); r = SC.run(g, 'northgate', 'st:camp', S, ctx); ok(M.flag(g, 'campHelped') === 1 && T.has(g, 'site.camp'), 'camp helps + chronicle') }
// town-services เชื่อมถูก
{ global.WorldState = { game: () => G }; const TS = require(J('town-services.js')); var G = game(); M.advanceTo(G, 'signs', { silent: true }); const S = { gold: 30, svc: {} };
  const l = TS.list(S, 'northgate'); ok(l.some(x => x.key === 'st:camp' && !x.disabled), 'town-services lists the camp');
  const r = TS.run(S, 'northgate', 'st:camp', { passTime() { }, game: () => G }); ok(r.lines.length && S.gold === 20, 'run charges 10 and returns lines'); ok(TS.list(S, 'northgate').find(x => x.key === 'st:camp').disabled, 'daily: used today') }
// ข้อความไม่มีชื่อโบราณ
{ const all = JSON.stringify([SC.CAST.map(c => c.lines({ day: 1, village: { main: { stage: 'release', flags: {}, at: {} } } })), SC.EXTRA]); ok(!/Paelasael|Veshra|Wyridean|Zern-Va|Grat\b/.test(all), 'no ancient names') }
// v98.486 · สถานที่/ตัวละครเพิ่ม
{ const g = game(); M.advanceTo(g, 'signs', { silent: true }); ok(names(g, 'willowshore').includes('หมอหญิงไอรีน') && !names(g, 'haven').includes('วิก'), 'irene at signs; vik not yet'); M.advanceTo(g, 'wake', { silent: true }); ok(names(g, 'haven').includes('วิก'), 'vik at wake');
  ok(SC.locals(g, 'haven', ST.LOCALS.haven || []).find(x => x[0] === 'วิก')[3] === 'vik', 'locals carry a portrait id');
  const S = { gold: 100, cargo: { iron: 3, fish: 2 }, traded: 0 }, ctx = { passTime() { }, healParty() { } };
  ok(SC.services(g, 'northgate').some(s => s.key === 'st:faith') && !SC.services(g, 'willowshore').some(s => s.key === 'st:clinic'), 'faith house at signs; clinic needs war 3');
  M.advanceTo(g, 'release', { silent: true }); ok(SC.services(g, 'willowshore').some(s => s.key === 'st:clinic'), 'clinic at war 3');
  let r = SC.run(g, 'northgate', 'st:faith', S, ctx); ok(M.flag(g, 'faithVisits') === 1 && T.has(g, 'site.faith') && M.flag(g, 'faithHeard') === 1, 'faith house step 1'); SC.run(g, 'northgate', 'st:faith', S, ctx); SC.run(g, 'northgate', 'st:faith', S, ctx); SC.run(g, 'northgate', 'st:faith', S, ctx); ok(M.flag(g, 'faithVisits') === 3, 'faith capped at 3');
  r = SC.run(g, 'lakenhold', 'st:army', S, ctx); ok(S.gold > 100 && !S.cargo.iron && !S.cargo.fish && M.flag(g, 'armyOrders') === 1 && T.has(g, 'site.army'), 'army buys the cargo at a premium'); r = SC.run(g, 'lakenhold', 'st:army', S, ctx); ok(/ไม่มี/.test(r.lines[0]), 'nothing to sell');
  r = SC.run(g, 'willowshore', 'st:clinic', S, ctx); ok(M.flag(g, 'clinicStays') === 1 && !M.flag(g, 'clinicVisits') && T.has(g, 'site.clinic'), 'clinic stay (not counted as helping)');
  ok(SC.face('vik').src.startsWith('data:') === (typeof document !== 'undefined') || SC.face('vik') !== null, 'face helper') }
// v98.489 · NPC พูดถึงสิ่งที่ผู้เล่นทำ (REACT)
{ const allLocal = Object.values(ST.LOCALS).flat().map(x => x[0]), ids = SC.CAST.map(c => c.id);
  ok(SC.REACT.length >= 40 && SC.REACT.every(x => (x.n ? allLocal.includes(x.n) : ids.includes(x.id)) && x.t.length > 25 && typeof x.c === 'function'), 'every reaction belongs to a real local / cast member');
  const CR = require(path.join(__dirname, '..', 'js', 'crossroads.js')); global.Crossroads = CR; const evIds = CR.EVENTS.map(e => e.id), src = require('fs').readFileSync(path.join(__dirname, '..', 'js', 'story-cast.js'), 'utf8'), used = [...src.matchAll(/cr\('([a-zA-Z]+)', (\d)\)/g)];
  ok(used.length >= 30 && used.every(([, id, v]) => evIds.includes(id) && +v >= 1 && +v <= (CR.EVENTS.find(e => e.id === id).choices || []).length), 'every reaction points at a real crossroad choice (1…number of choices · v98.1482: knightWatch / scent have 4)');
  const g = game(); M.advanceTo(g, 'release', { silent: true }); const base = SC.locals(g, 'northgate', ST.LOCALS.northgate || []).find(x => x[0] === 'พี่น้องเฮลกา')[2].length;
  M.set(g, 'cr_convoy', 2); const after = SC.locals(g, 'northgate', ST.LOCALS.northgate || []).find(x => x[0] === 'พี่น้องเฮลกา')[2]; ok(after.length === base + 3 && after.some(l => /ตามขบวน/.test(l)), 'Helga mentions following the convoy (weighted ×3)');
  M.set(g, 'cr_convoy', 1); ok(!SC.locals(g, 'northgate', []).find(x => x[0] === 'พี่น้องเฮลกา')[2].some(l => /ตามขบวนไปดู/.test(l)) && SC.locals(g, 'northgate', []).find(x => x[0] === 'พี่น้องเฮลกา')[2].some(l => /ปล่อยพวกเขาผ่านไป/.test(l)), 'a different choice → a different line');
  const h = game(); M.advanceTo(h, 'release', { silent: true }); ok(!SC.locals(h, 'deepcairn', ST.LOCALS.deepcairn).find(x => x[0] === 'โบดิล')[2].some(l => /รายชื่อที่เจ้ารับปาก/.test(l)), 'no reaction to something the player never did');
  M.set(h, 'listKept', true); ok(SC.locals(h, 'deepcairn', ST.LOCALS.deepcairn).find(x => x[0] === 'โบดิล')[2].some(l => /รายชื่อที่เจ้ารับปาก/.test(l)), 'Boudil remembers the list');
  M.set(h, 'ending', 'third'); ok(SC.locals(h, 'deepcairn', ST.LOCALS.deepcairn).find(x => x[0] === 'โบดิล')[2].some(l => /ปากเหมืองถูกปิดแล้ว/.test(l)), 'and after the ending he speaks of it') }
{ const g = game(); M.advanceTo(g, 'release', { silent: true }); M.set(g, 'cr_armor', 1); const has = () => SC.locals(g, 'lakenhold', ST.LOCALS.lakenhold).find(x => x[0] === 'นายพลคอร์วิน แธเรล')[2].some(l => /ก่อนใบไม้ร่วง/.test(l));
  ok(has(), 'during the war Corvin talks about the armour'); M.set(g, 'ending', 'aldren'); ok(!has(), 'after the ending he no longer talks about wartime things (found by tools/sim-life.cjs)'); ok(SC.locals(g, 'lakenhold', ST.LOCALS.lakenhold).find(x => x[0] === 'นายพลคอร์วิน แธเรล')[2].some(l => /นับศพ/.test(l)), 'he talks about the ending instead');
  ok(['third', 'light', 'shadow', 'aldren'].every(e => SC.REACT.some(x => x.id === 'helga' && x.post)), 'Helga has post-ending lines') }
// v98.492 · กระดานข่าวแสดงเฉพาะข่าวที่ยังไม่ได้อ่าน
{ const g = game(); M.advanceTo(g, 'release', { silent: true }); const r1 = SC.run(g, 'northgate', 'st:news', { gold: 0 }, {}), r2 = SC.run(g, 'northgate', 'st:news', { gold: 0 }, {});
  ok(r1.lines.filter(l => l.startsWith('•')).length >= 3, 'first read: the signs of this phase'); ok(r2.lines.some(l => /ไม่มีข่าวใหม่/.test(l)) && !r2.lines.some(l => /ภาษีขึ้น/.test(l)), 'second read: nothing new, the old items are not repeated');
  M.advanceTo(g, 'mine', { silent: true }); const r3 = SC.run(g, 'northgate', 'st:news', { gold: 0 }, {}); ok(r3.lines.some(l => /สัตว์ผิดปกติ/.test(l)) && !r3.lines.some(l => /ภาษีขึ้น/.test(l)), 'a new phase brings only the new item') }
// v98.1247 · ทางสำรองของความรู้ผ่านพิพิธภัณฑ์ (โอเดตต์) — 3 ขั้น · ไม่ต้องมีลูน่า · ขั้น 3 = แผ่นผนึกที่มีที่มาของตัวเอง
{ const g = game(); M.advanceTo(g, 'signs', { silent: true }); ok(!SC.services(g, 'lakenhold').some(s => s.key === 'st:circuit'), 'museum lessons not before wake'); M.advanceTo(g, 'wake', { silent: true });
  ok(SC.services(g, 'lakenhold').some(s => s.key === 'st:circuit') && !SC.services(g, 'fernvale').some(s => s.key === 'st:circuit'), 'museum lessons at Chorasa from wake (no party member needed)');
  let r = SC.run(g, 'lakenhold', 'st:circuit', {}, {}); ok(M.flag(g, 'vaelari') === 1 && !M.flag(g, 'sealFound') && /Vaelari/.test(r.lines[0]) && T.has(g, 'site.circuit'), 'step 1: Vaelari word by word, chronicle line');
  r = SC.run(g, 'lakenhold', 'st:circuit', {}, {}); ok(M.flag(g, 'vaelari') === 2 && !/เซอร์เรียน/.test(r.lines.join('')), 'step 2: no founder name before S2');
  r = SC.run(g, 'lakenhold', 'st:circuit', {}, {}); ok(M.flag(g, 'vaelari') === 3 && M.flag(g, 'sealFound') === true && /ไม่ใช่ของโจร/.test(r.lines[0]) && !/จานหิน|วัตถุหิน/.test(r.lines.join('')), 'step 3: a sealed sheet with its own provenance, not the prologue stone');
  ok(!SC.services(g, 'lakenhold').some(s => s.key === 'st:circuit'), 'lessons end after step 3');
  ok(require(J('endings.js')).knowledge(g) === 1, 'museum route counts as one step of knowledge (backup path)'); }
// v98.1264 · รอยทมิฬถึงแนวรบ (3.8): ด่านเมียร์นูล · สงครามระยะ 4 · 3 ขั้น · ไม่เอ่ยชื่อที่ยังไม่เปิด
{ const g = game(); M.advanceTo(g, 'climax', { silent: true }); const early = game(); M.advanceTo(early, 'signs', { silent: true });
  ok(!SC.services(early, 'northgate').some(s => s.key === 'st:front'), 'no front view before war phase 4'); ok(SC.services(g, 'northgate').some(s => s.key === 'st:front') && !SC.services(g, 'fernvale').some(s => s.key === 'st:front'), 'front view only at Mirnul from phase 4');
  for (let i = 1; i <= 3; i++) SC.run(g, 'northgate', 'st:front', {}, {}); ok(M.flag(g, 'frontStep') === 3 && T.has(g, 'site.front') && !SC.services(g, 'northgate').some(s => s.key === 'st:front'), 'three steps, chronicle, then done');
  ok(!/ก้อนหิว|กากวิญญาณ|Xyriel|เซอร์เรียน/.test(['🏔'].concat(SC.run(game(), 'northgate', 'st:front', {}, {}).lines).join('')), 'step text names nothing early'); }
// v98.1270 · ลูน่าในทีมเพิ่มบทเทียบลาย (ไม่บังคับ)
{ const g = game(); M.advanceTo(g, 'wake', { silent: true }); const r = SC.run(g, 'lakenhold', 'st:circuit', { party: [{ key: 'luna' }] }, {}); ok(r.lines.some(l => /ลูน่า/.test(l)), 'Luna in the team adds her comparison'); const g2 = game(); M.advanceTo(g2, 'wake', { silent: true }); ok(!SC.run(g2, 'lakenhold', 'st:circuit', { party: [] }, {}).lines.some(l => /ลูน่า/.test(l)), 'without her the lesson still runs'); }
// v98.1365 · TODO §48.15 ข่าวเรื่องหลักไปทุกเมือง (SC.NEWS · SC.newsFor) — หน่วงตามระยะเหมือง · ไม่เฉลยเกินสปอยล์ · ครบทุกเมืองที่มีคน
{ const towns = Object.keys(SC.NEWS), has = (g, town, name, re) => SC.locals(g, town, ST.LOCALS[town] || []).find(x => x[0] === name)?.[2].some(t => re.test(t));
  ok(towns.length === 8 && ['lakenhold', 'willowshore', 'brookmere', 'vinehollow', 'haven', 'nirasa', 'nolasa', 'palasa'].every(t => towns.includes(t)), 'news covers the 8 towns that had no stage/ending voice');
  ok(towns.every(t => Object.keys(SC.NEWS[t]).every(n => (ST.LOCALS[t] || []).some(l => l[0] === n))), 'every news speaker exists in Settlements.LOCALS');
  const all = towns.flatMap(t => Object.values(SC.NEWS[t]).flat().map(d => d.t)).join('\n');
  ok(!/Mip|มิพ|Paelasael|Aeth|VQ|Xyriel|ไซเรียล|กากวิญญาณ|จอมเวท|Elu|Duum|ก้อนหิว|นูเลท|ทมิฬ/.test(all), 'news stays rumour: no Mip / mage / blob / ancient names');
  const g0 = game(); ok(towns.every(t => Object.keys(SC.NEWS[t]).every(n => SC.newsFor(g0, t, n).length === 0)), 'no news before the story reaches it');
  const g1 = game(); M.advanceTo(g1, 'release', { silent: true });
  ok(has(g1, 'lakenhold', 'จ่าฮาโรลด์', /ขบวนนักโทษผ่านมาหลายขบวน/) && has(g1, 'willowshore', 'ลุงเฟอร์กัส', /เรือบรรทุกคนถูกล่าม/), 'near towns hear the release at once');
  ok(!has(g1, 'brookmere', 'ลุงโอดริก', /ขบวนนักโทษผ่านบ่อย/) && !has(g1, 'nirasa', 'ยายฮัลดา', /ขบวนคนถูกล่าม/) && !has(g1, 'palasa', 'ป้าเมริล', /ขบวนนักโทษผ่านบ่อย/), 'far towns do not hear it yet (distance lag)');
  M.advanceTo(g1, 'chase', { silent: true }); ok(has(g1, 'brookmere', 'ลุงโอดริก', /ขบวนนักโทษผ่านบ่อย/) && has(g1, 'nolasa', 'เด็กหญิงลีส', /มือติดกัน/), 'far towns hear it one step later');
  M.advanceTo(g1, 'mine', { silent: true }); ok(has(g1, 'lakenhold', 'จ่าฮาโรลด์', /เงียบขนาดนั้น/) && !has(g1, 'lakenhold', 'จ่าฮาโรลด์', /ปากเหมืองมีเรื่องใหญ่/), 'mine news, not the climax yet');
  M.advanceTo(g1, 'climax', { silent: true }); ok(has(g1, 'lakenhold', 'จ่าฮาโรลด์', /ปากเหมืองมีเรื่องใหญ่/) && has(g1, 'willowshore', 'ลุงเฟอร์กัส', /ลงไปจัดการอะไรบางอย่าง/) && !SC.NEWS.nirasa['ยายฮัลดา'].some(d => d.s === 'climax'), 'climax reaches the near towns only');
  for (const e of ['third', 'light', 'aldren', 'shadow']) { const g = game(); M.advanceTo(g, 'climax', { silent: true }); M.set(g, 'ending', e);
    ok(towns.filter(t => Object.keys(SC.NEWS[t]).some(n => SC.newsFor(g, t, n).length > 0)).length >= 5, 'ending ' + e + ' reaches at least 5 of the 8 towns');
    ok(towns.every(t => Object.keys(SC.NEWS[t]).every(n => SC.newsFor(g, t, n).every(l => SC.NEWS[t][n].find(d => d.t === l).e === e))), 'after ' + e + ' only ' + e + ' news is told (no war-time lines)') }
  const gs = game(); M.advanceTo(gs, 'climax', { silent: true }); M.set(gs, 'ending', 'shadow'); ok(!has(gs, 'lakenhold', 'จ่าฮาโรลด์', /ขบวนนักโทษผ่านมาหลายขบวน/), 'war-time news silent after the ending') }
// v98.1369 · ข่าวหมุด wake/chase + คนที่สองของทุกเมือง (16 คน)
{ const towns = Object.keys(SC.NEWS), far = towns.filter(t => (M.DIST[t] ?? 0) >= 3), near = towns.filter(t => !far.includes(t));
  ok(towns.every(t => Object.keys(SC.NEWS[t]).length === 2) && towns.flatMap(t => Object.keys(SC.NEWS[t])).length === 16, 'two speakers per town (16)');
  ok(towns.every(t => Object.values(SC.NEWS[t]).every(L => ['wake', 'chase', 'release', 'mine'].every(k => L.some(d => d.s === k)) && ['third', 'light', 'aldren', 'shadow'].every(k => L.some(d => d.e === k) || (k === 'aldren' && t === 'lakenhold' && SC.REACT.some(x => x.post && x.n === 'จ่าฮาโรลด์'))))), 'every speaker has wake · chase · release · mine · all 4 endings');
  ok(far.every(t => Object.values(SC.NEWS[t]).every(L => !L.some(d => d.s === 'climax'))) && near.every(t => Object.values(SC.NEWS[t]).every(L => L.some(d => d.s === 'climax'))), 'climax only for the near towns (both speakers)');
  const has = (g, t, n, re) => SC.locals(g, t, ST.LOCALS[t] || []).find(x => x[0] === n)?.[2].some(l => re.test(l));
  const g = game(); M.advanceTo(g, 'wake', { silent: true });
  ok(has(g, 'lakenhold', 'จ่าฮาโรลด์', /เกวียนหลวงผ่านประตูเมืองบ่อยขึ้น/) && has(g, 'lakenhold', 'ท่านหญิงโอเดตต์', /แผนที่ใต้ดินเก่า/) && !has(g, 'brookmere', 'ลุงโอดริก', /เกวียนหลวงขนของเหนือ/) && !has(g, 'brookmere', 'ผู้ใหญ่บ้านแอนนา', /ใบเรียกพลมาถึงอีกฉบับ/), 'wake: near hears it, far town not yet');
  M.advanceTo(g, 'release', { silent: true });
  ok(has(g, 'brookmere', 'ลุงโอดริก', /เกวียนหลวงขนของเหนือ/) && has(g, 'palasa', 'ป้าเมริล', /เกวียนหลวงผ่านบ่อยขึ้นทางทาลชอร์/) && !has(g, 'nolasa', 'นายกองเดเมียน', /ตรวจเกวียนทุกคัน/) && !has(g, 'willowshore', 'ป้ากรีตา', /ไม่ถามชื่อ/), 'release: far towns hear the wake news · chase news not yet');
  M.advanceTo(g, 'chase', { silent: true }); ok(has(g, 'willowshore', 'ป้ากรีตา', /ไม่ถามชื่อ/) && !has(g, 'nolasa', 'นายกองเดเมียน', /ตรวจเกวียนทุกคัน/), 'chase: near towns hear it, far town one step behind');
  M.advanceTo(g, 'mine', { silent: true }); ok(has(g, 'nolasa', 'นายกองเดเมียน', /ตรวจเกวียนทุกคัน/), 'mine: far town hears the chase news') }
console.log(`${pass} ok · ${fail} fail`); process.exit(fail ? 1 : 0);
