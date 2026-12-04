# รายงานตรวจบทตามสถานการณ์ NPC (Master Audit ข้อ 1ข ภาค C–F)

สร้างอัตโนมัติ `node tools/audit-npc-situations.cjs --write` · **รายงานอย่างเดียว ไม่แก้บทใด** · หลัก (`docs/NPC-DIALOGUE-LAYERS-TH.md` §1 ข้อ 2): ไม่ต้องเขียนบทครบทุกกรณี แต่ทุกช่องต้องได้คำตอบที่ถูกบริบท · ตัวเลขเป้า §7.4 ยังไม่ได้ตัดสิน → รายงานเกรดดิบ

**เกรด:** A บทเขียนมือของคนนี้ที่ตรงสถานการณ์ · B แม่แบบที่เติมข้อมูลของสถานการณ์ · C คุยเล่นที่ไม่แตะสถานการณ์ · ✗ "…" / ช่องว่างไม่ถูกเติม / พูดถึงตัวเองเป็นบุคคลที่สาม / บทของสถานการณ์อื่น / ขัดสถานะเรื่อง

## สรุป
- ชาวเฟิร์นเวล+ผู้มาเยือน 35 คน · 3755 ช่อง (เรียก `VillageMind.talk` จริง) → A 323 · B 3251 · ✗ 56 · C 125
  - event: A 220 · B 2825 · ✗ 56
  - stage: B 242 · A 3
  - ending: B 140
  - aff: B 20 · C 15
  - period: C 71 · A 69
  - hurt: B 8 · C 27
  - want: A 31 · C 12 · B 5
  - job: B 11
- คนเมือง/ตัวละครเนื้อเรื่อง 31 คน · 350 ช่อง (ช่วงเรื่อง+ตอนจบ จาก `StoryCast.locals` + ตัวกรองความรู้) → C 106 · A 244
- ทางแยก 48 อัน · 218 ผล (เล่นจริงผ่าน `Crossroads.begin/settle`) · ผู้พูดของทางแยกได้บทตามผล: — 74 · A 44 · C 39 · B 61 · REACT ชี้ผลที่เกิดไม่ได้ 0
- ตัวกรองความรู้: tools/test-knowledge-gate.cjs ผ่าน · tools/test-early-dialogue-scope.cjs ผ่าน · บทของตัวเองที่ไม่มีช่วงไหนพูดได้ 0 · บท PATIENT ถูกบล็อกในช่วงของมัน 0 · ผู้สมัครความต่อเนื่อง: หลังจบยังพูดเรื่องสงคราม 0 · พูดถึงมิปหลังหนี 0

### แยกตามระดับตัวละคร ([ข้อเสนอ] `tools/lib/npc-tier.cjs` · ประตูของแต่ละระดับ: skill npc-authoring §2ง · รอผู้ใช้ยืนยัน USER-TODO ⑧)
| ระดับ | คน | ช่องชาวเฟิร์นเวล (D1) | ช่องคนเมือง (D5) | ผู้พูดทางแยก (E1) | จังหวะสำคัญ (ต้องได้ A) |
|---|---|---|---|---|---|
| ระดับ 1 ตัวหลัก | 13 | A 60 · B 455 · ✗ 6 · C 18 | A 43 · C 21 | A 44 · C 39 · B 23 | A 144 · B 73 · C 65 |
| ระดับ 2 คนมีชื่อ | 54 | B 2796 · A 263 · ✗ 50 · C 107 | C 85 · A 201 | B 38 | ไม่บังคับ |
| ระดับ 3 ตัวประกอบ | 0 | — | — | — | ไม่บังคับ |
- ระดับ 3 (ตัวประกอบไม่มีชื่อ) ไม่มีช่องในเครื่องมือนี้ → ตรวจใน `tools/audit-crossroads.cjs` (ผู้พูด `cast:`) และ `tools/audit-town.cjs` (คนขาย)
- **เสนอเลื่อนเป็นระดับ 1** (ผู้ใช้ตัดสิน): ซิกริด (`sigrid` · ทางแยก sigrid) · โอลเวน (`olwen` · ทางแยก texiaLetter) · ผู้ใหญ่บ้านโอเรน (`oren` · ทางแยก farmLabor, ทางแยก refugeeShelter, ทางแยก leafBeetle) · บรัม (`bram` · ทางแยก bram) · ลูน่า (`luna` · ทางแยก luna) · ฮิวโก้ (`hugo` · ทางแยก pilgrimTwo, ทางแยก godAnswers)

# C · การ์ด Layer รายคน
| คน | ระดับ | ชนิด | L0 ตัวตน | L1 เส้นเรื่อง | L2 เมือง | L3 สิ่งที่ทำ | L4 ความสัมพันธ์ |
|---|---|---|---|---|---|---|---|
| มาร์ธา (`marta`) | 1 | ชาวเฟิร์นเวล | voice warm · บทตามช่วงเวลา morning 2 / day 2 / evening 2 / night 2 · about 2 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win@den, journey:start@den, journey:home · BEATS 7 (7 อนุมัติ) · WANTS · คัทซีน 1 บรรทัด | แม่แบบ voice: VOICE_NEWS.warm · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 7 กับ กัส, โอลเวน, ฮิลดา, ป้าเมย์, บรัม, ฟินน์ · คนอื่นพูดถึง 7 บรรทัด · PAIR (แม่แบบร่วม) |
| ฟินน์ (`finn`) | 2 | ผู้มาเยือน | voice cheerful · บทตามช่วงเวลา day 1 / evening 2 / night 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win, battle:lose | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 5 กับ เอลลา, เคน, มาร์ธา · ผลต่อความสัมพันธ์ 1 · คนอื่นพูดถึง 4 บรรทัด · PAIR (แม่แบบร่วม) |
| ซิกริด (`sigrid`) | 2 | ชาวเฟิร์นเวล | voice gruff · บทตามช่วงเวลา day 2 / night 1 · about 3 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL battle:lose, camp:ambush · ทางแยก sigrid (ผลไม่ถึงบทหมู่บ้าน) | แม่แบบ voice: VOICE_NEWS.gruff · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 2 กับ ยามดอร์ก, มิล · ผลต่อความสัมพันธ์ 1 · คนอื่นพูดถึง 1 บรรทัด · PAIR (แม่แบบร่วม) |
| เรน (`ren`) | 2 | ชาวเฟิร์นเวล | voice cheerful · บทตามช่วงเวลา day 2 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win@den, night:terror | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน hunt/scout · รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 2 กับ นายพรานเบิร์ก · ผลต่อความสัมพันธ์ 1 · คนอื่นพูดถึง 1 บรรทัด · PAIR (แม่แบบร่วม) |
| โอลเวน (`olwen`) | 2 | ชาวเฟิร์นเวล | voice scholar · บทตามช่วงเวลา day 1 / evening 1 / night 1 · about 4 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL night:terror, boss:win@mine · ทางแยก texiaLetter (ผลไม่ถึงบทหมู่บ้าน) | แม่แบบ voice: VOICE_NEWS.scholar · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ มาร์ธา, ครูมิรา, นาเดีย · ผลต่อความสัมพันธ์ 1 · คนอื่นพูดถึง 4 บรรทัด · PAIR (แม่แบบร่วม) |
| นาเดีย (`nadia`) | 2 | ผู้มาเยือน | voice sly · บทตามช่วงเวลา night 2 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL chest:found, boss:win | แม่แบบ voice: VOICE_NEWS.sly · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 2 กับ เกรเวน, โอลเวน · คนอื่นพูดถึง 2 บรรทัด · PAIR (แม่แบบร่วม) |
| มิล (`mil`) | 2 | ชาวเฟิร์นเวล | voice cheerful · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | ว่าง | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน scout/hunt · รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 2 กับ ซิกริด, กัส · ผลต่อความสัมพันธ์ 1 · PAIR (แม่แบบร่วม) |
| ซิสเตอร์ออร์ลา (`orla`) | 2 | ชาวเฟิร์นเวล | voice gentle · บทตามช่วงเวลา morning 1 / day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL party:ko, night:wisp | แม่แบบ voice: VOICE_NEWS.gentle · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ หมอยาซาฟ, คุณยายลิน, เทส · ผลต่อความสัมพันธ์ 2 · คนอื่นพูดถึง 1 บรรทัด · PAIR (แม่แบบร่วม) |
| นายพรานเบิร์ก (`berg`) | 2 | ชาวเฟิร์นเวล | voice gruff · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win@den, night:terror, battle:win@forest | แม่แบบ voice: VOICE_NEWS.gruff · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน hunt/scout · รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ เรน, ปิแอร์ · ผลต่อความสัมพันธ์ 1 · PAIR (แม่แบบร่วม) |
| ป้าเมย์ (`may`) | 2 | ชาวเฟิร์นเวล | voice warm · บทตามช่วงเวลา morning 1 / day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL journey:start, boss:win · คัทซีน 2 บรรทัด | แม่แบบ voice: VOICE_NEWS.warm · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 5 กับ ลุงทอม, มารีนา, บริน, เวร่า, มาร์ธา · ผลต่อความสัมพันธ์ 2 · คนอื่นพูดถึง 2 บรรทัด · PAIR (แม่แบบร่วม) |
| ลุงทอม (`tom`) | 2 | ชาวเฟิร์นเวล | voice gruff · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL camp:ambush, village:fire · คัทซีน 29 บรรทัด | แม่แบบ voice: VOICE_NEWS.gruff · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 4 กับ ป้าเมย์, เคน, กัส, หมอยาซาฟ · ผลต่อความสัมพันธ์ 1 · PAIR (แม่แบบร่วม) |
| คุณยายลิน (`lin`) | 2 | ชาวเฟิร์นเวล | voice scholar · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL night:wisp, boss:win@ruin · WANTS | แม่แบบ voice: VOICE_NEWS.scholar · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 4 กับ พิม, ปิ๊บ, ซิสเตอร์ออร์ลา, ครูมิรา · ผลต่อความสัมพันธ์ 1 · คนอื่นพูดถึง 1 บรรทัด · PAIR (แม่แบบร่วม) |
| ครูมิรา (`mira`) | 2 | ชาวเฟิร์นเวล | voice scholar · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win@ruin, journey:start@ruin · WANTS | แม่แบบ voice: VOICE_NEWS.scholar · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 2 กับ โอลเวน, คุณยายลิน · ผลต่อความสัมพันธ์ 1 · PAIR (แม่แบบร่วม) |
| หมอยาซาฟ (`saf`) | 2 | ชาวเฟิร์นเวล | voice gentle · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL party:ko, village:herbs · คัทซีน 11 บรรทัด | PATIENT (การระบาด 1/2) · WORK_BLOCK · แม่แบบ voice: VOICE_NEWS.gentle · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน forage · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ ซิสเตอร์ออร์ลา, ปิแอร์, ลุงทอม · ผลต่อความสัมพันธ์ 1 · PAIR (แม่แบบร่วม) |
| เคน (`ken`) | 2 | ชาวเฟิร์นเวล | voice cheerful · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL night:wisp · WANTS | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน forage/hunt · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 4 กับ ฟินน์, ลุงทอม, ฮิลดา · คนอื่นพูดถึง 2 บรรทัด · PAIR (แม่แบบร่วม) |
| เอลลา (`ella`) | 2 | ชาวเฟิร์นเวล | voice gentle · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win · WANTS | แม่แบบ voice: VOICE_NEWS.gentle · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ ฟินน์, เทส · ผลต่อความสัมพันธ์ 2 · PAIR (แม่แบบร่วม) |
| โจ (`joe`) | 2 | ชาวเฟิร์นเวล | voice cheerful · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL chest:found · WANTS | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน hunt · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 1 กับ ปิแอร์ · คนอื่นพูดถึง 2 บรรทัด · PAIR (แม่แบบร่วม) |
| ปิแอร์ (`shep`) | 2 | ชาวเฟิร์นเวล | voice anxious · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL battle:win@grass, night:terror, village:sheep · WANTS | แม่แบบ voice: VOICE_NEWS.anxious · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 4 กับ นายพรานเบิร์ก, โจ, หมอยาซาฟ, ปิ๊บ · PAIR (แม่แบบร่วม) |
| พิม (`pim`) | 2 | ชาวเฟิร์นเวล | voice cheerful · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL battle:win, boss:win | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ คุณยายลิน, ปิ๊บ, เคียร์ · คนอื่นพูดถึง 1 บรรทัด · PAIR (แม่แบบร่วม) |
| ยามดอร์ก (`dork`) | 2 | ชาวเฟิร์นเวล | voice formal · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL night:terror, village:wolves · คัทซีน 25 บรรทัด | แม่แบบ voice: VOICE_NEWS.formal · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 5 กับ ซิกริด, ผู้ใหญ่บ้านโอเรน, ปิ๊บ, กัส · PAIR (แม่แบบร่วม) |
| กัส (`gus`) | 1 | ชาวเฟิร์นเวล | voice gruff · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win@mine, journey:start@mine · BEATS 7 (7 อนุมัติ) · WANTS · คัทซีน 11 บรรทัด | แม่แบบ voice: VOICE_NEWS.gruff · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 6 กับ มาร์ธา, มิล, ลุงทอม, บริน, ยามดอร์ก · คนอื่นพูดถึง 5 บรรทัด · PAIR (แม่แบบร่วม) |
| เวร่า (`vera`) | 2 | ชาวเฟิร์นเวล | voice sly · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL chest:found · คัทซีน 4 บรรทัด | แม่แบบ voice: VOICE_NEWS.sly · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน trade · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 2 กับ เกรเวน, ป้าเมย์ · PAIR (แม่แบบร่วม) |
| เกรเวน (`graven`) | 1 | ผู้มาเยือน | voice sly · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win, journey:start, village:caravan · BEATS 7 (0 อนุมัติ) · ทางแยก armySupply, caravanEscort, gravenWar, nirtalToll (ผลไม่ถึงบทหมู่บ้าน) · คัทซีน  | แม่แบบ voice: VOICE_NEWS.sly · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน trade · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ เวร่า, ผู้ใหญ่บ้านโอเรน, นาเดีย · คนอื่นพูดถึง 2 บรรทัด · PAIR (แม่แบบร่วม) |
| ผู้ใหญ่บ้านโอเรน (`oren`) | 2 | ชาวเฟิร์นเวล | voice formal · บทตามช่วงเวลา morning 1 / day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win, night:wisp · WANTS · ทางแยก farmLabor, refugeeShelter, leafBeetle (ผลไม่ถึงบทหมู่บ้าน) · คัทซีน 30 บรรทัด | แม่แบบ voice: VOICE_NEWS.formal · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 4 กับ เกรเวน, ยามดอร์ก, มารีนา · PAIR (แม่แบบร่วม) |
| มารีนา (`mother`) | 1 | ชาวเฟิร์นเวล | voice warm · บทตามช่วงเวลา morning 1 / day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL journey:start, journey:home, battle:lose, party:ko, boss:win · BEATS 8 (0 อนุมัติ) · WANTS · คัทซีน 35 บรรทัด | แม่แบบ voice: VOICE_NEWS.warm · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 2 กับ ป้าเมย์, ผู้ใหญ่บ้านโอเรน · ผลต่อความสัมพันธ์ 1 · PAIR (แม่แบบร่วม) |
| ปิ๊บ (`pip`) | 2 | ชาวเฟิร์นเวล | voice cheerful · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL battle:win, night:terror · WANTS · คัทซีน 16 บรรทัด | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 4 กับ คุณยายลิน, พิม, ยามดอร์ก, ปิแอร์ · คนอื่นพูดถึง 4 บรรทัด · PAIR (แม่แบบร่วม) |
| บริน (`bryn`) | 2 | ชาวเฟิร์นเวล | voice cheerful · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL battle:win | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน trade · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ ฮิลดา, ป้าเมย์, กัส · คนอื่นพูดถึง 2 บรรทัด · PAIR (แม่แบบร่วม) |
| ฮิลดา (`hilda`) | 2 | ชาวเฟิร์นเวล | voice anxious · บทตามช่วงเวลา morning 1 / day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL night:terror, battle:win@grass · WANTS · คัทซีน 34 บรรทัด | แม่แบบ voice: VOICE_NEWS.anxious · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน forage · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 3 กับ บริน, มาร์ธา, เคน · คนอื่นพูดถึง 3 บรรทัด · PAIR (แม่แบบร่วม) |
| เทส (`tess`) | 2 | ผู้มาเยือน | voice gentle · บทตามช่วงเวลา morning 1 / day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win | แม่แบบ voice: VOICE_NEWS.gentle · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | งาน forage · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 2 กับ เอลลา, ซิสเตอร์ออร์ลา · ผลต่อความสัมพันธ์ 1 · คนอื่นพูดถึง 1 บรรทัด · PAIR (แม่แบบร่วม) |
| เคียร์ (`kier`) | 1 | ชาวเฟิร์นเวล | voice cheerful · บทตามช่วงเวลา morning 1 / day 1 / evening 1 / night 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | BEATS 7 (7 อนุมัติ) · ทางแยก kier (ผลไม่ถึงบทหมู่บ้าน) · คัทซีน 8 บรรทัด | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 1 กับ พิม · คนอื่นพูดถึง 1 บรรทัด · PAIR (แม่แบบร่วม) |
| บรัม (`bram`) | 2 | ผู้มาเยือน | voice gruff · บทตามช่วงเวลา morning 1 / day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | ทางแยก bram (ผลไม่ถึงบทหมู่บ้าน) | แม่แบบ voice: VOICE_NEWS.gruff · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | SCENES 1 กับ มาร์ธา · PAIR (แม่แบบร่วม) |
| ลูน่า (`luna`) | 2 | ผู้มาเยือน | voice scholar · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | ทางแยก luna (ผลไม่ถึงบทหมู่บ้าน) | แม่แบบ voice: VOICE_NEWS.scholar · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | รับเข้าทีมได้ · ความจำ MEMORY/BOND (แม่แบบร่วม) | ว่าง (มีแค่ PAIR แม่แบบร่วม) |
| แอช (`ash`) | 2 | ผู้มาเยือน | voice cheerful · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win, battle:win, battle:lose, night:terror, chest:found, journey:start, camp:ambush | แม่แบบ voice: VOICE_NEWS.cheerful · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | ว่าง (มีแค่ PAIR แม่แบบร่วม) |
| เพลล์ (`pell`) | 2 | ผู้มาเยือน | voice sly · บทตามช่วงเวลา morning 1 / day 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL chest:found, journey:start, journey:home, shop:sale, village:caravan, battle:lose | แม่แบบ voice: VOICE_NEWS.sly · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | ว่าง (มีแค่ PAIR แม่แบบร่วม) |
| ฮิวโก้ (`hugo`) | 2 | ผู้มาเยือน | voice gentle · บทตามช่วงเวลา day 1 / evening 1 · about 1 · story ไม่แสดงในเกม (js/place-services.js:203) | PERSONAL boss:win, night:wisp, party:ko, battle:lose, journey:start, journey:home · ทางแยก pilgrimTwo, godAnswers (ผลไม่ถึงบทหมู่บ้าน) | แม่แบบ voice: VOICE_NEWS.gentle · WAR_TALK · INF_TALK (ใช้ร่วมกัน) | ความจำ MEMORY/BOND (แม่แบบร่วม) | ว่าง (มีแค่ PAIR แม่แบบร่วม) |
| น้อง/พี่ (sib) (`sib`) | 1 | เพื่อนร่วมทาง (พี่น้อง) | PartyTalk sibSister 10 / sibBrother 10 หัวข้อ | BEATS 6 · คัทซีน 91 | ว่าง (PartyTalk ไม่อ่านสงคราม) | PartyTalk ตามเหตุการณ์เดินทาง | คัทซีนกับตัวเอก |
| อาจารย์ซีลัส (`lakenhold.silas`) | 2 | คนเมือง lakenhold | voice scholar (LOCAL_L0) | REACT 1 (ตอนจบ 0) | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ท่านหญิงโอเดตต์ (`lakenhold.odette`) | 2 | คนเมือง lakenhold | voice scholar (LOCAL_L0) | REACT 3 (ตอนจบ 0) · NEWS 9 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| จ่าฮาโรลด์ (`lakenhold.harold`) | 2 | คนเมือง lakenhold | voice formal (LOCAL_L0) | REACT 5 (ตอนจบ 1) · NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ป้ากรีตา (`willowshore.greta`) | 2 | คนเมือง willowshore | voice cheerful (LOCAL_L0) | REACT 5 (ตอนจบ 0) · NEWS 9 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ลุงเฟอร์กัส (`willowshore.fergus`) | 2 | คนเมือง willowshore | voice gruff (LOCAL_L0) | NEWS 9 | EXTRA 2 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| โบดิล (`deepcairn.bodil`) | 2 | คนเมือง deepcairn | voice gruff (LOCAL_L0) | REACT 8 (ตอนจบ 4) | EXTRA 2 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| เทลมา (`deepcairn.telma`) | 2 | คนเมือง deepcairn | voice gentle (LOCAL_L0) | REACT 2 (ตอนจบ 2) | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| เรนัลด์ (`thornwatch.renald`) | 2 | คนเมือง thornwatch | voice formal (LOCAL_L0) | REACT 5 (ตอนจบ 0) | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ไอวี (`thornwatch.ivy`) | 2 | คนเมือง thornwatch | voice sly (LOCAL_L0) | REACT 2 (ตอนจบ 0) | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ผู้ใหญ่บ้านแอนนา (`brookmere.anna`) | 2 | คนเมือง brookmere | voice warm (LOCAL_L0) | REACT 4 (ตอนจบ 1) · NEWS 8 | EXTRA 2 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ลุงโอดริก (`brookmere.odric`) | 2 | คนเมือง brookmere | voice gentle (LOCAL_L0) | REACT 3 (ตอนจบ 0) · NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ผู้กองโรว์แลนด์ (`northgate.rowland`) | 2 | คนเมือง northgate | voice formal (LOCAL_L0) | REACT 7 (ตอนจบ 4) | EXTRA 2 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| โทบี (`northgate.toby`) | 2 | คนเมือง northgate | voice cheerful (LOCAL_L0) | REACT 1 (ตอนจบ 0) | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| นายวาเลน (`haven.valen`) | 2 | คนเมือง haven | voice sly (LOCAL_L0) | REACT 3 (ตอนจบ 1) · NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| เจ้าท่ามาร์ลา (`haven.marla`) | 2 | คนเมือง haven | voice formal (LOCAL_L0) | REACT 2 (ตอนจบ 0) · NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| นายเรือเซลด้า (`nirasa.selda`) | 2 | คนเมือง nirasa | voice gruff (LOCAL_L0) | REACT 1 (ตอนจบ 1) · NEWS 8 | EXTRA 2 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ยายฮัลดา (`nirasa.halda`) | 2 | คนเมือง nirasa | voice warm (LOCAL_L0) | NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| นายกองเดเมียน (`nolasa.damien`) | 2 | คนเมือง nolasa | voice gruff (LOCAL_L0) | REACT 1 (ตอนจบ 1) · NEWS 8 | EXTRA 2 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| เด็กหญิงลีส (`nolasa.lis`) | 2 | คนเมือง nolasa | voice cheerful (LOCAL_L0) | NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ผู้แทนเอดริน (`palasa.edrin`) | 2 | คนเมือง palasa | voice formal (LOCAL_L0) | REACT 4 (ตอนจบ 1) · NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ป้าเมริล (`palasa.meril`) | 2 | คนเมือง palasa | voice warm (LOCAL_L0) | REACT 1 (ตอนจบ 0) · NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| นักบวชเบเนดิกต์ (`vinehollow.benedict`) | 2 | คนเมือง vinehollow | voice gentle (LOCAL_L0) | REACT 3 (ตอนจบ 0) · NEWS 8 | EXTRA 1 (ตามสงคราม/การระบาด/หมุด) | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | คนอื่นพูดถึง 1 บรรทัด |
| ซาบีน (`vinehollow.sabine`) | 2 | คนเมือง vinehollow | voice warm (LOCAL_L0) | REACT 2 (ตอนจบ 0) · NEWS 8 | ว่าง | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| นายพลคอร์วิน แธเรล (`corvin`) | 1 | ตัวละครเนื้อเรื่อง | ไม่มี LOCAL_L0 → voice warm | REACT 13 (ตอนจบ 4) · บทตามช่วงเรื่องใน CAST · ทางแยก callup, corvinInvite, armor, granaryAsk | บท CAST เปลี่ยนตามสงคราม/หมุด | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| หมอหญิงไอรีน (`irene`) | 1 | ตัวละครเนื้อเรื่อง | ไม่มี LOCAL_L0 → voice warm | REACT 8 (ตอนจบ 1) · บทตามช่วงเรื่องใน CAST · ทางแยก firstSick, sickRefugee · คัทซีน 8 | บท CAST เปลี่ยนตามสงคราม/หมุด | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| พี่น้องเฮลกา (`helga`) | 1 | ตัวละครเนื้อเรื่อง | ไม่มี LOCAL_L0 → voice warm | REACT 12 (ตอนจบ 4) · บทตามช่วงเรื่องใน CAST · ทางแยก convoy, moonRite, prisonerLedger, northPriest, manMadeGod · คัทซีน 17 | บท CAST เปลี่ยนตามสงคราม/หมุด | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| อิงริด (`ingrid`) | 2 | ตัวละครเนื้อเรื่อง | ไม่มี LOCAL_L0 → voice warm | REACT 4 (ตอนจบ 1) · บทตามช่วงเรื่องใน CAST | บท CAST เปลี่ยนตามสงคราม/หมุด | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| ลอร์ริก (`lorrik`) | 1 | ตัวละครเนื้อเรื่อง | ไม่มี LOCAL_L0 → voice warm | REACT 4 (ตอนจบ 1) · บทตามช่วงเรื่องใน CAST · ทางแยก scent · คัทซีน 2 | บท CAST เปลี่ยนตามสงคราม/หมุด | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| วิก (`vik`) | 1 | ตัวละครเนื้อเรื่อง | ไม่มี LOCAL_L0 → voice warm | REACT 9 (ตอนจบ 3) · บทตามช่วงเรื่องใน CAST · ทางแยก mayaBroker, gouge · คัทซีน 1 | บท CAST เปลี่ยนตามสงคราม/หมุด | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| เซอร์ดาร์เรน (`darren`) | 1 | ตัวละครเนื้อเรื่อง | ไม่มี LOCAL_L0 → voice warm | REACT 7 (ตอนจบ 1) · บทตามช่วงเรื่องใน CAST · ทางแยก knightWatch · คัทซีน 17 | บท CAST เปลี่ยนตามสงคราม/หมุด | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |
| เมียร์ริส (`mierris`) | 1 | ตัวละครเนื้อเรื่อง | ไม่มี LOCAL_L0 → voice warm | REACT 4 (ตอนจบ 0) · บทตามช่วงเรื่องใน CAST · ทางแยก lightPass, dragonWell · คัทซีน 11 | บท CAST เปลี่ยนตามสงคราม/หมุด | ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น) | ว่าง |

