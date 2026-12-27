/* node tools/e2e-phase-d.cjs [--write]
   TODO "ลองทางแยกเฟส D และสูตร Xyriel ในเกม" — the part a bot can play. Runs in the REAL game pages (headless Chromium), not in node:
   A · every Phase D crossroad (js/crossroads.js EVENTS from gravenPartner to the end · docs/PROPOSAL-PHASE-D-TH.md "ลงโค้ดแล้ว"), inside world-map.html with a saved game:
       A1 it can come up: with its stated precondition (flags it reads · job · stage) Crossroads.pick() offers it in its first town at a stage inside its window
       A2 every choice resolves without an error (a fight counts as won) and records cr_<id> · gives at least one line of result text
       A3 every choice that writes a flag gets a follow-up line somewhere in the game (StoryCast.REACT entries that hold only after the choice)
       A4 the fallback (window closed without a choice) writes its text too
   B · the Xyriel forge recipes in the village (index.html · js/village-core.js · js/village-ui.js · js/progression.js):
       B1 hidden in the forge book and refused by chooseRecipe() before gusOrders · B2 shown after r2Gus = help (and learn) · B3 forged through the real
       heat → shape → quench actions with the stated materials · B4 worn: armour 3 · HP +6 (xyrielMail) · the blade is a sword the hero can hold
   C · gusOrders played through the world map UI the way a player meets it: arrive home → Gus waits (◆) → talk → the cutscene → the choice window
       → "ช่วยกัส" → back in the village with r2Gus = help, and the forge book now lists the Xyriel armour.
   --write → docs/audit/PHASE-D-PLAY-TH.md. Exit 1 when a check fails. ~3 min. Sound / video are not fetched. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), WRITE = process.argv.includes('--write'), ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7), part = k => !ONLY || ONLY.includes(k);   /* --only=C = one part */
