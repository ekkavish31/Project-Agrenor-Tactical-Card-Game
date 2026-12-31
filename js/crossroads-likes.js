/* v98.1646 · CrossroadsLikes: which companion likes or dislikes each choice of a crossroad (js/crossroads.js EVENTS).
   Approved by the creator 25 Dec 2026 (https://claude.ai/artifact/GbEtCvJD8Aosz7ru1vNivM).
   LIKES[event id] = one string per choice, same order as EVENTS[].choices: "name++ name+ name- name--" (++ = +2 closeness … -- = −2). A name that is absent does not mind.
   Rules (tools/test-crossroads-likes.cjs): every event and every choice is listed · no choice pleases everyone: each has at least one name that dislikes it ·
   ++ / -- only where the matter touches that person's own past, and each has a reason in WHY ("event.choice.name").
   Taste of each person: kier dares, honours · bram stands by people, opens doors · luna wants the whole truth · sigrid keeps her word, speaks plainly · ren acts now, wants trust ·
   berg is careful, keeps people alive and together · olwen listens to the end, never decides for others · nadia uses guile, bows to no office · mil wants what should be told, no hush money · orla heals every side.
   Only those present react (the four on the road). In a BIG event the ones waiting at home hear of it too. Closeness = Mind.npc(id).aff (js/village-mind.js), −7 … 7 for the companions (js/bond.js). */
