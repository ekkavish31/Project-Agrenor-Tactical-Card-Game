---
name: npc-authoring
description: Required checklist for Project A (Agrenor) whenever you CREATE a new NPC / character (Fernvale villager, visitor, companion, town person, story-cast character, scene-only speaker) or EDIT an existing one (name, voice, backstory, lines, schedule, story role, removal, merge). Covers where the data lives, canon/proposal rules, and the readiness gates every character must pass — DIALOGUE: identity & own voice, unique lines, the 5 dialogue layers (L0–L4), a context-correct answer in every situation, reactions to player choices / endings / brother-sister lead, storyline knowledge gate and continuity; BEHAVIOUR: daily routine, travel/presence, personality in actions, relations and actions with other NPCs, relation with the player, memory, work, wants, reaction to the world, companion kit, state continuity; EVERY SYSTEM: world sprite, portraits, on-screen name, voice audio, quests/story presence (softlock), battle/cards, shops, faction, village systems, save/id migration, registries, tests, performance, canon status & secrecy boundary — plus the audit commands to prove it. Use for "สร้าง NPC", "เพิ่มตัวละคร", "แก้ NPC", "แก้บทพูด", "แก้ตาราง/กิจวัตร NPC", "เพิ่มคนในเมือง", "ตัวละครใหม่", "เพื่อนร่วมทางใหม่".
---

# สร้าง / แก้ NPC และตัวละคร — ต้องพร้อมทุกหัวข้อ (ผู้สร้างสั่ง 4 ธ.ค. 2026)

ตอบผู้ใช้เป็นภาษาไทย · ใช้ทุกครั้งที่ **สร้าง** หรือ **แก้** NPC/ตัวละคร (รวมแก้บทพูด เปลี่ยนชื่อ ลบ หรือรวมตัวละคร) · ที่มาของหัวข้อ: Master Audit ข้อ 1ข (`.claude/skills/master-audit/SKILL.md`)

## 0. อ่านก่อนลงมือ
- `AGENTS.md` · `docs/TODO.md` ข้อ 0–2 (กฎเวอร์ชัน/แคช/เซฟ) · `docs/NPC-DIALOGUE-LAYERS-TH.md` (5 ชั้น L0–L4 · ระดับ A/B/C · ตัวกรองความรู้ · รายชื่อ A1) · `docs/CHARACTER-VOICES-TH.md`
- งานที่แตะเนื้อเรื่อง: `docs/lore/CURRENT-ERA-CANON.md` + `docs/lore/GAME-LORE-REVISION-BRIEF.md` + TODO ข้อ 11 — ข้อเสนอใน Brief ไม่ใช่ canon
- **ตัวละครใหม่ / ข้อเท็จจริงใหม่ / บทที่ AI ร่าง = [ข้อเสนอ]** จนกว่าผู้สร้างอนุมัติ (BEATS ใช้ `status: 'proposal'`) · ห้ามแต่ง canon มาอุดช่อง · ห้ามเปิดเผยปริศนาเกินขอบเขต
- ก่อนสร้างคนใหม่: หาคนที่มีอยู่แล้วที่ใช้แทนได้ก่อน (อ้าง path + ID)

