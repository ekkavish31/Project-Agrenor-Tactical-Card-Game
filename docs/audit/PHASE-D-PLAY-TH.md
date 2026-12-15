# ลองทางแยกเฟส D และสูตร Xyriel ในเกม (บอท) · 2026-12-15

สร้างโดย `node tools/e2e-phase-d.cjs --write` · เล่นในหน้าเกมจริง (Chromium headless) จากเซฟ `tools/fixtures/saves/v98.1300-early.json` (เลื่อนเรื่องไปถึงช่วงของแต่ละทางแยก) · การต่อสู้ในทางแยกนับว่าชนะ · ทอยเต๋านับว่าสำเร็จ

**ผล:** 125 ผ่าน · 0 ไม่ผ่าน

## ทางแยกเฟส D ทีละทางเลือก

| ทางแยก | เมือง · ช่วงที่ขึ้น | ทางเลือก | ผล (บรรทัด) | สิ่งที่ตามมาในเกม |
|---|---|---|---|---|
| gravenPartner หุ้นส่วนของเกรเวน | haven · signs | ร่วมหุ้นกับเกรเวน (+20 💰) | 1 | 1 (ทางแยกต่อ gravenCart) |
|  |  | ปฏิเสธ ขอทำงานเป็นครั้ง ๆ | 1 | 1 (ทางแยกต่อ gravenCart) |
|  |  | ขอดูบัญชีก่อนตัดสินใจ | 1 | 2 (ทางแยกต่อ gravenCart · ทางแยกต่อ supplyLedger) |
| gravenCart เกวียนที่ไม่มีชื่อผู้รับ | lakenhold · release | ทำเป็นไม่เห็น คุ้มกันต่อ (+25 💰) | 1 | 1 (ชาวเฟิร์นเวล) |
|  |  | ถามเกรเวนตรง ๆ ว่าส่งอะไร | 1 | 1 (ชาวเฟิร์นเวล) |
|  |  | แจ้งสมาคมพ่อค้าที่ท่าเรือ | 1 | — (มีแค่ข้อความผล) |
| supplyLedger บัญชีที่ขาดหน้า | lakenhold · chase | บอกเลขหน้าที่จำได้ทั้งหมด | 1 | 1 (บทในเมือง) |
|  |  | เก็บไว้ไปต่อรองกับเกรเวนเอง (+30 💰) | 1 | 1 (ชาวเฟิร์นเวล) |
|  |  | บอกว่าจำไม่ได้แล้ว | 1 | 1 (บทในเมือง) |
| gusOrders เตาของกัสไม่ว่าง | fernvale · signs | ช่วยกัสตีงานของชาวบ้านหนึ่งวัน (+10 💰) | 1 | 1 (บทในเมือง) |
|  |  | แนะให้กัสรับงานทหารแค่ครึ่งเดียว | 1 | — (มีแค่ข้อความผล) |
|  |  | ขอดูวิธีผสมแร่ในเกราะ | 1 | 1 (บทในเมือง) |
| darrenArmor ข้อสังเกตของอัศวิน | deepcairn · release | รับปากว่าจะบอกกัสที่เฟิร์นเวล | 1 | 1 (บทในเมือง) |
|  |  | บอกให้เขาเก็บเรื่องนี้ไว้ก่อน | 1 | 1 (บทในเมือง) |
|  |  | ขอให้เขาจดชื่อคนที่มีอาการไว้ | 1 | 1 (บทในเมือง) |
| jobWatch เวรยามคืนหนึ่ง | deepcairn · release | ยืนเวรจนรุ่งสาง | 1 | 1 (บทในเมือง) |
|  |  | ขอโทษ วันนี้ไม่ว่าง | 1 | — (มีแค่ข้อความผล) |
|  |  | ยืนเวรแล้วสอนคนงานถือโล่ | 1 | 1 (บทในเมือง) |
| jobHunt รอยเดียวกัน | thornwatch · wake | ตามรอยไปด้วยกัน | 1 | 1 (บทในเมือง) |
|  |  | แยกกันตาม แล้วเทียบรอยตอนค่ำ | 1 | 1 (บทในเมือง) |
|  |  | บอกเรนัลด์ให้ปิดทางป่าหลังค่ายไว้ก่อน | 1 | — (มีแค่ข้อความผล) |
| jobMagus ผลึกที่ไม่ยอมนิ่ง | lakenhold · release | ช่วยวัดทั้งวัน | 1 | 1 (บทในเมือง) |
|  |  | บอกว่ามีงานต้องรีบไป | 1 | — (มีแค่ข้อความผล) |
|  |  | เสนอให้วัดตอนดึกที่ไม่มีคนเดินผ่าน | 1 | 1 (บทในเมือง) |
| jobWarden หนึ่งวันที่เรือนพยาบาล | willowshore · release | อยู่ช่วยจนค่ำ | 1 | 2 (บทในเมือง) |
|  |  | ทิ้งยาไว้ให้แล้วไปต่อ (−1 ยาฟื้นฟู) | ล็อก: ไม่มียาฟื้นฟู |  |
|  |  | พาคนที่เดินไหวไปช่วยงานในหมู่บ้าน | 1 | 1 (บทในเมือง) |
| jobEye จดหมายที่ต้องข้ามด่าน | northgate · signs | ลักลอบส่งผ่านด่าน | 1 | 1 (บทในเมือง) |
|  |  | ยื่นให้ด่านตรวจตามระเบียบ | 1 | 1 (บทในเมือง) |
|  |  | แอบเปิดอ่านก่อนว่าเขียนอะไร | 1 | — (มีแค่ข้อความผล) |
| lightNews ข่าวถึงผู้เฝ้าแสง | thornwatch · chase | วาดที่เห็นมาทั้งหมดให้ | 1 | 1 (บทในเมือง) |
|  |  | ขอแลกกับสิ่งที่พวกเธอรู้ | 1 | 1 (บทในเมือง) |
|  |  | บอกว่าไม่ได้สังเกต | 1 | — (มีแค่ข้อความผล) |
| shadowTrail รอยที่สอง | thornwatch · chase | ไปตามรอยกับลอร์ริก | 1 | 1 (บทในเมือง) |
|  |  | ให้คนของค่ายไปด้วยแทน | 1 | 1 (บทในเมือง) |
|  |  | บอกให้รอจนมีคนมากกว่านี้ | 1 | 1 (บทในเมือง) |
| rangersMeet สองฝ่ายในค่ายเดียว | thornwatch · chase | ยืนข้างเมียร์ริส | 1 | 2 (บทในเมือง) |
|  |  | ยืนข้างลอร์ริก | 1 | 2 (บทในเมือง) |
|  |  | ขอให้ทั้งคู่นั่งลงคุยกันก่อน | 1 | 2 (บทในเมือง) |
| northAsk ของฝากถึงนูลาซา | nulasa · end | ให้เสบียงสองส่วน | 1 | 1 (บทในเมือง) |
|  |  | รับปากจะบอกพ่อค้าทางใต้ให้ขึ้นมา | 1 | 1 (บทในเมือง) |
|  |  | ซื้อเกลือกับเชือกในเมืองให้ (−20 💰) | ล็อก: เงินไม่พอ |  |
| n9Ask จารึกอีกสามที่ | lakenhold · wake | รับปากจะคัดลอกมาให้ | 1 | 3 (ทางแยกต่อ n9Mine · ทางแยกต่อ n9Shrine · ทางแยกต่อ n9Swamp) |
|  |  | บอกว่ายังไม่ว่าง | 1 | — (มีแค่ข้อความผล) |
|  |  | ถามก่อนว่าลายพวกนี้ใช้ทำอะไร | 1 | 3 (ทางแยกต่อ n9Mine · ทางแยกต่อ n9Shrine · ทางแยกต่อ n9Swamp) |
| n9Mine จารึกปากเหมือง | deepcairn · wake | ล้างเขม่าแล้วทาบลาย | 1 | 2 (บทในเมือง) |
|  |  | ทาบทั้งที่มีเขม่า (เร็วกว่า) | 1 | 2 (บทในเมือง) |
|  |  | ให้คนงานช่วยยกหิน (−3 💰 ค่าน้ำใจ) | ล็อก: เงินไม่พอ |  |
| n9Shrine จารึกศาลเจ้า | vinehollow · wake | ทาบลายอย่างระวัง (ถวาย 5 💰) | ล็อก: เงินไม่พอ |  |
|  |  | ขอให้เขาเล่าว่าลายนี้มาจากไหน | 1 | 3 (บทในเมือง · ทางแยกต่อ languageLeaf) |
|  |  | กลับมาทาบตอนกลางคืนโดยไม่บอก | 1 | 2 (บทในเมือง) |
| n9Swamp จารึกใต้น้ำ | willowshore · wake | ลุยน้ำลงไปทาบลาย | 1 | 2 (บทในเมือง) |
|  |  | จ้างคนเรือพายเข้าไปใกล้ (−8 💰) | ล็อก: เงินไม่พอ |  |
|  |  | รอน้ำลดรอบหน้า (เสียหนึ่งวัน) | 1 | 2 (บทในเมือง) |

