/* tools/lib/crossroads-sim.cjs — play one crossroad (js/crossroads.js) through EVERY outcome on a stub save, the way js/world-map.js crossroadsAt does
   (begin → fight/check → settle · or the window closing = fallback 'fb'). Shared by tools/audit-npc-situations.cjs (ภาค E) and tools/audit-crossroads.cjs.
   REPORT ONLY — the game files are only required, never written.
     outcomesOf(CR, e)            → [[i, how]] · how: '' | 'win' | 'lose' | 'pass' | 'fail' · i = 'fb' for the fallback
     labelOf(e, i, how)           → Thai label of the outcome
     play({ CR, M, e, i, how, g, S, ctx }) → { lines, intro (a fight's lead-in), blocked, err } (sets cr_<id> like the game: i+1 or 'fb' · ctx = { passTime } as js/world-map.js gives)
     flagsOf(g) · diff(a, b) · leanKind(L0, L1) (= js/world-map.js:842) · readers(root, srcOf, key, notIn) (static grep of who reads a flag) */
'use strict';
const fs = require('fs'), path = require('path');
const HOW = { win: 'ชนะ', lose: 'แพ้', pass: 'ทอยผ่าน', fail: 'ทอยพลาด' };
function outcomesOf(CR, e) {
  const out = [];
  e.choices.forEach((ch, i) => { const mode = CR.modeOf(ch.mech); if (mode === 'fight') out.push([i, 'win'], [i, 'lose']); else if (mode === 'check') out.push([i, 'pass'], [i, 'fail']); else out.push([i, '']) });
  if (e.fallback) out.push(['fb', '']);
  return out;
}
const labelOf = (e, i, how) => i === 'fb' ? 'ไม่ได้ตัดสินใจ (หน้าต่างปิด)' : e.choices[i].label + (how ? ' · ' + HOW[how] : '');
function play({ CR, M, e, i, how, g, S, ctx = {} }) {
  try {
    if (i === 'fb') { const lines = e.fallback({ g, S, ctx }) || []; M.set(g, 'cr_' + e.id, 'fb'); return { lines } }
    const b = CR.begin(g, S, e, i, { ...ctx, rng: () => how === 'fail' ? .999 : 0 });
    if (b.blocked) { const lines = e.choices[i].run({ g, S, ctx }) || []; M.set(g, 'cr_' + e.id, i + 1); return { lines, blocked: true, why: b.lines } }
    if (b.pending) { const r = CR.settle(g, S, e, i, how === 'lose' ? 'lose' : 'win', ctx); return { ...r, lines: b.checkFailed ? [b.lines[0], ...(r.lines || [])] : r.lines || [], intro: b.lines, fight: true } }
    return b;
  } catch (er) { return { lines: [], err: er.message } }
}
/* v98.1668 · the window-closed news is told only to a player who could have met the scene (Crossroads.NEEDS): put that player's past on the stub before expire */
const REACH = { n9Ask: { vaelari: 3 }, n9Mine: { n9Asked: 1 }, n9Shrine: { n9Asked: 1 }, n9Swamp: { n9Asked: 1 }, supplyLedger: { r1Ledger: 1 }, lightNews: { cr_lightPass: 1 }, sickRefugee: { campHelped: 1 }, languageLeaf: { ruinStudy: 1 }, corvinInvite: { mipJoined: true }, moonRite: { mipJoined: true } };
const REACH_JOB = { jobWatch: 'warrior', jobHunt: 'ranger', jobMagus: 'mage', jobWarden: 'cleric', jobEye: 'rogue' };
function reach(CR, M, e, g) { for (const [k, v] of Object.entries(REACH[e.id] || {})) M.set(g, k, v); if (REACH_JOB[e.id]) g.village.character = { ...(g.village.character || {}), job: REACH_JOB[e.id] }; return !CR.NEEDS?.[e.id] || CR.NEEDS[e.id](g) }
const flagsOf = g => JSON.parse(JSON.stringify(g.village.main?.flags || {}));
const diff = (a, b) => { const out = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (JSON.stringify(a[k]) !== JSON.stringify(b[k]) && !/^(crDay)$/.test(k)) out[k] = b[k]; return out };
const leanKind = (L0, L1) => { let kind = 'none', best = 0; for (const k of Object.keys(L1)) { const d = (L1[k] || 0) - (L0[k] || 0); if (d > best) { best = d; kind = k } } return kind };   /* js/world-map.js:842 */
let JS_FILES = null;
/* every js file (but notIn) with a line that reads 'key' (a set of it is skipped) → ['js/f.js:n'] — first hit per file */
function readers(root, srcOf, k, notIn = 'crossroads.js') {
  JS_FILES ||= fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js'));
  const out = []; for (const f of JS_FILES) { if (f === notIn) continue; const ls = srcOf(f); for (let i = 0; i < ls.length; i++) if (ls[i].includes("'" + k + "'") && !/setf\(|set\(g, *'/.test(ls[i].split("'" + k + "'")[0].slice(-12))) { out.push('js/' + f + ':' + (i + 1)); break } }
  return out;
}
module.exports = { HOW, outcomesOf, labelOf, play, reach, flagsOf, diff, leanKind, readers };