## 1. ข้อมูลอยู่ที่ไหน
| ชนิด | ที่อยู่ |
|---|---|
| ชาวเฟิร์นเวล / ผู้มาเยือน / เพื่อนร่วมทาง | `js/village-life.js` `add(id, { name, role, age, look, home, sched, trait, story, likes, voice, gossip, lines: {morning, day, evening, night, inn}, about, origin, visit, recruit, from })` · `familiar`/`family` |
| บทตามเหตุการณ์ / คำขอ / beat / ฉากคุยกัน / งาน | `js/village-lines.js` `PERSONAL[id]['event@dest']` · `WANTS[id]` (ask · thanks · hint · after · cond · reward) · `BEATS[id]` (when · say · status) · `SCENES` · `PATIENT` · `WORKERS` · `WORK_BLOCK` |
| บุคลิกเสียง (แม่แบบร่วม) | `VillageLines.V[voice]` · `VOICE_NEWS[voice]` — ใช้ร่วมกันทุกคนในเสียงนั้น และใช้ "ข้า" |
| คนเมืองอื่น | `js/settlements.js` `LOCALS` + `localId` · เสียง `VillageLines.LOCAL_L0[id]` · บทตามช่วงเรื่อง/ทางเลือก `js/story-cast.js` (`EXTRA` · `REACT` · `newsFor`) |
| ตัวละครเนื้อเรื่อง | `js/story-cast.js` `CAST` (town · from · lines(g)) |
| ผู้พูดในคัทซีน | `js/story-data.js` `SPEAKERS` (ชื่อแฝง: `mom→mother` `elder→oren` `guard→dork` `grev→graven`) · บรรทัด `{who, text, lead?}` ใน story-data / endings / battle-talk / set-pieces / milestone-scenes / story-quests |
| พี่น้อง | `js/party-talk.js` `SAY.sibSister` / `sibBrother` · `BEATS.sib` แบบ `{sister, brother}` |
| ภาพ | sprite `assets/village-town/npc/<id>/` (sw/se/ne/nw-stand + walk) · portrait `assets/portraits/` · ไม่มีภาพ = ใส่ `docs/USER-TODO.md` |
| เซฟ | id คนอยู่ในเซฟ `agrenor-mind-v1` (npc · rel · wants · jobs) และทีม — **เปลี่ยน id = ต้องมี migration** |

## 2. ประตูความพร้อม (ทุกข้อต้อง ✅ หรือเขียนชัดว่า "ว่าง" / "รอผู้สร้าง")
1. **ตัวตน (L0):** ชื่อสะกดเดียวกันทุกไฟล์ · บทบาท · voice · **สรรพนามบุรุษที่หนึ่งแบบเดียว** (ถ้าไม่ใช่ "ข้า" ต้องระบุว่าแม่แบบร่วมจะพูด "ข้า" ทับ — ยังเป็นเรื่องรอผู้สร้างตัดสิน) · บทประจำตัวทุกช่วงเวลาที่เขาอยู่ (`sched`) + `about` · **เรื่องหลังต้องเล่าผ่านบทพูด** (ข้อความ `story` ไม่แสดงในเกม — `js/place-services.js:203` แสดง `about` แทน)
2. **Unique:** ไม่ซ้ำ/เกือบซ้ำกับใคร (รวมบทในคัทซีนของตัวเอง) · ไม่ใช่บทที่ใครพูดก็ได้ · ไม่หมดเร็ว (คนเมือง: อย่างน้อยหลายประโยคต่อช่วงเรื่องที่เขาอยู่ — ตัวเลขเป้ารอ `docs/NPC-DIALOGUE-LAYERS-TH.md` §7.4)
3. **ครบ 5 ชั้น:** L0 ตัวตน · L1 เส้นเรื่องที่ผูกกับเขา (PERSONAL/BEATS/บทตามช่วงเรื่อง) · L2 เมืองของเขาเปลี่ยนตามเรื่อง (สงคราม · การระบาดที่เมืองเขา) · L3 สิ่งที่เขาทำ (งาน · คำขอ · เหตุการณ์ที่เกิดกับเขา) · L4 ความสัมพันธ์ (ฉากกับคนอื่น · พูดถึงกันสองทาง) — ชั้นที่ไม่มีข้อมูลเขียนว่า "ว่าง" ไม่เดา
4. **ทุกสถานการณ์ได้คำตอบที่ถูกบริบท** (หลัก §1 ข้อ 2: ไม่ต้องเขียนครบทุกกรณี แต่ห้าม ✗): ช่วงเรื่องที่เขาอยู่ · สงคราม 1–4/หลังจบ · การระบาด · เหตุการณ์ที่เขาเห็น/ได้ยิน · ความสนิท · เวลา/สถานที่ · บาดเจ็บ/ไปทำงาน/คำขอ/beat → เกรด **A** บทเขียนมือตรงสถานการณ์ · **B** แม่แบบเติมข้อมูล · **C** คุยเล่นสำรอง · **✗** เงียบ/ผิดบริบท/พูดล่วงหน้า/ขัดสถานะ · ตัวละครระดับ A1 ต้องได้ A ในจังหวะสำคัญของตัวเอง
5. **ทางเลือกและตอนจบ:** ถ้าตัวละครผูกกับทางแยก/เควส/ตอนจบ — มีปฏิกิริยาต่อทุกผลที่เขาควรรู้ (`REACT` ใน `js/story-cast.js` ตามธง `cr_<id>` · ตอนจบ 4 แบบ) · ห้ามพูดถึงสิ่งที่ผู้เล่นไม่ได้ทำ · บทที่ขึ้นกับพี่ชาย/พี่สาว (`lead`) ต้องมีทั้งสองฝั่ง
6. **เส้นเรื่อง:** ไม่พูดล่วงหน้า (ผ่าน `VillageLines.GATES` / `gateOk`) · บทที่เขียนให้ช่วงเรื่องไหนต้องพูดได้จริงในช่วงนั้น (ไม่ถูกตัวกรองบล็อกจนเงียบ) · สิ่งที่เกิดแล้วไม่ถูกพูดเหมือนยังไม่เกิด
7. **ภาพ/ตาราง/เซฟ:** sprite/portrait หรือรายการเจนภาพใน USER-TODO · `sched`/`home` ไม่ชนคนอื่น · id คงที่ (เปลี่ยน = migration + ตรวจทุกที่อ้าง)