# D · ตารางสถานการณ์
## D1 ชาวเฟิร์นเวล/ผู้มาเยือน — เกรดรายคน (จำนวนช่อง)
| คน | ระดับ | A | B | C | ✗ | เหตุการณ์: A/B/C/✗ | ช่วงเรื่อง | ตอนจบ | สนิท | เวลา | คำขอ |
|---|---|---|---|---|---|---|---|---|---|---|---|
| มาร์ธา (`marta`) | 1 | 11 | 94 | 3 | 1 | 6/81/0/1 | BBBBBBB | BBBB | B | CAAA | ACAC |
| ฟินน์ (`finn`) | 2 | 11 | 91 | 2 | 1 | 8/79/0/1 | BBBBBBB | BBBB | B | CAAA | — |
| ซิกริด (`sigrid`) | 2 | 6 | 94 | 4 | 2 | 4/83/0/2 | BBBBBBB | BBBB | C | CACA | — |
| เรน (`ren`) | 2 | 6 | 96 | 3 | 2 | 4/83/0/2 | BBBBBBB | BBBB | B | CAAC | — |
| โอลเวน (`olwen`) | 2 | 7 | 94 | 3 | 2 | 4/83/0/2 | BBBBBBB | BBBB | C | CAAA | — |
| นาเดีย (`nadia`) | 2 | 9 | 89 | 4 | 4 | 8/77/0/4 | BBBBBBB | BBBB | B | CCCA | — |
| มิล (`mil`) | 2 | 2 | 100 | 3 | 2 | 0/87/0/2 | BBBBBBB | BBBB | B | CAAC | — |
| ซิสเตอร์ออร์ลา (`orla`) | 2 | 6 | 96 | 2 | 2 | 3/84/0/2 | BBBBBBB | BBBB | B | AAAC | — |
| นายพรานเบิร์ก (`berg`) | 2 | 8 | 94 | 3 | 3 | 6/81/0/3 | BBBBBBB | BBBB | C | CAAC | — |
| ป้าเมย์ (`may`) | 2 | 15 | 86 | 3 | 2 | 12/75/0/2 | BBBBBBB | BBBB | C | AAAC | — |
| ลุงทอม (`tom`) | 2 | 5 | 95 | 4 | 1 | 3/84/0/1 | BBBBBBB | BBBB | C | CAAC | — |
| คุณยายลิน (`lin`) | 2 | 8 | 95 | 5 | 1 | 4/83/0/1 | BBBBBBB | BBBB | C | CCAC | ABAA |
| ครูมิรา (`mira`) | 2 | 8 | 94 | 6 | 1 | 4/83/0/1 | BBBBBBB | BBBB | C | CCAC | ACAA |
| หมอยาซาฟ (`saf`) | 2 | 7 | 95 | 3 | 1 | 2/85/0/1 | BBBBAAA | BBBB | B | CAAC | — |
| เคน (`ken`) | 2 | 6 | 99 | 4 | 2 | 2/85/0/2 | BBBBBBB | BBBB | B | CCAC | ABAA |
| เอลลา (`ella`) | 2 | 9 | 93 | 6 | 2 | 6/81/0/2 | BBBBBBB | BBBB | C | CCAC | ACAC |
| โจ (`joe`) | 2 | 7 | 98 | 4 | 2 | 2/85/0/2 | BBBBBBB | BBBB | B | CAAC | ACAA |
| ปิแอร์ (`shep`) | 2 | 9 | 95 | 4 | 1 | 5/82/0/1 | BBBBBBB | BBBB | B | CAAC | ABAC |
| พิม (`pim`) | 2 | 12 | 89 | 3 | 1 | 10/77/0/1 | BBBBBBB | BBBB | B | CAAC | — |
| ยามดอร์ก (`dork`) | 2 | 5 | 95 | 4 | 1 | 3/84/0/1 | BBBBBBB | BBBB | C | CAAC | — |
| กัส (`gus`) | 1 | 8 | 95 | 5 | 1 | 4/83/0/1 | BBBBBBB | BBBB | B | CACC | ACAA |
| เวร่า (`vera`) | 2 | 4 | 98 | 3 | 1 | 2/85/0/1 | BBBBBBB | BBBB | C | CAAC | — |
| เกรเวน (`graven`) | 1 | 15 | 87 | 3 | 1 | 13/74/0/1 | BBBBBBB | BBBB | C | CAAC | — |
| ผู้ใหญ่บ้านโอเรน (`oren`) | 2 | 12 | 92 | 4 | 2 | 8/79/0/2 | BBBBBBB | BBBB | C | CACC | ABAA |
| มารีนา (`mother`) | 1 | 22 | 81 | 6 | 1 | 18/70/0/1 | BBBBBBB | BBBB | C | CAAC | ACAC |
| ปิ๊บ (`pip`) | 2 | 9 | 94 | 5 | 2 | 6/81/0/2 | BBBBBBB | BBBB | B | CACC | ABAC |
| บริน (`bryn`) | 2 | 6 | 96 | 3 | 2 | 4/83/0/2 | BBBBBBB | BBBB | C | CAAC | — |
| ฮิลดา (`hilda`) | 2 | 7 | 97 | 5 | 2 | 4/83/0/2 | BBBBBBB | BBBB | B | CCCC | ACAA |
| เทส (`tess`) | 2 | 9 | 94 | 2 | 2 | 6/81/0/2 | BBBBBBB | BBBB | B | AAAC | — |
| เคียร์ (`kier`) | 1 | 4 | 98 | 1 | 2 | 0/86/0/2 | BBBBBBB | BBBB | B | AAAA | — |
| บรัม (`bram`) | 2 | 3 | 99 | 2 | 2 | 0/87/0/2 | BBBBBBB | BBBB | B | AAAC | — |
| ลูน่า (`luna`) | 2 | 2 | 98 | 4 | 2 | 0/87/0/2 | BBBBBBB | BBBB | C | CAAC | — |
| แอช (`ash`) | 2 | 26 | 75 | 3 | 1 | 24/63/0/1 | BBBBBBB | BBBB | B | CAAC | — |
| เพลล์ (`pell`) | 2 | 17 | 85 | 3 | 1 | 15/73/0/1 | BBBBBBB | BBBB | B | AACC | — |
| ฮิวโก้ (`hugo`) | 2 | 22 | 80 | 3 | 0 | 20/68/0/0 | BBBBBBB | BBBB | B | CAAC | — |

ช่วงเรื่อง = free · signs · wake · release · chase · mine · climax (คุยเล่น 6 ครั้ง) · ตอนจบ = third · light · shadow · aldren · เวลา = เช้า · กลางวัน · เย็น · กลางคืน · คำขอ = ขอ · รอ · ทำให้แล้ว · หลังเสร็จ

