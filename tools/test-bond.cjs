/* v98.1784 · js/bond.js: numbers of the approved table, −7…+7, gifts, clues, questions, statuses in a real fight (js/flat-battle.js) — node tools/test-bond.cjs */
const path = require('path'), J = f => path.join(__dirname, '../js', f); let ok = 0, bad = 0;
const t = (n, c, x = '') => { c ? ok++ : (bad++, console.log('✗', n, x)) };
const B = require(J('bond.js')); globalThis.Bond = B; const FB = require(J('flat-battle.js'));
const S = k => B.P[k].st.slice(2).join('/');
t('table', JSON.stringify(Object.fromEntries(B.KEYS.map(k => [k, S(k)]))) === JSON.stringify({ kier: '3/6', sigrid: '1/2', bram: '20/40', luna: '3/6', ren: '3/6', berg: '1/2', olwen: '1/2', nadia: '5/10', mil: '5/10', orla: '4/8', sib: '4/8' }));
for (const k of B.KEYS) { const p = B.P[k]; t(k + ' own gift', B.GIFTS[p.love]); t(k + ' clues', ['love', 'like', 'hate'].every(x => p.clue[x] && p.say[x])); t(k + ' asks', p.ask.length >= 2 && p.ask.every(q => q.a.map(a => a[1]).join() === '1,0,-1')); if (FB.BOND_NAME[k]) t(k + ' name', FB.BOND_NAME[k] === p.st[0]) }
t('11 different gifts', new Set(B.KEYS.map(k => B.P[k].love)).size === 11 && Object.values(B.GOODS).every(x => x.gift && x.noLoot && !x.price));
/* closeness through the real mind */
const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v) }, removeItem: k => delete mem[k] };
globalThis.VillageLines ||= require(J('village-lines.js')); const M = require(J('village-mind.js')).create({ clock: () => 30, people: { bram: { recruit: 1 }, may: {} } }); globalThis.Mind = M;
M.affect('bram', 30, { story: true }); t('cap +7', M.npc('bram').aff === 7); M.affect('bram', -30); t('floor −7', M.npc('bram').aff === -7); M.affect('sib', -5); t('sibling floor 0', M.npc('sib').aff === 0); M.affect('may', 30); t('villager still 10', M.npc('may').aff === 10);
M.npc('bram').aff = 0;
const g = { village: { bag: { giftTea: 4, bearPelt: 1, koboldLamp: 1, oldCoin: 1 }, party: [{ key: 'bram', hp: 10 }, { key: 'mil', hp: 10 }] } }, give = (id, d) => B.gift(g, 'bram', id, d);
t('love +2', give('giftTea', 1).d === 2); t('one a day', !give('bearPelt', 1).ok && g.village.bag.bearPelt === 1); t('love again in 7 days +1', give('giftTea', 4).d === 1); t('like +1', give('bearPelt', 5).d === 1); t('hate −2', give('koboldLamp', 6).d === -2); t('else 0', give('oldCoin', 7).d === 0); t('love after 7 days +2', give('giftTea', 11).d === 2); t('sum', M.npc('bram').aff === 4, M.npc('bram').aff); t('used up', !g.village.bag.koboldLamp && !give('koboldLamp', 12).ok);
t('param level 1', B.param(g) === '&bond=bram:20', B.param(g)); M.affect('bram', 3); M.affect('mil', 7); t('param level 2, Mil not in battle', B.param(g) === '&bond=bram:40', B.param(g)); g.village.party[0].hp = 0; t('fallen gives nothing', B.param(g) === '');
t('question once per 3 days', B.question(g, 'mil', 5) && B.answer(g, 'mil', 2, 5).d === -1 && !B.question(g, 'mil', 7) && B.question(g, 'mil', 8)); t('clue a day', B.clue(g, 'mil', 5) && !B.clue(g, 'mil', 5));
{ const p = B.page(g, 'mil'); t('notebook hides unknown', p.tastes.every(x => x.name === '?') && p.tastes[0].quote); t('notebook shows known', B.page(g, 'bram').tastes[0].name === 'ชาป้อมยาม') }
/* fight */
const DATA = J('tactics-decks.js'); globalThis.TacticsDecks ||= require(DATA);
const mk = (bond, key, o = {}) => { const st = FB.create({ fp: 1, bounds: { u0: 0, v0: 0, u1: 9, v1: 9, minU: 0, minV: 0, maxU: 9, maxV: 9 }, kindAt: () => 'ground', cards: true, ct: true, rng: () => .99, hero: { u: 4, v: 4, hp: 60, maxHp: 60 }, allies: [{ u: 0, v: 0, key, name: key, hp: 30, maxHp: 30 }], monsters: [{ u: 5, v: 4, hp: 500, maxHp: 500, name: 'a' }, { u: 4, v: 5, hp: 500, maxHp: 500, name: 'b' }], ...o }); FB.setBond(st, bond); return st };
module.exports = { mk };
const h = st => st.units.find(u => u.id === 'hero'), play = (st, id) => { st.deck.combat.hand[0] = { id, uid: 'x' + Math.random() }; st.spent = 0; h(st).stamina = 100; st.target = st.units.find(u => u.name === 'a').id; return (FB.playCombatCard || FB.play || FB.playCombat)(st, 0) };
try {
  const dmg = (b, k, id) => { const st = mk(b, k), a = play(st, id), c = play(st, id); return [a, c].map(r => r.hits?.[0]?.damage ?? r.reason) };
  const w0 = dmg(null, 'kier', 'attack'), w1 = dmg({ kier: 6 }, 'kier', 'attack'); t('Kier first weapon card only', w1[0] === w0[0] + 6 && w1[1] === w0[1], [w0, w1].join('|'));
  const s0 = dmg(null, 'luna', 'attack'), s1 = dmg({ luna: 6 }, 'luna', 'attack'); t('Luna not on weapon cards', s0.join() === s1.join());
  { const el = ['ember', 'fireball', 'thunder', 'tide'].find(id => FB.isSpell(id)); const a = dmg(null, 'luna', el), b = dmg({ luna: 6 }, 'luna', el); t('Luna first element card', b[0] > a[0] && b[1] === a[1], el + [a, b].join('|')) }
  { const st = mk({ kier: 6 }, 'kier'); st.units.find(u => u.key === 'kier').hp = 0; t('gone when he falls', play(st, 'attack').hits[0].damage === w0[0]) }
  { const st = mk({ kier: 6 }, 'kier'); st.deck.combat.hand[0] = { id: 'attack', uid: 'p' }; st.target = st.units.find(u => u.name === 'a').id; const pv = FB.preview(st, 0); t('preview tells it', pv.total === w0[0] + 6, pv.total) }
  { const st = mk({ sib: 8 }, 'sib'), c = FB.cardRule('attack').st; play(st, 'attack'); t('sibling first card cheaper', h(st).stamina === 100 - c + Math.min(8, c), h(st).stamina); play(st, 'attack'); t('then full price', h(st).stamina === 100 - c) }
  t('Berg first turn', mk({ berg: 1 }, 'berg').mp === 1 && mk(null, 'berg').mp === 0);
  const hit = (b, k) => { const st = mk(b, k), m = st.units.find(u => u.name === 'a'), H = h(st), r = []; H.guard = 0; for (let i = 0; i < 2; i++) { const x = H.hp; FB.hurt(st, H, 20); r.push(x - H.hp) } return r };
  if (FB.hurt) { t('Bram first hit', hit(null, 'bram').join() === '20,20' && hit({ bram: 40 }, 'bram').join() === '12,20', hit({ bram: 40 }, 'bram')); t('Sigrid two foes near', hit({ sigrid: 2 }, 'sigrid').join() === '18,18', hit({ sigrid: 2 }, 'sigrid')) } else t('hurt exported', false);
  if (FB.tickStatus) for (const [n, want] of [[0, 4], [1, 2], [2, 0]]) { const st = mk(n ? { olwen: n } : null, 'olwen'), H = h(st); H.sts = { burn: 2 }; FB.tickStatus(st, H); t('Olwen ' + n, 60 - H.hp === want, 60 - H.hp) } else t('tick exported', false);
} catch (e) { bad++; console.log('✗ fight', e.stack) }
console.log(`bond: ${ok} ok, ${bad} failed`); process.exit(bad ? 1 : 0);