## 2ข. ประตูพฤติกรรม (ผู้สร้างสั่ง 4 ธ.ค. 2026 · รายละเอียด/ช่องว่างของระบบ `docs/NPC-DIALOGUE-LAYERS-TH.md` §8)
ทุกข้อต้อง ✅ หรือเขียนว่า "ว่าง"/"ไม่ใช้กับตัวนี้" · บทพูดกับการกระทำต้องไม่ขัดกัน · ข้อที่ระบบยังไม่มี (ดู "ช่องว่าง" ใน §8) ไม่บังคับ แต่ต้องจดว่าตัวละครนี้จะต้องใช้เมื่อมีระบบ
| # | หัวข้อ | ใช้กับ | ต้องพร้อม | ระบบที่มี |
|---|---|---|---|---|
| B1 | กิจวัตร | ทุกคนที่อยู่ในเมือง/หมู่บ้าน | เวลาไหนอยู่ไหน ทำอะไร สอดคล้องอาชีพ · ไม่ชนที่/จุดของคนอื่น · บทตามช่วงเวลาตรงกับที่อยู่ · มีบ้าน | `sched` `home` (`js/village-life.js`) · เดินตามตาราง `js/town-npcs.js` · `js/place-people.js` |
| B2 | การเดินทาง/การมีอยู่ | ผู้มาเยือน · คนพเนจร · คนที่ไปทำงาน/เข้าทีม · ตัวละครที่ย้ายตามเรื่อง | มาจากไหน มาเมื่อไร อยู่กี่วัน หายไปไหน (`visit` · `from`) · ตอนไม่อยู่หมู่บ้านไปเจอที่ไหน · ตัวละครเนื้อเรื่องปรากฏ/หายตามช่วงเรื่องและธง | `visit` · `present()` · `townsfolk()` (`js/world-map.js`) · `JOBS`/`away` · `CAST.from`/`early` |
| B3 | นิสัยใจคอ | ทุกคน | `trait` `likes` `voice` `gossip` ตรงกับบทพูดและการกระทำ · ของที่ชอบใช้กับของขวัญได้จริง | `trait` · `likes` (ของขวัญ `js/place-services.js:129` · `js/player-shop.js:33`) · `voice` · `gossip` (ข่าวถึงเร็ว/ช้า) |
| B4 | ความสัมพันธ์และการกระทำกับ NPC อื่น | ทุกคนที่มีคนรู้จัก | รู้จักใคร ชอบ/ไม่ชอบใคร · ฉากคุยกัน (เงื่อนไข · ผลต่อความสัมพันธ์) · ทั้งสองฝั่งพูดถึงกันตรงกัน · ประวัติทำอะไรด้วยกัน | `rel` + `SCENES.effect.rel` · `SCENES` · `PAIR` · บันทึก L4 (`bond`) · ถามเรื่องคน (`ask 'people'`) |
| B5 | ความสัมพันธ์กับผู้เล่น | ทุกคน | ทักครั้งแรกแบบไหน (`familiar`/`family`) · ความสนิทเพิ่มจากอะไร ปลดอะไร (บทเพื่อน · beat) | `aff` (คุย · คำขอ · ของขวัญ · เยี่ยมไข้) · `V.friend` · `BEATS.when.aff` |
| B6 | ความจำ | ทุกคน | รู้ข่าวเมื่อไร (ความดัง × ความช่างพูด) · ไม่พูดซ้ำ · จำสิ่งที่ตัวเองทำ/ผ่านมา (L3) และที่ทำกับคนอื่น/ผู้เล่น (L4) · เรื่องใหญ่ของตัวเองไม่ลืม | `known`/`delay` · `said`/`recent` · `note`/`facts` · `bond` · `MEMORY`/`BOND` |
| B7 | งานและบทบาทในชุมชน | ชาวเฟิร์นเวล | ทำงานอะไรให้ผู้เล่นได้ · เมื่อไรทำไม่ได้พร้อมเหตุผล · ร้าน/บริการ | `WORKERS` · `JOBS` · `WORK_BLOCK` · `js/place-services.js` |
| B8 | คำขอ/ความต้องการ | ชาวเฟิร์นเวล (ควรมี) | อยากได้อะไร ขอเมื่อไร คำใบ้ ขอบคุณ หลังเสร็จพูดถึง รางวัล | `WANTS` |
| B9 | ปฏิกิริยาต่อโลก | ทุกคน | สงคราม/การระบาด/ตอนจบเปลี่ยนการกระทำของเขาไหม (ไม่ใช่แค่บทพูด) · ถ้าไม่เปลี่ยน บทต้องไม่ขัด | `PATIENT` · `WORK_BLOCK` · ธงใน `js/story-cast.js` (เช่น `ingridGone`) |
| B10 | ชุดเพื่อนร่วมทาง | ตัวที่รับเข้าทีมได้ | วิธีรับเข้า (`RECRUIT` ชวน/จ้าง/ชื่อเสียง/มาเยือน) · ค่าพลัง (`ALLY_STATS`) · บทเดินทาง/ค่าย/ต่อสู้ (`PartyTalk` · `js/battle-talk.js`) · บทรับเข้าทีม · บาดเจ็บ/ออกจากทีม · ภาพต่อสู้/การ์ด | `js/village-life.js` RECRUIT · ALLY_STATS · `js/party-talk.js` · `js/injury.js` |
| B11 | ความต่อเนื่องของสถานะ | ทุกคนที่มีสถานะเปลี่ยน | บาดเจ็บ/ป่วย/ย้าย/จากไป/อยู่ในทีม ต้องสะท้อนตรงกันทั้งที่อยู่ ตาราง บทพูด การรับเข้าทีม และเซฟ | `hurtUntil` · `Injury` · `story.kierHurt` · `ingridGone` · `inParty` |

