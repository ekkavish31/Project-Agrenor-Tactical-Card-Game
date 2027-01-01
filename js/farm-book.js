/* THE FARM'S BOOK (v98.1817 · farm overhaul part 1) — the open book that replaced the farm window. The work itself is done on the farm with a tool in the hand
   (js/farm-tools.js · js/town3d/farm3d.js); the book shows how things stand and holds what has no place on the ground yet: basket and kitchen, the pen, helpers, additions.
   FarmBook.open(garden, { title, page, news, onChange, onClose }) — called by Garden.open. Rules: js/garden.js. Style: VA (open book, red ribbons, css/farm-book.css). */
(function (root) {
  'use strict';
  const Gd = () => root.Garden, FT = () => root.FarmTools, FA = () => root.FarmAnimals, game = () => (typeof s !== 'undefined' && s?.village ? s : root.WorldState?.game?.());
  const PAGES = [['today', 'ไร่วันนี้'], ['year', 'ปฏิทิน'], ['basket', 'ตะกร้าและครัว'], ['pen', 'คอกสัตว์'], ['crew', 'คนช่วยไร่'], ['build', 'เครื่องมือและรางน้ำ']];
  const KIT = ['weed', 'branch', 'rock', 'stump', 'fence', 'bin', 'plank', 'oldmap', 'chicken', 'sheep', 'cow', 'traveller'];   /* generated-village/farmprops.webp, 4 × 3 */
  const kit = k => { const i = KIT.indexOf(k); return `<i class="kit" style="background-position:${i % 4 / 3 * 100}% ${Math.floor(i / 4) / 2 * 100}%"></i>` };
  const beast = k => k === 'goat' ? '<i class="kit goat"></i>' : kit(k), crop = (k, n = 4) => `<img src="assets/crops/${k}-${n}.webp" alt="">`;
  const btn = (a, text, off, tip) => `<button data-a="${a}" ${off ? 'disabled' : ''} ${tip ? `title="${tip}"` : ''}>${text}</button>`;
  const row = (pic, name, sub, acts = '') => `<li>${pic ? `<span class="pic">${pic}</span>` : ''}<span class="tx"><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</span>${acts}</li>`;
  const people = () => root.VillageLife?.P || {};

  function field(G) {
    const g = Gd(), d = game().day, out = [];
    for (let r = 0; r < g.FH; r++) {
      for (let c = 0; c < g.FW; c++) { const i = r * g.FW + c, k = G.ground[i], p = G.plots[i], wet = k === 'soil' && (p?.w === d || g.wet(G, i, d)), st = p && (p.ripe ? 4 : p.g < 1 ? 1 : p.g < g.CROPS[p.crop].days * .6 ? 2 : 3);
        out.push(`<i class="t ${k === 'soil' ? 'soil' : 'grass'} ${wet ? 'wet' : ''} ${p?.dead ? 'dead' : ''} ${p?.ripe ? 'ripe' : ''}" title="${p ? g.CROPS[p.crop].name + (p.dead ? ' เหี่ยวตาย' : p.ripe ? ' สุกแล้ว' : ` ${Math.floor(p.g)}/${g.CROPS[p.crop].days} วัน${wet ? '' : ' · ยังไม่ได้น้ำ'}`) : g.DEBRIS[k]?.name || (k === 'soil' ? 'ดินว่าง' : 'หญ้า')}">${p ? crop(p.crop, st) : g.DEBRIS[k] ? kit(k) : ''}</i>`) }
      if (r % 2 === 0) out.push(`<i class="line ${G.rows?.[r / 2] ? 'on' : ''}"></i>`);
    }
    return `<div class="field">${out.join('')}</div>`;
  }
  const DRAW = {
    today(G, o) {
      const g = Gd(), v = game(), d = v.day, [, sn] = g.season(d), t = g.status(G), c = g.fieldCount(G), goals = G.home ? (() => { try { const p = root.HomeFarm.read(); return root.HomeFarm.goals(p).filter(x => !x.done).slice(0, 4) } catch (e) { return [] } })() : [], craft = root.Progression?.craftNote?.('harvest', 'dew', 'crow', 'haul', 'fish') || '';
      const todo = [t.thirsty && `รดน้ำ ${t.thirsty} ช่อง`, t.ripe && `เก็บเกี่ยว ${t.ripe} ช่อง`, c.soil - c.planted > 0 && `ดินว่างรอปลูก ${c.soil - c.planted} ช่อง`, c.debris && `ยังรกอยู่ ${c.debris} ช่อง`, G.animals.length && G.trough < G.animals.length && 'รางอาหารสัตว์ไม่พอถึงพรุ่งนี้', ...(() => { const c = { collect: 0, cure: 0, care: 0 }; for (const a of G.animals) { const n = FA().next(a); if (n) c[n === 'collect' || n === 'cure' ? n : 'care']++ } return [c.cure && `สัตว์ป่วย ${c.cure} ตัว`, c.collect && `เก็บผลผลิตจากสัตว์ ${c.collect} ตัว`, c.care && `ดูแลสัตว์ ${c.care} ตัว`] })()].filter(Boolean);
      return [`<h2>${o.title || 'ไร่ของเรา'}</h2><p class="lead">${sn} วันที่ ${g.seasonDay(d)} จาก 28 · ${g.rain(d) ? 'วันนี้ฝนตก รดน้ำให้แล้ว' : 'วันนี้ฟ้าโปร่ง'}<br>ฮิลดาว่าพรุ่งนี้${g.rain(d + 1) ? 'ฝนน่าจะตก' : 'แดดออก'}</p>
        <h3>งานที่รออยู่</h3><ul class="plain">${todo.map(x => `<li>${x}</li>`).join('') || '<li>วันนี้ไม่มีอะไรค้าง</li>'}</ul>${o.news?.length ? `<h3>เมื่อคืนที่ผ่านมา</h3><ul class="plain">${o.news.slice(0, 5).map(x => `<li>${x.replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, '').trim()}</li>`).join('')}${o.news.length > 5 ? `<li>และอีก ${o.news.length - 5} เรื่อง</li>` : ''}</ul>` : ''}${goals.length ? `<h3>เป้าหมายของไร่</h3><ul class="plain">${goals.map(x => `<li>${x.text}</li>`).join('')}</ul>` : ''}${craft ? `<p class="foot">${craft}</p>` : ''}`,
        `<h3>ผังแปลง</h3>${field(G)}<p class="foot">ดินเข้มคือได้น้ำแล้ว เส้นฟ้าคือรางน้ำ · ไถแล้ว ${c.soil} ช่อง ปลูกอยู่ ${c.planted} ช่อง<br>แห้งติดกัน 3 วันต้นจะตาย · ใส่ปุ๋ยและไม่ขาดน้ำเลยได้ดาวเพิ่ม เก็บได้มากขึ้น</p>`];
    },
    /* v98.1824 · the season on one page: festivals, birthdays, the weather Hilda can read, and the request that is waiting (js/farm-year.js) */
    year(G) {
      const Y = root.FarmYear, g = Gd(), v = game(), d = v.day; if (!Y) return ['<h2>ปฏิทิน</h2>', '']; const [, sn] = g.season(d), C = Y.calendar(d), N = Y.nextFest(d), P = people(), nm = id => id === 'mother' ? 'แม่' : P[id]?.name || id;
      const ask = (v.village.vj?.reqs || []).find(r => r.farm && !r.done && r.until >= d), known = id => { const t = Y.PEOPLE[id]; return t ? g.GOODS[t[2]].name : '' }, soon = Object.keys(Y.PEOPLE).map(id => ({ id, left: (Y.at(Y.PEOPLE[id][0], Y.PEOPLE[id][1]) - Y.dayOfYear(d) + Y.YEAR) % Y.YEAR })).sort((a, b) => a.left - b.left).slice(0, 4);
      const when = n => n === 0 ? 'วันนี้' : n === 1 ? 'พรุ่งนี้' : `อีก ${n} วัน`, sky = n => n === d || n === d + 1 ? `<i class="sky">${g.rain(n) ? 'ฝน' : 'แดด'}</i>` : '', face = id => `<img src="assets/${{ mother: 'portraits/mom-calm', dork: 'portraits/guard-neutral', vera: 'generated-village/vera', graven: 'village-town/folk-kit/head-graven' }[id] || 'portraits/' + id + '-neutral'}.webp" alt="" onerror="this.remove()">`;
      return [`<h2>${sn}</h2><div class="cal">${C.map(x => `<div class="${x.today ? 'now' : ''} ${x.past ? 'past' : ''} ${x.fest ? 'fest' : ''}" title="${[x.fest?.name, ...x.births.map(b => 'วันเกิด' + b.name)].filter(Boolean).join(' · ')}"><b>${x.n}</b>${x.births.map(b => face(b.id)).join('')}${sky(x.day)}</div>`).join('')}</div><p class="foot">ช่องสีแดงคือวันเทศกาล ใบหน้าคือวันเกิด</p>`,
        `<h2>วันที่รออยู่</h2><ul>${row(face(N.host), N.name, `${when(N.left)} · ${N.left === 0 && Y.played(v.village, N.id, d) ? 'ร่วมงานปีนี้แล้ว' : N.what}<br>${Y.seasonDay(N.from)}${N.to > N.from ? ' ถึง ' + Y.seasonDay(N.to) : ''} ${g.season(N.from)[1]} · ${N.open}:00 ถึง ${N.close}:00 น.`)}</ul>
        <h3>วันเกิด</h3><ul class="plain">${soon.map(x => `<li>${nm(x.id)} · ${when(x.left)} · ชอบ${known(x.id)}</li>`).join('')}</ul>
        <h3>คำขอจากหมู่บ้าน</h3>${ask ? `<p>${nm(ask.who)}อยากได้${ask.title}<br>${ask.hint}<br>มี ${Math.min(ask.need.n, Y.have(v.village, G, ask.need.veg))} จาก ${ask.need.n} · ได้ ${ask.reward.coins} เหรียญ และความสนิท</p>` : '<p>ตอนนี้ยังไม่มีใครขออะไร</p>'}`]
    },
    basket(G) {
      const g = Gd(), list = Object.entries(G.basket).filter(([, n]) => n > 0), sum = k => list.reduce((a, [x, n]) => a + (g.GOODS[x]?.[k] || 0) * n, 0);
      return [`<h2>ตะกร้า</h2><ul class="scroll">${list.map(([k, n]) => row(g.CROPS[k] ? crop(k) : '', g.GOODS[k]?.name || k, `${n} ชิ้น · ขายชิ้นละ ${g.GOODS[k]?.sell || 0}`)).join('') || '<li class="none">ยังว่าง เก็บผักหรือผลผลิตจากคอกก่อน</li>'}</ul>
        ${list.length ? `<div class="acts">${btn('sell', `ส่งขาย ${sum('sell')} เหรียญ`)}${btn('cook', `ทำเสบียง ${sum('food')} ห่อ`, !sum('food'))}${btn('bag', 'เก็บเข้ากระเป๋า', false, 'เอาไปวางขายที่ร้านของเราได้')}</div>` : ''}`,
        `<h2>ครัวในกระท่อม</h2><ul class="scroll">${Object.entries(g.MADE).map(([k, M]) => row('', M.name, `${Object.entries(M.from).map(([x, n]) => g.GOODS[x].name + ' ' + n).join(' + ')}<br>ขาย ${M.sell}${M.food ? ' · เสบียง ' + M.food : ''}${g.FIGHT[k] ? '<br>ในสนามรบ: ' + g.FIGHT[k] : ''}`, btn('make:' + k, 'ทำ', !g.canMake(G, k)))).join('')}</ul>`];
    },
    pen(G) {
      const g = Gd(), A = FA(), cap = A.cap(G), need = G.animals.length * A.FEED_DAYS, barn = G.animals.some(A.inBarn);
      const hearts = a => `<span class="hearts" title="หัวใจ ${A.hearts(a)} จาก 10">${Array.from({ length: 10 }, (_, k) => `<img src="assets/icons/farm/heart${k < A.hearts(a) ? '' : '-empty'}.webp" alt="">`).join('')}</span>`;
      const pet = (a, i) => { const why = A.whyNotBreed(G, i), can = A.inBarn(a) && !A.young(a) && !a.due, n = A.next(a);
        return `<li><span class="pic ${A.young(a) ? 'young' : ''}">${beast(a.kind)}</span><span class="tx"><input data-name="${i}" value="${a.name}" maxlength="16" aria-label="ชื่อสัตว์" spellcheck="false">${hearts(a)}<small>${A.state(a) || (n ? 'วันนี้ยังดูแลไม่ครบ' : 'อิ่มใจแล้ววันนี้')}</small></span>${!G.home && n ? btn('care:' + i, A.verb(a)) : ''}${can ? btn('breed:' + i, `ผสมพันธุ์<br>${A.breedCost(a)} เหรียญ`, why, why) : ''}</li>` };
      return [`<h2>คอกสัตว์</h2><p class="lead">อยู่ ${G.animals.length} จาก ${cap} ตัว${G.eggs.length ? ` · กำลังกกไข่ ${G.eggs.length} ฟอง อีก ${G.eggs[0].left} วัน` : ''}<br>ในราง ${G.trough} จาก ${need} มัด · ฟางสำรอง ${G.hay} มัด${barn ? G.out ? ' · อยู่ในทุ่ง' : ' · อยู่หน้าโรงนา' : ''}</p><ul class="scroll">${G.animals.map(pet).join('') || '<li class="none">ยังไม่มีสัตว์</li>'}</ul><div class="acts">${btn('feed', 'เติมราง', !A.room3(G))}${barn ? btn('gate', G.out ? 'ต้อนกลับ' : 'ปล่อยออกทุ่ง') : ''}${btn('hay', `ซื้อฟาง ${g.HAY.n} มัด ${g.HAY.cost} เหรียญ`)}</div>`,
        `<h2>เพิ่มสัตว์</h2><ul>${Object.entries(g.ANIMALS).map(([k, X]) => { const no = g.noRoom(G, k); return row(beast(k), X.name, no || `ให้${g.PRODUCTS[X.product].name} ${X.n}${X.every > 1 ? ' ทุก ' + X.every + ' วัน' : ' ทุกวัน'}`, btn('animal:' + k, X.cost + ' เหรียญ', no || A.room(G) < 1)) }).join('')}${row('<img src="assets/icons/farm/sign-egg.webp" alt="">', 'ฟักไข่', A.whyNotHatch(G) || `ใช้ไข่ 1 ฟอง ${A.HATCH} วันฟัก แล้วอีก ${A.LINES.chicken.grow} วันโต`, btn('hatch', 'ให้แม่ไก่กก', A.whyNotHatch(G)))}</ul>
        ${G.home ? Object.entries(g.REPAIR).filter(([k]) => !G.have[k]).map(([k, R]) => { const c = g.repairCost(k); return `<p class="foot"><b>ซ่อม${R.name}</b> · ไม้ ${c.wood} หิน ${c.stone} และ ${c.coins} เหรียญ${c.extra ? ` (รวมค่าวัสดุที่ขาด ${c.extra})` : ''}<br>${R.opens} ${btn('repair:' + k, 'ซ่อม', !c.ok)}</p>` }).join('') : G.have.barn ? '' : `<p class="foot">โรงนาทำให้เลี้ยงได้ ${g.PEN[1]} ตัว ${btn('barn', `สร้าง ${g.BARN_COST} เหรียญ`)}</p>`}<p class="foot">ลูบหัว แปรงขน และกินหญ้าในวันแดดดี เพิ่มหัวใจ · หิวหรือตากฝน หัวใจลด<br>4 ดวงได้ของขนาดกลาง 7 ดวงขนาดใหญ่ ตั้งแต่ 8 ดวงมีโอกาสได้สีทอง</p>`];
    },
    crew(G) {
      const g = Gd(), FC = root.FarmCrew, v = game(), L = people(); if (!FC) return ['<h2>คนช่วยไร่</h2><p>ยังไม่มีใครว่าง</p>', '']; const nm = id => id === 'mother' ? 'แม่' : L[id]?.name || (v.village.bench || []).find(m => m.key === id)?.name || id;
      const W = FC.workload(G), M = FC.manpower(G, v, {}), pct = W > 0 ? Math.round(Math.min(1, M / W) * 100) : 100, face = id => `<img class="face" src="assets/${id === 'vera' ? 'generated-village/vera' : 'portraits/' + (id === 'mother' ? 'mom-calm' : id + '-neutral')}.webp" alt="" onerror="this.remove()">`;
      const free = (v.village.bench || []).filter(m => m.key !== 'sib' && !FC.has(G, m.key));
      return [`<h2>คนช่วยไร่</h2><p class="lead">${(G.crew || []).length ? `งานวันนี้ต้องใช้แรง ${W.toFixed(1)} มีอยู่ ${M.toFixed(1)} ทำได้ราว ${pct}%` : 'ยังไม่มี ตอนนี้เราดูแลไร่เอง'}</p><ul class="scroll">${(G.crew || []).map(h => row(face(h.id), nm(h.id), (h.kind === 'hired' ? `ค่าจ้างวันละ ${h.wage} เหรียญ` : h.kind === 'friend' ? 'เพื่อนในทีม' : 'คนในบ้าน') + (FC.available(v, h, {}) ? '' : ' · วันนี้ไม่ว่าง'), btn('crew:rm~' + h.id, 'ให้หยุด'))).join('')}</ul><p class="foot">คนช่วยรดน้ำ เก็บของสุก และดูแลสัตว์ทุกวันที่ผ่านไป ถ้าแรงไม่พอ งานบางส่วนจะค้าง</p>`,
        `<h2>ใครมาช่วยได้บ้าง</h2><ul class="scroll">${FC.has(G, 'mother') ? '' : row(face('mother'), 'แม่', 'ช่วยดูให้โดยไม่คิดเงิน', btn('crew:add~mother~mother', 'ฝากแม่'))}${free.map(m => row(face(m.key), m.name, 'เพื่อนที่พักอยู่ ไม่คิดเงิน', btn('crew:add~' + m.key + '~friend', 'ขอให้ช่วย'))).join('')}${g.HIRABLE.filter(id => L[id] && !FC.has(G, id)).map(id => row(face(id), nm(id), L[id].role || '', btn('crew:add~' + id + '~hired', `วันละ ${FC.wage(id, L[id].role)}`))).join('')}</ul>`];
    },
    build(G) {
      const g = Gd(), F = FT(), c = g.linePrice();
      return [`<h2>เครื่องมือ</h2><ul>${F ? Object.entries(F.TOOLS).map(([k, X]) => { const N = F.needs(k); return row(`<img src="${X.img}" alt="">`, `${X.name} ระดับ ${F.level(k)}`, `${X.does} ครั้งละ ${F.REACH[F.level(k)]} ช่อง${N ? `<br>ระดับต่อไป ${F.REACH[N.to]} ช่อง: ${N.list.map(x => `<span class="${x.ok ? '' : 'lack'}">${x.name} ${x.n}</span>`).join(' ')}` : '<br>ดีที่สุดแล้ว'}`) }).join('') : ''}</ul><p class="foot">อัปเกรดได้ที่ทั่งในโรงตีเหล็ก</p>`,
        `<h2>รางน้ำและของในไร่</h2><p class="lead">รางหนึ่งแนวรดน้ำทุกวันให้แปลงสองแถวที่ติดกัน ใช้เวลาวาง ${g.LINE.minutes / 60} ชั่วโมง</p><ul>${Array.from({ length: g.LINES }, (_, k) => row('', `แนวที่ ${k + 1}`, k * 2 + 2 <= g.FH ? `แถว ${k * 2 + 1} และ ${k * 2 + 2}` : `แถว ${k * 2 + 1}`, G.rows?.[k] ? '<em>วางแล้ว</em>' : btn('line:' + k, `ไม้ ${c.wood} · ${c.coins} เหรียญ`, !c.ok, c.extra ? 'รวมค่าไม้ที่ขาด ' + c.extra + ' เหรียญ' : ''))).join('')}${Object.entries(g.ITEMS).map(([k, I]) => row('', I.name, I.text, G.have[k] ? '<em>มีแล้ว</em>' : btn('up:' + k, I.cost + ' เหรียญ'))).join('')}</ul>`];
    }
  };
  function css() { if (document.getElementById('farmBookCss')) return; const l = document.createElement('link'); l.id = 'farmBookCss'; l.rel = 'stylesheet'; l.href = 'css/farm-book.css?v=v98.1824'; document.head.append(l) }
  /* the quest card of the game page lies over this frame: it steps aside while the book is open */
  const aside = on => { try { for (let w = root, n = 0; n < 4; n++) { w.document.getElementById('storyTracker')?.style.setProperty('visibility', on ? 'hidden' : ''); if (w.parent === w) break; w = w.parent } } catch (e) { } };
  function open(G, o = {}) {
    css(); document.getElementById('farmBook')?.remove(); const d = document.createElement('div'); d.id = 'farmBook'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'สมุดไร่'); let page = DRAW[o.page] ? o.page : 'today', note = '';
    const draw = () => { const [l, r] = DRAW[page](G, o), keep = [...d.querySelectorAll('.scroll')].map(x => x.scrollTop);
      d.innerHTML = `<div class="bk"><nav>${PAGES.map(([k, n]) => `<button data-p="${k}" class="${k === page ? 'on' : ''}">${n}</button>`).join('')}</nav><button class="x" data-x aria-label="ปิดสมุด"><img src="assets/ui/close-x.webp" alt=""></button><section>${l}</section><section>${r}</section><footer>${note ? `<span class="note">${note}</span>` : ''}<span class="purse">${game().village.coins || 0} เหรียญ · ปุ๋ย ${G.fert} ถุง</span></footer></div>`;
      d.querySelectorAll('.scroll').forEach((x, i) => { x.scrollTop = keep[i] || 0 }) };
    draw(); document.body.append(d); aside(true);
    const close = () => { removeEventListener('keydown', key, true); d.remove(); aside(false); o.onClose?.() }, key = e => { if (e.target.matches?.('#farmBook input') && e.key !== 'Escape') { if (e.key === 'Enter') e.target.blur(); e.stopPropagation(); return } if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close() } };
    addEventListener('keydown', key, true);
    const timed = r => { if (r.minutes) o.after = (o.after || 0) + r.minutes; return r.say || r.why };
    const DO = { sell: () => `ขายได้ ${Gd().sell(G)} เหรียญ`, cook: () => `ได้เสบียง ${Gd().cook(G)} ห่อ`, bag: () => `เก็บเข้ากระเป๋า ${Gd().toBag(G)} ชิ้น วางขายได้ที่ร้านของเราในตลาด`, make: k => Gd().make(G, k) || `ทำ${Gd().MADE[k].name}เสร็จ เข้าตะกร้าแล้ว`,
      care: i => timed(FA().care(G, +i)), feed: () => timed(FA().feed(G)), gate: () => timed(FA().gate(G)), breed: i => FA().breed(G, +i) || `ผสมพันธุ์${G.animals[i].name}แล้ว รออีก ${FA().LINES[G.animals[i].kind].carry} วัน`, hatch: () => FA().hatch(G) || `แม่ไก่เริ่มกกไข่แล้ว รออีก ${FA().HATCH} วัน`,
      hay: () => Gd().buyHay(G) || `ได้ฟาง ${Gd().HAY.n} มัด`, animal: k => Gd().buyAnimal(G, k) || `ซื้อ${Gd().ANIMALS[k].name}เข้าคอกแล้ว อย่าลืมเตรียมฟาง`, repair: k => Gd().repair(G, k) || `ซ่อม${Gd().REPAIR[k].name}เสร็จแล้ว ${Gd().REPAIR[k].opens}`,
      barn: () => Gd().buildBarn(G) || 'สร้างโรงนาเสร็จแล้ว', crew: v => Gd().crewAct(G, v), up: k => Gd().upgrade(G, k) || `ได้${Gd().ITEMS[k].name}แล้ว`, line: k => { const why = Gd().layLine(G, +k); if (why) return why; o.after = (o.after || 0) + Gd().LINE.minutes; return `วางรางน้ำแนวที่ ${+k + 1} แล้ว` } };
    d.onchange = e => { const i = e.target.dataset?.name; if (i === undefined) return; const why = FA().rename(G, +i, e.target.value); note = why || 'ตั้งชื่อใหม่แล้ว'; if (!why) o.onChange?.(); draw() };
    d.onclick = e => { if (e.target === d || e.target.closest('[data-x]')) return close(); const p = e.target.closest('[data-p]'); if (p) { page = p.dataset.p; note = ''; return draw() }
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, v] = b.dataset.a.split(':'); note = DO[a]?.(v) || ''; o.onChange?.(); if (o.after) { FT()?.spend(o.after); o.after = 0 } draw() };
    return d;
  }
  root.FarmBook = { open, PAGES };
})(typeof window !== 'undefined' ? window : globalThis);
