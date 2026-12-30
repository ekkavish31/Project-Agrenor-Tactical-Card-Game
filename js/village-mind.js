/* v93.03 · Village mind: what the people of Fernvale know, remember and want.
   One event bus for the whole game (world map, battles, inn, village) → events live for a few days, then are forgotten.
   Each villager learns an event when they saw it, when it is about them, or later through gossip (bigger news and chattier people = sooner).
   Talking picks the most pressing thing they have not told you yet (a job report, a favour you finished, fresh news, a request, a first meeting),
   otherwise small talk — composed from opener + line + closer by personality voice, never repeating recent lines.
   Also: scenes between villagers who share a room, jobs (send someone out to work), wants (small favours with rewards), relationships.
   Save 'agrenor-mind-v1' is versioned and migrated; anything unknown is dropped instead of breaking the game.
   Content lives in js/village-lines.js; this file is logic only and runs in node for tests (tools/test-village-mind.cjs). */
(function (root) {
  'use strict';
  const KEY = 'agrenor-mind-v1', VERSION = 1, MAX_EVENTS = 120, NPC_RECENT = 15, GLOBAL_RECENT = 30, MAX_LOG = 30, MAX_WITH = 24;   /* v98.1362 · N2: per-person log (L3) and bond table (L4) — additive fields of the same save, so VERSION stays 1 */

  function create(opt = {}) {
    const LN = opt.lines || root.VillageLines;
    const people = () => opt.people || root.VillageLife?.P || {};
    const rng = opt.rng || Math.random;
    const store = opt.storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    const clock = opt.clock || (() => { const c = root.VillageClock?.read(); return c ? c.day * 24 + c.hour : 0 });
    const heroName = opt.heroName || (() => { if (root.WorldState) return root.WorldState.heroName(); try { return JSON.parse(store?.getItem('three-card-forge-v4') || '{}')?.village?.heroName || 'นักผจญภัย' } catch (e) { return 'นักผจญภัย' } });   // v94: the real save key
    const pick = a => a[Math.floor(rng() * a.length)];
    let M = null;

    /* ---------- save + migration ---------- */
    function blank() { return { v: VERSION, seq: 0, events: [], npc: {}, rel: {}, scenes: {}, jobs: {}, wants: {}, recent: [], counts: {} } }
    function migrate(m) {
      if (!m || typeof m !== 'object') return blank();
      if (!m.v) m = { ...blank(), events: Array.isArray(m.events) ? m.events : [] };   // v0 (pre-release) → v1
      const b = blank(); for (const k in b) if (m[k] == null || typeof m[k] !== typeof b[k] || Array.isArray(m[k]) !== Array.isArray(b[k])) m[k] = b[k];
      m.events = m.events.filter(e => e && typeof e.type === 'string' && typeof e.t === 'number' && LN.EVENTS[e.type]);
      for (const id of Object.keys(m.npc)) { const n = m.npc[id]; if (!n || typeof n !== 'object') { delete m.npc[id]; continue }   /* v98.1362 · N2: old saves have no log / facts / with; broken ones are reset, never thrown */
        if (!Array.isArray(n.log)) n.log = []; else n.log = n.log.filter(x => x && typeof x.k === 'string' && typeof x.t === 'number').slice(-MAX_LOG);
        if (!n.facts || typeof n.facts !== 'object' || Array.isArray(n.facts)) n.facts = {}; if (!n.with || typeof n.with !== 'object' || Array.isArray(n.with)) n.with = {} }
      m.v = VERSION; return m;
    }
    /* v97.21 (R5): several pages (village, world map, rooms) each keep a Mind; each used to write its whole cached copy and wipe what another
       page had just added. Now every read checks the stored text first and re-reads when another page wrote since — pages of one tab run on
       one thread, so a read → change → save inside one call can no longer lose someone else's update. */
    let lastRaw = null;
    function load() { let raw = null; try { raw = store?.getItem(KEY) ?? null } catch (e) { } if (M && raw === lastRaw) return M; let obj = null; try { obj = JSON.parse(raw || 'null') } catch (e) { } M = migrate(obj); lastRaw = raw; return M }
    function save() { try { const s = JSON.stringify(M); store?.setItem(KEY, s); lastRaw = s } catch (e) { } }
    function reload() { M = null; return load() }
    const npc = id => { const m = load(); const n = (m.npc[id] ||= {}); n.said ||= {}; n.recent ||= []; n.aff ??= 0; n.flags ||= {}; n.log ||= []; n.facts ||= {}; n.with ||= {}; return n };

    /* ---------- v98.1362 · N2 · L3 / L4 per-person memory (docs/NPC-DIALOGUE-LAYERS-TH.md §4.4–4.5) ----------
       L3 log: what THIS person did / went through (events whose `who` is them): the latest MAX_LOG entries in detail {t, k: type, x: short detail};
       the older ones are folded into permanent facts[type] = {n, first, last} so a long game never grows the save.
       L4 with[other]: who was around when something happened to / with `other` (witnesses, scenes) — counted per other person {n, last, k:{type:count}};
       `other` is a villager id, a companion key, or 'hero' (the player). Nothing here is shown by itself: talk() picks a "remember when" line from LN.MEMORY / LN.BOND. */
    const short = s => String(s || '').slice(0, 40);
    function note(id, type, x) {
      const n = npc(id), t = clock(); n.log.push({ t, k: type, ...(x ? { x: short(x) } : {}) });
      while (n.log.length > MAX_LOG) { const o = n.log.shift(), f = (n.facts[o.k] ||= { n: 0, first: o.t, last: o.t }); f.n++; f.last = Math.max(f.last, o.t); if (o.x) f.x = o.x }
    }
    const did = (id, type) => { const n = npc(id); return (n.facts[type]?.n || 0) + n.log.filter(x => x.k === type).length };
    const lastDetail = (id, type) => { const n = npc(id); return [...n.log].reverse().find(x => x.k === type)?.x || n.facts[type]?.x || '' };
    function bond(id, other, type) {
      if (!id || !other || id === other) return; const n = npc(id), t = clock(), w = (n.with[other] ||= { n: 0, last: t, k: {} });
      w.n++; w.last = t; w.k[type] = (w.k[type] || 0) + 1;
      const ks = Object.keys(n.with); if (ks.length > MAX_WITH) { const old = ks.sort((a, b) => n.with[a].last - n.with[b].last)[0]; if (old !== other) delete n.with[old] }
    }
    /* "remember when" lines for small talk: own history (LN.MEMORY[type]) and what they went through with someone else / with you (LN.BOND) */
    function memoryLines(id) {
      const n = npc(id), out = [], M1 = LN.MEMORY || {}, B1 = LN.BOND || {};
      for (const k of Object.keys(M1)) if (did(id, k)) { const x = lastDetail(id, k), e = { jobName: x, destName: x, event: x }; for (const t of M1[k]) out.push(fillSlots(t, e, id)) }
      for (const [o, w] of Object.entries(n.with)) for (const k of Object.keys(w.k)) { const def = (o === 'hero' ? B1.hero : B1.other)?.[k]; if (def && w.k[k] >= (def.min || 1)) for (const t of def.lines) out.push(fillSlots(t, { who: o === 'hero' ? null : o }, id)) }
      return out;
    }

    /* ---------- events ---------- */
    function emit(type, data = {}) {
      const m = load(), def = LN.EVENTS[type]; if (!def) return null;
      const e = { id: ++m.seq, type, t: data.t ?? clock(), ...data }; delete e.witness; if (data.witness) e.seen = [].concat(data.witness);
      m.events.push(e); m.counts[type] = (m.counts[type] || 0) + 1;
      { const subj = typeof e.who === 'string' && e.who ? e.who : 'hero';   /* v98.1362 · N2: L3 for the one it happened to · L4 for everyone who was there */
        if (subj !== 'hero') note(subj, type, e.jobName || e.destName || e.event || '');
        for (const w of e.seen || []) bond(w, subj, type) }
      if (e.biome) m.counts[type + '@' + e.biome] = (m.counts[type + '@' + e.biome] || 0) + 1;
      if (e.dest) m.counts[type + '@' + e.dest] = (m.counts[type + '@' + e.dest] || 0) + 1;
      prune(); save(); return e;
    }
    function prune() {
      const m = load(), now = clock();
      m.events = m.events.filter(e => now - e.t <= (LN.EVENTS[e.type]?.life || 2) * 24);
      if (m.events.length > MAX_EVENTS) m.events = m.events.slice(-MAX_EVENTS);
      const live = new Set(m.events.map(e => String(e.id)));
      for (const n of Object.values(m.npc)) for (const k in n.said || {}) if (!live.has(k)) delete n.said[k];
    }
    /* hours until a villager hears of it: big news travels fast, chatty people hear first */
    function delay(e, p) { const sal = LN.EVENTS[e.type]?.sal ?? 1, gos = p?.gossip ?? 1; return Math.max(0, (6 - sal) * (4 - gos) * 1.5) }
    function knows(id, e, now = clock()) {
      if (e.who === id || e.seen?.includes(id)) return true;
      return now >= e.t + delay(e, people()[id]);
    }
    const known = (id, now = clock()) => load().events.filter(e => knows(id, e, now));

    /* ---------- v98.1363 · N3 · knowledge gate (LN.GATES) ---------- */
    const worldNow = () => { const W = [root, root.parent, root.top].filter(Boolean), pick1 = f => W.map(w => { try { return f(w) } catch (e) { return null } }).find(Boolean); return { MS: pick1(w => w.MainStory), g: pick1(w => w.WorldState?.game?.()) } };
    /* may the story's current point be spoken of? (opt.know(need) lets tests / other pages answer instead). No story available = nothing gated may be said. */
    function know(need) {
      if (opt.know) return !!opt.know(need);
      const { MS, g } = worldNow(); if (!MS || !g || !need) return false;
      try {
        const told = !!MS.flag(g, 'ending');   /* after an ending the war / infection variables are reset, but what the story opened stays opened (same rule as tools/audit-story-progress.cjs) */
        if (need.stage) return !!MS.atLeast(g, need.stage);
        if (need.reveal) return told || !!MS.reveal(g, need.reveal);
        if (need.flag) return !!MS.flag(g, need.flag);
        if (need.war != null) return told || (MS.war(g) || 0) >= need.war;
        if (need.inf != null) return told || (MS.infection?.(g, 'fernvale') || 0) >= need.inf;
      } catch (e) { }
      return false;
    }
    /* a line is speakable when every gate whose topic it touches is open */
    const gateOk = txt => { const s = String(txt || ''); for (const gt of LN.GATES || []) if (gt.re.test(s) && !know(gt.need)) return false; return true };
    const sayable = list => (list || []).filter(gateOk);

    /* ---------- v98.1367 · N5 · level-A beats (LN.BEATS) ---------- */
    /* draft beats (status 'proposal') play only when the switch is on: opt.draftBeats · ?beats=1 on any page of the game · localStorage agrenor-draft-beats=1 — the creator tries them before approving */
    function draftOn() {
      if (opt.draftBeats != null) return !!opt.draftBeats;
      try { for (const w of [root, root.parent, root.top].filter(Boolean)) { try { if (/[?&]beats=1\b/.test(w.location?.search || '') || w.localStorage?.getItem('agrenor-draft-beats') === '1') return true } catch (e) { } } } catch (e) { }
      return false;
    }
    function beatOk(id, b) {
      const w = b.when || {}, n = npc(id), m = load();
      if (w.aff != null && n.aff < w.aff) return false; if (w.talks != null && (n.talks || 0) < w.talks) return false;
      for (const [k, c] of Object.entries(w.count || {})) if ((m.counts[k] || 0) < c) return false;
      for (const [k, c] of Object.entries(w.did || {})) if (did(id, k) < c) return false;
      for (const [k, c] of Object.entries(w.hero || {})) if ((n.with.hero?.k[k] || 0) < c) return false;
      if (w.want && !wantState(id)?.done) return false;
      if (w.war != null && !know({ war: w.war })) return false; if (w.stage && !know({ stage: w.stage })) return false;
      if (w.after && !n.flags.beats?.[w.after]) return false;
      return true;
    }
    /* the first beat of this person that is due and speakable (approved, or draft switch on), or null */
    /* a beat's text: one string, or { sister, brother } for the sibling (D1: male hero → sister follows, female hero → brother — read from PartyTalk / HeroVariant) */
    const beatRole = () => { try { const v = [root, root.parent, root.top].filter(Boolean).map(w => { try { return w.PartyTalk?.voiceOf?.('sib') } catch (e) { return null } }).find(Boolean); return v === 'sibBrother' ? 'brother' : 'sister' } catch (e) { return 'sister' } };
    const sayOf = b => typeof b.say === 'string' ? b.say : (b.say?.[beatRole()] || b.say?.sister || '');
    const dueBeat = id => { const n = npc(id), draft = draftOn(); return (LN.BEATS?.[id] || []).find(b => !n.flags.beats?.[b.id] && (b.status === 'approved' || draft) && beatOk(id, b) && gateOk(sayOf(b))) || null };
    /* a due beat spoken OUTSIDE a conversation (a companion on the road): marks it as said and returns the text, or null */
    function beatFor(id) { const b = dueBeat(id); if (!b) return null; (npc(id).flags.beats ||= {})[b.id] = clock(); const t = fillSlots(sayOf(b), {}, id); save(); return t }

    /* ---------- text ---------- */
    /* v98.1412 · Master Audit H5: a teammate who is not a villager (the sibling, key 'sib') used to show its raw id ("sibล้มกลางศึก") — a name comes from
       VillageLife.P, then the event's own whoName (js/world-map.js party:ko sends it), then a plain word; an id is never shown (tools/audit-player-text.cjs) */
    function fillSlots(txt, e = {}, self) {
      const P = people(), nm = id => P[id]?.name || id, whoNm = fb => (e.who && P[e.who]?.name) || e.whoName || fb;
      return String(txt)
        .replace(/\{self\}/g, self ? nm(self) : '').replace(/\{role\}/g, self ? P[self]?.role || '' : '').replace(/\{name\}/g, heroName())
        .replace(/\{dest\}/g, e.destName || 'ที่นั่น').replace(/\{foe\}/g, LN.FOE[e.foe] || e.foeName || 'ศัตรู').replace(/\{biome\}/g, LN.BIOME[e.biome] || 'นอกหมู่บ้าน')
        .replace(/\{who\}/g, whoNm('เพื่อนร่วมทาง')).replace(/\{other\}/g, e.who ? whoNm('ใครบางคน') : 'ใครบางคน')
        .replace(/\{days\}/g, e.days ?? 'หลาย').replace(/\{gold\}/g, e.gold ?? '').replace(/\{job\}/g, e.jobName || 'งาน').replace(/\{result\}/g, e.result || 'เรียบร้อยดี').replace(/\{event\}/g, e.event || 'เรื่องนั้น');
    }
    /* choose a line nobody said recently (this person: last 15, anyone: last 30); falls back to the least recent */
    function fresh(id, list) {
      list = sayable(list);   /* v98.1363 · N3 */
      if (!list?.length) return null;
      const n = npc(id), g = load().recent, ok = list.filter(x => !n.recent.includes(x) && !g.includes(x));
      if (ok.length) return pick(ok);
      const mine = list.filter(x => !n.recent.includes(x)); if (mine.length) return pick(mine);
      return list.slice().sort((a, b) => n.recent.indexOf(a) - n.recent.indexOf(b))[0];
    }
    function remember(id, core) {
      const n = npc(id), m = load();
      n.recent = [...n.recent.filter(x => x !== core), core].slice(-NPC_RECENT);
      m.recent = [...m.recent.filter(x => x !== core), core].slice(-GLOBAL_RECENT);
    }
    /* v98.1367 · N6 · town people (js/settlements.js LOCAL_ID) are not in VillageLife.P: their descriptor is handed in by the caller and kept here, their L0 (voice) comes from LN.LOCAL_L0 */
    const localPeople = {};
    const voiceOf = id => LN.V[(localPeople[id] || people()[id])?.voice] || LN.V.warm;
    function compose(id, core, e, { open = .5, close = .35 } = {}) {
      const v = voiceOf(id), n = npc(id);
      const o = rng() < open ? fresh(id, v.open) : '', c = rng() < close ? fresh(id, v.close.filter(Boolean)) : '';
      const parts = [o, core, c].filter(Boolean).map(s => fillSlots(s, e, id));
      remember(id, core); if (o) n.recent.push(o); if (c) n.recent.push(c); n.recent = n.recent.slice(-NPC_RECENT);
      return parts.join(' ').replace(/\s+/g, ' ').trim();
    }
    /* v98.1366 · N4 · level-B lines: this voice's own words for the current public development (LN.VOICE_NEWS · war phase 1–4 · infection at Fernvale 1–2) */
    function voiceNews(id, war, inf) {
      const V = LN.VOICE_NEWS?.[people()[id]?.voice] || LN.VOICE_NEWS?.warm; if (!V) return [];
      return [...(war >= 1 && war <= 4 ? V['war' + war] || [] : []), ...(inf >= 1 ? V['blight' + Math.min(2, inf)] || [] : [])];
    }
    function voiceNewsNow(id) {
      const { MS, g } = worldNow(); if (!MS || !g) return [];
      try { if (MS.flag(g, 'ending')) return []; return voiceNews(id, MS.war(g) || 0, MS.infection?.(g, 'fernvale') || 0) } catch (e) { return [] }
    }
    function reactLines(id, e) {
      if (e.type === 'story:stage') return { list: voiceNews(id, e.war || 0, e.inf || 0), personal: false };   /* v98.1366 · N4: the stage changed → each voice reacts in its own words */
      if (e.type === 'town:event') return { list: LN.TOWN_REACT?.[e.kind] || [], personal: false };
      /* v98.1331 · TODO §48.14 B1: main-story news — by what the player chose (e.kind), the same for every voice (compose() adds the voice) */
      if (/^story:/.test(e.type) && LN.STORY_REACT) { const R = LN.STORY_REACT[e.type.slice(6)] || LN.STORY_REACT[{ cross: 'cross', quest: 'quest', mipRan: 'mipRan', ending: 'ending' }[e.type.slice(6)]]; const list = Array.isArray(R) ? R : (R?.[e.kind] || R?.none || []); return { list, personal: false } }
      const per = LN.PERSONAL[id] || {}, keys = [e.type + '@' + e.dest, e.type + '@' + e.biome, e.type];
      for (const k of keys) if (per[k]?.length) return { list: per[k], personal: true };
      if (e.who && e.who !== id && LN.GOSSIP[e.type] && rng() < .4) return { list: LN.GOSSIP[e.type], personal: false };
      return { list: voiceOf(id).react[e.type] || [], personal: false };
    }

    /* ---------- wants ---------- */
    const wantKey = c => c.count || (c.ev + (c.dest ? '@' + c.dest : c.biome ? '@' + c.biome : ''));
    function wantMet(id, w) {
      const m = load(), c = w.cond;
      if (c.aff != null) return npc(id).aff >= c.aff;
      return (m.counts[wantKey(c)] || 0) - (m.wants[id]?.base || 0) >= (c.n || 1);
    }
    function wantState(id) { const w = LN.WANTS[id]; if (!w) return null; const s = load().wants[id]; return { def: w, asked: !!s, done: !!s?.done, met: !!s && !s.done && wantMet(id, w) } }
    function askWant(id) { const m = load(), w = LN.WANTS[id]; if (!w || m.wants[id]) return; m.wants[id] = { at: clock(), base: w.cond.dest || w.cond.aff != null ? 0 : m.counts[wantKey(w.cond)] || 0 } }
    function finishWant(id, S) {
      const m = load(), w = LN.WANTS[id]; m.wants[id].done = clock();
      if (S) { S.gold = (S.gold || 0) + (w.reward.gold || 0); S.potions = (S.potions || 0) + (w.reward.potions || 0) }
      affect(id, 2); { const g = root.Bond && root.WorldState?.game?.(); if (g?.village && !root.Bond.has(id) && root.Bond.found(g, 'giftBook')) { root.WorldState.commit?.(); emit('want:done', { who: id, witness: [id] }); return { ...w.reward, gift: root.Bond.GIFTS.giftBook.name } } }   /* v98.1784 · someone we helped gives the blank book */
      emit('want:done', { who: id, witness: [id] }); return w.reward;
    }

    /* ---------- jobs ---------- */
    const away = (id, now = clock()) => { if (root.VillageLife?.drafted?.(id)) return true; const j = load().jobs[id]; return !!j && !j.back && now < j.end };   /* v98.1464 · drafted by the call-up = away (js/village-life.js drafted) */
    /* v98.1371 · TODO §48.14 B3: the story as it is NOW (war phase · infection at Fernvale) — 0 after an ending · opt.story() lets tests answer */
    function storyNow() {
      try { if (opt.story) return opt.story(); const { MS, g } = worldNow(); if (!MS || !g || MS.flag(g, 'ending')) return { war: 0, inf: 0 }; return { war: MS.war(g) || 0, inf: MS.infection?.(g, 'fernvale') || 0 } } catch (e) { return { war: 0, inf: 0 } }
    }
    const workBlocked = (id, k, st = storyNow()) => (LN.WORK_BLOCK || []).find(b => b.who === id && b.job === k && st.inf >= b.inf);
    function canWork(id, benched) { const st = storyNow(); return (LN.WORKERS[id] || (benched ? Object.keys(LN.JOBS) : [])).filter(k => LN.JOBS[k] && !workBlocked(id, k, st)) }
    /* why this person is not taking a job right now ('' = no reason) */
    function workWhy(id) { const st = storyNow(); const b = (LN.WORK_BLOCK || []).find(x => x.who === id && st.inf >= x.inf && (LN.WORKERS[id] || []).includes(x.job)); return b ? b.why : '' }
    function startJob(id, kind, S) {
      const J = LN.JOBS[kind], m = load(); if (!J || m.jobs[id] && !m.jobs[id].back) return { ok: false, why: 'busy' };
      if (S && (S.gold || 0) < J.cost) return { ok: false, why: 'gold' };
      if (S) S.gold -= J.cost;
      m.jobs[id] = { kind, start: clock(), end: clock() + J.hours, story: Math.floor(rng() * J.stories.length) }; save(); return { ok: true, job: m.jobs[id] };
    }
    /* finish jobs whose time is up: give the reward into the world save S and tell the village */
    function tick(S) {
      const m = load(), now = clock(), out = [];
      for (const [id, j] of Object.entries(m.jobs)) {
        if (j.back || now < j.end) continue;
        const J = LN.JOBS[j.kind]; if (!J) { delete m.jobs[id]; continue }
        const st = storyNow(), hurt = rng() < (LN.JOB_RISK?.[st.war] ?? .15), story = J.stories[j.story] || pick(J.stories);
        let gain = '';
        if (J.give === 'potions') { const n = hurt ? 1 : 2; if (S) S.potions = (S.potions || 0) + n; gain = `ยาฟื้นฟู +${n}` }
        else if (J.give === 'food') { const n = hurt ? 3 : 6; if (S) S.food = (S.food || 0) + n; gain = `เสบียง +${n}` }
        else if (J.give === 'gold') { const n = (hurt ? 20 : 40) + Math.floor(rng() * 15); if (S) S.gold = (S.gold || 0) + n; gain = `+${n} 💰` }
        else if (J.give === 'reveal') { if (S) S.revealQueue = (S.revealQueue || 0) + 1; gain = 'แผนที่ทางไปจุดหมายชัดขึ้น' }
        j.back = now; j.gain = gain; j.hurt = hurt; j.storyText = story; j.reported = false;
        const result = story + (hurt ? ' แต่' + pick(st.war >= 3 && LN.JOB_HURT_WAR ? [...LN.JOB_HURT, ...LN.JOB_HURT_WAR, ...LN.JOB_HURT_WAR] : LN.JOB_HURT) : '');
        emit(hurt ? 'job:hurt' : 'job:done', { who: id, job: j.kind, jobName: J.name, result, witness: [id], t: j.end });
        if (hurt) npc(id).flags.hurtUntil = j.end + 24;
        out.push({ id, kind: j.kind, gain, hurt, story: result });
      }
      if (out.length) save(); return out;
    }

    /* ---------- v97.34 · "ถามเรื่อง…": answers on a topic the player picks — news (the latest thing they know), people (who they like or
       dislike, from the relationship table), the road (a gameplay tip, or their own stake in a destination) ---------- */
    const TIPS = ['กลางคืนข้างนอกอันตรายกว่า พักแรมก่อนมืดดีกว่า', 'เดินบนถนนโดนซุ่มน้อยกว่าในป่าเกินครึ่ง', 'เสบียงหมดกลางทางจะหิวจนเสียเลือดทุกช่อง ซื้อติดตัวไว้ก่อน',
      'ตีจากด้านหลังแรงกว่าตีตรงหน้า ด้านข้างก็ยังดี', 'ถ้าเห็นตัวใหญ่ส่องแสงรวบรวมพลัง แยกกันยืนเข้าไว้', 'ยืนบนที่สูงตีแรงกว่า ศัตรูก็รู้เรื่องนี้เหมือนกัน',
      'หมอยารักษาทั้งทีมได้ในครั้งเดียว ถูกกว่าใช้ยาทีละขวด', 'ที่วิหารภาวนาได้วันละครั้ง หายเหนื่อยไปเยอะ', 'กระดานออร์เดอร์ที่ตลาดมีงานใหม่ทุกวัน'];
    function ask(id, topic) { return guarded(id, () => ask0(id, topic)) }
    function ask0(id, topic) {
      const P = people(), now = clock(), pick = a => a[Math.floor(rng() * a.length)];
      if (topic === 'news') { const e = known(id, now).filter(x => x.who !== id).sort((a, b) => b.t - a.t)[0];
        if (!e) return compose(id, pick(['ช่วงนี้เงียบดี ไม่มีข่าวอะไรใหม่', 'ยังไม่ได้ยินอะไรเลย ถ้าเจ้ามีเรื่องเล่าก็มาเล่าให้ฟังสิ']));
        const { list } = reactLines(id, e); return compose(id, pick(list.length ? list : ['ได้ยินมาบ้างเหมือนกัน']), e) }
      if (topic === 'people') { const others = Object.keys(P).filter(k => k !== id && P[k]?.name && !P[k].visit), o = others.sort((a, b) => Math.abs(rel(id, b)) - Math.abs(rel(id, a)) || rng() - .5)[0];
        if (!o) return compose(id, 'ข้ายังไม่รู้จักใครที่นี่มากนัก'); const r = rel(id, o), nm = P[o].name;
        return compose(id, r >= 3 ? pick([`${nm}น่ะหรือ? คนดีที่สุดในหมู่บ้านเลย`, `ข้ากับ${nm}สนิทกันมาก มีอะไรก็ช่วยกัน`]) : r <= -1 ? pick([`อย่าพูดถึง${nm}ต่อหน้าข้าเลย`, `${nm}กับข้า … ไม่ค่อยลงรอยกัน`]) : pick([`${nm}? ก็รู้จักกันอยู่ ทักทายกันทุกเช้า`, `ข้ายังไม่ค่อยได้คุยกับ${nm}เท่าไหร่ ดูเป็นคนดีนะ`])) }
      const per = LN.PERSONAL[id] || {}, stake = Object.keys(per).filter(k => k.startsWith('journey:start@'));
      return compose(id, stake.length && rng() < .5 ? pick(per[pick(stake)]) : 'ข้าบอกอะไรเจ้าอย่างหนึ่งนะ — ' + pick(TIPS));
    }
    const guarded = (id, f) => { const t = f(); return gateOk(t) ? t : compose(id, 'เรื่องนั้นข้าไม่ค่อยรู้หรอก ลองถามเรื่องอื่นดูนะ', {}, { open: 0, close: 0 }) };   /* v98.1363 · N3 */

    /* v98.1367 · N6 · talking to a town person: their own (stage-aware) lines — never repeated while others are fresh, filtered by the knowledge gate, in their voice — plus
       news they WITNESSED (never gossip from far away) and the same L3/L4 memory as the villagers (affinity grows, 'hero' bond counts the talks). d = { name, role, lines } from StoryCast.locals */
    function talkLocal(id, d = {}, ctx = {}) {
      const L0 = LN.LOCAL_L0?.[id] || {}; localPeople[id] = { id, name: d.name, role: d.role, voice: L0.voice || 'warm', gossip: L0.gossip ?? 1, local: true };
      const n = npc(id), m = load(), now = clock(); n.talks = (n.talks || 0) + 1; if ((n.lastTalk || -99) < now - 3) { if (!root.Bond?.has(id)) affect(id, 1); n.lastTalk = now } bond(id, 'hero', 'talk');
      let out = null;
      const news = m.events.filter(e => e.seen?.includes(id) && !n.said[e.id]).sort((a, b) => (LN.EVENTS[b.type].sal - LN.EVENTS[a.type].sal) || (b.t - a.t));
      for (const e of news.slice(0, 2)) { n.said[e.id] = 1; const core = fresh(id, reactLines(id, e).list); if (core) { out = { kind: 'news', event: e.type, text: compose(id, core, e) }; break } }
      if (!out) { const own = (d.lines || []).filter(Boolean), pool = [...own]; if (n.aff >= 3) pool.push(...voiceOf(id).friend); out = { kind: 'small', text: compose(id, fresh(id, pool) || '…', {}, { open: .15, close: .1 }) } }
      if (!gateOk(out.text)) out = { kind: 'small', text: '…' };
      save(); return out;
    }

    /* ---------- relationships ---------- */
    const pairKey = (a, b) => [a, b].sort().join('|');
    const rel = (a, b) => load().rel[pairKey(a, b)] || 0;
    function addRel(a, b, d) { const m = load(); m.rel[pairKey(a, b)] = Math.max(-5, Math.min(10, rel(a, b) + d)) }
    /* v98.1646 · talk, gifts and favours make a companion a friend (8) at most; the last step (9–10) comes only from what the player decides (o.story · js/crossroads-likes.js). A higher value already in a save stays. */
    function affect(id, d, o = {}) { const n = npc(id); if (root.Bond?.has(id)) { n.aff = root.Bond.clamp(id, (n.aff || 0) + d); return }   /* v98.1784 · companions and the sibling: −7…+7 (js/bond.js); further only by their quests */
      const top = !o.story && people()[id]?.recruit ? Math.max(8, n.aff) : 10; n.aff = Math.max(-5, Math.min(top, n.aff + d)) }

    /* ---------- talking ---------- returns { text, kind, reward?, want?, job? } */
    function talk(id, ctx = {}) {
      const P = people(), p = P[id] || { id, name: id }, n = npc(id), m = load(), now = clock(), per = ctx.period || 'day', S = ctx.save;
      tick(S); n.talks = (n.talks || 0) + 1; if ((n.lastTalk || -99) < now - 3) { affect(id, 1); n.lastTalk = now }
      const gapPrev = now - (n.seenAt ?? -99); n.seenAt = now;   /* v98.1482 · §64: how long since you last talked to them (REPEAT chains) */
      let out = null;
      /* 1 · back from a job you sent them on */
      const j = m.jobs[id];
      if (!out && j?.back && !j.reported) { j.reported = true; out = { kind: 'job', text: compose(id, `กลับมาแล้ว! ${j.storyText}${j.hurt ? ' … แต่ข้าเจ็บมานิดหน่อย' : ''} — ได้${j.gain}`, {}, { open: .8, close: .2 }) }; delete m.jobs[id] }
      /* 2 · the favour you did for them */
      const ws = wantState(id);
      if (!out && ws?.met) { const reward = finishWant(id, S); out = { kind: 'want-done', reward, text: compose(id, ws.def.thanks, {}, { open: .6, close: 0 }) } }
      /* 2b · v98.1367 N5: a hand-written beat of theirs whose moment has come (once ever) */
      if (!out) { const b = dueBeat(id); if (b) { (n.flags.beats ||= {})[b.id] = now; out = { kind: 'beat', beat: b.id, text: compose(id, sayOf(b), {}, { open: .25, close: 0 }) } } }
      /* 3 · news they heard and have not told you yet (most important first) */
      if (!out) {
        const news = known(id, now).filter(e => !n.said[e.id] && !(e.who === id && /^(job|recruit|want)/.test(e.type)))
          .sort((a, b) => (LN.EVENTS[b.type].sal - LN.EVENTS[a.type].sal) || (b.t - a.t));
        for (const e of news.slice(0, 3)) {
          n.said[e.id] = 1; const { list } = reactLines(id, e); const core = fresh(id, list);
          if (core) { out = { kind: 'news', event: e.type, text: compose(id, core, e) }; break }
        }
      }
      /* 4 · a favour they want to ask */
      if (!out && ws && !ws.asked && n.talks >= 2) { askWant(id); out = { kind: 'want', want: id, text: compose(id, ws.def.ask, {}, { open: .7, close: 0 }) } }
      /* 5 · first meeting */
      if (!out && !n.met && p.family) n.met = now;
      /* v94.02: villagers who watched the hero grow up greet them like family; travellers and newcomers introduce themselves (voice meet lines) */
      if (!out && !n.met && p.familiar) { n.met = now; const fam = ['{name}! มาคุยกับข้าแบบนี้นาน ๆ ทีนะ', 'อ้าว {name} โตขึ้นเยอะเลยนะ จำได้ไหมตอนเด็ก ๆ เจ้าชอบวิ่งเล่นแถวนี้', 'ไง {name} วันนี้มีอะไรให้ช่วยไหม']; out = { kind: 'meet', text: compose(id, fam[(id.length + now) % fam.length], {}, { open: .3, close: .5 }) } }
      if (!out && !n.met) { n.met = now; const v = voiceOf(id); out = { kind: 'meet', text: compose(id, fresh(id, v.meet), {}, { open: 0, close: .5 }) } }
      /* 6 · small talk: their own lines for the time of day, their voice, how close you are, what changed for them */
      const smallTalk = () => {
        const v = voiceOf(id), own = [...(ctx.place === 'inn' ? p.lines?.inn || [] : []), ...(p.lines?.[per] || p.lines?.day || [])];
        let pool = [...own, ...own, ...v.small];
        if (n.aff >= 3) pool.push(...v.friend);
        if (ws?.done) pool.push(...ws.def.after, ...ws.def.after);
        if (ws?.asked && !ws.done && rng() < .3) pool.push('ยังรอเรื่องที่ข้าขอไว้นะ — ' + ws.def.hint);
        if (n.flags.hurtUntil > now) pool.push('แผลจากงานคราวก่อนยังเจ็บอยู่เลย … แต่ไม่เป็นไรหรอก');
        for (const l of memoryLines(id)) pool.push(l, l);   /* v98.1362 · N2: "remember when" — what they did / went through with you or others (L3 · L4) */
        for (const l of voiceNewsNow(id)) pool.push(l, l);
        { const { MS, g } = worldNow(); if (MS && g) for (const [k, v, t] of LN.CROSS_FOLLOW?.[id] || []) { try { if (MS.flag(g, k) === v) pool.push(t, t, t) } catch (e) {} } }   /* v98.1467 · their own crossroad, in their own words */   /* v98.1366 · N4: this voice's own words for the war / infection right now */
        { const pt = LN.PATIENT?.[id]?.[Math.min(2, storyNow().inf)]; if (pt) for (const l of pt) pool.push(l, l, l) }   /* v98.1371 · B3: the herbalist is nursing the sick (infection at Fernvale ≥ 1) */
        for (const l of warTalk()) pool.push(l);   /* v98.1245 · the war reaches village small talk (LN.WAR_TALK) */
        if (away(id, now)) pool = ['…'];
        return { kind: 'small', text: compose(id, fresh(id, pool) || '…') };
      };
      /* v98.1469 · §64 a small story of theirs that goes on one chapter a day (LN.SERIALS) — told before the usual small talk, never while away */
      if (!out && LN.SERIALS?.[id] && !away(id, now)) { const S = LN.SERIALS[id], day = Math.floor(now / 24), at = n.serial || 0; if (at < S.length && n.serialDay !== day) { n.serial = at + 1; n.serialDay = day; out = { kind: 'small', serial: at + 1, text: compose(id, S[at]) } } }
      /* v98.1482 · §64 talking to them again within an hour goes on with what they were saying (LN.REPEAT · a new set after a break) */
      if (!out && LN.REPEAT?.[id] && !away(id, now)) { const R = LN.REPEAT[id], r = (n.rep ||= { c: -1, i: 0 });
        if (gapPrev > 1) { r.c = (r.c + 1) % R.length; r.i = 0 }
        else if (r.c >= 0 && r.i < R[r.c].length) { out = { kind: 'small', repeat: r.c + ':' + r.i, text: compose(id, R[r.c][r.i], {}, { open: 0, close: 0 }) }; r.i++ } }
      if (!out) out = smallTalk();
      if (!gateOk(out.text)) out = { ...smallTalk(), kind: 'small' };   /* v98.1363 · N3: a news / job / want line that touches something the story has not opened is swapped for small talk (which is filtered line by line) */
      if (!gateOk(out.text)) out = { kind: 'small', text: '…' };
      save(); return out;
    }
    /* v98.1245 · what the village says about the war right now (js/main-story.js war phase · read from the shared game save) */
    function warTalk() {
      try {
        const W = [root, root.parent, root.top].filter(Boolean), MS = W.map(w => { try { return w.MainStory } catch (e) { return null } }).find(Boolean), g = W.map(w => { try { return w.WorldState?.game?.() || null } catch (e) { return null } }).find(Boolean);
        if (!MS || !g || !LN.WAR_TALK) return []; const en = MS.flag(g, 'ending');
        if (en) return [...(LN.WAR_TALK.after || []), ...(LN.STORY_REACT?.ending?.[en] || [])];   /* v98.1331 · B2: the ending the player reached, not one "after" for all */
        const fi = Math.min(2, MS.infection?.(g, 'fernvale') || 0);
        return [...(LN.WAR_TALK[MS.war(g)] || []), ...(fi ? LN.INF_TALK?.[fi] || [] : [])];
      } catch (e) { return [] }
    }
    /* a short line said aloud in the room (does not use up news; still avoids repeats) */
    function bubble(id, ctx = {}) {
      const P = people(), p = P[id] || {}, n = npc(id), now = clock(), per = ctx.period || 'day';
      if (rng() < .35) { const e = known(id, now).filter(e => LN.EVENTS[e.type].sal >= 2 && e.who !== id).sort((a, b) => b.t - a.t)[0]; if (e) { const core = fresh(id, reactLines(id, e).list), t = core && fillSlots(core, e, id); if (t && gateOk(t)) { remember(id, core); save(); return t } } }   /* v98.1363 · N3: a filled slot (e.g. {event}) can bring a gated word in, so the FINAL text is checked */
      const own = [...(ctx.place === 'inn' ? p.lines?.inn || [] : []), ...(p.lines?.[per] || p.lines?.day || [])], v = voiceOf(id);
      const core = fresh(id, [...own, ...own, ...v.small]); if (!core) return '';
      remember(id, core); save(); const t = fillSlots(core, {}, id); return gateOk(t) ? t : '';
    }

    /* ---------- scenes ---------- people sharing a room talk to each other */
    function sceneOk(sc, present, ctx, now) {
      if (!sc.who.every(w => present.includes(w))) return false;
      const w = sc.when || {}, last = load().scenes[sc.id];
      if (last != null && (sc.cd === 0 || now - last < sc.cd * 24)) return false;
      if (w.place && w.place !== ctx.place) return false;
      if (w.period && w.period !== ctx.period) return false;
      if (w.rel && rel(w.rel[0], w.rel[1]) < w.rel[2]) return false;
      if (w.ev) { const [t, d] = w.ev.split('@'); if (!known(sc.who[0], now).some(e => e.type === t && (!d || e.dest === d)) && !(load().counts[w.ev] > 0)) return false }
      return true;
    }
    function scene(present, ctx = {}) {
      const now = clock(), m = load(); present = present.filter(id => !away(id, now));
      const ok = LN.SCENES.filter(sc => sceneOk(sc, present, ctx, now) && sc.lines.every(([, t]) => gateOk(t)));   /* v98.1363 · N3 */
      let sc = ok.find(s => s.when?.ev) || (ok.length ? pick(ok) : null), e = {};
      if (sc) { m.scenes[sc.id] = now; for (const a of sc.who) for (const b of sc.who) bond(a, b, 'scene');   /* v98.1362 · N2: L4 — they talked together */
        if (sc.effect?.rel) addRel(...sc.effect.rel); const ev = sc.when?.ev?.split('@'); if (ev) e = load().events.filter(x => x.type === ev[0] && (!ev[1] || x.dest === ev[1])).slice(-1)[0] || {}; save(); return { id: sc.id, lines: sc.lines.map(([who, t]) => [who, fillSlots(t, e, who)]) } }
      /* nothing written for them: a small generic chat between two people (once per pair every half day) */
      const P = people(), cand = [...new Set(present)].filter(id => P[id] && !P[id].benched);   /* v98.1464 · the same person twice is one person (else b has nobody to pick) */
      if (cand.length < 2) return null;
      const a = pick(cand), b = pick(cand.filter(x => x !== a)), key = 'pair:' + pairKey(a, b);
      if (m.scenes[key] != null && now - m.scenes[key] < 12) return null;
      const tpl = pick(LN.PAIR), line = id => { const p = P[id]; const own = p.lines?.[ctx.period] || p.lines?.day || []; return fresh(id, [...own, ...voiceOf(id).small]) || '…' };
      const al = line(a), bl = line(b);
      m.scenes[key] = now; addRel(a, b, .5); bond(a, b, 'chat'); bond(b, a, 'chat'); save();
      return { id: key, lines: tpl.map(([w, t]) => { const self = w === 'a' ? a : b; return [self, fillSlots(t.replace(/\{a\}/g, P[a].name).replace(/\{b\}/g, P[b].name).replace(/\{arole\}/g, P[a].role).replace(/\{brole\}/g, P[b].role).replace(/\{aline\}/g, al).replace(/\{bline\}/g, bl), {}, self)] }) };
    }

    return { KEY, VERSION, load, save, reload, migrate, emit, prune, known, knows, talk, ask, bubble, scene, startJob, tick, away, canWork, workWhy, storyNow, wantState, rel, addRel, affect, npc, note, did, bond, memoryLines, voiceNews, talkLocal, dueBeat, beatOk, draftOn, gateOk, know, fillSlots, beatFor, sayOf, get state() { return load() } };
  }

  root.VillageMind = { create };
  if (root.VillageLines && !root.Mind) root.Mind = create();
  if (typeof module !== 'undefined' && module.exports) module.exports = { create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