## 2ค. ประตูทุกระบบ — ตัวละครหนึ่งตัวถูกใช้ในหลายระบบ (ผู้สร้างอนุมัติ 4 ธ.ค. 2026)
เช่น `kier` ถูกอ้างใน 34 ไฟล์ · ทุกข้อต้อง ✅ หรือเขียนว่า "ว่าง"/"ไม่ใช้กับตัวนี้" · **ลำดับความสำคัญ:** G1 (ทางตัน) → V3+V2 (ผู้เล่นเห็นทันที) → T1+T2 (พังเงียบ) → C1 → G2 (เฉพาะเพื่อนร่วมทาง) → ที่เหลือตามชนิดตัวละคร
| # | หัวข้อ | ใช้กับ | ต้องพร้อม | ระบบ / เครื่องมือ |
|---|---|---|---|---|
| V1 | ตัวในโลก | ทุกคนที่เดินในโลก | ท่ายืน 4 ทิศ + ท่าเดิน · สเกล/ตำแหน่งเท้า · ไม่ตกไปใช้ตัววาดด้วยโค้ด | `assets/village-town/npc/<id>/` · `js/character-scale.js` · `js/villager-draw.js` (วาด 2D — ห้ามพึ่งเพิ่มตามกฎ WebGL) · `tools/check-character-coverage.py` · `tools/check-character-feet.py` |
| V2 | หน้าในบทสนทนา | ทุกคนที่พูด | portrait ครบทุกอารมณ์ที่บทของเขาใช้ (neutral/happy/angry/worry/sad) · ทิศหน้า · ครึ่งตัวในคัทซีน · portrait ในสนามรบ · ฉากหลังตอนคุย | `assets/portraits/<id>-<อารมณ์>.webp` · `js/portrait-facing.js` · `js/story-actors.js` · `js/battle-portrait.js` · `js/dialogue-backdrops.js` · `tools/test-story-portrait-art.cjs` · `tools/test-battle-portrait.cjs` · `tools/audit-dialogue-backdrops.cjs` |
| V3 | ชื่อบนจอ | ทุกคน | ชื่อ/บทบาทตรงกันทุกระบบ · ไม่ล้นกรอบ · ไม่มี id ดิบ · ชื่อที่ต่างกันตามผู้เรียก (เช่น `P.name` "มารีนา" กับ `SPEAKERS` "แม่") ต้องเป็นความตั้งใจที่จดไว้ | `VillageLife.P.name`/`role` · `SPEAKERS` (`js/story-data.js:8`) · ป้ายชื่อ · `docs/CHARACTER-VOICES-TH.md` |
| V4 | เสียง | ทุกคน | เสียงประจำตัว (ถ้ามีระบบ) | ตอนนี้ไม่มีเสียงของ NPC ใน `assets/audio/sfx` → "ว่าง" จนผู้สร้างตัดสิน |
| G1 | เควส/เนื้อเรื่องที่ต้องใช้เขา | คนที่ถูกอ้างในเควส/ทางแยก/ฉาก | ID ที่อ้างมีจริง · **อยู่ตรงที่และเวลาที่ขั้นเควสต้องการ** (`sched`/การมีอยู่ชนกับขั้นเควส = ทางตัน) · แผนผังเส้นเรื่องตรง | `js/story-quests.js` · `js/main-quests.js` · `js/crossroads.js` (`who`/`cast`) · `js/town-quest.js` · `js/story-map-data.js` |
| G2 | ต่อสู้/การ์ด | เพื่อนร่วมทาง · ศัตรู/บอสที่มีชื่อ | ค่าพลัง · การ์ดและภาพการ์ด · ท่าโจมตี · ตำแหน่งอาวุธ · บทในสนามรบ · สมดุล | `ALLY_STATS` (`js/village-life.js:252`) · `js/unit-card-art.js` · `js/card-design.js` · `js/tactics-decks.js` · `js/hero-attacks.js` · `js/weapon-anchors.js` · `js/battle-talk.js` |
| G3 | ร้าน/บริการ/เศรษฐกิจ | คนที่ขาย/ให้บริการ | ขายอะไร ราคา · เวลาเปิดตรงกับ `sched` · ของขวัญ (`likes`) | `js/place-services.js` · `js/player-shop.js` |
| G4 | ฝ่าย | ทุกคนที่ควรมีฝ่าย | อยู่ฝ่ายไหน (village/crown/north/light/shadow) เพื่อให้ปฏิกิริยาต่อทางเลือกสอดคล้อง | `js/factions.js` · lean ใน `js/crossroads.js` · `js/bounties.js` — ตอนนี้ไม่มี id ตัวละครใน `js/factions.js` → "ว่าง" (ช่องว่างของระบบ) |
| G5 | ระบบหมู่บ้านอื่นที่เอ่ยถึงเขา | ทุกคนที่ถูกเอ่ยถึง | บันทึกหมู่บ้าน · โครงการ · สวน · ภายในบ้าน อ้างถึงตรงกัน (ชื่อ · สถานะ) | `js/village-journal.js` · `js/village-projects.js` · `js/garden.js` · `js/interior.js` |
| T1 | เซฟและ id | ทุกคน | id คงที่ · เปลี่ยน/ลบ = migration · สถานะในเซฟ (Mind · ทีม · บาดเจ็บ) ไม่หาย | `agrenor-mind-v1` · `tools/test-sot-keys.cjs` · กฎ save ownership ใน `docs/TODO.md` |
| T2 | ทะเบียนและเครื่องมือ | ตัวที่มีภาพ/ใช้ในเครื่องมือ | ลงทะเบียนให้ editor/เครื่องมือเห็น · ภาพอยู่ในรายการ precache | `js/asset-manifest.js` · `js/image-catalog.js` · `js/studio-catalog.js` · `js/studio-people.js` (สร้างใหม่ด้วย `node tools/build-studio-people.cjs`) · `data/precache-list.json` (`tools/build-precache-list.cjs`) · `tools/check-manifest-paths.cjs` |
| T3 | ทดสอบ | ทุกคน | เทสต์ที่ต้องอัปเดตและต้องผ่าน | `tools/test-village-mind.cjs` · `tools/test-studio-roster.cjs` · e2e ที่เกี่ยว (เช่น `tools/e2e-place-talk.cjs`) · เครื่องมือ audit บทพูด |
| T4 | ประสิทธิภาพ | ตัวที่มีภาพ | ขนาด/ความละเอียดภาพ · ไม่เพิ่มของวาดด้วย 2D | `tools/audit-resolution.cjs` · กฎ WebGL ใน `AGENTS.md` |
| C1 | canon และความลับ | ทุกคน | สถานะ canon ของตัวละคร (ยืนยัน / ข้อเสนอ / รอแคนอน) · อยู่ในรายชื่อ A1 ไหม · **ขอบเขตความลับ** = สิ่งที่ตัวนี้ห้ามพูดก่อนจุดเปิดเผย จดในการ์ดตัวละคร | `docs/lore/CURRENT-ERA-CANON.md` · `docs/lore/GAME-LORE-REVISION-BRIEF.md` · `docs/NPC-DIALOGUE-LAYERS-TH.md` §3 · `VillageLines.GATES` |

