/* node tools/e2e-u1u6-handoff.cjs   (handoff U1–U6 + เกราะเฟส 1 · 5 ธ.ค. 2026 · ข้อ "ยังไม่ได้ทดสอบ")
   Checks in the real game page (save: tools/fixtures/saves/v98.1413-late.json · prologue done, at home):
     A armour: a crafted piece equipped through the game's equip() raises battleHero() armor / hpMod by the recipe's values,
       the real battle frame (BattleLauncher 'quest' profile + heroQuery) gives the hero unit that armor and maxHp, and a monster hit on the hero is cut by "เกราะ −N"
     B codex: that real fight, mounted inside the game page, writes its monster kinds into s.village.codex.mon (town-battle.js → parent CodexUI.see)
     C HUD: village frame › ตัวเรา › สารานุกรม opens #codexUI in the game page; Esc closes it
     D ✕: every window opened from the village HUD — each bare ✕ button shows the painted close-x picture (seal-ui.js) and clicking it closes the window
   Found and fixed v98.1427: Esc did not close the codex opened from the village frame (focus stayed in the iframe) · the codex ✕ lost its picture after a tab switch (seal-ui watched only body children).
   Starts its own static server. Exit code 1 when any check fails. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let ok = 0, bad = 0; const t = (n, c, x = '') => { c ? ok++ : bad++; console.log((c ? '✔ ' : '✘ ') + n + (c && !x ? '' : '  ' + x)) };

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/saves/v98.1413-late.json'), 'utf8'));
  const { chromium } = require('playwright'), b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), er = [];
  p.on('pageerror', e => er.push(e.message.slice(0, 160)));
  await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(k => { localStorage.clear(); for (const [a, v] of Object.entries(k)) localStorage.setItem(a, v) }, fx.keys);
  await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
  for (let i = 0; i < 4; i++) { const c = p.locator('button', { hasText: 'เก็บเข้าสมุดผนึก' }).first(); if (!(await c.isVisible().catch(() => false))) break; await c.click({ timeout: 3000 }).catch(() => { }); await p.waitForTimeout(1200) }

  /* ── A armour values ── */
  const A = await p.evaluate(() => {
    const P = Progression, R = P.recipes, before = P.battleHero(s, R), r = P.ZONE_RECIPES.frostPlate;
    const it = { id: s.nextId++, kind: 'armor', recipe: 'frostPlate', quality: 1 }; s.inventory.push(it); equip(it.id);
    const after = P.battleHero(s, R);
    return { worn: s.equippedArmor === it.id, id: it.id, r: { armor: r.armor, ahp: r.ahp }, before: { armor: before.armor, hp: before.hpMod }, after: { armor: after.armor, hp: after.hpMod }, q: BattleLauncher.heroQuery(s) };
  });
  t('A1 equip() puts the armour in its own slot (g.equippedArmor)', A.worn, JSON.stringify({ worn: A.worn }));
  t('A2 battleHero armor rises by the recipe (+' + A.r.armor + ')', A.after.armor - A.before.armor === A.r.armor, JSON.stringify(A));
  t('A3 battleHero hpMod rises by the recipe (+' + A.r.ahp + ')', A.after.hp - A.before.hp === A.r.ahp, JSON.stringify(A));
  /* real fight, mounted in the game page like the game does */
  const fightUrl = await p.evaluate(() => BattleLauncher.url('quest', { m: 'wolf', mc: 2, raw: BattleLauncher.heroQuery(s) + '&hmax=60&hhp=60' }));
  await p.evaluate(() => { const c = s.village.codex; if (c?.mon) delete c.mon.wolf });
  await p.evaluate(u => { const f = document.createElement('iframe'); f.id = 'e2eFight'; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9000'; f.src = u; document.body.append(f) }, fightUrl);
  let fr = null; for (let i = 0; i < 40 && !fr; i++) { await p.waitForTimeout(500); fr = p.frames().find(f => /battle-field\.html/.test(f.url()) && f.parentFrame() === p.mainFrame()) }
  let H = null; for (let i = 0; i < 30 && fr; i++) { H = await fr.evaluate(() => { const h = window.TownBattle?.hero?.(); return h ? { armor: h.armor, maxHp: h.maxHp, hp: h.hp, kinds: [...new Set((TownBattle.units() || []).filter(u => u.side === 'monster').map(u => u.kind))] } : null }).catch(() => null); if (H) break; await p.waitForTimeout(500) }
  t('A4 battle frame opened (BattleLauncher quest profile)', !!H, fightUrl.slice(0, 120));
  if (H) {
    t('A5 hero unit in the fight carries the armour (' + A.after.armor + ')', H.armor === A.after.armor, JSON.stringify(H));
    t('A6 hero unit maxHp = 60 + hpMod (' + (60 + A.after.hp) + ')', H.maxHp === 60 + A.after.hp, JSON.stringify(H));
    /* a monster hit on the hero: let the fight play by itself for a while and read the log for "เกราะ −" on the hero */
    const hit = await fr.evaluate(async () => {
      const h = TownBattle.hero(), hp0 = h.hp; const seen = [];
      const logEl = () => [...document.querySelectorAll('#fbLog, .fb-log, [id*="Log"]')].map(e => e.textContent).join('\n');
      try { TownBattle.pad.auto() } catch (e) { }
      for (let i = 0; i < 120; i++) { await new Promise(r => setTimeout(r, 500)); const L = logEl(); if (/เกราะ −\d/.test(L)) { seen.push(L.match(/[^\n]*เกราะ −\d[^\n]*/)[0].slice(0, 120)); break } if (h.hp < hp0 && i > 30) break }
      return { hp0, hp: h.hp, seen };
    }).catch(e => ({ err: e.message }));
    t('A7 a hit in the fight is cut by "เกราะ −N"', !!hit.seen?.length, JSON.stringify(hit).slice(0, 240));
    /* ── B codex ── */
    const B = await p.evaluate(() => Object.keys(s.village.codex?.mon || {}));
    t('B1 the fight wrote its monsters into s.village.codex.mon (' + H.kinds.join(',') + ')', H.kinds.length && H.kinds.every(k => B.includes(k)), 'codex.mon=' + B.join(','));
  }
  await p.evaluate(() => document.getElementById('e2eFight')?.remove()); await p.waitForTimeout(800);

  /* ── C codex from the town HUD ── */
  const vf = p.frames().find(f => /village-town\.html/.test(f.url()));
  t('C0 village frame found', !!vf);
  if (vf) {
    await vf.evaluate(() => document.querySelector('.hud-ico[data-hud="me"]')?.click()); await p.waitForTimeout(900);
    const subs = await vf.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 10).map(b => b.textContent.trim()).filter(x => /สารานุกรม/.test(x)));
    t('C1 ตัวเรา menu lists สารานุกรม', subs.length > 0, JSON.stringify(subs));
    await vf.evaluate(() => [...document.querySelectorAll('button')].find(b => /สารานุกรม/.test(b.textContent) && b.getBoundingClientRect().width > 10)?.click()); await p.waitForTimeout(1200);
    const C = await p.evaluate(() => { const d = document.getElementById('codexUI'); if (!d) return null; const r = d.querySelector('.cx-pn')?.getBoundingClientRect(); const top = r && document.elementFromPoint(r.x + r.width / 2, r.y + 30); return { vis: !!r && r.width > 100, onTop: !!top && d.contains(top), x: d.querySelector('.cx-x .seal-button-icon')?.getAttribute('src') || null } });
    t('C2 #codexUI opens in the game page, on top', !!C?.vis && C.onTop, JSON.stringify(C));
    const monTab = await p.evaluate(() => { const b = [...document.querySelectorAll('#codexUI .cx-tab')].find(x => /สัตว์|มอน/.test(x.textContent)); b?.click(); return b?.textContent || null }); await p.waitForTimeout(500);
    const wolfShown = await p.evaluate(() => /หมาป่า/.test(document.getElementById('codexUI')?.textContent || ''));
    t('C3 monster tab shows the wolf met in the fight', !!monTab && wolfShown, 'tab=' + monTab);
    const xAfter = await p.evaluate(() => { const im = document.querySelector('#codexUI .cx-x img.seal-button-icon'); return !!im && im.complete && im.naturalWidth > 0 });
    t('C3b the ✕ keeps its painted picture after a tab switch (re-render)', xAfter);
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    t('C4 Esc closes the codex', !(await p.evaluate(() => !!document.getElementById('codexUI'))));
  }

  /* ── D painted ✕ on every window opened from the HUD ── */
  const BARE = /^[✕×✖]$/;
  const scanX = () => p.evaluate(() => { const out = []; const walk = (w, where) => { try { for (const b of w.document.querySelectorAll('button')) { const r = b.getBoundingClientRect(), cs = w.getComputedStyle(b); if (r.width < 4 || cs.visibility === 'hidden' || cs.display === 'none') continue; const txt = (b.querySelector('.seal-sr')?.textContent ?? b.textContent).trim(); if (!/^[✕×✖]$/.test(txt)) continue; const im = b.querySelector('img.seal-button-icon'); out.push({ where, id: b.id || b.className.toString().slice(0, 30), painted: !!im && im.complete && im.naturalWidth > 0, src: im?.getAttribute('src') || null }) } for (const f of w.document.querySelectorAll('iframe')) walk(f.contentWindow, where + '>' + (f.id || 'iframe')) } catch (e) { } }; walk(window, 'top'); return out });
  const closeAll = async () => { for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(350) } await p.evaluate(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); document.getElementById('codexUI')?.remove(); document.getElementById('jobsUI')?.remove() }).catch(() => { }) };
  if (vf) {
    const icons = await vf.evaluate(() => [...document.querySelectorAll('.hud-ico[data-hud]')].map(e => e.dataset.hud).filter(x => x !== 'go'));
    const rows = [];
    for (const id of icons) {
      await vf.evaluate(id => document.querySelector(`.hud-ico[data-hud="${id}"]`)?.click(), id); await p.waitForTimeout(900);
      const subs = await vf.evaluate(() => [...document.querySelectorAll('.hud-menu button, .hud-sub button, .hud-pop button')].filter(b => b.getBoundingClientRect().width > 20).map(b => b.textContent.trim().slice(0, 24))).catch(() => []);
      const open = async label => { const xs = await scanX(); rows.push({ label, xs }); /* click the first painted ✕ that is on top and see it close */
        const res = await p.evaluate(() => { const vis = b => { const r = b.getBoundingClientRect(); return r.width > 4 && getComputedStyle(b).visibility !== 'hidden' }; const b = [...document.querySelectorAll('button[data-seal-icon="close"]')].filter(vis).pop(); if (!b) return null; const r = b.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!top || !b.contains(top)) return { blocked: true, id: b.id || b.className }; const box = b.closest('dialog,[id]'); b.click(); return { id: box?.id || box?.tagName, box }; }).catch(() => null);
        if (res && !res.blocked) { await p.waitForTimeout(600); rows[rows.length - 1].closed = await p.evaluate(() => !document.querySelector('dialog[open] button[data-seal-icon="close"], #codexUI, #jobsUI')).catch(() => null) } else rows[rows.length - 1].closed = res; await closeAll() };
      if (!subs.length) { await p.waitForTimeout(800); await open('ไอคอน ' + id); continue }
      for (const s of subs) { await vf.evaluate(s => [...document.querySelectorAll('button')].find(x => x.textContent.trim().slice(0, 24) === s)?.click(), s); await p.waitForTimeout(1500); await open(id + ' › ' + s); await vf.evaluate(id => document.querySelector(`.hud-ico[data-hud="${id}"]`)?.click(), id); await p.waitForTimeout(700) }
      await closeAll();
    }
    for (const r of rows) { const plain = r.xs.filter(x => !x.painted); console.log('   · ' + r.label + ' — ✕ ' + r.xs.length + (plain.length ? ' · ไม่มีภาพ: ' + plain.map(x => x.where + ' ' + x.id).join(', ') : '') + (r.closed === true ? ' · กดแล้วปิด' : r.closed === false ? ' · กด ✕ แล้วยังไม่ปิด' : r.closed?.blocked ? ' · ✕ ถูกบัง' : '')) }
    const all = rows.flatMap(r => r.xs), plain = all.filter(x => !x.painted);
    t('D1 every bare ✕ in windows opened from the HUD shows the painted close-x (' + all.length + ' found)', all.length > 0 && !plain.length, plain.map(x => x.where + ' ' + x.id).slice(0, 6).join(' | '));
    const stuck = rows.filter(r => r.closed === false || r.closed?.blocked);
    t('D2 clicking the painted ✕ closes its window', !stuck.length, stuck.map(r => r.label).join(' | '));
  }
  t('no page errors', !er.length, [...new Set(er)].slice(0, 3).join(' | '));
  await b.close(); server.close(); console.log(`\n${ok} ผ่าน · ${bad} ไม่ผ่าน`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