## D2 ช่อง ✗ ทั้งหมด (56) — ต้องอ่านยืนยัน
- มาร์ธา (`marta`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: ดีใจที่เห็นหน้านะ sibล้มกลางศึก … ได้ยินแล้วใจหาย ดูแลตัวเองด้วยนะ · ได้ยิน: “ดีใจที่เห็นหน้านะ sibล้มกลางศึก … ได้ยินแล้วใจหาย ดูแลตัวเองด้วยนะ”
- ฟินน์ (`finn`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อย่าให้sibฝืนนะ · ได้ยิน: “อย่าให้sibฝืนนะ”
- ซิกริด (`sigrid`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “หืม ซิกริดล้มเพราะใครไม่ระวังหลัง”
- ซิกริด (`sigrid`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย อย่าประมาท · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย อย่าประมาท”
- เรน (`ren`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “โอ้ มาแล้ว! เรนเป็นไงบ้าง! ข้าจะไปเยี่ยม! อย่าลืมเล่าให้ข้าฟังอีกล่ะ!”
- เรน (`ren`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย”
- โอลเวน (`olwen`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “อ้อ เอรา มาพอดี โอลเวนล้ม … ร่างกายมีขีดจำกัด จิตใจต้องรู้จักมัน”
- โอลเวน (`olwen`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย”
- นาเดีย (`nadia`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “โอ้ ดูสิใครมา นาเดียล้มหรือ … ทีมที่มีคนเจ็บคือทีมที่ถูกล่า ข่าวนี้ฟรีนะ ครั้งหน้าคิดเงิน”
- นาเดีย (`nadia`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย”
- นาเดีย (`nadia`) · duel:win · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “มีอะไรให้รับใช้ ชนะนาเดีย! ข้าวางเดิมพันข้างเจ้าไว้ ขอบใจนะ”
- นาเดีย (`nadia`) · duel:lose · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “ฮึ ๆ เอรา ที่รัก แพ้นาเดีย … ข้าเสียเงินเดิมพันเพราะเจ้า ระวังกระเป๋าเงินด้วยล่ะ”
- มิล (`mil`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “โอ้ มาแล้ว! มิลเป็นไงบ้าง! ข้าจะไปเยี่ยม!”
- มิล (`mil`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย ไว้คุยกันอีกนะ! · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย ไว้คุยกันอีกนะ!”
- ซิสเตอร์ออร์ลา (`orla`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “สวัสดี เอรา พาซิสเตอร์ออร์ลามาที่วิหาร ข้าจะสวดภาวนาและทำแผลให้”
- ซิสเตอร์ออร์ลา (`orla`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: เป็นอย่างไรบ้าง พาsibมาที่วิหาร ข้าจะสวดภาวนาและทำแผลให้ ขอให้ปลอดภัยนะ · ได้ยิน: “เป็นอย่างไรบ้าง พาsibมาที่วิหาร ข้าจะสวดภาวนาและทำแผลให้ ขอให้ปลอดภัยนะ”
- นายพรานเบิร์ก (`berg`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “หืม นายพรานเบิร์กล้มเพราะใครไม่ระวังหลัง เท่านี้แหละ”
- นายพรานเบิร์ก (`berg`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย”
- นายพรานเบิร์ก (`berg`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “พูดมา นายพรานเบิร์กซื้อดาบสั้นร้านเจ้าไป ของดีก็ขายได้เอง เท่านี้แหละ”
- ป้าเมย์ (`may`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย”
- ป้าเมย์ (`may`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “มาพอดีเลย ได้ยินว่าป้าเมย์ซื้อดาบสั้นจากร้านเจ้าไป ค้าขายดีนะ ดูแลตัวเองด้วยนะ”
- ลุงทอม (`tom`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย”
- คุณยายลิน (`lin`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อืม sibล้มกลางศึก … ได้ยินแล้วใจหาย คิดดูให้ดี · ได้ยิน: “อืม sibล้มกลางศึก … ได้ยินแล้วใจหาย คิดดูให้ดี”
- ครูมิรา (`mira`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อย่าให้sibฝืนนะ · ได้ยิน: “อย่าให้sibฝืนนะ”
- หมอยาซาฟ (`saf`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: เอาsibมาที่ร้านหมอยา สมุนไพรของข้าช่วยได้ · ได้ยิน: “เอาsibมาที่ร้านหมอยา สมุนไพรของข้าช่วยได้”
- เคน (`ken`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: โอ้ มาแล้ว! ข้าเห็นsibเดินกะเผลกเมื่อเช้า · ได้ยิน: “โอ้ มาแล้ว! ข้าเห็นsibเดินกะเผลกเมื่อเช้า”
- เคน (`ken`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “เคนได้ดาบสั้นจากร้านเจ้าไปแล้ว! เท่สุด ๆ! อย่าลืมเล่าให้ข้าฟังอีกล่ะ!”
- เอลลา (`ella`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย ใจเย็น ๆ ทุกอย่างมีเวลาของมัน · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย ใจเย็น ๆ ทุกอย่างมีเวลาของมัน”
- เอลลา (`ella`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “ข้ารู้สึกว่าเจ้าจะมา เอลลาได้ดาบสั้นจากร้านเจ้าไป เขาดูมีความสุขมาก”
- โจ (`joe`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: ข้าเห็นsibเดินกะเผลกเมื่อเช้า · ได้ยิน: “ข้าเห็นsibเดินกะเผลกเมื่อเช้า”
- โจ (`joe`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “โจได้ดาบสั้นจากร้านเจ้าไปแล้ว! เท่สุด ๆ! ฮ่า ๆ!”
- ปิแอร์ (`shep`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อย่าให้sibฝืนนะ · ได้ยิน: “อย่าให้sibฝืนนะ”
- พิม (`pim`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: ว้าว เจ้าเอง! ข้าเห็นsibเดินกะเผลกเมื่อเช้า · ได้ยิน: “ว้าว เจ้าเอง! ข้าเห็นsibเดินกะเผลกเมื่อเช้า”
- ยามดอร์ก (`dork`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อย่าให้sibฝืนนะ · ได้ยิน: “อย่าให้sibฝืนนะ”
- กัส (`gus`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย”
- เวร่า (`vera`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อ้าว พอดีเลย ข้ามีเรื่องจะขาย … เอ๊ย เล่า อย่าให้sibฝืนนะ · ได้ยิน: “อ้าว พอดีเลย ข้ามีเรื่องจะขาย … เอ๊ย เล่า อย่าให้sibฝืนนะ”
- เกรเวน (`graven`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: มีอะไรให้รับใช้ อย่าให้sibฝืนนะ ฮึ ๆ · ได้ยิน: “มีอะไรให้รับใช้ อย่าให้sibฝืนนะ ฮึ ๆ”
- ผู้ใหญ่บ้านโอเรน (`oren`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: สวัสดี เอรา อย่าให้sibฝืนนะ · ได้ยิน: “สวัสดี เอรา อย่าให้sibฝืนนะ”
- ผู้ใหญ่บ้านโอเรน (`oren`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “ข้าทราบว่าผู้ใหญ่บ้านโอเรนซื้อดาบสั้นจากร้านของเจ้า การค้าที่สุจริตเป็นเรื่องดี”
- มารีนา (`mother`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “ว่าไงจ๊ะ ได้ยินว่ามารีนาซื้อดาบสั้นจากร้านเจ้าไป ค้าขายดีนะ”
- ปิ๊บ (`pip`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อย่าให้sibฝืนนะ · ได้ยิน: “อย่าให้sibฝืนนะ”
- ปิ๊บ (`pip`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “ปิ๊บได้ดาบสั้นจากร้านเจ้าไปแล้ว! เท่สุด ๆ!”
- บริน (`bryn`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: ข้าเห็นsibเดินกะเผลกเมื่อเช้า · ได้ยิน: “ข้าเห็นsibเดินกะเผลกเมื่อเช้า”
- บริน (`bryn`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “นั่นไง คนที่ข้ารออยู่! บรินได้ดาบสั้นจากร้านเจ้าไปแล้ว! เท่สุด ๆ!”
- ฮิลดา (`hilda`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “sibล้มกลางศึก … ได้ยินแล้วใจหาย”
- ฮิลดา (`hilda`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “มาได้จังหวะ ข้ากำลังกังวลอยู่พอดี ฮิลดาซื้อดาบสั้นไปแล้ว … หวังว่ามันจะไม่พังนะ”
- เทส (`tess`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อย่าให้sibฝืนนะ · ได้ยิน: “อย่าให้sibฝืนนะ”
- เทส (`tess`) · shop:sale · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “เทสได้ดาบสั้นจากร้านเจ้าไป เขาดูมีความสุขมาก”
- เคียร์ (`kier`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “เคียร์เป็นไงบ้าง! ข้าจะไปเยี่ยม!”
- เคียร์ (`kier`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: นั่นไง คนที่ข้ารออยู่! ข้าเห็นsibเดินกะเผลกเมื่อเช้า ฮ่า ๆ! · ได้ยิน: “นั่นไง คนที่ข้ารออยู่! ข้าเห็นsibเดินกะเผลกเมื่อเช้า ฮ่า ๆ!”
- บรัม (`bram`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “มีธุระอะไร บรัมล้มเพราะใครไม่ระวังหลัง”
- บรัม (`bram`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: หืม อย่าให้sibฝืนนะ อย่าประมาท · ได้ยิน: “หืม อย่าให้sibฝืนนะ อย่าประมาท”
- ลูน่า (`luna`) · party:ko · เกิดกับตัวเอง · พูดถึงตัวเองเป็นบุคคลที่สาม · ได้ยิน: “นั่งก่อน ลูน่าล้ม … ร่างกายมีขีดจำกัด จิตใจต้องรู้จักมัน …ฮึก”
- ลูน่า (`luna`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อย่าให้sibฝืนนะ · ได้ยิน: “อย่าให้sibฝืนนะ”
- แอช (`ash`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: อย่าให้sibฝืนนะ · ได้ยิน: “อย่าให้sibฝืนนะ”
- เพลล์ (`pell`) · party:ko · ได้ยินมา (sib) · ช่องว่างไม่ถูกเติม/ค่าแปลก: โอ้ ดูสิใครมา sibล้มกลางศึก … ได้ยินแล้วใจหาย · ได้ยิน: “โอ้ ดูสิใครมา sibล้มกลางศึก … ได้ยินแล้วใจหาย”

## D3 เหตุการณ์ที่ได้แค่ C (ไม่มีใครพูดถึงเหตุการณ์ในการคุย 3 ครั้งแรก) — 0 ช่อง
| เหตุการณ์ | จำนวนคน |
|---|---|

## D4 เวลาที่เจอตัวได้ (ทุกช่วงใน `sched` รวมในบ้าน — `js/interior.js:168`) เทียบบทตามช่วงเวลา (31 คน) — `js/world-state.js:101`: เช้า 5–11 · กลางวัน 11–17 · เย็น 17–21 · กลางคืน
| คน | เจอได้ช่วง | มีบทช่วง | ไม่มีบท → ใช้บทกลางวัน | มีบทแต่ไม่เคยอยู่ให้เจอ |
|---|---|---|---|---|
| ฟินน์ (`finn`) | morning, day, evening, night | day, evening, night | morning | — |
| ซิกริด (`sigrid`) | morning, day, evening, night | day, night | morning, evening | — |
| เรน (`ren`) | morning, day, evening, night | day, evening | morning, night | — |
| นาเดีย (`nadia`) | evening, night | night | evening | — |
| มิล (`mil`) | morning, day, evening, night | day, evening | morning, night | — |
| ซิสเตอร์ออร์ลา (`orla`) | morning, day, evening, night | morning, day, evening | night | — |
| นายพรานเบิร์ก (`berg`) | morning, day, evening, night | day, evening | morning, night | — |
| ป้าเมย์ (`may`) | night, morning, day, evening | morning, day, evening | night | — |
| ลุงทอม (`tom`) | morning, day, evening, night | day, evening | morning, night | — |
| คุณยายลิน (`lin`) | morning, day, evening, night | day, evening | morning, night | — |
| ครูมิรา (`mira`) | morning, day, evening, night | day, evening | morning, night | — |
| หมอยาซาฟ (`saf`) | morning, day, evening, night | day, evening | morning, night | — |
| เคน (`ken`) | morning, day, evening, night | day, evening | morning, night | — |
| เอลลา (`ella`) | morning, day, evening, night | day, evening | morning, night | — |
| โจ (`joe`) | night, morning, day, evening | day, evening | night, morning | — |
| ปิแอร์ (`shep`) | morning, day, evening | day, evening | morning | — |
| พิม (`pim`) | morning, day, evening, night | day, evening | morning, night | — |
| ยามดอร์ก (`dork`) | morning, day, evening, night | day, evening | morning, night | — |
| กัส (`gus`) | morning, day, evening, night | day, evening | morning, night | — |
| เวร่า (`vera`) | morning, day, evening, night | day, evening | morning, night | — |
| เกรเวน (`graven`) | morning, day, evening, night | day, evening | morning, night | — |
| ผู้ใหญ่บ้านโอเรน (`oren`) | morning, day, evening, night | morning, day, evening | night | — |
| มารีนา (`mother`) | morning, day, evening, night | morning, day, evening | night | — |
| ปิ๊บ (`pip`) | morning, day, evening, night | day, evening | morning, night | — |
| บริน (`bryn`) | morning, day, evening, night | day, evening | morning, night | — |
| ฮิลดา (`hilda`) | morning, day, evening, night | morning, day, evening | night | — |
| บรัม (`bram`) | morning, day, evening, night | morning, day, evening | night | — |
| ลูน่า (`luna`) | morning, day, evening, night | day, evening | morning, night | — |
| แอช (`ash`) | day, evening, night | day, evening | night | — |
| เพลล์ (`pell`) | morning, day, evening | morning, day | evening | — |
| ฮิวโก้ (`hugo`) | morning, day, evening | day, evening | morning | — |

## D5 คนเมือง/ตัวละครเนื้อเรื่อง × ช่วงเรื่อง/ตอนจบ (A = มีบทเฉพาะช่วงนี้ · C = บทเดิม · ✗ = ไม่มีบทที่พูดได้ · ตัวเลข = บทที่พูดได้)
| คน | intro | free | signs | wake | release | chase | mine | climax | จบ third | จบ light | จบ shadow | จบ aldren |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| อาจารย์ซีลัส (`lakenhold.silas` · ระดับ 2) | C2 | C2 | C2 | A3 | A3 | A3 | A3 | A3 | A3 | A3 | A3 | A3 |
| ท่านหญิงโอเดตต์ (`lakenhold.odette` · ระดับ 2) | C2 | C2 | C2 | A4 | A5 | A6 | A7 | A8 | A4 | A4 | A4 | A4 |
| จ่าฮาโรลด์ (`lakenhold.harold` · ระดับ 2) | C2 | C2 | A3 | A4 | A5 | A6 | A7 | A8 | A3 | A3 | A3 | A3 |
| ป้ากรีตา (`willowshore.greta` · ระดับ 2) | C2 | C2 | A3 | A4 | A5 | A6 | A7 | A8 | A3 | A3 | A3 | A3 |
| ลุงเฟอร์กัส (`willowshore.fergus` · ระดับ 2) | C2 | C2 | A3 | A4 | A6 | A7 | A8 | A9 | A3 | A3 | A3 | A3 |
| โบดิล (`deepcairn.bodil` · ระดับ 2) | C2 | C2 | C2 | C2 | A3 | A3 | A4 | A4 | A3 | A3 | A3 | A3 |
| เทลมา (`deepcairn.telma` · ระดับ 2) | C2 | C2 | A3 | A3 | A3 | A3 | A3 | A3 | A3 | C2 | C2 | A3 |
| เรนัลด์ (`thornwatch.renald` · ระดับ 2) | C2 | C2 | A3 | A3 | A3 | A3 | A3 | A3 | C2 | C2 | C2 | C2 |
| ไอวี (`thornwatch.ivy` · ระดับ 2) | C2 | C2 | C2 | C2 | A3 | A3 | A3 | A3 | C2 | C2 | C2 | C2 |
| ผู้ใหญ่บ้านแอนนา (`brookmere.anna` · ระดับ 2) | C2 | C2 | A3 | A3 | A5 | A6 | A7 | A8 | A4 | A4 | A4 | A4 |
| ลุงโอดริก (`brookmere.odric` · ระดับ 2) | C2 | C2 | C2 | C2 | A3 | A4 | A5 | A6 | A3 | A3 | A3 | A3 |
| ผู้กองโรว์แลนด์ (`northgate.rowland` · ระดับ 2) | C2 | C2 | C2 | C2 | A3 | A3 | A4 | A4 | A3 | A3 | A3 | A3 |
| โทบี (`northgate.toby` · ระดับ 2) | C2 | C2 | C2 | C2 | C2 | C2 | A3 | A3 | C2 | C2 | C2 | C2 |
| นายวาเลน (`haven.valen` · ระดับ 2) | C2 | C2 | C2 | C2 | A4 | A5 | A6 | A7 | A4 | A4 | A4 | A4 |
| เจ้าท่ามาร์ลา (`haven.marla` · ระดับ 2) | C2 | C2 | A3 | A3 | A4 | A5 | A6 | A7 | A3 | A3 | A3 | A3 |
| นายเรือเซลด้า (`nirasa.selda` · ระดับ 2) | C2 | C2 | A3 | A3 | A5 | A6 | A7 | A8 | A4 | A4 | A4 | A4 |
| ยายฮัลดา (`nirasa.halda` · ระดับ 2) | C2 | C2 | C2 | C2 | A4 | A5 | A6 | A7 | A3 | A3 | A3 | A3 |
| นายกองเดเมียน (`nolasa.damien` · ระดับ 2) | C2 | C2 | A3 | A3 | A5 | A6 | A7 | A8 | A4 | A4 | A4 | A4 |
| เด็กหญิงลีส (`nolasa.lis` · ระดับ 2) | C2 | C2 | A3 | A3 | A4 | A5 | A6 | A7 | A3 | A3 | A3 | A3 |
| ผู้แทนเอดริน (`palasa.edrin` · ระดับ 2) | C2 | C2 | C2 | C2 | A4 | A5 | A6 | A7 | A4 | A4 | A4 | A4 |
| ป้าเมริล (`palasa.meril` · ระดับ 2) | C2 | C2 | A3 | A3 | A4 | A5 | A6 | A7 | A3 | A3 | A3 | A3 |
| นักบวชเบเนดิกต์ (`vinehollow.benedict` · ระดับ 2) | C2 | C2 | C2 | C2 | A4 | A5 | A6 | A7 | A3 | A3 | A3 | A3 |
| ซาบีน (`vinehollow.sabine` · ระดับ 2) | C2 | C2 | C2 | C2 | A3 | A4 | A5 | A6 | A3 | A3 | A3 | A3 |
| นายพลคอร์วิน แธเรล (`corvin` · ระดับ 1) | — | — | A2 | A2 | A2 | A2 | A2 | A2 | A3 | A3 | A3 | A3 |
| หมอหญิงไอรีน (`irene` · ระดับ 1) | — | — | A1 | C1 | A3 | A3 | A3 | A3 | A2 | C1 | C1 | C1 |
| พี่น้องเฮลกา (`helga` · ระดับ 1) | — | — | A3 | C3 | A5 | A5 | A5 | A5 | A4 | A4 | A4 | A4 |
| อิงริด (`ingrid` · ระดับ 2) | — | — | A3 | C3 | A4 | A4 | A4 | A4 | A3 | A3 | A3 | A3 |
| ลอร์ริก (`lorrik` · ระดับ 1) | — | — | — | A1 | A2 | A2 | A2 | A2 | A2 | A2 | A3 | A2 |
| วิก (`vik` · ระดับ 1) | — | — | — | A2 | C2 | C2 | C2 | C2 | A3 | A3 | C2 | A3 |
| เซอร์ดาร์เรน (`darren` · ระดับ 1) | — | — | — | — | A3 | C3 | A3 | A3 | C3 | C3 | C3 | A4 |
| เมียร์ริส (`mierris` · ระดับ 1) | — | — | — | — | A3 | C3 | C3 | C3 | C3 | C3 | C3 | C3 |
⛔N = บทที่ถูกตัวกรองความรู้บล็อก ณ ช่วงนั้น

# E · ทางเลือกและตอนจบ
## E1 ทางแยก × ทุกผล
ผู้พูด: **A** มีบทตามผลนี้ (บทใหม่ใน `StoryCast.locals`) · **B** ชาวเฟิร์นเวลได้ยินแค่ `STORY_REACT.cross.<ฝั่ง>` (ทุกคนพูดเหมือนกัน) · **C** ไม่มีบทตามผล · **—** ผู้พูดเป็นตัวประกอบไม่มีชื่อ

| ทางแยก | ผล | ธงที่เขียน | ฝั่ง | ผู้พูด | ใครได้บทใหม่ | ระบบอื่นที่อ่านธง |
|---|---|---|---|---|---|---|
| fugitive | ซ่อนเขาไว้ที่โรงเตี๊ยม · ชนะ | lean_north=1 mineInfo=1 cr_fugitive=1 | north | — | เซอร์ดาร์เรน +1 | mineInfo→js/main-story.js:89 |
| fugitive | ซ่อนเขาไว้ที่โรงเตี๊ยม · แพ้ | cr_fugitive=1 | none | — | เซอร์ดาร์เรน +1 | — |
| fugitive | ส่งตัวคืนให้ทหาร | lean_crown=1 cr_fugitive=2 | crown | — | เซอร์ดาร์เรน +1 | — |
| fugitive | พาไปหาผู้เฝ้าแสงที่ธอร์นวอตช์ · ทอยผ่าน | lean_light=1 mineInfo=1 cr_fugitive=3 | light | — | — | mineInfo→js/main-story.js:89 |
| fugitive | พาไปหาผู้เฝ้าแสงที่ธอร์นวอตช์ · ทอยพลาด | cr_fugitive=3 | none | — | — | — |
| fugitive | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_fugitive="fb" | none | — | — | — |
| callup (นายพลคอร์วิน แธเรล) | ไปส่งเขาที่ด่าน (1 ชม.) | lean_crown=1 cr_callup=1 | crown | A | นายพลคอร์วิน แธเรล +1 | — |
| callup (นายพลคอร์วิน แธเรล) | จ่ายค่าไถ่แทน (25 💰) | lean_village=1 cr_callup=2 | village | A | นายพลคอร์วิน แธเรล +1, ป้ากรีตา +1 | — |
| callup (นายพลคอร์วิน แธเรล) | ให้เขาหลบไปก่อน · ชนะ | lean_village=1 cr_callup=3 | village | A | จ่าฮาโรลด์ +1, นายพลคอร์วิน แธเรล +1 | — |
| callup (นายพลคอร์วิน แธเรล) | ให้เขาหลบไปก่อน · แพ้ | cr_callup=3 | none | A | จ่าฮาโรลด์ +1, นายพลคอร์วิน แธเรล +1 | — |
| callup (นายพลคอร์วิน แธเรล) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_callup="fb" | none | C | — | — |
| firstSick (หมอหญิงไอรีน) | กักตัวที่บ้านและเฝ้าดู · ทอยผ่าน | lean_village=1 cr_firstSick=1 | village | C | — | — |
| firstSick (หมอหญิงไอรีน) | กักตัวที่บ้านและเฝ้าดู · ทอยพลาด | cr_firstSick=1 | none | C | — | — |
| firstSick (หมอหญิงไอรีน) | พาไปเรือนพยาบาล (15 💰) | infectedHelped=1 cr_firstSick=2 | none | A | หมอหญิงไอรีน +1 | infectedHelped→js/endings.js:28 |
| firstSick (หมอหญิงไอรีน) | ส่งไปให้ทหารที่ด่านจัดการ | lean_crown=1 cr_firstSick=3 | crown | A | หมอหญิงไอรีน +1 | — |
| firstSick (หมอหญิงไอรีน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_firstSick="fb" | none | C | — | — |
| mayaBroker (วิก) | ขายให้ตลาด | cr_mayaBroker=1 | none | A | วิก +1 | cr_mayaBroker→js/story-map-data.js:259 |
| mayaBroker (วิก) | เก็บไว้ให้ Mip | lean_village=1 cr_mayaBroker=2 | village | A | วิก +1 | cr_mayaBroker→js/story-map-data.js:259 |
| mayaBroker (วิก) | ขายให้ผู้ซื้อลึกลับ · ชนะ | lean_shadow=1 cr_mayaBroker=3 | shadow | A | วิก +1 | cr_mayaBroker→js/story-map-data.js:259 |
| mayaBroker (วิก) | ขายให้ผู้ซื้อลึกลับ · แพ้ | cr_mayaBroker=3 | none | A | วิก +1 | cr_mayaBroker→js/story-map-data.js:259 |
| corvinInvite (นายพลคอร์วิน แธเรล) | ปฏิเสธตรง ๆ | lean_village=1 cr_corvinInvite=1 | village | A | นายพลคอร์วิน แธเรล +1 | cr_corvinInvite→js/story-map-data.js:259 |
| corvinInvite (นายพลคอร์วิน แธเรล) | ตบตา — รับปากไว้ก่อน · ทอยผ่าน | corvinTrick=true cr_corvinInvite=2 | none | A | นายพลคอร์วิน แธเรล +1 | cr_corvinInvite→js/story-map-data.js:259 |
| corvinInvite (นายพลคอร์วิน แธเรล) | ตบตา — รับปากไว้ก่อน · ทอยพลาด | corvinSuspect=true cr_corvinInvite=2 | none | A | นายพลคอร์วิน แธเรล +1 | cr_corvinInvite→js/story-map-data.js:259 |
| corvinInvite (นายพลคอร์วิน แธเรล) | ร่วมมือเรื่องเสบียง แต่ไม่ให้ยุ่งกับ Mip | corvinHelped=true lean_crown=1 cr_corvinInvite=3 | crown | A | อาจารย์ซีลัส +1, นายพลคอร์วิน แธเรล +1 | corvinHelped→js/endings.js:32 · cr_corvinInvite→js/story-map-data.js:259 |
| corvinInvite (นายพลคอร์วิน แธเรล) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_corvinInvite="fb" | none | C | — | cr_corvinInvite→js/story-map-data.js:259 |
| convoy (พี่น้องเฮลกา) | ปล่อยผ่านเงียบ ๆ | cr_convoy=1 | none | A | พี่น้องเฮลกา +1 | cr_convoy→js/story-map-data.js:259 |
| convoy (พี่น้องเฮลกา) | ตามขบวนไปดูเหมือง · ทอยผ่าน | mineInfo=1 convoyFollowed=true cr_convoy=2 | none | A | พี่น้องเฮลกา +1 | mineInfo→js/main-story.js:89 · convoyFollowed→js/endings.js:32 · cr_convoy→js/story-map-data.js:259 |
| convoy (พี่น้องเฮลกา) | ตามขบวนไปดูเหมือง · ทอยพลาด | mineInfo=1 convoyFollowed=true cr_convoy=2 | none | A | พี่น้องเฮลกา +1 | mineInfo→js/main-story.js:89 · convoyFollowed→js/endings.js:32 · cr_convoy→js/story-map-data.js:259 |
| convoy (พี่น้องเฮลกา) | แจ้งทหารว่ามีคนไม่เต็มใจ | lean_crown=1 cr_convoy=3 | crown | A | พี่น้องเฮลกา +1 | cr_convoy→js/story-map-data.js:259 |
| convoy (พี่น้องเฮลกา) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_convoy="fb" | none | C | — | cr_convoy→js/story-map-data.js:259 |
| moonRite (พี่น้องเฮลกา) | ไปร่วมพิธี | faithHeard=1 cr_moonRite=1 | none | A | พี่น้องเฮลกา +1 | faithHeard→js/endings.js:22 · cr_moonRite→js/story-map-data.js:259 |
| moonRite (พี่น้องเฮลกา) | อยู่เฝ้า Mip · ชนะ | cr_moonRite=2 | none | A | พี่น้องเฮลกา +1 | cr_moonRite→js/story-map-data.js:259 |
| moonRite (พี่น้องเฮลกา) | อยู่เฝ้า Mip · แพ้ | cr_moonRite=2 | none | A | พี่น้องเฮลกา +1 | cr_moonRite→js/story-map-data.js:259 |
| moonRite (พี่น้องเฮลกา) | ตามเสียงที่ก้องในหัว | serrienHeard=1 cr_moonRite=3 | none | A | พี่น้องเฮลกา +1 | serrienHeard→js/endings.js:22,js/main-quests.js:22 · cr_moonRite→js/story-map-data.js:259 |
| moonRite (พี่น้องเฮลกา) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_moonRite="fb" | none | C | — | cr_moonRite→js/story-map-data.js:259 |
| scent (ลอร์ริก) | แลกข้อมูลกับ ❖ หนึ่งชิ้น | lean_shadow=1 mineInfo=1 cr_scent=1 | shadow | A | ไอวี +1, ลอร์ริก +1 | mineInfo→js/main-story.js:89 · cr_scent→js/story-map-data.js:259 |
| scent (ลอร์ริก) | บอกว่าไม่ขาย | lean_village=1 cr_scent=2 | village | A | ลอร์ริก +1 | cr_scent→js/story-map-data.js:259 |
| scent (ลอร์ริก) | ตอบว่าไม่รู้เรื่อง · ทอยผ่าน | cr_scent=3 | none | A | ไอวี +1, ลอร์ริก +1 | cr_scent→js/story-map-data.js:259 |
| scent (ลอร์ริก) | ตอบว่าไม่รู้เรื่อง · ทอยพลาด | cr_scent=3 | none | A | ไอวี +1, ลอร์ริก +1 | cr_scent→js/story-map-data.js:259 |
| scent (ลอร์ริก) | อ่านรอยเท้าที่ตามเขามาเอง | mineInfo=1 lean_village=1 cr_scent=4 | village | C | — | mineInfo→js/main-story.js:89 · cr_scent→js/story-map-data.js:259 |
| scent (ลอร์ริก) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_scent="fb" | none | C | — | cr_scent→js/story-map-data.js:259 |
| armor (นายพลคอร์วิน แธเรล) | รับส่งของให้ (+40 💰) | armorSupplied=true lean_crown=1 cr_armor=1 | crown | A | นายพลคอร์วิน แธเรล +1 | armorSupplied→js/endings.js:140 · cr_armor→js/story-map-data.js:259 |
| armor (นายพลคอร์วิน แธเรล) | ถ่วงเวลา | lean_light=1 cr_armor=2 | light | A | นายพลคอร์วิน แธเรล +1 | cr_armor→js/story-map-data.js:259 |
| armor (นายพลคอร์วิน แธเรล) | ปฏิเสธออร์เดอร์ | lean_village=1 cr_armor=3 | village | A | นายพลคอร์วิน แธเรล +1 | cr_armor→js/story-map-data.js:259 |
| armor (นายพลคอร์วิน แธเรล) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_armor="fb" | none | C | — | cr_armor→js/story-map-data.js:259 |
| sickRefugee (หมอหญิงไอรีน) | ช่วยพยุงไปเรือนพยาบาล (10 💰) · ชนะ | infectedHelped=1 cr_sickRefugee=1 | none | A | หมอหญิงไอรีน +1, อิงริด +1 | infectedHelped→js/endings.js:28 · cr_sickRefugee→js/story-map-data.js:259 |
| sickRefugee (หมอหญิงไอรีน) | ช่วยพยุงไปเรือนพยาบาล (10 💰) · แพ้ | cr_sickRefugee=1 | none | A | หมอหญิงไอรีน +1, อิงริด +1 | cr_sickRefugee→js/story-map-data.js:259 |
| sickRefugee (หมอหญิงไอรีน) | ให้ค่ายกันห้องแยก | cr_sickRefugee=2 | none | A | หมอหญิงไอรีน +1, อิงริด +1 | cr_sickRefugee→js/story-map-data.js:259 |
| sickRefugee (หมอหญิงไอรีน) | เดินผ่านไป | cr_sickRefugee=3 | none | A | หมอหญิงไอรีน +1, ทอร์เบน +1, อิงริด (หายไป) | cr_sickRefugee→js/story-map-data.js:259 |
| sickRefugee (หมอหญิงไอรีน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_sickRefugee="fb" | none | C | — | cr_sickRefugee→js/story-map-data.js:259 |
| languageLeaf | แบ่งความรู้ให้ราชสำนัก (+30 💰) | studyShared=true lean_crown=1 cr_languageLeaf=1 | crown | — | ท่านหญิงโอเดตต์ +1 | studyShared→js/endings.js:25 · cr_languageLeaf→js/story-map-data.js:259 |
| languageLeaf | เก็บไว้ที่สำนักชายป่า | studyKept=true lean_light=1 cr_languageLeaf=2 | light | — | ท่านหญิงโอเดตต์ +1 | studyKept→js/endings.js:25 · cr_languageLeaf→js/story-map-data.js:259 |
| languageLeaf | บอกแค่ครึ่งเดียว · ทอยผ่าน | ruinStudy=1 studyHalf=true cr_languageLeaf=3 | none | — | ท่านหญิงโอเดตต์ +1 | ruinStudy→js/endings.js:25,js/main-quests.js:56,js/main-story.js:89,js/world-map.js:795 · cr_languageLeaf→js/story-map-d |
| languageLeaf | บอกแค่ครึ่งเดียว · ทอยพลาด | studyHalf=true cr_languageLeaf=3 | none | — | ท่านหญิงโอเดตต์ +1 | cr_languageLeaf→js/story-map-data.js:259 |
| languageLeaf | ถอดวงจรต่อเองตรงนั้น | studyHalf=true ruinStudy=1 cr_languageLeaf=4 | none | — | — | ruinStudy→js/endings.js:25,js/main-quests.js:56,js/main-story.js:89,js/world-map.js:795 · cr_languageLeaf→js/story-map-d |
| languageLeaf | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_languageLeaf="fb" | none | — | — | cr_languageLeaf→js/story-map-data.js:259 |
| gouge (วิก) | ร่วมขึ้นราคา (+30 💰) | greed=1 cr_gouge=1 | none | A | วิก +1 | greed→js/endings.js:28 |
| gouge (วิก) | ขายราคาเดิม | lean_village=1 cr_gouge=2 | village | A | วิก +1 | — |
| gouge (วิก) | เปิดโปงในที่ประชุมตลาด · ชนะ | cr_gouge=3 | none | A | วิก +1 | — |
| gouge (วิก) | เปิดโปงในที่ประชุมตลาด · แพ้ | cr_gouge=3 | none | A | วิก +1 | — |
| gouge (วิก) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_gouge="fb" | none | C | — | — |
| knightWatch (เซอร์ดาร์เรน) | พยุงไปเรือนพยาบาลที่วิลโลว์ชอร์ (−15 💰) | knightWatch="carried" infectedHelped=1 mineInfo=1 cr_knightWatch=1 | none | A | เซอร์ดาร์เรน +1 | knightWatch→js/endings.js:32 · infectedHelped→js/endings.js:28 · mineInfo→js/main-story.js:89 |
| knightWatch (เซอร์ดาร์เรน) | ให้ดาร์เรนรายงานผู้บังคับบัญชา | knightWatch="reported" lean_crown=1 cr_knightWatch=2 | crown | A | เซอร์ดาร์เรน +1 | knightWatch→js/endings.js:32 |
| knightWatch (เซอร์ดาร์เรน) | ไม่ยุ่ง — แค่ช่วยเรียกคนมาแบก | knightWatch="ignored" cr_knightWatch=3 | none | C | — | knightWatch→js/endings.js:32 |
| knightWatch (เซอร์ดาร์เรน) | คุยกับอัศวินแบบคนอาชีพเดียวกัน | knightWatch="talked" mineInfo=1 cr_knightWatch=4 | none | C | — | knightWatch→js/endings.js:32 · mineInfo→js/main-story.js:89 |
| knightWatch (เซอร์ดาร์เรน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | knightWatch="ignored" cr_knightWatch="fb" | none | C | — | knightWatch→js/endings.js:32 |
| prisonerLedger (พี่น้องเฮลกา) | คัดเลขรายการและวันที่ไว้ | prisonerLedger="copied" mineInfo=1 laborEvidence=true cr_prisonerLedger=1 | none | C | โบดิล +1 | prisonerLedger→js/endings.js:79 · mineInfo→js/main-story.js:89 · laborEvidence→js/endings.js:26 |
| prisonerLedger (พี่น้องเฮลกา) | ถามเฮลกาว่าเธอรู้จักใครในนั้น | prisonerLedger="asked" mineInfo=1 faithHeard=1 cr_prisonerLedger=2 | none | A | พี่น้องเฮลกา +1 | prisonerLedger→js/endings.js:79 · mineInfo→js/main-story.js:89 · faithHeard→js/endings.js:22 |
| prisonerLedger (พี่น้องเฮลกา) | ปิดสมุดและเดินผ่านไป | prisonerLedger="skipped" cr_prisonerLedger=3 | none | C | — | prisonerLedger→js/endings.js:79 |
| prisonerLedger (พี่น้องเฮลกา) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | prisonerLedger="skipped" cr_prisonerLedger="fb" | none | C | — | prisonerLedger→js/endings.js:79 |
| boudilList | รับรายชื่อไว้และสัญญาว่าจะมองหา | listKept=true lean_village=1 mineInfo=1 cr_boudilList=1 | village | — | โบดิล +1 | listKept→js/endings.js:32 · mineInfo→js/main-story.js:89 |
| boudilList | ให้เงินช่วยครอบครัวของพวกเขา (20 💰) | familiesHelped=true cr_boudilList=2 | none | — | โบดิล +1 | familiesHelped→js/endings.js:137 |
| boudilList | บอกว่ายังไม่ใช่ธุระของคุณ | cr_boudilList=3 | none | — | โบดิล +1 | — |
| boudilList | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_boudilList="fb" | none | — | — | — |
| lightPass (เมียร์ริส) | รับรองพวกเขาต่อเรนัลด์ · ชนะ | lean_light=1 cr_lightPass=1 | light | A | เรนัลด์ +1, เมียร์ริส +1 | — |
| lightPass (เมียร์ริส) | รับรองพวกเขาต่อเรนัลด์ · แพ้ | cr_lightPass=1 | none | A | เรนัลด์ +1, เมียร์ริส +1 | — |
| lightPass (เมียร์ริส) | บอกให้เรนัลด์ปฏิเสธ | lean_crown=1 cr_lightPass=2 | crown | A | เรนัลด์ +1, เมียร์ริส +1 | — |
| lightPass (เมียร์ริส) | ชวนไปดูร่องรอยสำนักชายป่าก่อน | lightShownRuin=true lean_village=1 cr_lightPass=3 | village | A | เรนัลด์ +1, เมียร์ริส +1 | lightShownRuin→js/endings.js:153 |
| lightPass (เมียร์ริส) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_lightPass="fb" | none | C | — | — |
| sigrid (ซิกริด) | "หาทางส่งเสบียงขึ้นไปให้" | sigridChoice="leave" cr_sigrid=1 | none | B | — | sigridChoice→js/endings.js:147 |
| sigrid (ซิกริด) | "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยผ่าน | sigridChoice="both" bond_sigrid=1 cr_sigrid=2 | none | B | — | sigridChoice→js/endings.js:147 |
| sigrid (ซิกริด) | "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยพลาด | sigridChoice="leave" cr_sigrid=2 | none | B | — | sigridChoice→js/endings.js:147 |
| sigrid (ซิกริด) | "บอกตรง ๆ ว่าตอนนี้เรายังช่วยไม่ได้" | sigridChoice="stay" bond_sigrid=1 cr_sigrid=3 | none | B | — | sigridChoice→js/endings.js:147 |
| bram (บรัม) | ช่วยบรัมหาเขา (2 ชม.) · ชนะ | bramChoice="help" bond_bram=1 cr_bram=1 | none | B | — | bramChoice→js/endings.js:147 |
| bram (บรัม) | ช่วยบรัมหาเขา (2 ชม.) · แพ้ | bramChoice="ignore" cr_bram=1 | none | B | — | bramChoice→js/endings.js:147 |
| bram (บรัม) | "อย่ายุ่งเลย มันไม่ใช่เรื่องเรา" | bramChoice="ignore" cr_bram=2 | none | B | — | bramChoice→js/endings.js:147 |
| bram (บรัม) | แจ้งเรื่องให้ทหารอย่างมีเงื่อนไข | bramChoice="report" cr_bram=3 | none | B | — | bramChoice→js/endings.js:147 |
| kier (เคียร์) | "ถ้าเจ้าอยากไป ข้าสนับสนุน" | kierChoice="support" bond_kier=1 cr_kier=1 | none | B | — | kierChoice→js/endings.js:147 |
| kier (เคียร์) | "เจ้าเป็นเพื่อนข้า ไม่ใช่อัศวินของใคร" | kierChoice="refuse" bond_kier=1 cr_kier=2 | none | B | — | kierChoice→js/endings.js:147 |
| kier (เคียร์) | "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · ชนะ | mineInfo=1 kierChoice="look" cr_kier=3 | none | B | — | mineInfo→js/main-story.js:89 · kierChoice→js/endings.js:147 |
| kier (เคียร์) | "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · แพ้ | kierChoice="look" cr_kier=3 | none | B | — | kierChoice→js/endings.js:147 |
| luna (ลูน่า) | "ตีพิมพ์เลย ความรู้ควรเปิด" (รับทุน +30 💰) | lunaChoice="publish" lean_crown=1 cr_luna=1 | crown | B | — | lunaChoice→js/endings.js:147 |
| luna (ลูน่า) | "เก็บไว้ก่อน จนกว่าจะรู้มากกว่านี้" | lunaChoice="hold" bond_luna=1 cr_luna=2 | none | B | — | lunaChoice→js/endings.js:147 |
| luna (ลูน่า) | "แบ่งปันเฉพาะคนที่ไว้ใจได้" | lunaChoice="share" bond_luna=1 mineInfo=1 lean_light=1 cr_luna=3 | light | B | — | lunaChoice→js/endings.js:147 · mineInfo→js/main-story.js:89 |
| armySupply (เกรเวน) | เซ็นสัญญาส่งเสบียงกองทัพ (+40 💰) | supplyWay="army" lean_crown=1 cr_armySupply=1 | crown | B | จ่าฮาโรลด์ +1 | — |
| armySupply (เกรเวน) | แบ่งเสบียงให้ผู้อพยพแทน (−20 💰) | supplyWay="refugee" campHelped=1 lean_village=1 cr_armySupply=2 | village | B | อิงริด +1 | campHelped→js/endings.js:28,js/main-quests.js:48 |
| armySupply (เกรเวน) | ขนข้ามแนวรบขายตลาดมืด · ทอยผ่าน | supplyWay="dark" greed=1 lean_north=1 cr_armySupply=3 | north | B | จ่าฮาโรลด์ +1 | greed→js/endings.js:28 |
| armySupply (เกรเวน) | ขนข้ามแนวรบขายตลาดมืด · ทอยพลาด | cr_armySupply=3 | none | B | — | — |
| armySupply (เกรเวน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | supplyWay="army" cr_armySupply="fb" | none | B | จ่าฮาโรลด์ +1 | — |
| caravanEscort (เกรเวน) | คุ้มกันเกวียนยาไปเอง · ชนะ | caravan="escort" clinicMeds="ontime" lean_village=1 cr_caravanEscort=1 | village | B | ป้ากรีตา +1, หมอหญิงไอรีน +1 | caravan→js/town-events.js:43,js/town-services.js:37 · clinicMeds→js/endings.js:27 |
| caravanEscort (เกรเวน) | คุ้มกันเกวียนยาไปเอง · แพ้ | caravan="escort" clinicMeds="ontime" cr_caravanEscort=1 | none | B | ป้ากรีตา +1, หมอหญิงไอรีน +1 | caravan→js/town-events.js:43,js/town-services.js:37 · clinicMeds→js/endings.js:27 |
| caravanEscort (เกรเวน) | จ้างทหารรับจ้างช่วยคุ้มกัน (−30 💰) | caravan="hired" clinicMeds="ontime" cr_caravanEscort=2 | none | B | ป้ากรีตา +1, หมอหญิงไอรีน +1 | caravan→js/town-events.js:43,js/town-services.js:37 · clinicMeds→js/endings.js:27 |
| caravanEscort (เกรเวน) | พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน · ทอยผ่าน | caravan="route" clinicMeds="late" lean_village=1 cr_caravanEscort=3 | village | B | ป้ากรีตา +1, หมอหญิงไอรีน +1 | caravan→js/town-events.js:43,js/town-services.js:37 · clinicMeds→js/endings.js:27 |
| caravanEscort (เกรเวน) | พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน · ทอยพลาด | caravan="route" clinicMeds="late" cr_caravanEscort=3 | none | B | ป้ากรีตา +1, หมอหญิงไอรีน +1 | caravan→js/town-events.js:43,js/town-services.js:37 · clinicMeds→js/endings.js:27 |
| caravanEscort (เกรเวน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | caravan="late" clinicMeds="short" cr_caravanEscort="fb" | none | B | ป้ากรีตา +1 | caravan→js/town-events.js:43,js/town-services.js:37 · clinicMeds→js/endings.js:27 |
| gravenWar (เกรเวน) | แข่งซื้อตัดหน้า แล้วขายคืนตลาดราคาเดิม (−40 💰) | gravenWay="rival" lean_village=1 cr_gravenWar=1 | village | B | — | gravenWay→js/endings.js:146 |
| gravenWar (เกรเวน) | ร่วมหุ้นกับเกรเวน (+50 💰) | gravenWay="partner" greed=1 cr_gravenWar=2 | none | B | — | gravenWay→js/endings.js:146 · greed→js/endings.js:28 |
| gravenWar (เกรเวน) | แจ้งผู้ตรวจการเสบียงให้ตรวจโกดัง | gravenWay="expose" lean_crown=1 cr_gravenWar=3 | crown | B | จ่าฮาโรลด์ +1 | gravenWay→js/endings.js:146 |
| gravenWar (เกรเวน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | gravenWay="partner" greed=1 cr_gravenWar="fb" | none | B | — | gravenWay→js/endings.js:146 · greed→js/endings.js:28 |
| farmLabor (ผู้ใหญ่บ้านโอเรน) | ลงไร่ช่วยเก็บเกี่ยวสามวัน | farmWay="help" bond_fernvale=1 lean_village=1 cr_farmLabor=1 | village | B | — | — |
| farmLabor (ผู้ใหญ่บ้านโอเรน) | จ้างคนงานจากบรู๊คเมียร์ (−30 💰) | farmWay="hire" cr_farmLabor=2 | none | B | — | — |
| farmLabor (ผู้ใหญ่บ้านโอเรน) | ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร · ทอยผ่าน | farmWay="bargain" lean_village=1 cr_farmLabor=3 | village | B | — | — |
| farmLabor (ผู้ใหญ่บ้านโอเรน) | ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร · ทอยพลาด | cr_farmLabor=3 | none | B | — | — |
| farmLabor (ผู้ใหญ่บ้านโอเรน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | farmWay="short" cr_farmLabor="fb" | none | B | — | — |
| refugeeShelter (ผู้ใหญ่บ้านโอเรน) | สร้างเพิงพักที่ลานนวดข้าว | shelter="built" campHelped=1 lean_village=1 cr_refugeeShelter=1 | village | B | อิงริด +1 | campHelped→js/endings.js:28,js/main-quests.js:48 |
| refugeeShelter (ผู้ใหญ่บ้านโอเรน) | ส่งต่อไปเรือนพยาบาลที่วิลโลว์ชอร์ (−15 💰) | shelter="clinic" clinicVisits=1 cr_refugeeShelter=2 | none | B | ป้ากรีตา +1 | clinicVisits→js/endings.js:28 |
| refugeeShelter (ผู้ใหญ่บ้านโอเรน) | ให้พักตามบ้านชาวบ้านคืนนี้ | shelter="homes" cr_refugeeShelter=3 | none | B | — | — |
| refugeeShelter (ผู้ใหญ่บ้านโอเรน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | shelter="none" cr_refugeeShelter="fb" | none | B | — | — |
| granaryAsk (นายพลคอร์วิน แธเรล) | ให้กองทัพตามที่ขอ | granary="give" lean_crown=1 cr_granaryAsk=1 | crown | C | — | granary→js/dialogue-backdrops.js:17,js/place-services.js:14,js/place-surround.js:88,js/town-services.js:38 |
| granaryAsk (นายพลคอร์วิน แธเรล) | ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว · ทอยผ่าน | granary="hide" lean_village=1 cr_granaryAsk=2 | village | C | — | granary→js/dialogue-backdrops.js:17,js/place-services.js:14,js/place-surround.js:88,js/town-services.js:38 |
| granaryAsk (นายพลคอร์วิน แธเรล) | ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว · ทอยพลาด | granary="caught" cr_granaryAsk=2 | none | C | — | granary→js/dialogue-backdrops.js:17,js/place-services.js:14,js/place-surround.js:88,js/town-services.js:38 |
| granaryAsk (นายพลคอร์วิน แธเรล) | ขอแบ่งครึ่งตามข้อเสนอของโอเรน | granary="half" cr_granaryAsk=3 | none | C | — | granary→js/dialogue-backdrops.js:17,js/place-services.js:14,js/place-surround.js:88,js/town-services.js:38 |
| granaryAsk (นายพลคอร์วิน แธเรล) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | granary="give" cr_granaryAsk="fb" | none | C | — | granary→js/dialogue-backdrops.js:17,js/place-services.js:14,js/place-surround.js:88,js/town-services.js:38 |
| leafBeetle (ผู้ใหญ่บ้านโอเรน) | กำจัดด้วงด้วยกำลังก่อนลามไร่ · ชนะ | beetle="killed" mineInfo=1 cr_leafBeetle=1 | none | B | — | mineInfo→js/main-story.js:89 |
| leafBeetle (ผู้ใหญ่บ้านโอเรน) | กำจัดด้วงด้วยกำลังก่อนลามไร่ · แพ้ | beetle="spread" cr_leafBeetle=1 | none | B | — | — |
| leafBeetle (ผู้ใหญ่บ้านโอเรน) | ใช้สมุนไพรลดอาการใบ | beetle="treated" mineInfo=1 lean_village=1 cr_leafBeetle=2 | village | B | — | mineInfo→js/main-story.js:89 |
| leafBeetle (ผู้ใหญ่บ้านโอเรน) | จดลงสมุดสัตว์แล้วปล่อยตามธรรมชาติ | beetle="noted" mineInfo=1 cr_leafBeetle=3 | none | B | — | mineInfo→js/main-story.js:89 |
| leafBeetle (ผู้ใหญ่บ้านโอเรน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | beetle="spread" cr_leafBeetle="fb" | none | B | — | — |
| pilgrimTwo (ฮิวโก้) | ฟังฝั่งทาลชอร์ — เทพอยู่รอบตัวเรา | faithView="near" faithHeard=1 lean_village=1 cr_pilgrimTwo=1 | village | B | นักบวชเบเนดิกต์ +1 | faithHeard→js/endings.js:22 |
| pilgrimTwo (ฮิวโก้) | ฟังฝั่งเหนือ — เทพหลับรอวันตื่น | faithView="sleep" faithHeard=1 lean_north=1 cr_pilgrimTwo=2 | north | B | นักบวชเบเนดิกต์ +1 | faithHeard→js/endings.js:22 |
| pilgrimTwo (ฮิวโก้) | ขอให้เล่าทั้งสองแบบแล้วถามว่าเขาเชื่อแบบไหน · ทอยผ | faithView="both" faithHeard=2 faithHint=true cr_pilgrimTwo=3 | none | B | — | faithHeard→js/endings.js:22 |
| pilgrimTwo (ฮิวโก้) | ขอให้เล่าทั้งสองแบบแล้วถามว่าเขาเชื่อแบบไหน · ทอยพ | faithView="both" faithHeard=1 cr_pilgrimTwo=3 | none | B | — | faithHeard→js/endings.js:22 |
| pilgrimTwo (ฮิวโก้) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | faithView="none" cr_pilgrimTwo="fb" | none | B | — | — |
| northPriest (พี่น้องเฮลกา) | ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยผ่าน | priestChant="heard" faithHeard=1 ruinStudy=1 mineInfo=1 lean_north=1 cr_northPri | north | C | — | faithHeard→js/endings.js:22 · ruinStudy→js/endings.js:25,js/main-quests.js:56,js/main-story.js:89,js/world-map.js:795 ·  |
| northPriest (พี่น้องเฮลกา) | ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยพลาด | priestChant="heard" faithHeard=1 cr_northPriest=1 | none | C | — | faithHeard→js/endings.js:22 |
| northPriest (พี่น้องเฮลกา) | ขอให้ผู้คุมผ่อนโซ่และให้น้ำ | priestChant="kind" lean_north=1 cr_northPriest=2 | north | C | — | — |
| northPriest (พี่น้องเฮลกา) | ปล่อยเป็นเรื่องของทหาร | priestChant="left" cr_northPriest=3 | none | C | — | — |
| northPriest (พี่น้องเฮลกา) | รับฟังคำสารภาพแบบนักบวช | priestChant="heard" faithHeard=1 cr_northPriest=4 | none | C | — | faithHeard→js/endings.js:22 |
| northPriest (พี่น้องเฮลกา) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | priestChant="left" cr_northPriest="fb" | none | C | — | — |
| godAnswers (ฮิวโก้) | นั่งฟังตลอดคืนใต้จันทร์ม่วง | godAnswer="listen" faithSignal=1 lean_light=1 cr_godAnswers=1 | light | B | นักบวชเบเนดิกต์ +1 | faithSignal→js/world-map.js:795 |
| godAnswers (ฮิวโก้) | ถามผู้ดูแลศาลถึงสิ่งที่ผิดปกติรอบหมู่บ้าน | godAnswer="ask" faithSignal=1 mineInfo=1 cr_godAnswers=2 | none | B | นักบวชเบเนดิกต์ +1 | faithSignal→js/world-map.js:795 · mineInfo→js/main-story.js:89 |
| godAnswers (ฮิวโก้) | วางของบูชาเล็ก ๆ (−10 💰) | godAnswer="offer" lean_village=1 cr_godAnswers=3 | village | B | นักบวชเบเนดิกต์ +1 | — |
| godAnswers (ฮิวโก้) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | godAnswer="none" cr_godAnswers="fb" | none | B | — | — |
| manMadeGod (พี่น้องเฮลกา) | ปล่อยให้ความศรัทธาเติบโต | manGod="grow" cr_manMadeGod=1 | none | C | เรนัลด์ +1 | manGod→js/endings.js:143 |
| manMadeGod (พี่น้องเฮลกา) | ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยผ่าน | manGod="calm" lean_village=1 cr_manMadeGod=2 | village | C | เรนัลด์ +1 | manGod→js/endings.js:143 |
| manMadeGod (พี่น้องเฮลกา) | ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยพลาด | manGod="grow" cr_manMadeGod=2 | none | C | เรนัลด์ +1 | manGod→js/endings.js:143 |
| manMadeGod (พี่น้องเฮลกา) | ชี้นำความศรัทธาไปช่วยคนเจ็บในค่าย | manGod="guide" infectedHelped=1 lean_village=1 cr_manMadeGod=3 | village | C | เรนัลด์ +1 | manGod→js/endings.js:143 · infectedHelped→js/endings.js:28 |
| manMadeGod (พี่น้องเฮลกา) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | manGod="grow" cr_manMadeGod="fb" | none | C | เรนัลด์ +1 | manGod→js/endings.js:143 |
| dragonTale | จดเรื่องเล่าไว้และถามรายละเอียด · ทอยผ่าน | dragonLore=2 cr_dragonTale=1 | none | — | — | — |
| dragonTale | จดเรื่องเล่าไว้และถามรายละเอียด · ทอยพลาด | dragonLore=1 cr_dragonTale=1 | none | — | — | — |
| dragonTale | ซื้อเรื่องเล่ากับแผนที่เก่าของเขา (−15 💰) | dragonLore=2 dragonMap=true cr_dragonTale=2 | none | — | — | — |
| dragonTale | หัวเราะว่าเป็นนิทานเรือ | dragonLore=1 cr_dragonTale=3 | none | — | — | — |
| dragonTale | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonLore=1 cr_dragonTale="fb" | none | — | — | — |
| dragonAsh | ช่วยคลุมผ้าใบองุ่นและขนน้ำล้างเถ้า | dragonAsh="help" lean_village=1 cr_dragonAsh=1 | village | — | ซาบีน +1 | dragonAsh→js/dialogue-backdrops.js:56 |
| dragonAsh | ขึ้นเนินไปดูต้นทางของเถ้า · ทอยผ่าน | dragonAsh="scout" dragonSign=true cr_dragonAsh=2 | none | — | ซาบีน +1 | dragonAsh→js/dialogue-backdrops.js:56 |
| dragonAsh | ขึ้นเนินไปดูต้นทางของเถ้า · ทอยพลาด | dragonAsh="scout" dragonSign=true cr_dragonAsh=2 | none | — | ซาบีน +1 | dragonAsh→js/dialogue-backdrops.js:56 |
| dragonAsh | ส่งข่าวเตือนทหารชายแดนใต้ของทาลชอร์ให้เฝ้าดูภูเขาไ | dragonAsh="warn" dragonWarned=true cr_dragonAsh=3 | none | — | — | dragonAsh→js/dialogue-backdrops.js:56 |
| dragonAsh | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonAsh="none" cr_dragonAsh="fb" | none | — | — | dragonAsh→js/dialogue-backdrops.js:56 |
| dragonOmen | ส่งข่าวเตือนเมืองชายฝั่งทุกแห่ง | dragonOmen="warn" lean_village=1 cr_dragonOmen=1 | village | — | — | dragonOmen→js/endings.js:145 |
| dragonOmen | ช่วยซ่อมท่าเรือเตรียมรับ | dragonOmen="port" cr_dragonOmen=2 | none | — | — | dragonOmen→js/endings.js:145 |
| dragonOmen | ไปเล่าให้ผู้เฝ้าแสงฟังถึงสิ่งที่เห็น | dragonOmen="light" lean_light=1 cr_dragonOmen=3 | light | — | — | dragonOmen→js/endings.js:145 |
| dragonOmen | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonOmen="none" cr_dragonOmen="fb" | none | — | — | dragonOmen→js/endings.js:145 |
| dragonName | ขอสำเนาจารึกบรรทัดนั้นไว้กับตัว | dragonNamed="kept" ruinStudy=1 lean_light=1 cr_dragonName=1 | light | — | — | ruinStudy→js/endings.js:25,js/main-quests.js:56,js/main-story.js:89,js/world-map.js:795 |
| dragonName | ให้ราชสำนักเก็บเป็นความรู้หลวง (+30 💰) | dragonNamed="crown" lean_crown=1 cr_dragonName=2 | crown | — | — | — |
| dragonName | ถามว่ามันเกี่ยวกับตะกอนในเหมืองหรือเปล่า | dragonNamed="asked" mineInfo=1 dragonSediment=true cr_dragonName=3 | none | — | — | mineInfo→js/main-story.js:89 · dragonSediment→js/world-map.js:796 |
| dragonName | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonNamed="crown" cr_dragonName="fb" | none | — | — | — |
| dragonWell (เมียร์ริส) | ขอให้เล่าวิธีรับมือของคนสมัยก่อน | dragonPlan="old" ruinStudy=1 lean_light=1 cr_dragonWell=1 | light | C | — | dragonPlan→js/world-map.js:795 · ruinStudy→js/endings.js:25,js/main-quests.js:56,js/main-story.js:89,js/world-map.js:795 |
| dragonWell (เมียร์ริส) | ขอให้เธอไปปากปล่องกับคุณ | dragonPlan="ally" dragonAlly=true lean_light=1 cr_dragonWell=2 | light | C | — | dragonPlan→js/world-map.js:795 · dragonAlly→js/endings.js:144,js/world-map.js:787 |
| dragonWell (เมียร์ริส) | บอกว่าจะไปดูเองก่อน | dragonPlan="alone" cr_dragonWell=3 | none | C | — | dragonPlan→js/world-map.js:795 |
| dragonWell (เมียร์ริส) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonPlan="alone" cr_dragonWell="fb" | none | C | — | dragonPlan→js/world-map.js:795 |
| nirasaLedger | ยืนยันว่าเป็นยาพลเรือน ลงเล่มขาว | tideLedger="civil" lean_village=1 cr_nirasaLedger=1 | village | — | — | — |
| nirasaLedger | ยอมให้ลงเล่มกองทัพ ให้เรือผ่านเร็วขึ้น | tideLedger="army" lean_crown=1 cr_nirasaLedger=2 | crown | — | — | — |
| nirasaLedger | เสนอให้แบ่งยาครึ่งหนึ่งลงสองเล่ม | tideLedger="split" cr_nirasaLedger=3 | none | — | — | — |
| nirasaLedger | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | tideLedger="stuck" cr_nirasaLedger="fb" | none | — | — | — |
| nolasaVote | แนะให้หยุดคาราวานตะวันออกก่อนหนึ่งสัปดาห์ | nolasaVote="stop" cr_nolasaVote=1 | none | — | — | — |
| nolasaVote | รับงานคุ้มกันขบวนที่สาม (+20 💰) | nolasaVote="escort" lean_village=1 cr_nolasaVote=2 | village | — | — | — |
| nolasaVote | บอกให้ส่งข่าวถึงหมอที่วิลโลว์ชอร์ | nolasaVote="tell" mineInfo=1 cr_nolasaVote=3 | none | — | — | mineInfo→js/main-story.js:89 |
| nolasaVote | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | nolasaVote="split" cr_nolasaVote="fb" | none | — | — | — |
| palasaTable | เสนอว่าข้าวพลเรือนไปก่อน ทัพรับทีหลัง | palasaTable="civil" lean_village=1 cr_palasaTable=1 | village | — | — | — |
| palasaTable | เสนอให้ส่งทัพส่วนหนึ่งเพื่อรักษาสันติภาพกับทาลชอร์ | palasaTable="army" lean_crown=1 cr_palasaTable=2 | crown | — | — | — |
| palasaTable | เสนอให้เก็บข้าวไว้ยุ้งสมาพันธ์เป็นสำรองก่อน | palasaTable="reserve" cr_palasaTable=3 | none | — | — | — |
| palasaTable | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | palasaTable="none" cr_palasaTable="fb" | none | — | — | — |
| nulasaThaw | รับม้วนรายชื่อไปถามที่ด่านเมียร์นูล | nulasaList="take" cr_nulasaThaw=1 | none | — | — | — |
| nulasaThaw | ขอให้เขาเขียนอีกม้วนเก็บไว้ที่นี่ด้วย | nulasaList="copy" warInfo=1 cr_nulasaThaw=2 | none | — | — | — |
| nulasaThaw | บอกว่าไม่ใช่เรื่องของคนนอก | nulasaList="refuse" cr_nulasaThaw=3 | none | — | — | — |
| nulasaThaw | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | nulasaList="gone" cr_nulasaThaw="fb" | none | — | — | — |
| firstRumor | ซื้อของที่เหลือของเขาไว้ (−10 💰) | rumorWay="buy" cr_firstRumor=1 | none | — | — | — |
| firstRumor | ถามว่าเห็นอะไรที่ด่านบ้าง | rumorWay="ask" warInfo=1 cr_firstRumor=2 | none | — | — | — |
| firstRumor | ปล่อยให้เป็นข่าวลือ | rumorWay="ignore" cr_firstRumor=3 | none | — | — | — |
| firstRumor | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | rumorWay="none" cr_firstRumor="fb" | none | — | — | — |
| brookHarvest | ลงทุ่งช่วยเกี่ยวสองวัน | brookWay="help" lean_village=1 cr_brookHarvest=1 | village | — | ผู้ใหญ่บ้านแอนนา +1 | — |
| brookHarvest | ชวนคนเฟิร์นเวลมาช่วยแลกเมล็ดพันธุ์ | brookWay="trade" bond_fernvale=1 cr_brookHarvest=2 | none | — | ผู้ใหญ่บ้านแอนนา +1 | — |
| brookHarvest | แนะให้ขายข้าวที่ยังไม่เกี่ยวให้ฝ่ายเสบียงไปเกี่ยวเ | brookWay="army" cr_brookHarvest=3 | none | — | ผู้ใหญ่บ้านแอนนา +1 | — |
| brookHarvest | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | brookWay="lost" cr_brookHarvest="fb" | none | — | — | — |
| brookBees | เผารวงที่ดำทิ้ง (−เงินค่าน้ำผึ้ง) | beeWay="burn" cr_brookBees=1 | none | — | ลุงโอดริก +1 | — |
| brookBees | ย้ายรังไปทุ่งฝั่งตะวันตก | beeWay="move" lean_village=1 cr_brookBees=2 | village | — | ลุงโอดริก +1 | — |
| brookBees | เก็บรวงดำไปให้หมอไอรีนดู | beeWay="study" mineInfo=1 infectedHelped=1 cr_brookBees=3 | none | — | ลุงโอดริก +1 | mineInfo→js/main-story.js:89 · infectedHelped→js/endings.js:28 |
| brookBees | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | beeWay="lost" cr_brookBees="fb" | none | — | — | — |
| nirtalToll (เกรเวน) | ร่วมจ่ายค่าผ่านให้เรือยาลำแรกออก (−20 💰) | nirtalWay="pay" clinicVisits=1 cr_nirtalToll=1 | none | B | นายวาเลน +1 | clinicVisits→js/endings.js:28 |
| nirtalToll (เกรเวน) | ขนทางบกกับคาราวานโนลูทแทน (ช้ากว่า) | nirtalWay="land" cr_nirtalToll=2 | none | B | — | — |
| nirtalToll (เกรเวน) | ส่งเรื่องถึงราชสำนักทาลชอร์ให้เจรจา | nirtalWay="court" lean_crown=1 cr_nirtalToll=3 | crown | B | นายวาเลน +1 | — |
| nirtalToll (เกรเวน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | nirtalWay="wait" cr_nirtalToll="fb" | none | B | — | — |
| noluthCaravan | เดินทางไปกับคาราวานช่วงหนึ่ง | caravanWay="ride" cr_noluthCaravan=1 | none | — | — | — |
| noluthCaravan | บอกเส้นทางนี้กับทหารด่าน | caravanWay="report" lean_crown=1 cr_noluthCaravan=2 | crown | — | เจ้าท่ามาร์ลา +1 | — |
| noluthCaravan | ซื้อเกลือราคาไม่ผ่านด่าน (−15 💰) | caravanWay="buy" cr_noluthCaravan=3 | none | — | เจ้าท่ามาร์ลา +1 | — |
| noluthCaravan | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | caravanWay="gone" cr_noluthCaravan="fb" | none | — | — | — |
| urathalGrain | คุมรถข้าวพลเรือนไปเรือนพยาบาลวิลโลว์ชอร์ | grainWay="civil" clinicVisits=1 lean_village=1 cr_urathalGrain=1 | village | — | ผู้แทนเอดริน +1, ป้าเมริล +1 | clinicVisits→js/endings.js:28 |
| urathalGrain | คุมรถข้าวกองทัพไปคลังเสบียงหลวง | grainWay="army" lean_crown=1 cr_urathalGrain=2 | crown | — | ผู้แทนเอดริน +1 | — |
| urathalGrain | เสนอให้แบ่งครึ่งแล้วคุมทั้งสองคัน | grainWay="split" cr_urathalGrain=3 | none | — | ผู้แทนเอดริน +1 | — |
| urathalGrain | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | grainWay="stuck" cr_urathalGrain="fb" | none | — | — | — |
| mirnulPapers | รับรองให้ว่ารู้จักพวกเขา | papersWay="vouch" campHelped=1 lean_village=1 cr_mirnulPapers=1 | village | — | ผู้กองโรว์แลนด์ +1, โทบี +1, อิงริด +1 | campHelped→js/endings.js:28,js/main-quests.js:48 |
| mirnulPapers | จ่ายค่าออกใบชั่วคราวให้ (−12 💰) | papersWay="pay" cr_mirnulPapers=2 | none | — | ผู้กองโรว์แลนด์ +1 | — |
| mirnulPapers | ปล่อยให้ด่านทำตามระเบียบ | papersWay="rules" cr_mirnulPapers=3 | none | — | ผู้กองโรว์แลนด์ +1 | — |
| mirnulPapers | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | papersWay="camp" cr_mirnulPapers="fb" | none | — | — | — |
| texiaLetter (โอลเวน) | ไปกับโอลเวนช่วยพูดกับผู้เกณฑ์ | texiaWay="mediate" bond_olwen=1 cr_texiaLetter=1 | none | B | — | — |
| texiaLetter (โอลเวน) | แนะให้ชุมชนส่งเสบียงแทนคน | texiaWay="supply" cr_texiaLetter=2 | none | B | — | — |
| texiaLetter (โอลเวน) | บอกโอลเวนว่าเป็นเรื่องที่เราไม่ควรยุ่ง | texiaWay="stay" cr_texiaLetter=3 | none | B | — | — |
| texiaLetter (โอลเวน) | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | texiaWay="none" cr_texiaLetter="fb" | none | B | — | — |

### REACT/NEWS ที่ชี้ไปผลที่เกิดไม่ได้ (0)
✅ ไม่พบ

### ทางแยกที่ผู้พูดมีชื่อแต่ไม่มีบทตามผล (30 อัน)
| ทางแยก | ผู้พูด | ผลที่ไม่มีบทตาม / ทั้งหมด |
|---|---|---|
| callup | นายพลคอร์วิน แธเรล (`corvin`) | 1/5 |
| firstSick | หมอหญิงไอรีน (`irene`) | 3/5 |
| corvinInvite | นายพลคอร์วิน แธเรล (`corvin`) | 1/5 |
| convoy | พี่น้องเฮลกา (`helga`) | 1/5 |
| moonRite | พี่น้องเฮลกา (`helga`) | 1/5 |
| scent | ลอร์ริก (`lorrik`) | 2/6 |
| armor | นายพลคอร์วิน แธเรล (`corvin`) | 1/4 |
| sickRefugee | หมอหญิงไอรีน (`irene`) | 1/5 |
| gouge | วิก (`vik`) | 1/5 |
| knightWatch | เซอร์ดาร์เรน (`darren`) | 3/5 |
| prisonerLedger | พี่น้องเฮลกา (`helga`) | 3/4 |
| lightPass | เมียร์ริส (`mierris`) | 1/5 |
| sigrid | ซิกริด (`sigrid`) · ชาวเฟิร์นเวล | 4/4 |
| bram | บรัม (`bram`) · ชาวเฟิร์นเวล | 4/4 |
| kier | เคียร์ (`kier`) · ชาวเฟิร์นเวล | 4/4 |
| luna | ลูน่า (`luna`) · ชาวเฟิร์นเวล | 3/3 |
| armySupply | เกรเวน (`graven`) · ชาวเฟิร์นเวล | 5/5 |
| caravanEscort | เกรเวน (`graven`) · ชาวเฟิร์นเวล | 6/6 |
| gravenWar | เกรเวน (`graven`) · ชาวเฟิร์นเวล | 4/4 |
| farmLabor | ผู้ใหญ่บ้านโอเรน (`oren`) · ชาวเฟิร์นเวล | 5/5 |
| refugeeShelter | ผู้ใหญ่บ้านโอเรน (`oren`) · ชาวเฟิร์นเวล | 4/4 |
| granaryAsk | นายพลคอร์วิน แธเรล (`corvin`) | 5/5 |
| leafBeetle | ผู้ใหญ่บ้านโอเรน (`oren`) · ชาวเฟิร์นเวล | 5/5 |
| pilgrimTwo | ฮิวโก้ (`hugo`) · ชาวเฟิร์นเวล | 5/5 |
| northPriest | พี่น้องเฮลกา (`helga`) | 6/6 |
| godAnswers | ฮิวโก้ (`hugo`) · ชาวเฟิร์นเวล | 4/4 |
| manMadeGod | พี่น้องเฮลกา (`helga`) | 5/5 |
| dragonWell | เมียร์ริส (`mierris`) | 4/4 |
| nirtalToll | เกรเวน (`graven`) · ชาวเฟิร์นเวล | 4/4 |
| texiaLetter | โอลเวน (`olwen`) · ชาวเฟิร์นเวล | 4/4 |

## E2 ตอนจบ 4 แบบ
| ตอนจบ | คนเมือง/ตัวละครที่มีบทของตัวเองสำหรับตอนจบนี้ | ชาวเฟิร์นเวล (แม่แบบร่วม STORY_REACT.ending + WAR_TALK.after) |
|---|---|---|
| third | 24/31: ท่านหญิงโอเดตต์, จ่าฮาโรลด์, นายพลคอร์วิน แธเรล, ป้ากรีตา, ลุงเฟอร์กัส, หมอหญิงไอรีน, โบดิล, เทลมา, ผู้ใหญ่บ้านแอนนา, ลุงโอดริก, ผู้กองโรว์แลนด์, พี่น้องเฮลกา, อิงริด, นายวาเลน, เจ้าท่ามาร์ลา, วิก, นา | 3 + 3 บท เหมือนกันทุกคน |
| light | 22/31: ท่านหญิงโอเดตต์, จ่าฮาโรลด์, นายพลคอร์วิน แธเรล, ป้ากรีตา, ลุงเฟอร์กัส, โบดิล, ผู้ใหญ่บ้านแอนนา, ลุงโอดริก, ผู้กองโรว์แลนด์, พี่น้องเฮลกา, อิงริด, นายวาเลน, เจ้าท่ามาร์ลา, วิก, นายเรือเซลด้า, ยายฮัลดา | 3 + 3 บท เหมือนกันทุกคน |
| shadow | 22/31: ท่านหญิงโอเดตต์, จ่าฮาโรลด์, นายพลคอร์วิน แธเรล, ป้ากรีตา, ลุงเฟอร์กัส, โบดิล, ลอร์ริก, ผู้ใหญ่บ้านแอนนา, ลุงโอดริก, ผู้กองโรว์แลนด์, พี่น้องเฮลกา, อิงริด, นายวาเลน, เจ้าท่ามาร์ลา, นายเรือเซลด้า, ยายฮ | 3 + 3 บท เหมือนกันทุกคน |
| aldren | 24/31: ท่านหญิงโอเดตต์, จ่าฮาโรลด์, นายพลคอร์วิน แธเรล, ป้ากรีตา, ลุงเฟอร์กัส, โบดิล, เทลมา, เซอร์ดาร์เรน, ผู้ใหญ่บ้านแอนนา, ลุงโอดริก, ผู้กองโรว์แลนด์, พี่น้องเฮลกา, อิงริด, นายวาเลน, เจ้าท่ามาร์ลา, วิก, นา | 3 + 3 บท เหมือนกันทุกคน |

## E3 มิปหนี (`mipRan`)
คนเมืองที่ได้บทใหม่เมื่อธง `mipRan` ตั้ง: ไม่มี · ชาวเฟิร์นเวล: `STORY_REACT.mipRan` 3 บท (เหมือนกันทุกคน)

## E4 พี่ชาย/พี่สาว (`lead`)
- PartyTalk: sibSister 10 หัวข้อ · sibBrother 10 หัวข้อ · มีฝั่งเดียว: ไม่มี · จำนวนบทไม่เท่ากัน: walk 9/8
- BEATS.sib: sib.1 ✅ · sib.2 ✅ · sib.3 ✅ · sib.4 ✅ · sib.5 ✅ · sib.6 ✅
- คัทซีนที่แยกตามผู้นำ (`lead:`): sister 2 · brother 2
- ทางแยก: `Crossroads.voices` มีคำพูดทั้ง sibSister/sibBrother (`js/crossroads.js` SAYS)

# F · เส้นเรื่อง
## F1 ตัวกรองความรู้
- `node tools/test-knowledge-gate.cjs` → ✅ knowledge-gate: 29647 passed, 0 failed
- `node tools/test-early-dialogue-scope.cjs` → ✅ ✓ early dialogue scope: 1676 lines checked, none outside the prologue scope

## F2 บทของตัวเองที่ไม่มีช่วงเรื่องไหนพูดได้ (0) — ถูกตัวกรองบล็อกทุกช่วง
✅ ไม่พบ

## F3 บท PATIENT ที่ถูกบล็อกในช่วงการระบาดของมัน (0)
✅ ไม่พบ

## F4 ชาวเฟิร์นเวล × ช่วงเรื่อง — บทประจำตัว (lines + about) ที่พูดได้หลังตัวกรอง
| คน | intro | free | signs | wake | release | chase | mine | climax | end |
|---|---|---|---|---|---|---|---|---|---|
| มาร์ธา | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| ฟินน์ | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| ซิกริด | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 |
| เรน | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| โอลเวน | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 |
| นาเดีย | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| มิล | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| ซิสเตอร์ออร์ลา | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| นายพรานเบิร์ก | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| ป้าเมย์ | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| ลุงทอม | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| คุณยายลิน | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| ครูมิรา | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| หมอยาซาฟ | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| เคน | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| เอลลา | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| โจ | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| ปิแอร์ | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| พิม | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| ยามดอร์ก | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| กัส | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| เวร่า | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| เกรเวน | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| ผู้ใหญ่บ้านโอเรน | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| มารีนา | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| ปิ๊บ | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| บริน | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| ฮิลดา | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| เทส | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| เคียร์ | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| บรัม | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| ลูน่า | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| แอช | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| เพลล์ | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| ฮิวโก้ | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |

## F5 ผู้สมัครความต่อเนื่อง (คำค้น — ต้องอ่าน)
### หลังจบเรื่องยังพูดเหมือนสงครามยังอยู่ (0)
✅ ไม่พบ

### ชาวเฟิร์นเวลพูดถึงมิป/จิ้งจอกได้หลังมิปหนี (0)
✅ ไม่พบ

### เคียร์หลังบาดเจ็บ (`village.story.kierHurt` — VillageMind ไม่อ่านธงนี้ จึงพูดบทเดิม · 5 บท ให้อ่านว่าขัดไหม)
- js/village-life.js:188 · “ตื่นสายอีกแล้วนะ {name}! ข้าวิ่งรอบหมู่บ้านไปสามรอบแล้ว”
- js/village-life.js:188 · “ถ้าเจ้าจะออกเดินทาง อย่าทิ้งข้าไว้นะ ข้าฝึกดาบรอมาทั้งปี”
- js/village-life.js:188 · “จำตอนเราแอบไปจับกบที่ลำธารได้ไหม … ตอนนี้ข้าอยากจับหมาป่าแทน”
- js/village-life.js:188 · “ยังไม่นอนอีกเหรอ? ข้าก็นอนไม่หลับ ใจมันอยากออกไปข้างนอก”
- js/village-life.js:189 · “พ่อข้าอยากให้ข้าเป็นช่างไม้ แต่มือข้าจับดาบได้ดีกว่าค้อน”

## F6 beat ทุกอัน — ตั้งเงื่อนไขของมันแล้วคุย เล่นจริงไหม (42 อัน · อนุมัติ 21 · ร่าง 21 · ไม่เล่น 0)
✅ ทุกอันเล่นเมื่อถึงเงื่อนไข

# ระดับ 1 · จังหวะสำคัญ (ต้องได้ A) — A1 (`docs/NPC-DIALOGUE-LAYERS-TH.md` §3) + ตัวละครเนื้อเรื่องที่มีทางแยก/เควสของตัวเอง [ข้อเสนอ]

### มาร์ธา (`marta` · A1) — A 15/27
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| beat marta.1 {"aff":2} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat marta.2 {"count":{"journey:start":1}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat marta.3 {"count":{"journey:home":3}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat marta.4 {"aff":4} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat marta.5 {"count":{"boss:win":1}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat marta.6 {"want":true} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat marta.7 {"war":2} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| journey:start@den · ได้ยินมา | A | บทของตัวเอง P:journey:start@den |
| journey:start@den · อยู่ด้วย (ในทีม) | A | บทของตัวเอง P:journey:start@den |
| journey:home · ได้ยินมา | A | บทของตัวเอง P:journey:home |
| journey:home · อยู่ด้วย (ในทีม) | A | บทของตัวเอง P:journey:home |
| boss:win@den · ได้ยินมา | A | บทของตัวเอง P:boss:win@den |
| boss:win@den · อยู่ด้วย (ในทีม) | A | บทของตัวเอง P:boss:win@den |
| story:mipRan · ได้ยินมา | B | STORY_REACT mipRan |
| story:mipRan · อยู่ด้วย (ในทีม) | B | STORY_REACT mipRan |
| story:ending:third · ได้ยินมา | B | STORY_REACT ending |
| story:ending:third · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:light · ได้ยินมา | B | STORY_REACT ending |
| story:ending:light · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:shadow · ได้ยินมา | B | STORY_REACT ending |
| story:ending:shadow · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:aldren · ได้ยินมา | B | STORY_REACT ending |
| story:ending:aldren · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| คำขอ: ขอ | A | WANT:ask |
| คำขอ: รอ (คำใบ้) | C | OWN:day |
| คำขอ: ทำให้แล้ว | A | WANT:thanks |
| คำขอ: หลังเสร็จ | C | OWN:day |

### กัส (`gus` · A1) — A 15/26
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| beat gus.1 {"aff":2} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat gus.2 {"count":{"journey:start":1}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat gus.3 {"want":true} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat gus.4 {"aff":5} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat gus.5 {"count":{"battle:lose":1}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat gus.6 {"count":{"boss:win":1}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat gus.7 {"war":2} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| คัทซีน (js/story-data.js) | A | gusLantern, sibSwordIntro, sibSwordDone |
| journey:start@mine · ได้ยินมา | A | บทของตัวเอง P:journey:start@mine |
| journey:start@mine · อยู่ด้วย (ในทีม) | A | บทของตัวเอง P:journey:start@mine |
| boss:win@mine · ได้ยินมา | A | บทของตัวเอง P:boss:win@mine |
| boss:win@mine · อยู่ด้วย (ในทีม) | A | บทของตัวเอง P:boss:win@mine |
| story:mipRan · ได้ยินมา | B | STORY_REACT mipRan |
| story:mipRan · อยู่ด้วย (ในทีม) | B | STORY_REACT mipRan |
| story:ending:third · ได้ยินมา | B | STORY_REACT ending |
| story:ending:third · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:light · ได้ยินมา | B | STORY_REACT ending |
| story:ending:light · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:shadow · ได้ยินมา | B | STORY_REACT ending |
| story:ending:shadow · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:aldren · ได้ยินมา | B | STORY_REACT ending |
| story:ending:aldren · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| คำขอ: ขอ | A | WANT:ask |
| คำขอ: รอ (คำใบ้) | C | SMALL |
| คำขอ: ทำให้แล้ว | A | WANT:thanks |
| คำขอ: หลังเสร็จ | A | WANT:after |

### เกรเวน (`graven` · A1) — A 2/38
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| beat graven.1 {"aff":2} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat graven.2 {"count":{"village:caravan":1}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat graven.3 {"count":{"journey:start":2}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat graven.4 {"war":2} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat graven.5 {"aff":5} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat graven.6 {"war":3} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat graven.7 {"count":{"boss:win":2}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| คัทซีน (js/story-data.js) | A | day3, soldOne |
| story:mipRan · ได้ยินมา | B | STORY_REACT mipRan |
| story:mipRan · อยู่ด้วย (ในทีม) | B | STORY_REACT mipRan |
| story:ending:third · ได้ยินมา | B | STORY_REACT ending |
| story:ending:third · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:light · ได้ยินมา | B | STORY_REACT ending |
| story:ending:light · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:shadow · ได้ยินมา | B | STORY_REACT ending |
| story:ending:shadow · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:aldren · ได้ยินมา | B | STORY_REACT ending |
| story:ending:aldren · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| village:caravan · เกิดกับตัวเอง | A | บทของตัวเอง P:village:caravan |
| ทางแยก armySupply → เซ็นสัญญาส่งเสบียงกองทัพ (+40 💰) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.crown (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก armySupply → แบ่งเสบียงให้ผู้อพยพแทน (−20 💰) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.village (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก armySupply → ขนข้ามแนวรบขายตลาดมืด · ทอยผ่าน | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.north (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก armySupply → ขนข้ามแนวรบขายตลาดมืด · ทอยพลาด | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก armySupply → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก caravanEscort → คุ้มกันเกวียนยาไปเอง · ชนะ | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.village (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก caravanEscort → คุ้มกันเกวียนยาไปเอง · แพ้ | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก caravanEscort → จ้างทหารรับจ้างช่วยคุ้มกัน (−30 💰) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก caravanEscort → พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน · ทอยผ่าน | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.village (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก caravanEscort → พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน · ทอยพลาด | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก caravanEscort → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก gravenWar → แข่งซื้อตัดหน้า แล้วขายคืนตลาดราคาเดิม (−40 💰) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.village (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก gravenWar → ร่วมหุ้นกับเกรเวน (+50 💰) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก gravenWar → แจ้งผู้ตรวจการเสบียงให้ตรวจโกดัง | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.crown (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก gravenWar → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก nirtalToll → ร่วมจ่ายค่าผ่านให้เรือยาลำแรกออก (−20 💰) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก nirtalToll → ขนทางบกกับคาราวานโนลูทแทน (ช้ากว่า) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก nirtalToll → ส่งเรื่องถึงราชสำนักทาลชอร์ให้เจรจา | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.crown (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก nirtalToll → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |

### มารีนา (`mother` · A1) — A 9/29
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| beat mother.1 {"aff":2} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat mother.2 {"count":{"journey:start":1}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat mother.3 {"count":{"journey:home":3}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat mother.4 {"count":{"battle:lose":1}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat mother.5 {"aff":5} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat mother.6 {"count":{"boss:win":1}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat mother.7 {"want":true} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat mother.8 {"war":2} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| คัทซีน (js/story-data.js) | A | opening, homeWelcome, day2 |
| journey:home · ได้ยินมา | A | บทของตัวเอง P:journey:home |
| journey:home · อยู่ด้วย (ในทีม) | A | บทของตัวเอง P:journey:home |
| battle:lose · ได้ยินมา | A | บทของตัวเอง P:battle:lose |
| battle:lose · อยู่ด้วย (ในทีม) | A | บทของตัวเอง P:battle:lose |
| party:ko · ได้ยินมา (sib) | A | บทของตัวเอง P:party:ko |
| party:ko · ได้ยินมา (kier) | A | บทของตัวเอง P:party:ko |
| story:mipRan · ได้ยินมา | B | STORY_REACT mipRan |
| story:mipRan · อยู่ด้วย (ในทีม) | B | STORY_REACT mipRan |
| story:ending:third · ได้ยินมา | B | STORY_REACT ending |
| story:ending:third · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:light · ได้ยินมา | B | STORY_REACT ending |
| story:ending:light · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:shadow · ได้ยินมา | B | STORY_REACT ending |
| story:ending:shadow · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:aldren · ได้ยินมา | B | STORY_REACT ending |
| story:ending:aldren · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| คำขอ: ขอ | A | WANT:ask |
| คำขอ: รอ (คำใบ้) | C | SMALL |
| คำขอ: ทำให้แล้ว | A | WANT:thanks |
| คำขอ: หลังเสร็จ | C | OWN:day |

### เคียร์ (`kier` · A1) — A 8/22
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| beat kier.1 {"aff":2} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat kier.2 {"did":{"recruit:join":1}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat kier.3 {"hero":{"battle:win":3}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat kier.4 {"did":{"party:ko":1}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat kier.5 {"hero":{"battle:lose":1}} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat kier.6 {"aff":6} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| beat kier.7 {"war":2} | A | อนุมัติแล้ว · ทดสอบ: เล่น |
| คัทซีน (js/story-data.js) | A | kierAdmitted |
| story:mipRan · ได้ยินมา | B | STORY_REACT mipRan |
| story:mipRan · อยู่ด้วย (ในทีม) | B | STORY_REACT mipRan |
| story:ending:third · ได้ยินมา | B | STORY_REACT ending |
| story:ending:third · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:light · ได้ยินมา | B | STORY_REACT ending |
| story:ending:light · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:shadow · ได้ยินมา | B | STORY_REACT ending |
| story:ending:shadow · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| story:ending:aldren · ได้ยินมา | B | STORY_REACT ending |
| story:ending:aldren · อยู่ด้วย (ในทีม) | B | STORY_REACT ending |
| ทางแยก kier → "ถ้าเจ้าอยากไป ข้าสนับสนุน" | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก kier → "เจ้าเป็นเพื่อนข้า ไม่ใช่อัศวินของใคร" | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก kier → "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · ชนะ | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |
| ทางแยก kier → "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · แพ้ | B | ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.none (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_ |

### น้อง/พี่ (sib) (`sib` · A1) — A 8/14
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| beat sib.1 {"count":{"journey:home":2}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat sib.2 {"hero":{"battle:win":3}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat sib.3 {"hero":{"battle:lose":1}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat sib.4 {"count":{"boss:win":1}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat sib.5 {"did":{"party:ko":1}} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| beat sib.6 {"war":2} | ร่าง | ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ · ทดสอบ: เล่น |
| คัทซีน (js/story-data.js) | A | opening, elderMeet, goatsLook, goatsDone, seeds, breadDone, tomHint, crystal, craftDone, hireDone, day3, soldO |
| PartyTalk พี่ชาย/พี่สาว ครบคู่ | A | 10/10 หัวข้อ |
| BEATS sib.1 | A | sister brother |
| BEATS sib.2 | A | sister brother |
| BEATS sib.3 | A | sister brother |
| BEATS sib.4 | A | sister brother |
| BEATS sib.5 | A | sister brother |
| BEATS sib.6 | A | sister brother |

### นายพลคอร์วิน แธเรล (`corvin` · A1) — A 21/29
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| ช่วง signs | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง wake | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง release | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง chase | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง mine | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง climax | A | 2 บทเฉพาะช่วงนี้ |
| ตอนจบ third | A | มีบทหลังจบ |
| ตอนจบ light | A | มีบทหลังจบ |
| ตอนจบ shadow | A | มีบทหลังจบ |
| ตอนจบ aldren | A | มีบทหลังจบ |
| ทางแยก callup → ไปส่งเขาที่ด่าน (1 ชม.) | A | มีบทตามผล 1 |
| ทางแยก callup → จ่ายค่าไถ่แทน (25 💰) | A | มีบทตามผล 1 |
| ทางแยก callup → ให้เขาหลบไปก่อน · ชนะ | A | มีบทตามผล 1 |
| ทางแยก callup → ให้เขาหลบไปก่อน · แพ้ | A | มีบทตามผล 1 |
| ทางแยก callup → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก corvinInvite → ปฏิเสธตรง ๆ | A | มีบทตามผล 1 |
| ทางแยก corvinInvite → ตบตา — รับปากไว้ก่อน · ทอยผ่าน | A | มีบทตามผล 1 |
| ทางแยก corvinInvite → ตบตา — รับปากไว้ก่อน · ทอยพลาด | A | มีบทตามผล 1 |
| ทางแยก corvinInvite → ร่วมมือเรื่องเสบียง แต่ไม่ให้ยุ่งกับ Mip | A | มีบทตามผล 1 |
| ทางแยก corvinInvite → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก armor → รับส่งของให้ (+40 💰) | A | มีบทตามผล 1 |
| ทางแยก armor → ถ่วงเวลา | A | มีบทตามผล 1 |
| ทางแยก armor → ปฏิเสธออร์เดอร์ | A | มีบทตามผล 1 |
| ทางแยก armor → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก granaryAsk → ให้กองทัพตามที่ขอ | C | ไม่มีบทตามผลนี้ |
| ทางแยก granaryAsk → ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว · ทอยผ่าน | C | ไม่มีบทตามผลนี้ |
| ทางแยก granaryAsk → ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว · ทอยพลาด | C | ไม่มีบทตามผลนี้ |
| ทางแยก granaryAsk → ขอแบ่งครึ่งตามข้อเสนอของโอเรน | C | ไม่มีบทตามผลนี้ |
| ทางแยก granaryAsk → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |

### พี่น้องเฮลกา (`helga` · ตัวละครเนื้อเรื่องที่มี ทางแยก convoy · ทางแยก moonRite · ทางแยก prisonerLedger · ทางแยก northPriest · ทางแยก manMadeGod · เควส faith) — A 18/35
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| ช่วง signs | A | 3 บทเฉพาะช่วงนี้ |
| ช่วง wake | C | บทเดิม |
| ช่วง release | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง chase | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง mine | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง climax | A | 2 บทเฉพาะช่วงนี้ |
| ตอนจบ third | A | 2 บทเฉพาะช่วงนี้ |
| ตอนจบ light | A | 2 บทเฉพาะช่วงนี้ |
| ตอนจบ shadow | A | มีบทหลังจบ |
| ตอนจบ aldren | A | 2 บทเฉพาะช่วงนี้ |
| ทางแยก convoy → ปล่อยผ่านเงียบ ๆ | A | มีบทตามผล 1 |
| ทางแยก convoy → ตามขบวนไปดูเหมือง · ทอยผ่าน | A | มีบทตามผล 1 |
| ทางแยก convoy → ตามขบวนไปดูเหมือง · ทอยพลาด | A | มีบทตามผล 1 |
| ทางแยก convoy → แจ้งทหารว่ามีคนไม่เต็มใจ | A | มีบทตามผล 1 |
| ทางแยก convoy → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก moonRite → ไปร่วมพิธี | A | มีบทตามผล 1 |
| ทางแยก moonRite → อยู่เฝ้า Mip · ชนะ | A | มีบทตามผล 1 |
| ทางแยก moonRite → อยู่เฝ้า Mip · แพ้ | A | มีบทตามผล 1 |
| ทางแยก moonRite → ตามเสียงที่ก้องในหัว | A | มีบทตามผล 1 |
| ทางแยก moonRite → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก prisonerLedger → คัดเลขรายการและวันที่ไว้ | C | ไม่มีบทตามผลนี้ |
| ทางแยก prisonerLedger → ถามเฮลกาว่าเธอรู้จักใครในนั้น | A | มีบทตามผล 1 |
| ทางแยก prisonerLedger → ปิดสมุดและเดินผ่านไป | C | ไม่มีบทตามผลนี้ |
| ทางแยก prisonerLedger → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก northPriest → ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยผ่าน | C | ไม่มีบทตามผลนี้ |
| ทางแยก northPriest → ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยพลาด | C | ไม่มีบทตามผลนี้ |
| ทางแยก northPriest → ขอให้ผู้คุมผ่อนโซ่และให้น้ำ | C | ไม่มีบทตามผลนี้ |
| ทางแยก northPriest → ปล่อยเป็นเรื่องของทหาร | C | ไม่มีบทตามผลนี้ |
| ทางแยก northPriest → รับฟังคำสารภาพแบบนักบวช | C | ไม่มีบทตามผลนี้ |
| ทางแยก northPriest → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก manMadeGod → ปล่อยให้ความศรัทธาเติบโต | C | ไม่มีบทตามผลนี้ |
| ทางแยก manMadeGod → ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยผ่าน | C | ไม่มีบทตามผลนี้ |
| ทางแยก manMadeGod → ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยพลาด | C | ไม่มีบทตามผลนี้ |
| ทางแยก manMadeGod → ชี้นำความศรัทธาไปช่วยคนเจ็บในค่าย | C | ไม่มีบทตามผลนี้ |
| ทางแยก manMadeGod → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |

### เซอร์ดาร์เรน (`darren` · ตัวละครเนื้อเรื่องที่มี ทางแยก knightWatch · เควส pit) — A 6/13
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| ช่วง release | A | 3 บทเฉพาะช่วงนี้ |
| ช่วง chase | C | บทเดิม |
| ช่วง mine | A | 1 บทเฉพาะช่วงนี้ |
| ช่วง climax | A | 1 บทเฉพาะช่วงนี้ |
| ตอนจบ third | C | บทเดิม |
| ตอนจบ light | C | บทเดิม |
| ตอนจบ shadow | C | บทเดิม |
| ตอนจบ aldren | A | 1 บทเฉพาะช่วงนี้ |
| ทางแยก knightWatch → พยุงไปเรือนพยาบาลที่วิลโลว์ชอร์ (−15 💰) | A | มีบทตามผล 1 |
| ทางแยก knightWatch → ให้ดาร์เรนรายงานผู้บังคับบัญชา | A | มีบทตามผล 1 |
| ทางแยก knightWatch → ไม่ยุ่ง — แค่ช่วยเรียกคนมาแบก | C | ไม่มีบทตามผลนี้ |
| ทางแยก knightWatch → คุยกับอัศวินแบบคนอาชีพเดียวกัน | C | ไม่มีบทตามผลนี้ |
| ทางแยก knightWatch → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |

### หมอหญิงไอรีน (`irene` · A1) — A 12/20
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| ช่วง signs | A | 1 บทเฉพาะช่วงนี้ |
| ช่วง wake | C | บทเดิม |
| ช่วง release | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง chase | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง mine | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง climax | A | 2 บทเฉพาะช่วงนี้ |
| ตอนจบ third | A | 1 บทเฉพาะช่วงนี้ |
| ตอนจบ light | C | บทเดิม |
| ตอนจบ shadow | C | บทเดิม |
| ตอนจบ aldren | C | บทเดิม |
| ทางแยก firstSick → กักตัวที่บ้านและเฝ้าดู · ทอยผ่าน | C | ไม่มีบทตามผลนี้ |
| ทางแยก firstSick → กักตัวที่บ้านและเฝ้าดู · ทอยพลาด | C | ไม่มีบทตามผลนี้ |
| ทางแยก firstSick → พาไปเรือนพยาบาล (15 💰) | A | มีบทตามผล 1 |
| ทางแยก firstSick → ส่งไปให้ทหารที่ด่านจัดการ | A | มีบทตามผล 1 |
| ทางแยก firstSick → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก sickRefugee → ช่วยพยุงไปเรือนพยาบาล (10 💰) · ชนะ | A | มีบทตามผล 1 |
| ทางแยก sickRefugee → ช่วยพยุงไปเรือนพยาบาล (10 💰) · แพ้ | A | มีบทตามผล 1 |
| ทางแยก sickRefugee → ให้ค่ายกันห้องแยก | A | มีบทตามผล 1 |
| ทางแยก sickRefugee → เดินผ่านไป | A | มีบทตามผล 1 |
| ทางแยก sickRefugee → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |

### วิก (`vik` · ตัวละครเนื้อเรื่องที่มี ทางแยก mayaBroker · ทางแยก gouge) — A 12/18
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| ช่วง wake | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง release | C | บทเดิม |
| ช่วง chase | C | บทเดิม |
| ช่วง mine | C | บทเดิม |
| ช่วง climax | C | บทเดิม |
| ตอนจบ third | A | 1 บทเฉพาะช่วงนี้ |
| ตอนจบ light | A | 1 บทเฉพาะช่วงนี้ |
| ตอนจบ shadow | C | บทเดิม |
| ตอนจบ aldren | A | 1 บทเฉพาะช่วงนี้ |
| ทางแยก mayaBroker → ขายให้ตลาด | A | มีบทตามผล 1 |
| ทางแยก mayaBroker → เก็บไว้ให้ Mip | A | มีบทตามผล 1 |
| ทางแยก mayaBroker → ขายให้ผู้ซื้อลึกลับ · ชนะ | A | มีบทตามผล 1 |
| ทางแยก mayaBroker → ขายให้ผู้ซื้อลึกลับ · แพ้ | A | มีบทตามผล 1 |
| ทางแยก gouge → ร่วมขึ้นราคา (+30 💰) | A | มีบทตามผล 1 |
| ทางแยก gouge → ขายราคาเดิม | A | มีบทตามผล 1 |
| ทางแยก gouge → เปิดโปงในที่ประชุมตลาด · ชนะ | A | มีบทตามผล 1 |
| ทางแยก gouge → เปิดโปงในที่ประชุมตลาด · แพ้ | A | มีบทตามผล 1 |
| ทางแยก gouge → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |

### เมียร์ริส (`mierris` · ตัวละครเนื้อเรื่องที่มี ทางแยก lightPass · ทางแยก dragonWell) — A 5/17
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| ช่วง release | A | 3 บทเฉพาะช่วงนี้ |
| ช่วง chase | C | บทเดิม |
| ช่วง mine | C | บทเดิม |
| ช่วง climax | C | บทเดิม |
| ตอนจบ third | C | บทเดิม |
| ตอนจบ light | C | บทเดิม |
| ตอนจบ shadow | C | บทเดิม |
| ตอนจบ aldren | C | บทเดิม |
| ทางแยก lightPass → รับรองพวกเขาต่อเรนัลด์ · ชนะ | A | มีบทตามผล 1 |
| ทางแยก lightPass → รับรองพวกเขาต่อเรนัลด์ · แพ้ | A | มีบทตามผล 1 |
| ทางแยก lightPass → บอกให้เรนัลด์ปฏิเสธ | A | มีบทตามผล 1 |
| ทางแยก lightPass → ชวนไปดูร่องรอยสำนักชายป่าก่อน | A | มีบทตามผล 1 |
| ทางแยก lightPass → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |
| ทางแยก dragonWell → ขอให้เล่าวิธีรับมือของคนสมัยก่อน | C | ไม่มีบทตามผลนี้ |
| ทางแยก dragonWell → ขอให้เธอไปปากปล่องกับคุณ | C | ไม่มีบทตามผลนี้ |
| ทางแยก dragonWell → บอกว่าจะไปดูเองก่อน | C | ไม่มีบทตามผลนี้ |
| ทางแยก dragonWell → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |

### ลอร์ริก (`lorrik` · ตัวละครเนื้อเรื่องที่มี ทางแยก scent) — A 13/15
| จังหวะ | เกรด | เหตุผล |
|---|---|---|
| ช่วง wake | A | 1 บทเฉพาะช่วงนี้ |
| ช่วง release | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง chase | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง mine | A | 2 บทเฉพาะช่วงนี้ |
| ช่วง climax | A | 2 บทเฉพาะช่วงนี้ |
| ตอนจบ third | A | 2 บทเฉพาะช่วงนี้ |
| ตอนจบ light | A | 2 บทเฉพาะช่วงนี้ |
| ตอนจบ shadow | A | 3 บทเฉพาะช่วงนี้ |
| ตอนจบ aldren | A | 2 บทเฉพาะช่วงนี้ |
| ทางแยก scent → แลกข้อมูลกับ ❖ หนึ่งชิ้น | A | มีบทตามผล 1 |
| ทางแยก scent → บอกว่าไม่ขาย | A | มีบทตามผล 1 |
| ทางแยก scent → ตอบว่าไม่รู้เรื่อง · ทอยผ่าน | A | มีบทตามผล 1 |
| ทางแยก scent → ตอบว่าไม่รู้เรื่อง · ทอยพลาด | A | มีบทตามผล 1 |
| ทางแยก scent → อ่านรอยเท้าที่ตามเขามาเอง | C | ไม่มีบทตามผลนี้ |
| ทางแยก scent → ไม่ได้ตัดสินใจ (หน้าต่างปิด) | C | ไม่มีบทตามผลนี้ |

## ⏸ ยังไม่ได้ตรวจ / ข้อจำกัดของเครื่องมือ
- เกรดอัตโนมัติดูแค่ "แหล่งของประโยค" (บทของตัวเอง/แม่แบบ/คุยเล่น) ไม่ได้อ่านเนื้อความว่าตรงบริบทจริงไหม → ช่อง ✗ และ A1 ที่ไม่ได้ A ต้องอ่านยืนยันด้วยตา
- ช่องเหตุการณ์เริ่มจากช่วง free (สงคราม 1) วันละช่อง ไม่ผสมหลายเหตุการณ์ · ความสนิทวัดแค่ 0 กับ 4 · ไม่ได้จำลองฉากคุยกันในห้อง (`scene`) และ `ask`/`bubble`
- beat: ปิดไว้ทุกช่อง (ทดสอบแยกด้วย tools/test-village-mind.cjs) · บทในคัทซีนไม่ได้เกรดรายสถานการณ์ (นับใน audit-npc-lines)
- ผู้สมัครความต่อเนื่องใช้คำค้น อาจพลาด/เกิน