## 3. ขั้นตอน
1. **สร้างใหม่:** ทำ "การ์ดตัวละคร" ก่อนเขียนโค้ด (id · ชื่อ · เมือง · ช่วงเรื่องที่อยู่ · voice + สรรพนาม · เรื่องหลัง · ชั้น L0–L4 · สถานการณ์ที่เขาจะเจอ · ทางเลือกที่เกี่ยว · พฤติกรรม B1–B11 · ทุกระบบ V/G/T/C · ภาพ) → ให้ผู้สร้างตรวจถ้ามีเนื้อหาใหม่ → ใส่ข้อมูล → ตรวจ
2. **แก้ของเดิม:** ค้นทุกที่ที่อ้างถึง (`grep -rn "<id>" js/ tools/ docs/` · ชื่อ · ชื่อแฝงใน SPEAKERS · SCENES · BEATS · PERSONAL · เควส · ทางแยก · ภาพ · ทะเบียน · เอกสาร) ก่อนแก้ · รักษาน้ำเสียงเดิม · ห้ามเปลี่ยนข้อเท็จจริง canon โดยไม่ได้อนุมัติ · รายงานก่อน/หลังตามประตูข้อ 2
3. **ตรวจ (ต้องรันก่อนบอกว่าเสร็จ):**
   - `node tools/audit-npc-lines.cjs --npc <id>` — บทประจำตัว · ซ้ำ · สรรพนาม · ที่ได้ยินจริง
   - `node tools/audit-npc-situations.cjs --npc <id>` — การ์ด Layer · ตารางสถานการณ์ A/B/C/✗ · ทางเลือก/ตอนจบ · เส้นเรื่อง
   - `node tools/test-village-mind.cjs` · `node tools/test-knowledge-gate.cjs` · `node tools/test-early-dialogue-scope.cjs`
   - พฤติกรรม: ตรวจตาม Master Audit ข้อ 1ค (เครื่องมืออัตโนมัติยังไม่มี — ดู `docs/TODO.md` หัวข้อ Master Audit)
   - ทุกระบบ: ตรวจตาม Master Audit ข้อ 1ง + รันเครื่องมือในตาราง §2ค ที่ตรงกับชนิดตัวละคร
   - อ่านช่อง ✗ และสรรพนามที่ต่างด้วยตาก่อนรายงาน
4. **รายงาน:** การ์ดความพร้อม (ประตูบทพูด 1–7 + ประตูพฤติกรรม B1–B11 + ประตูทุกระบบ V1–V4 · G1–G5 · T1–T4 · C1: ✅ / ⚠ / ว่าง / รอผู้สร้าง) พร้อม `ไฟล์:บรรทัด` · เรื่องที่ผู้สร้างต้องตัดสินไป `docs/USER-TODO.md` · งานค้างของ AI ไป `docs/TODO.md` · บันทึก `docs/CHANGELOG-TH.md` · แก้โค้ด/ข้อมูลรันไทม์ = ทำตามกฎเวอร์ชันใน TODO