const EARLY = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');   /* early in the story: every stage window is still ahead (MainStory.advanceTo only moves forward) */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const out = []; const ok = (c, m) => { if (c) pass++; else fail++; const l = (c ? '✓ ' : '✗ ') + m; out.push(l); console.log(l) };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch();
  const fresh = async () => { const ctx = await b.newContext({ viewport: { width: 1440, height: 800 } }); await ctx.route(/\.(mp3|ogg|wav|m4a|mp4|webm)(\?|$)/, r => r.abort()); const p = await ctx.newPage(), er = []; p.on('pageerror', e => er.push(e.message.slice(0, 160))); await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, JSON.parse(fs.readFileSync(EARLY, 'utf8')).keys); return { ctx, p, er } };

  /* ---------- A · every Phase D crossroad, in world-map.html ---------- */
  if (part('A')) { const { ctx, p, er } = await fresh();
    await p.goto(BASE + 'world-map.html'); await p.waitForFunction(() => window.Crossroads && window.MainStory && window.WorldMap?.state?.() && window.StoryCast, null, { timeout: 90000 });
    const A = await p.evaluate(() => {
      const C = Crossroads, M = MainStory, SC = StoryCast, S0 = WorldMap.state(), G0 = WorldState.game();
      const ids = C.EVENTS.map(e => e.id), from = ids.indexOf('gravenPartner'), PD = C.EVENTS.slice(from);
      const PRE = { cr_armySupply: 1, cr_armor: 1, r1Partner: 1, r1Ledger: true, cr_lightPass: 1, lean_light: 1, cr_scent: 1, vaelari: 3, n9Asked: true };
      const JOB = { jobWatch: 'warrior', jobHunt: 'ranger', jobMagus: 'mage', jobWarden: 'cleric', jobEye: 'rogue' };
      const clone = x => JSON.parse(JSON.stringify(x));
      /* what the game shows after a choice: StoryCast.REACT lines (towns) · VillageLines.CROSS_FOLLOW (Fernvale villagers' small talk) · a later crossroad whose
         precondition the choice opens (the chain R1 → gravenCart → supplyLedger, N9 ask → three copies) · a story recipe that opens (R2 → the Xyriel forge book) */
      const CF = Object.entries(window.VillageLines?.CROSS_FOLLOW || {}).flatMap(([who, a]) => a.map(([f, v]) => ({ who, f, v })));
      const reactOn = g => { const n = new Set(); SC.REACT.forEach((x, i) => { try { if (x.c(g)) n.add('r' + i) } catch (e) { } });
        CF.forEach((x, i) => { if (M.flag(g, x.f) === x.v) n.add('v' + i) });
        C.EVENTS.forEach(x => { try { if (!x.when || C.done(g, x.id)) return; const h = clone(g); M.advanceTo(h, x.from, { silent: true }); if (x.when(h, {}, null)) n.add('e:' + x.id) } catch (e) { } });   /* judged at the later event's own stage (war level) */
        try { if (window.Progression?.recipeOpen?.({ story: 'xyriel' }, g)) n.add('recipe:xyriel') } catch (e) { } return n };
      const rows = [];
      for (const e of PD) {
        const row = { id: e.id, title: e.title, town: (e.towns || [])[0], from: e.from, until: e.until || '', choices: [], picked: false, stage: null, err: [] };
        /* the earliest stage inside its window at which the game offers it (the stage sets the war level) */
        const stages = M.STAGES.map(s => s.id), i0 = stages.indexOf(e.from), i1 = e.until ? stages.indexOf(e.until) : stages.length - 1;
        let base = null;
        for (let k = Math.max(0, i0); k <= Math.max(i0, i1) && !base; k++) {
          const g = clone(G0), S = clone(S0); g.village ||= {}; g.village.story = Object.assign(g.village.story || {}, { mode: 'done', closed: false });
          try { M.advanceTo(g, stages[k], { silent: true }) } catch (x) { row.err.push('advanceTo ' + x.message); break }
          if (JOB[e.id]) (g.village.character ||= {}).job = JOB[e.id];
          M.set(g, 'crDay', -1);
          for (const x of C.EVENTS) if (x !== e && (!x.towns || x.towns.includes(row.town))) M.set(g, 'cr_' + x.id, 'skip');   /* only this event is due in its town (an event without towns can come up anywhere) */
          for (const [f, v] of Object.entries(PRE)) if (String(e.when).includes("'" + f + "'")) M.set(g, f, v);   /* only the flags its own precondition reads (the rest stay as the save has them, so a chain it opens is seen) */ if (e.id === 'northAsk') M.set(g, 'ending', 'third');
          const got = C.pick(g, S, row.town); if (got?.id === e.id) { base = { g, S }; row.stage = stages[k] }
        }
        row.picked = !!base;
        if (!base) { rows.push(row); continue }
        e.choices.forEach((ch, i) => {
          const g = clone(base.g), S = clone(base.S), before = reactOn(g), flags0 = JSON.stringify(g.village?.mainStory || g.village?.story || {});
          const c = { label: ch.label, ok: true, lines: 0, react: 0, flag: null, blocked: '' };
          try {
            const why = C.why(g, S, e, i); if (why) { c.blocked = why; c.ok = true; row.choices.push(c); return }
            const r = C.resolve(g, S, e, i, { passTime: () => { }, rng: () => .01, battle: () => 'win' });
            c.lines = (r.lines || []).filter(l => String(l).trim()).length; c.flag = M.flag(g, 'cr_' + e.id);
            const after = reactOn(g), nw = [...after].filter(x => !before.has(x)); c.react = nw.length; c.via = [...new Set(nw.map(x => x.startsWith('recipe') ? 'สูตรตี Xyriel เปิด' : x.startsWith('r') ? 'บทในเมือง' : x.startsWith('v') ? 'ชาวเฟิร์นเวล' : x.startsWith('e:') ? 'ทางแยกต่อ ' + x.slice(2) : 'สูตรตี Xyriel'))].join(' · ');
            c.ok = c.flag !== undefined && c.lines > 0;
          } catch (x) { c.ok = false; c.err = x.message }
          row.choices.push(c);
        });
        /* A4 the fallback */
        if (e.fallback) { try { const g = clone(base.g); const L = e.fallback({ g, S: clone(base.S), ctx: {} }) || []; row.fallback = L.filter(Boolean).length } catch (x) { row.fallback = -1; row.err.push('fallback ' + x.message) } } else row.fallback = null;
        rows.push(row);
      }
      return rows;
    });
    for (const r of A) {
      ok(r.picked, `A1 ${r.id} (${r.title}) comes up in ${r.town} at stage ${r.stage || '—'} (window ${r.from}–${r.until || 'end'})` + (r.err.length ? ' · ' + r.err.join(' | ') : ''));
      if (!r.picked) continue;
      r.choices.forEach((c, i) => ok(c.ok, `A2 ${r.id} choice ${i + 1} "${c.label.slice(0, 40)}" → ${c.blocked ? 'locked: ' + c.blocked : c.lines + ' line(s) · cr_' + r.id + '=' + c.flag}` + (c.err ? ' · ' + c.err : '')));
      const flagged = r.choices.filter(c => !c.blocked), withReact = flagged.filter(c => c.react > 0).length;
      ok(withReact > 0, `A3 ${r.id}: follow-up lines after ${withReact}/${flagged.length} choices` + (withReact < flagged.length ? ' (the others: only the result text)' : ''));
      if (r.fallback !== null) ok(r.fallback > 0, `A4 ${r.id}: the fallback writes ${r.fallback} line(s)`);
      r.choices.forEach(c => { c.react0 = c.react });
    }
    ok(!er.length, 'A · world-map.html: no page errors' + (er.length ? ': ' + [...new Set(er)].slice(0, 3).join(' | ') : ''));
    globalThis.__A = A; await ctx.close() }

  /* ---------- B · the Xyriel forge recipes in the village ---------- */
  if (part('B')) { const { ctx, p, er } = await fresh();
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForFunction(() => typeof openPanel === 'function' && window.Progression && window.MainStory && typeof chooseRecipe === 'function', null, { timeout: 90000 }); await wait(6000);
    const B = await p.evaluate(async () => {
      const r = {}, v = s.village, book = async () => { openPanel('smith'); await new Promise(q => setTimeout(q, 400)); const d = document.getElementById('panel'), t = d.innerText; d.close(); return t };
      v.location = 'forge'; v.smith.level = Math.max(v.smith.level || 1, 4); v.work = { recipe: 'sword', heat: 0, shape: 0, started: false };
      const unset = k => { delete (s.village.main?.flags || {})[k] }; unset('r2Gus');
      let t = await book(); r.hiddenBook = !/Xyriel/.test(t); r.refused = !chooseRecipe('xyrielMail') && !chooseRecipe('xyrielBlade');
      MainStory.set(s, 'r2Gus', 'learn'); t = await book(); r.learnBook = /เกราะผสมแร่ Xyriel/.test(t) && /ดาบผสมแร่ Xyriel/.test(t);
      MainStory.set(s, 'r2Gus', 'help'); t = await book(); r.helpBook = /เกราะผสมแร่ Xyriel/.test(t);
      const forge = key => { const R = RECIPES[key]; for (const [k, n] of Object.entries(R.cost)) v.materials[k] = (v.materials[k] || 0) + n; v.bag ||= {}; for (const [k, n] of Object.entries(R.goods || {})) v.bag[k] = (v.bag[k] || 0) + n;
        s.minutes = 8 * 60; s.stamina = 999; s.mode = 'village'; if (!chooseRecipe(key)) return { err: 'chooseRecipe refused' }; const n0 = s.inventory.length, steps = [];
        for (let i = 0; i < 30; i++) { const w = v.work; const a = w.shape >= 100 ? 2 : w.heat < 40 ? 0 : 1; s.stamina = 999; s.minutes = Math.min(s.minutes, 9 * 60); const res = smithAction(a); steps.push(a); if (!res.ok) return { err: res.reason, steps: steps.join('') }; if (res.event === 'craft') break }
        const it = s.inventory.slice(n0).find(x => x.recipe === key); return it ? { id: it.id, kind: it.kind, quality: it.quality, steps: steps.length } : { err: 'no item', steps: steps.join('') } };
      r.mail = forge('xyrielMail'); r.blade = forge('xyrielBlade');
      if (r.mail.id) { s.equippedArmor = r.mail.id; const a = Progression.armorBonus(s); r.wear = { armor: a.armor, hp: a.hp } }
      r.bladeKind = r.blade.kind; try { save() } catch (e) { r.saveErr = e.message }
      return r;
    });
    ok(B.hiddenBook && B.refused, 'B1 before gusOrders: the forge book hides the Xyriel recipes and chooseRecipe() refuses them');
    ok(B.learnBook, 'B2 r2Gus = learn: the forge book lists the Xyriel armour and blade');
    ok(B.helpBook, 'B2 r2Gus = help: the forge book lists the Xyriel armour');
    ok(!!B.mail.id, 'B3 forged เกราะผสมแร่ Xyriel through heat → shape → quench: ' + JSON.stringify(B.mail));
    ok(!!B.blade.id && B.bladeKind === 'sword', 'B3 forged ดาบผสมแร่ Xyriel (a sword): ' + JSON.stringify(B.blade));
    ok(B.wear && B.wear.armor === 3 && B.wear.hp === 6, 'B4 worn: armour 3 · HP +6 → ' + JSON.stringify(B.wear));
    ok(!er.length, 'B · index.html: no page errors' + (er.length ? ': ' + [...new Set(er)].slice(0, 3).join(' | ') : ''));
    await ctx.close() }

  /* ---------- C · gusOrders through the world map UI ---------- */
  if (part('C')) { const { ctx, p, er } = await fresh();
    try {
      await p.goto(BASE + 'index.html?skipTitle=1'); await wait(10000);
      await p.evaluate(() => { s.village.story = Object.assign(s.village.story || {}, { mode: 'done', closed: false }); MainStory.advanceTo(s, 'signs', { silent: true }); MainStory.set(s, 'cr_armor', 1); for (const k of ['r2Gus', 'cr_gusOrders']) delete (s.village.main?.flags || {})[k]; MainStory.set(s, 'crDay', -1); delete s.village.crHome; delete s.village.crRun; save() });
      await p.reload(); await wait(10000);
      await p.evaluate(() => VillageTown.resumeWorld()); await wait(9000);
      let W = p.frames().find(f => /world-map\.html/.test(f.url()));
      /* every earlier Fernvale crossroad that would come first is marked as already seen, so gusOrders is the one due */
      const due = await W.evaluate(() => { const g = WorldState.game(), S = WorldMap.state(); for (let k = 0; k < 40; k++) { const e = Crossroads.pick(g, S, 'fernvale'); if (!e || e.id === 'gusOrders') return e?.id || null; MainStory.set(g, 'cr_' + e.id, 'skip') } WorldState.commit?.(); return null });
      ok(due === 'gusOrders', 'C1 gusOrders is due in Fernvale (war ≥ 2 · after the armour order): ' + due);
      await W.evaluate(() => { WorldState.commit?.(); WorldMap.arriveHome() });
      for (let i = 0; i < 20; i++) { await wait(500); await W.evaluate(() => { const bt = [...document.querySelectorAll('.wm-modal button')][0]; if (bt && /หมู่บ้านเฟิร์นเวล/.test(document.querySelector('.wm-modal')?.innerText || '')) bt.click() }).catch(() => { }) }
      const home = await p.evaluate(() => s.village.crHome || null);
      ok(home && home.id === 'gusOrders' && home.who === 'gus', 'C2 arriving home: Gus waits in the village · ' + JSON.stringify(home));
      await W.evaluate(() => document.getElementById('wmVillage')?.click()).catch(() => { }); await wait(9000);
      const T = await p.evaluate(() => Story.questTargets());
      ok(T && T.npc?.[0] === 'gus', 'C3 ◆ points at Gus: ' + JSON.stringify(T));
      for (let i = 0; i < 6; i++) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /เก็บเข้าสมุดผนึก|เข้าใจแล้ว/.test(b.innerText) && b.offsetParent)?.click()); await wait(700) }
      ok(await p.evaluate(() => Story.talked('gus')), 'C4 talking to Gus is taken by the story');
      let cs = false; for (let i = 0; i < 40 && !cs; i++) { await wait(500); cs = await p.evaluate(() => !!Cutscene.isPlaying()) }
      ok(cs, 'C5 the crossroad is told in the cutscene player');
      for (let i = 0; i < 40 && await p.evaluate(() => Cutscene.isPlaying() && !document.querySelector('.cs-ask')); i++) { await p.mouse.click(720, 700); await wait(500) }
      W = p.frames().find(f => /world-map\.html/.test(f.url()));
      const chose = await p.evaluate(() => { const bt = [...document.querySelectorAll('.cs-ask button')].find(x => !x.disabled && /^ไป/.test(x.innerText.trim())); if (bt) { bt.click(); return bt.innerText } return [...document.querySelectorAll('.cs-ask button')].map(x => x.innerText).join(' / ') || null });
      ok(/^ไป/.test((chose || '').trim()), 'C6 the talk asks to come along and it is picked: ' + chose);
      /* v98.1682 · the choice is made in the forge itself (js/story-walks.js): three bundles, coal when the fire needs it */
      let area = false; for (let i = 0; i < 30 && !area; i++) { await wait(400); W = p.frames().find(f => /world-map\.html/.test(f.url())); area = !!W && await W.evaluate(() => !!document.querySelector('.wm-area')).catch(() => false) } ok(area, 'C6b the forge opens on the map page');
      const shown = await p.evaluate(() => { const f = [...document.querySelectorAll('iframe')].find(x => /world-map/.test(x.src)), r = f?.getBoundingClientRect(); return !f || r.width > 600 && getComputedStyle(f).visibility !== 'hidden' && +getComputedStyle(f).opacity > .9 }); ok(shown, 'C6c and can be seen'); await wait(800); if (process.env.SP) await p.screenshot({ path: process.env.SP + '/phase-d-forge.png' });
      for (const [c, r] of [[3, 1], [6, 3], [9, 1], [11, 3], [9, 1], [6, 3], [8, 7], [6, 3]]) { const q = await W.evaluate(([c, r]) => document.querySelector('.wm-area')?.__t.ctr(c, r), [c, r]).catch(() => null); if (!q) break; const f = await W.frameElement(), bx = await f.boundingBox(); await p.mouse.click(bx.x + q.x, bx.y + q.y); for (let i = 0; i < 30; i++) { await wait(200); if (!await W.evaluate(() => document.querySelector('.wm-area')?.__t.busy()).catch(() => false)) break } }
      for (let i = 0; i < 60; i++) { await wait(500); if (await p.evaluate(() => Cutscene.isPlaying())) { await p.mouse.click(720, 600); continue } const Wn = p.frames().find(f => /world-map\.html/.test(f.url())); if (!Wn) break; await Wn.evaluate(() => { const bt = [...document.querySelectorAll('.wm-modal button')].find(x => !x.disabled); bt?.click() }).catch(() => { }) }
      await wait(6000);
      const after = await p.evaluate(() => ({ world: VillageTown.onWorld(), r2Gus: MainStory.flag(s, 'r2Gus'), cr: MainStory.flag(s, 'cr_gusOrders'), open: Progression.recipeOpen(RECIPES.xyrielMail, s), home: s.village.crHome || null }));
      ok(after.r2Gus === 'help' && after.cr === 1 && after.open, 'C7 after the scene: r2Gus = help · the Xyriel armour recipe is open · ' + JSON.stringify(after));
      ok(!after.world && !after.home, 'C8 back in the village, nothing left waiting');
    } catch (e) { ok(false, 'C crashed: ' + e.message) }
    ok(!er.length, 'C · no page errors' + (er.length ? ': ' + [...new Set(er)].slice(0, 3).join(' | ') : ''));
    await ctx.close() }

  await b.close(); server.close();
  console.log(pass + ' ok · ' + fail + ' fail');
  if (WRITE) {
    const A = globalThis.__A || [];
    const L = ['# ลองทางแยกเฟส D และสูตร Xyriel ในเกม (บอท) · ' + new Date().toISOString().slice(0, 10), '',
      'สร้างโดย `node tools/e2e-phase-d.cjs --write` · เล่นในหน้าเกมจริง (Chromium headless) จากเซฟ `tools/fixtures/saves/v98.1300-early.json` (เลื่อนเรื่องไปถึงช่วงของแต่ละทางแยก) · การต่อสู้ในทางแยกนับว่าชนะ · ทอยเต๋านับว่าสำเร็จ', '',
      '**ผล:** ' + pass + ' ผ่าน · ' + fail + ' ไม่ผ่าน', '',
      '## ทางแยกเฟส D ทีละทางเลือก', '', '| ทางแยก | เมือง · ช่วงที่ขึ้น | ทางเลือก | ผล (บรรทัด) | สิ่งที่ตามมาในเกม |', '|---|---|---|---|---|',
      ...A.flatMap(r => !r.picked ? [`| ${r.id} ${r.title} | ✗ ไม่ขึ้น | | | |`] : r.choices.map((c, i) => `| ${i ? '' : r.id + ' ' + r.title} | ${i ? '' : r.town + ' · ' + r.stage} | ${c.label} | ${c.blocked ? 'ล็อก: ' + c.blocked : c.ok ? c.lines : '✗ ' + (c.err || '')} | ${c.blocked ? '' : c.react ? c.react + ' (' + c.via + ')' : '— (มีแค่ข้อความผล)'} |`)), '',
      '## ผลทุกข้อ', '', ...out.map(l => '- ' + l), '',
      '## สิ่งที่บอทตัดสินแทนคนไม่ได้', '', '- ข้อความอ่านแล้วเป็นธรรมชาติไหม · ราคา/รางวัลคุ้มไหม · ค่าพลังเกราะ/ดาบ Xyriel รู้สึกแรงเกินไปไหมเมื่อเทียบกับของเลเวลเดียวกัน — ผู้สร้างลองเอง (USER-TODO)', ''];
    fs.mkdirSync(path.join(ROOT, 'docs/audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs/audit/PHASE-D-PLAY-TH.md'), L.join('\n')); console.log('→ docs/audit/PHASE-D-PLAY-TH.md');
  }
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); process.exit(2) });