(function (root) {
  'use strict';
  const WHO = ['kier', 'bram', 'luna', 'sigrid', 'ren', 'berg', 'olwen', 'nadia', 'mil', 'orla'];
  const STEP = { '++': 2, '+': 1, '-': -1, '--': -2 }, MARK = { 2: '▲▲', 1: '▲', '-1': '▼', '-2': '▼▼' };
  const BIG = new Set(['corvinInvite', 'convoy', 'armor', 'languageLeaf', 'prisonerLedger', 'boudilList', 'sigrid', 'bram', 'kier', 'luna', 'supplyLedger']);
  const LIKES = {
    fugitive: ['bram++ nadia+ orla+ berg-', 'berg+ bram-- olwen- orla- nadia-', 'luna+ ren+ olwen+ kier-'],
    callup: ['sigrid+ kier+ bram- nadia-', 'orla+ bram+ sigrid-', 'nadia+ ren+ bram+ kier- sigrid-'],
    firstSick: ['berg+ luna+ olwen+ ren-', 'orla++ bram+ berg-', 'berg+ orla-- bram- olwen-'],
    mayaBroker: ['sigrid+ berg+ luna-', 'olwen+ ren+ orla+ nadia-', 'nadia+ luna- sigrid- berg-'],
    corvinInvite: ['sigrid+ ren+ kier+ nadia- berg-', 'nadia++ berg+ sigrid-- mil-', 'berg+ olwen+ ren- nadia-'],
    convoy: ['berg+ bram-- kier- mil- orla-', 'kier+ ren+ luna+ nadia+ berg-', 'sigrid+ olwen+ nadia- luna-'],
    moonRite: ['olwen+ mil+ orla+ sigrid-', 'bram+ berg+ ren+ luna-', 'luna+ kier+ ren+ berg- olwen-'],
    scent: ['luna+ mil+ sigrid-', 'sigrid+ kier+ berg+ luna-', 'nadia+ sigrid- mil- luna-', 'ren+ luna+ berg+ olwen-'],
    armor: ['kier+ olwen- orla- mil-', 'nadia+ berg+ kier- sigrid-', 'bram+ orla+ olwen+ sigrid+ kier- berg-'],
    sickRefugee: ['orla++ bram+ kier+ berg-', 'berg+ luna+ olwen- orla-', 'orla-- bram- sigrid- mil- berg+'],
    languageLeaf: ['kier+ luna- nadia- mil-', 'olwen+ mil+ ren+ kier-', 'nadia+ berg+ sigrid- luna--', 'luna++ ren+ berg-'],
    gouge: ['nadia+ bram- sigrid- orla- mil-', 'bram+ olwen+ orla+ nadia-', 'mil+ sigrid+ kier+ nadia- berg-'],
    knightWatch: ['orla+ bram+ kier++ berg-', 'sigrid+ berg+ nadia- ren-', 'kier-- orla- bram- berg+', 'kier+ olwen+ mil+ ren-'],
    prisonerLedger: ['luna+ mil+ nadia+ olwen-', 'olwen+ bram+ orla+ luna-', 'berg+ luna- bram- mil-'],
    boudilList: ['sigrid+ bram+ mil++ berg-', 'orla+ olwen+ nadia-', 'berg+ bram- sigrid- mil--'],
    lightPass: ['bram+ ren+ olwen+ berg-', 'berg+ bram- luna- olwen-', 'luna+ mil+ ren-'],
    sigrid: ['sigrid+ kier+ bram+ berg-', 'sigrid+ bram++ orla+ nadia-', 'sigrid++ berg+ kier- bram-'],
    bram: ['bram++ ren+ olwen+ berg-', 'bram-- berg+ sigrid- orla-', 'bram- sigrid+ kier+ nadia-'],
    kier: ['kier++ sigrid+ luna- bram-', 'kier- bram+ ren+ orla+ sigrid-', 'kier+ luna+ berg+ ren-'],
    luna: ['luna++ mil+ kier+ berg-', 'luna- berg+ nadia+ mil-', 'luna+ olwen+ bram+ kier-'],
    armySupply: ['kier+ sigrid+ nadia- olwen-', 'bram+ orla+ olwen+ kier- nadia-', 'nadia+ sigrid- kier- orla-'],
    caravanEscort: ['kier+ sigrid+ orla+ berg-', 'berg+ bram+ kier- ren-', 'nadia+ luna+ berg+ kier-'],
    gravenWar: ['bram+ orla+ mil+ berg-', 'nadia+ bram- mil- sigrid-', 'sigrid+ kier+ olwen+ nadia-'],
    farmLabor: ['bram+ sigrid+ olwen+ ren-', 'berg+ nadia+ sigrid-', 'olwen+ mil+ kier-'],
    refugeeShelter: ['bram+ kier+ ren+ mil+ orla-', 'orla++ berg+ bram- olwen- nadia- sigrid--', 'bram++ olwen+ sigrid+ mil+ berg-', 'sigrid++ luna+ olwen+ nadia+ kier- ren-'],
    granaryAsk: ['kier+ bram- nadia- ren-', 'nadia+ ren+ bram+ sigrid- kier-', 'olwen+ sigrid+ berg+ ren-'],
    leafBeetle: ['ren+ kier+ bram+ luna-', 'orla+ olwen+ berg+ kier-', 'luna+ mil+ bram- ren-'],
    pilgrimTwo: ['mil+ kier+ sigrid-', 'sigrid++ olwen+ kier-', 'luna+ olwen+ mil+ ren-'],
    northPriest: ['luna+ mil+ olwen+ ren- orla-', 'orla+ bram+ sigrid+ berg-', 'berg+ sigrid- orla- mil-', 'olwen+ orla+ luna+ kier-'],
    godAnswers: ['olwen+ mil+ orla+ kier-', 'luna+ berg+ mil-', 'orla+ sigrid+ luna-'],
    manMadeGod: ['mil+ ren+ luna- berg-', 'olwen+ berg+ luna+ mil-', 'orla++ bram+ olwen-'],
    dragonTale: ['luna+ mil+ ren-', 'mil++ nadia+ sigrid-', 'sigrid+ kier+ mil-- luna-'],
    dragonAsh: ['bram+ sigrid+ olwen+ luna-', 'luna+ ren+ kier+ berg-', 'berg+ sigrid+ nadia-'],
    dragonOmen: ['berg+ bram+ mil+ nadia-', 'sigrid+ olwen+ bram+ ren-', 'luna+ olwen+ kier-'],
    dragonName: ['luna++ mil+ nadia-', 'kier+ luna-- nadia- mil-', 'luna+ berg+ ren+ kier-'],
    dragonWell: ['luna+ olwen+ berg+ ren-', 'bram+ ren+ olwen+ nadia-', 'kier+ berg- luna- olwen-'],
    nirasaLedger: ['orla+ sigrid+ bram+ nadia-', 'nadia+ berg+ sigrid- mil-', 'olwen+ berg+ luna- sigrid-'],
    nolasaVote: ['berg+ olwen+ orla+ kier-', 'kier+ ren+ sigrid+ berg-', 'orla+ luna+ ren-'],
    palasaTable: ['orla+ bram+ mil+ kier-', 'sigrid+ kier+ berg+ bram- nadia-', 'berg+ luna+ orla- ren-'],
    nulasaThaw: ['sigrid+ bram+ mil+ berg-', 'mil+ luna+ berg+ ren-', 'sigrid-- bram- mil- olwen- berg+'],
    firstRumor: ['bram+ orla+ olwen+ nadia-', 'luna+ berg+ nadia+ kier-', 'kier+ luna- sigrid- mil-'],
    brookHarvest: ['bram+ sigrid+ kier+ luna-', 'olwen+ bram+ mil+ ren-', 'nadia- olwen- berg+ luna+'],
    brookBees: ['berg+ sigrid+ olwen- mil-', 'olwen+ bram+ ren+ luna-', 'luna+ orla+ berg-'],
    nirtalToll: ['orla+ bram+ kier+ nadia- sigrid-', 'sigrid+ berg+ olwen+ orla-', 'kier+ luna+ nadia- ren-'],
    noluthCaravan: ['ren+ mil+ nadia+ kier-', 'kier+ nadia-- sigrid- bram-', 'nadia+ bram+ sigrid-'],
    urathalGrain: ['orla+ bram+ olwen+ kier-', 'kier+ sigrid+ orla- nadia-', 'olwen+ mil+ berg-'],
    mirnulPapers: ['bram++ nadia+ ren+ sigrid-', 'orla+ olwen+ berg+ nadia-', 'sigrid+ bram-- mil- orla-'],
    texiaLetter: ['olwen++ bram+ kier+ berg-', 'berg+ luna+ olwen- ren-', 'olwen-- bram- mil- berg+'],
    gravenPartner: ['nadia+ berg- sigrid- mil-', 'sigrid+ berg+ kier+ nadia-', 'luna+ olwen+ berg+ ren-'],
    gravenCart: ['nadia+ mil-- luna- sigrid-', 'sigrid+ kier+ ren+ berg- nadia-', 'luna+ berg+ nadia-'],
    supplyLedger: ['luna+ sigrid+ kier+ olwen+ mil+ nadia--', 'nadia+ bram- luna- sigrid- mil-- orla-', 'berg+ luna-- sigrid- olwen- mil- kier- ren-', 'kier+ bram+ ren+ olwen+ nadia+ mil+ luna- berg- orla-'],
    gusOrders: ['bram+ sigrid+ olwen+ kier-', 'olwen+ berg+ nadia+ kier-', 'luna+ mil+ bram- ren-'],
    darrenArmor: ['sigrid+ bram+ orla+ nadia-', 'nadia+ kier-- luna- mil-', 'luna+ mil+ orla+ ren-'],
    jobWatch: ['kier+ sigrid+ bram+ nadia-', 'nadia+ kier- sigrid- bram-', 'olwen+ bram+ mil+ berg-'],
    jobHunt: ['ren++ kier+ olwen+ nadia-', 'luna+ nadia+ berg--', 'berg+ bram+ ren-- luna-'],
    jobMagus: ['luna+ olwen+ sigrid+ ren-', 'ren+ kier+ luna- sigrid-', 'luna+ nadia+ kier-'],
    jobWarden: ['orla++ olwen+ bram+ ren-', 'kier+ ren+ orla- olwen-', 'sigrid+ mil+ orla- berg-'],
    jobEye: ['nadia+ ren+ bram+ sigrid-', 'berg+ kier+ bram- nadia-', 'luna+ nadia+ sigrid- olwen- mil-'],
    lightNews: ['mil+ sigrid+ olwen+ nadia-', 'luna+ nadia+ olwen-', 'berg+ luna- mil- sigrid-'],
    shadowTrail: ['ren+ kier+ sigrid+ nadia-', 'berg+ bram+ ren- kier-', 'berg+ orla+ ren- kier-'],
    rangersMeet: ['orla+ berg+ olwen- luna-', 'ren+ luna+ olwen- orla-', 'olwen++ bram+ mil+ kier-'],
    northAsk: ['sigrid+ bram+ orla+ berg-', 'mil+ kier+ olwen+ nadia-', 'orla+ bram+ sigrid- nadia-'],
    n9Ask: ['luna+ mil+ kier+ nadia-', 'berg+ luna- mil-', 'luna+ berg+ olwen+ ren-'],
    n9Mine: ['luna+ sigrid+ olwen+ ren-', 'ren+ kier+ luna-', 'bram+ orla+ nadia-'],
    n9Shrine: ['orla+ sigrid+ luna+ nadia-', 'mil+ olwen+ luna+ ren-', 'nadia+ olwen- sigrid- orla-'],
    n9Swamp: ['kier+ ren+ sigrid+ berg-', 'berg+ nadia+ luna+ ren-', 'berg+ olwen+ orla+ kier-']
  };
  const WHY = {
    'fugitive.0.bram': 'เขาไม่เคยทนเห็นประตูปิดใส่คนที่กำลังหนี', 'fugitive.1.bram': 'เขารู้ว่าคนที่ถูกส่งตัวคืนต้องเจออะไร',
    'firstSick.1.orla': 'เธอไม่เคยปล่อยให้คนไข้อยู่คนเดียว', 'firstSick.2.orla': 'สำหรับเธอ คนป่วยไม่ใช่เรื่องของทหาร',
    'corvinInvite.1.nadia': 'เธอชอบเวลาที่คนมีอำนาจเป็นฝ่ายโดนหลอกเสียเอง', 'corvinInvite.1.sigrid': 'คำที่รับปากแล้วไม่ทำ เธอไม่นับว่าเป็นคำ',
    'convoy.0.bram': 'เขารู้ว่าคนบนเกวียนไม่ได้อยากไป',
    'sickRefugee.0.orla': 'คนรอบข้างถอยกันหมด เธอเลยยิ่งต้องเดินเข้าไป', 'sickRefugee.2.orla': 'เดินผ่านคนป่วยเป็นสิ่งเดียวที่เธอทำไม่ลง',
    'languageLeaf.2.luna': 'ความจริงครึ่งเดียวทำให้คนเข้าใจผิดทั้งเรื่อง', 'languageLeaf.3.luna': 'เธอมาสำรวจหุบนี้ก็เพื่อลายแบบนี้',
    'knightWatch.0.kier': 'นั่นคืออัศวินแบบที่เขาอยากเป็น', 'knightWatch.2.kier': 'เขาฝันอยากยืนตรงนั้นมาตั้งแต่เด็ก',
    'boudilList.0.mil': 'ชื่อที่ถูกจดไว้จะไม่หายไป และมิลเชื่อแบบนั้น', 'boudilList.2.mil': 'มิลทนฟังไม่ได้ว่าชื่อคนไม่ใช่ธุระของใคร',
    'sigrid.1.bram': 'เขาคิดว่าคนหนีหนาวควรมีประตูให้เข้าสักบาน', 'sigrid.2.sigrid': 'เธอชอบคำตอบที่ตรงกว่าคำปลอบใจ',
    'bram.0.bram': 'ไม่เคยมีใครช่วยเขาตามหาเพื่อนคนนี้', 'bram.1.bram': 'เรื่องนี้เป็นเรื่องของเขามาตลอด',
    'kier.0.kier': 'เขารอให้ใครสักคนเชื่อว่าเขาเป็นอัศวินได้', 'luna.0.luna': 'เธออยากให้ความรู้นี้มีคนอ่านก่อนจะสายไป',
    'refugeeShelter.1.orla': 'เธอรู้ว่าคนที่เดินข้ามเขามาต้องการหมอก่อนที่นอน', 'refugeeShelter.1.sigrid': 'พวกเขาเป็นคนเหนือเหมือนเธอ และถูกส่งต่อมาตลอดทางแล้ว',
    'refugeeShelter.2.bram': 'เขาชอบเห็นประตูบ้านเปิดรับคน', 'refugeeShelter.3.sigrid': 'เธอรอให้มีใครถามพวกเขาสักคำ',
    'pilgrimTwo.1.sigrid': 'บ้านเธอทางเหนือเล่าแบบเดียวกันนี้', 'manMadeGod.2.orla': 'ถ้าศรัทธารักษาคนเจ็บได้ เธอจะไม่ถามว่ามันเป็นของใคร',
    'dragonTale.1.mil': 'เรื่องที่มีคนเล่าต่อมีค่ากว่าเงินสำหรับมิล', 'dragonTale.2.mil': 'มิลไม่เคยหัวเราะใส่คนที่กำลังเล่าเรื่อง',
    'dragonName.0.luna': 'เธออยากให้สำเนาอยู่กับคนที่จะอ่านมันจริง ๆ', 'dragonName.1.luna': 'เธออยากให้ทุกคนได้อ่าน ไม่ใช่แค่ราชสำนัก',
    'nulasaThaw.2.sigrid': 'ในม้วนนั้นอาจมีชื่อคนที่เธอรู้จัก', 'noluthCaravan.1.nadia': 'ทางที่ไม่มีด่านเป็นทางของคนอย่างเธอ',
    'mirnulPapers.0.bram': 'เขาเคยเฝ้าประตูเมือง และรู้ว่าคนเฝ้าเลือกเปิดได้', 'mirnulPapers.2.bram': 'เขาเคยเฝ้าประตูเมือง และรู้ว่าคนเฝ้าเลือกเปิดได้',
    'texiaLetter.0.olwen': 'เรื่องบนเขาเป็นเรื่องบ้านของเขา', 'texiaLetter.2.olwen': 'เรื่องบนเขาเป็นเรื่องบ้านของเขา แล้วไม่มีใครยืนข้างเขา',
    'gravenCart.0.mil': 'มิลไม่แตะเงินที่แลกกับการไม่เล่า', 'supplyLedger.0.nadia': 'เธอไม่เคยเห็นใครให้ชื่อกับทางการแล้วจบดี',
    'supplyLedger.1.mil': 'มิลไม่แตะเงินที่แลกกับการไม่เล่า', 'supplyLedger.2.luna': 'หน้าที่หายไปคือหลักฐาน และเราเพิ่งบอกว่ามันไม่มี',
    'darrenArmor.1.kier': 'คนที่สวมเกราะนั้นอยู่คือคนที่เขาอยากเป็น', 'jobHunt.0.ren': 'พ่อเขาเป็นพราน และเขารอจะได้ตามรอยแบบนี้มานาน',
    'jobHunt.1.berg': 'เขาเคยช้าไปก้าวเดียว แล้วคู่ล่าของเขาไม่ได้กลับบ้าน', 'jobHunt.2.ren': 'ทุกคนบอกให้เขารอ เพราะคิดว่าเขายังเด็ก',
    'jobWarden.0.orla': 'เธอรู้ว่าบางคนแค่ต้องการให้มีคนนั่งฟัง', 'rangersMeet.2.olwen': 'เขาเชื่อว่าคนที่นั่งลงคุยกันจะฆ่ากันยากขึ้น'
  };
  /* where the face is in assets/portraits/<id>-neutral.webp, for a small round picture (background-position at size 220%) */
  const FACE = { kier: '37% 10%', bram: '50% 28%', luna: '40% 12%', sigrid: '48% 15%', ren: '45% 19%', berg: '48% 6%', olwen: '58% 34%', nadia: '42% 12%', mil: '36% 10%', orla: '46% 15%' };
  const cache = {};
  function row(eid, i) {   /* → { kier: 2, … } of one choice */
    const k = eid + '.' + i; if (cache[k]) return cache[k]; const o = {};
    for (const w of String(LIKES[eid]?.[i] || '').split(' ')) { const m = /^(\w+?)(\+\+|--|\+|-)$/.exec(w); if (m) o[m[1]] = STEP[m[2]] }
    return cache[k] = o;
  }
  const big = e => BIG.has(e?.id || e);
  /* companions who learn of this choice: the ones on the road, plus the ones waiting at home when it is BIG */
  function present(S, e) { return [...(S?.party || []), ...(big(e) ? S?.bench || [] : [])].filter(m => m && WHO.includes(m.key)).map(m => ({ key: m.key, name: m.name || root.VillageLife?.P?.[m.key]?.name || m.key })) }
  const aff = id => { try { return +root.Mind?.npc(id)?.aff || 0 } catch (x) { return 0 } };
  /* [{ key, name, d, mark, why }] strongest first; `why` only once they are a friend (closeness 6+) */
  function of(S, e, i) {
    const r = row(e.id, i);
    return present(S, e).filter(m => r[m.key]).map(m => ({ ...m, d: r[m.key], mark: MARK[r[m.key]], why: aff(m.key) >= 6 ? WHY[e.id + '.' + i + '.' + m.key] || '' : '' })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d) || b.d - a.d);
  }
  /* the choice was made: closeness moves; returns the same list as of() */
  function apply(S, e, i) {
    const list = of(S, e, i), M = root.Mind; if (!list.length || !M?.affect) return list;
    for (const x of list) M.affect(x.key, x.d, { story: true });
    try { M.save() } catch (x) { } return list;
  }
  const line = list => list.map(x => x.name + ' ' + x.mark).join(' · ');
  const api = { WHO, FACE, LIKES, WHY, BIG, MARK, row, big, present, of, apply, line };
  root.CrossroadsLikes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
