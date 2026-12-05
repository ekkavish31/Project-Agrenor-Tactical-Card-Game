/* v98.1283 · node tools/test-town-walk.cjs — walkable towns (TODO §48.5 · js/town-walk-maps.js): only the story towns · maps are valid · every town-menu option finds a station */
const fs = require('fs'), path = require('path'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
const T = require(J('town-walk-maps.js')); require(J('placeable-art.js')); const SC = require(J('story-cast.js')); const TS0 = fs.readFileSync(J('town-services.js'), 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const subs = new Set(window.PLACEABLE_ART.items.map(i => i.sub));
ok(JSON.stringify(T.TOWNS.slice().sort()) === JSON.stringify(['deepcairn', 'lakenhold', 'northgate', 'thornwatch']), 'only the story towns walk (Canon L4)');
ok(!T.has('brookmere') && !T.has('haven') && !T.has('willowshore') && !T.has('vinehollow') && !T.has('fernvale'), 'small towns stay menus');
for (const t of T.TOWNS) {
  const m = T.MAPS[T.key(t)]; ok(m && m.kind === 'town' && m.town === t && m.temp, t + ': map exists, kind town, marked temporary');
  ok(m.exit && m.floor && Math.abs(m.exit.v) <= m.floor.d && Math.abs(m.exit.u) <= m.floor.w, t + ': exit on the floor');
  const all = [...m.stations, ...m.props]; ok(all.every(x => Math.abs(x.u) <= m.floor.w && Math.abs(x.v) <= m.floor.d), t + ': everything on the floor');
  /* v98.1430 · a station whose picture was removed on purpose (Cart v98.1428 · new art to come) is a code-drawn stand-in marked temp — never a missing picture */
  ok(all.every(x => x.art.startsWith('img:') ? fs.existsSync(path.join(__dirname, '..', x.art.slice(4))) : x.temp && /^code:bld:/.test(x.art) || subs.has(x.art)), t + ': every picture exists or is a temp code stand-in');
  ok(all.every(x => !/^vt:(inn|shop|temple|healer|forge|market|player-house)|adventurer-guild|house-hero/.test(x.art)), t + ': no Fernvale buildings (creator 1 Dec · houses only)');
  ok(new Set(m.stations.map(s => s.id)).size === m.stations.length, t + ': station ids unique');
  ok(m.stations.every(s => s.actions.length && s.actions.every(a => a.startsWith('at:')) && s.door), t + ': stations hold anchors + a door');
  for (const a of ['at:inn', 'at:shop', 'at:hall', 'at:board', 'at:people', 'at:rest']) ok(m.stations.some(s => s.actions.includes(a)), t + ': has ' + a);
  /* every option the town menu can offer lands on a station of this map */
  const vals = ['inn', 'food', 'pot', 'trade', 'hall', 'rumor', 'event', 'people', ...Object.keys(T.ANCHOR)];
  ok(vals.every(v => m.stations.some(s => s.actions.includes(T.anchor(v, t, m)))), t + ': every option finds a station');
}
/* story spots of each town go to the right place (not the notice board) */
ok(T.anchor('svc:st:pit', 'deepcairn') === 'at:mine' && T.anchor('svc:st:finale', 'deepcairn') === 'at:mine' && T.anchor('svc:mine', 'deepcairn') === 'at:mine', 'deepcairn: mine spots at the mine mouth');
ok(T.anchor('svc:st:camp', 'northgate') === 'at:camp' && T.anchor('svc:st:front', 'northgate') === 'at:wall' && T.anchor('svc:st:faith', 'northgate') === 'at:faith' && T.anchor('svc:st:army', 'northgate') === 'at:depot', 'northgate: camp / wall / pilgrims / depot');
ok(['svc:bounty', 'svc:tower', 'svc:museum', 'svc:st:circuit', 'svc:blessing', 'svc:ferry'].every(v => T.anchor(v, 'lakenhold') !== 'at:board'), 'lakenhold: guild / tower / museum / temple / ferry have buildings');
ok(T.anchor('svc:guide', 'thornwatch') === 'at:lodge' && T.anchor('svc:tales', 'thornwatch') === 'at:fire' && T.anchor('svc:st:ruin', 'thornwatch') === 'at:gate', 'thornwatch: lodge / fire / forest gate');
ok(T.anchor('svc:st:collar', 'thornwatch') === 'at:rest', 'collar spot at the rest place');
ok(T.anchor('nonsense', 'deepcairn') === 'at:board', 'unknown option → notice board');
/* every story spot of a walkable town is in the anchor table */
for (const [k, o] of Object.entries(SC.SPOTS || {})) if ((o.towns || []).some(t => T.has(t)) || !o.towns) ok(T.ANCHOR['svc:st:' + k], 'anchor for story spot ' + k);
for (const t of T.TOWNS) for (const k of [...TS0.matchAll(new RegExp(t + ":\\s*\\[([^\\n]*)", 'g'))].flatMap(m => [...m[1].matchAll(/key: '([a-z]+)'/g)].map(x => x[1]))) ok(T.ANCHOR['svc:' + k], t + ': anchor for service ' + k);
/* v98.1284 · §48.5d: people wait at the station of their work · staff are unnamed sellers with existing art */
{ const ST0 = require(J('settlements.js')); global.MainStory = require(J('main-story.js')); const g = { day: 3, village: { coins: 0 } }; MainStory.advanceTo(g, 'mine', { silent: true });
  for (const t of T.TOWNS) { const L = SC.locals(g, t, ST0.LOCALS[t] || []); ok(L.length >= 2, t + ': has people at mine stage');
    for (const [n, , , pid] of L) { const a = T.person(pid, n, t); ok(T.MAPS[T.key(t)].stations.some(s => s.actions.includes(a)), t + ': ' + n + ' has a station'); } }
  ok(T.person('darren', '', 'deepcairn') === 'at:mine' && T.person('ingrid', '', 'northgate') === 'at:camp' && T.person(null, 'ท่านหญิงโอเดตต์', 'lakenhold') === 'at:museum' && T.person('lorrik', '', 'thornwatch') === 'at:gate', 'story people stand at their work');
  ok(T.person('nobody', 'ใครก็ไม่รู้', 'deepcairn') === 'at:people', 'unknown person → people square');
  const VK = fs.readFileSync(J('vendor-kinds.js'), 'utf8'); ok(Object.values(T.MAPS).every(m => m.stations.filter(s => s.vendor).every(s => new RegExp('\\b' + s.vendor.kind + ':').test(VK) && fs.existsSync(path.join(__dirname, '..', 'assets/village-town/vendors/' + s.vendor.kind + '-sw.webp')))), 'staff use existing vendor kinds + art');
  ok(Object.values(T.MAPS).every(m => m.stations.some(s => s.vendor)), 'every walk map has staff') }
/* the engine and the bridge know the town kind */
const VP = fs.readFileSync(path.join(__dirname, '..', 'village-place.html'), 'utf8'), BR = fs.readFileSync(J('village-town-bridge.js'), 'utf8'), WM = fs.readFileSync(J('world-map.js'), 'utf8');
ok(/KINDS_OK = \[[^\]]*'town'/.test(VP) && /town-walk-maps\.js/.test(VP) && /TownWalkMaps\.(MAPS\[PLACE\]|defaultOf\(PLACE\))/.test(VP), 'village-place: town kind + defaults');
ok(/function walkTown\(/.test(BR) && /walkTown,walkPick[\s\S]*?walking:/.test(BR) && /townWalk\?townWalk\.actions/.test(BR), 'bridge: walkTown + live actions');
ok(/🚶 เดินในเมือง/.test(WM) && /walkTown\(id, opts, talkers\)/.test(WM) && /startsWith\('talk:'\)/.test(WM) && /town-walk-maps\.js/.test(fs.readFileSync(path.join(__dirname, '..', 'world-map.html'), 'utf8')), 'world map: walk button + loop');
ok(/function townPeople\(\)/.test(VP) && /npc\/' \+ a\.who \+ '\/sw-stand\.webp/.test(VP) && /who: p\.pid/.test(WM), 'story people appear when their walk picture exists');
{ const MF = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/asset-manifest.json'), 'utf8')).assets; for (const w of ['darren', 'helga', 'ingrid']) for (const k of ['stand', 'walk1']) { const e = MF.find(x => x.file === 'assets/village-town/npc/' + w + '/sw-' + k + '.webp'); ok(e && (e.status === 'missing' ? e.prompt.length > 100 : true), w + ' sw-' + k + ' registered (prompt while missing)') } }
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