## ผลทุกข้อ

- ✓ A1 gravenPartner (หุ้นส่วนของเกรเวน) comes up in haven at stage signs (window signs–release)
- ✓ A2 gravenPartner choice 1 "ร่วมหุ้นกับเกรเวน (+20 💰)" → 1 line(s) · cr_gravenPartner=1
- ✓ A2 gravenPartner choice 2 "ปฏิเสธ ขอทำงานเป็นครั้ง ๆ" → 1 line(s) · cr_gravenPartner=2
- ✓ A2 gravenPartner choice 3 "ขอดูบัญชีก่อนตัดสินใจ" → 1 line(s) · cr_gravenPartner=3
- ✓ A3 gravenPartner: follow-up lines after 3/3 choices
- ✓ A4 gravenPartner: the fallback writes 1 line(s)
- ✓ A1 gravenCart (เกวียนที่ไม่มีชื่อผู้รับ) comes up in lakenhold at stage release (window release–mine)
- ✓ A2 gravenCart choice 1 "ทำเป็นไม่เห็น คุ้มกันต่อ (+25 💰)" → 1 line(s) · cr_gravenCart=1
- ✓ A2 gravenCart choice 2 "ถามเกรเวนตรง ๆ ว่าส่งอะไร" → 1 line(s) · cr_gravenCart=2
- ✓ A2 gravenCart choice 3 "แจ้งสมาคมพ่อค้าที่ท่าเรือ" → 1 line(s) · cr_gravenCart=3
- ✓ A3 gravenCart: follow-up lines after 2/3 choices (the others: only the result text)
- ✓ A4 gravenCart: the fallback writes 1 line(s)
- ✓ A1 supplyLedger (บัญชีที่ขาดหน้า) comes up in lakenhold at stage chase (window chase–climax)
- ✓ A2 supplyLedger choice 1 "บอกเลขหน้าที่จำได้ทั้งหมด" → 1 line(s) · cr_supplyLedger=1
- ✓ A2 supplyLedger choice 2 "เก็บไว้ไปต่อรองกับเกรเวนเอง (+30 💰)" → 1 line(s) · cr_supplyLedger=2
- ✓ A2 supplyLedger choice 3 "บอกว่าจำไม่ได้แล้ว" → 1 line(s) · cr_supplyLedger=3
- ✓ A3 supplyLedger: follow-up lines after 3/3 choices
- ✓ A4 supplyLedger: the fallback writes 1 line(s)
- ✓ A1 gusOrders (เตาของกัสไม่ว่าง) comes up in fernvale at stage signs (window signs–release)
- ✓ A2 gusOrders choice 1 "ช่วยกัสตีงานของชาวบ้านหนึ่งวัน (+10 💰)" → 1 line(s) · cr_gusOrders=1
- ✓ A2 gusOrders choice 2 "แนะให้กัสรับงานทหารแค่ครึ่งเดียว" → 1 line(s) · cr_gusOrders=2
- ✓ A2 gusOrders choice 3 "ขอดูวิธีผสมแร่ในเกราะ" → 1 line(s) · cr_gusOrders=3
- ✓ A3 gusOrders: follow-up lines after 2/3 choices (the others: only the result text)
- ✓ A4 gusOrders: the fallback writes 1 line(s)
- ✓ A1 darrenArmor (ข้อสังเกตของอัศวิน) comes up in deepcairn at stage release (window release–chase)
- ✓ A2 darrenArmor choice 1 "รับปากว่าจะบอกกัสที่เฟิร์นเวล" → 1 line(s) · cr_darrenArmor=1
- ✓ A2 darrenArmor choice 2 "บอกให้เขาเก็บเรื่องนี้ไว้ก่อน" → 1 line(s) · cr_darrenArmor=2
- ✓ A2 darrenArmor choice 3 "ขอให้เขาจดชื่อคนที่มีอาการไว้" → 1 line(s) · cr_darrenArmor=3
- ✓ A3 darrenArmor: follow-up lines after 3/3 choices
- ✓ A4 darrenArmor: the fallback writes 1 line(s)
- ✓ A1 jobWatch (เวรยามคืนหนึ่ง) comes up in deepcairn at stage release (window release–climax)
- ✓ A2 jobWatch choice 1 "ยืนเวรจนรุ่งสาง" → 1 line(s) · cr_jobWatch=1
- ✓ A2 jobWatch choice 2 "ขอโทษ วันนี้ไม่ว่าง" → 1 line(s) · cr_jobWatch=2
- ✓ A2 jobWatch choice 3 "ยืนเวรแล้วสอนคนงานถือโล่" → 1 line(s) · cr_jobWatch=3
- ✓ A3 jobWatch: follow-up lines after 2/3 choices (the others: only the result text)
- ✓ A4 jobWatch: the fallback writes 1 line(s)
- ✓ A1 jobHunt (รอยเดียวกัน) comes up in thornwatch at stage wake (window wake–mine)
- ✓ A2 jobHunt choice 1 "ตามรอยไปด้วยกัน" → 1 line(s) · cr_jobHunt=1
- ✓ A2 jobHunt choice 2 "แยกกันตาม แล้วเทียบรอยตอนค่ำ" → 1 line(s) · cr_jobHunt=2
- ✓ A2 jobHunt choice 3 "บอกเรนัลด์ให้ปิดทางป่าหลังค่ายไว้ก่อน" → 1 line(s) · cr_jobHunt=3
- ✓ A3 jobHunt: follow-up lines after 2/3 choices (the others: only the result text)
- ✓ A4 jobHunt: the fallback writes 1 line(s)
- ✓ A1 jobMagus (ผลึกที่ไม่ยอมนิ่ง) comes up in lakenhold at stage release (window release–climax)
- ✓ A2 jobMagus choice 1 "ช่วยวัดทั้งวัน" → 1 line(s) · cr_jobMagus=1
- ✓ A2 jobMagus choice 2 "บอกว่ามีงานต้องรีบไป" → 1 line(s) · cr_jobMagus=2
- ✓ A2 jobMagus choice 3 "เสนอให้วัดตอนดึกที่ไม่มีคนเดินผ่าน" → 1 line(s) · cr_jobMagus=3
- ✓ A3 jobMagus: follow-up lines after 2/3 choices (the others: only the result text)
- ✓ A4 jobMagus: the fallback writes 1 line(s)
- ✓ A1 jobWarden (หนึ่งวันที่เรือนพยาบาล) comes up in willowshore at stage release (window release–climax)
- ✓ A2 jobWarden choice 1 "อยู่ช่วยจนค่ำ" → 1 line(s) · cr_jobWarden=1
- ✓ A2 jobWarden choice 2 "ทิ้งยาไว้ให้แล้วไปต่อ (−1 ยาฟื้นฟู)" → locked: ไม่มียาฟื้นฟู
- ✓ A2 jobWarden choice 3 "พาคนที่เดินไหวไปช่วยงานในหมู่บ้าน" → 1 line(s) · cr_jobWarden=3
- ✓ A3 jobWarden: follow-up lines after 2/2 choices
- ✓ A4 jobWarden: the fallback writes 1 line(s)
- ✓ A1 jobEye (จดหมายที่ต้องข้ามด่าน) comes up in northgate at stage signs (window signs–mine)
- ✓ A2 jobEye choice 1 "ลักลอบส่งผ่านด่าน" → 1 line(s) · cr_jobEye=1
- ✓ A2 jobEye choice 2 "ยื่นให้ด่านตรวจตามระเบียบ" → 1 line(s) · cr_jobEye=2
- ✓ A2 jobEye choice 3 "แอบเปิดอ่านก่อนว่าเขียนอะไร" → 1 line(s) · cr_jobEye=3
- ✓ A3 jobEye: follow-up lines after 2/3 choices (the others: only the result text)
- ✓ A4 jobEye: the fallback writes 1 line(s)
- ✓ A1 lightNews (ข่าวถึงผู้เฝ้าแสง) comes up in thornwatch at stage chase (window chase–climax)
- ✓ A2 lightNews choice 1 "วาดที่เห็นมาทั้งหมดให้" → 1 line(s) · cr_lightNews=1
- ✓ A2 lightNews choice 2 "ขอแลกกับสิ่งที่พวกเธอรู้" → 1 line(s) · cr_lightNews=2
- ✓ A2 lightNews choice 3 "บอกว่าไม่ได้สังเกต" → 1 line(s) · cr_lightNews=3
- ✓ A3 lightNews: follow-up lines after 2/3 choices (the others: only the result text)
- ✓ A4 lightNews: the fallback writes 1 line(s)
- ✓ A1 shadowTrail (รอยที่สอง) comes up in thornwatch at stage chase (window chase–climax)
- ✓ A2 shadowTrail choice 1 "ไปตามรอยกับลอร์ริก" → 1 line(s) · cr_shadowTrail=1
- ✓ A2 shadowTrail choice 2 "ให้คนของค่ายไปด้วยแทน" → 1 line(s) · cr_shadowTrail=2
- ✓ A2 shadowTrail choice 3 "บอกให้รอจนมีคนมากกว่านี้" → 1 line(s) · cr_shadowTrail=3
- ✓ A3 shadowTrail: follow-up lines after 3/3 choices
- ✓ A4 shadowTrail: the fallback writes 1 line(s)
- ✓ A1 rangersMeet (สองฝ่ายในค่ายเดียว) comes up in thornwatch at stage chase (window chase–climax)
- ✓ A2 rangersMeet choice 1 "ยืนข้างเมียร์ริส" → 1 line(s) · cr_rangersMeet=1
- ✓ A2 rangersMeet choice 2 "ยืนข้างลอร์ริก" → 1 line(s) · cr_rangersMeet=2
- ✓ A2 rangersMeet choice 3 "ขอให้ทั้งคู่นั่งลงคุยกันก่อน" → 1 line(s) · cr_rangersMeet=3
- ✓ A3 rangersMeet: follow-up lines after 3/3 choices
- ✓ A4 rangersMeet: the fallback writes 1 line(s)
- ✓ A1 northAsk (ของฝากถึงนูลาซา) comes up in nulasa at stage end (window end–end)
- ✓ A2 northAsk choice 1 "ให้เสบียงสองส่วน" → 1 line(s) · cr_northAsk=1
- ✓ A2 northAsk choice 2 "รับปากจะบอกพ่อค้าทางใต้ให้ขึ้นมา" → 1 line(s) · cr_northAsk=2
- ✓ A2 northAsk choice 3 "ซื้อเกลือกับเชือกในเมืองให้ (−20 💰)" → locked: เงินไม่พอ
- ✓ A3 northAsk: follow-up lines after 2/2 choices
- ✓ A4 northAsk: the fallback writes 1 line(s)
- ✓ A1 n9Ask (จารึกอีกสามที่) comes up in lakenhold at stage wake (window wake–climax)
- ✓ A2 n9Ask choice 1 "รับปากจะคัดลอกมาให้" → 1 line(s) · cr_n9Ask=1
- ✓ A2 n9Ask choice 2 "บอกว่ายังไม่ว่าง" → 1 line(s) · cr_n9Ask=2
- ✓ A2 n9Ask choice 3 "ถามก่อนว่าลายพวกนี้ใช้ทำอะไร" → 1 line(s) · cr_n9Ask=3
- ✓ A3 n9Ask: follow-up lines after 2/3 choices (the others: only the result text)
- ✓ A4 n9Ask: the fallback writes 1 line(s)
- ✓ A1 n9Mine (จารึกปากเหมือง) comes up in deepcairn at stage wake (window wake–climax)
- ✓ A2 n9Mine choice 1 "ล้างเขม่าแล้วทาบลาย" → 1 line(s) · cr_n9Mine=1
- ✓ A2 n9Mine choice 2 "ทาบทั้งที่มีเขม่า (เร็วกว่า)" → 1 line(s) · cr_n9Mine=2
- ✓ A2 n9Mine choice 3 "ให้คนงานช่วยยกหิน (−3 💰 ค่าน้ำใจ)" → locked: เงินไม่พอ
- ✓ A3 n9Mine: follow-up lines after 2/2 choices
- ✓ A4 n9Mine: the fallback writes 1 line(s)
- ✓ A1 n9Shrine (จารึกศาลเจ้า) comes up in vinehollow at stage wake (window wake–climax)
- ✓ A2 n9Shrine choice 1 "ทาบลายอย่างระวัง (ถวาย 5 💰)" → locked: เงินไม่พอ
- ✓ A2 n9Shrine choice 2 "ขอให้เขาเล่าว่าลายนี้มาจากไหน" → 1 line(s) · cr_n9Shrine=2
- ✓ A2 n9Shrine choice 3 "กลับมาทาบตอนกลางคืนโดยไม่บอก" → 1 line(s) · cr_n9Shrine=3
- ✓ A3 n9Shrine: follow-up lines after 2/2 choices
- ✓ A4 n9Shrine: the fallback writes 1 line(s)
- ✓ A1 n9Swamp (จารึกใต้น้ำ) comes up in willowshore at stage wake (window wake–climax)
- ✓ A2 n9Swamp choice 1 "ลุยน้ำลงไปทาบลาย" → 1 line(s) · cr_n9Swamp=1
- ✓ A2 n9Swamp choice 2 "จ้างคนเรือพายเข้าไปใกล้ (−8 💰)" → locked: เงินไม่พอ
- ✓ A2 n9Swamp choice 3 "รอน้ำลดรอบหน้า (เสียหนึ่งวัน)" → 1 line(s) · cr_n9Swamp=3
- ✓ A3 n9Swamp: follow-up lines after 2/2 choices
- ✓ A4 n9Swamp: the fallback writes 1 line(s)
- ✓ A · world-map.html: no page errors
- ✓ B1 before gusOrders: the forge book hides the Xyriel recipes and chooseRecipe() refuses them
- ✓ B2 r2Gus = learn: the forge book lists the Xyriel armour and blade
- ✓ B2 r2Gus = help: the forge book lists the Xyriel armour
- ✓ B3 forged เกราะผสมแร่ Xyriel through heat → shape → quench: {"id":2,"kind":"armor","quality":2,"steps":6}
- ✓ B3 forged ดาบผสมแร่ Xyriel (a sword): {"id":3,"kind":"sword","quality":2,"steps":6}
- ✓ B4 worn: armour 3 · HP +6 → {"armor":3,"hp":6}
- ✓ B · index.html: no page errors
- ✓ C1 gusOrders is due in Fernvale (war ≥ 2 · after the armour order): gusOrders
- ✓ C2 arriving home: Gus waits in the village · {"id":"gusOrders","who":"gus","name":"กัส"}
- ✓ C3 ◆ points at Gus: {"id":"cr:gusOrders","npc":["gus"],"place":[],"exit":false,"spots":[],"label":"◆ กัส"}
- ✓ C4 talking to Gus is taken by the story
- ✓ C5 the crossroad is told in the cutscene player
- ✓ C6 the choice window offers "ช่วยกัส…" and it is picked: ช่วยกัสตีงานของชาวบ้านหนึ่งวัน (+10 💰) · 💬 น้องสาว
- ✓ C7 after the scene: r2Gus = help · the Xyriel armour recipe is open · {"world":false,"r2Gus":"help","cr":1,"open":true,"home":null}
- ✓ C8 back in the village, nothing left waiting
- ✓ C · no page errors

## สิ่งที่บอทตัดสินแทนคนไม่ได้

- ข้อความอ่านแล้วเป็นธรรมชาติไหม · ราคา/รางวัลคุ้มไหม · ค่าพลังเกราะ/ดาบ Xyriel รู้สึกแรงเกินไปไหมเมื่อเทียบกับของเลเวลเดียวกัน — ผู้สร้างลองเอง (USER-TODO)
