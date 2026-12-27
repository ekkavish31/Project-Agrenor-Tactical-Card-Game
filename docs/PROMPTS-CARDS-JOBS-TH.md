# พรอมต์ภาพการ์ดระบบอาชีพ 47 ใบ (26 ธ.ค. 2026)

ภาพการ์ดของระบบอาชีพ (v98.1681) ยังเป็นภาพแทนที่วาดด้วยโค้ด · เจน 12 ชีท ชีทละ 4 ช่อง (2×2) แนวนอน 7:5 (ชีทสุดท้ายมี 3 ภาพ เว้นช่องล่างขวาเป็นสีขาว)

**วิธีใช้:** แนบ `ref-skill-cards.jpg` เหมือนชุดก่อน (`docs/PROMPTS-CARDS-BOSS-TH.md`) · ส่ง "ข้อความร่วม" ตามด้วยข้อความของชีทนั้นในครั้งเดียว · ส่งกลับทั้งชีท เธรดเกมตัดและตั้งชื่อเอง

**เช็กก่อนส่ง:** 4 ช่องเท่ากัน เส้นขาวคั่นตรง · ไม่มีตัวหนังสือหรือกรอบการ์ด · มือและอาวุธถูกต้อง · หนึ่งในสี่ด้านล่างไม่รก

**ลงเกม:** ไฟล์ `assets/cards/skills/<id>.webp` 700×500 · ลงทะเบียน `tactic-card-<id>` ใน manifest แล้วภาพจริงจะแทนภาพโค้ดเอง

## ข้อความร่วม (ใช้กับทุกชีท)

```text
A 2x2 SHEET of four separate card illustrations for a fantasy RPG. Exactly 2 columns x 2 rows, four equal LANDSCAPE panels (each panel 7:5, wider than tall), separated by a straight pure white gutter about 2% of the sheet width, with the same white margin around the outside. Each panel is one complete picture that fills its panel edge to edge. No text, no numbers, no icons, no card frame, no user interface, no watermark.

STYLE: match the attached reference cards exactly (if none are attached, follow this description). Painted anime-fantasy illustration, clean dark line work, rich painterly light, detailed mossy forest, old stone ruins and rocks, warm golden sunlight against cool shadows, one strong colour for the magic. Not pixel art, not photo, not 3D render.

COMPOSITION: one clear action in the centre of each panel, readable when shrunk to 150 pixels wide. Keep the lowest quarter of the picture calm and a little darker, because the game writes the card name there. A fighter is an anonymous adventurer in simple leather, cloth and a cloak, hood up or seen from behind or from the side. Do not draw the same recognisable face twice. Correct hands, one weapon only, held in a believable grip. No blood, no wounds.
```

## ชีท 1

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/riposteCut.webp` | ฟันรอสวน |
| บนขวา | `cards/skills/stormBlade.webp` | พายุดาบทลายแนว |
| ล่างซ้าย | `cards/skills/arrowRain.webp` | ห่าศรถ่วงเท้า |
| ล่างขวา | `cards/skills/sunfall.webp` | ศรดับตะวัน |

```text
PANEL 1 (upper left): an adventurer has just finished a heavy sword cut and holds the blade low and still, a thin arc of light hanging on the edge, waiting for the blow of an armoured silhouette opposite.
PANEL 2 (upper right): seen from above: an adventurer spins with one sword, a full ring of wind and leaves throws four stone training figures outward at once.
PANEL 3 (lower left): no person. Many arrows fall in a slant out of a bright sky and stand thick in the forest path around the boots of a dark silhouette, dust at each arrow.
PANEL 4 (lower right): an archer seen from behind releases one arrow of white-gold light that passes through two stone figures in a row; the sun sets exactly behind the arrow.
```

## ชีท 2

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/chainCast.webp` | เวทต่อสาย |
| บนขวา | `cards/skills/spellCollapse.webp` | วงเวทถล่ม |
| ล่างซ้าย | `cards/skills/cleanseLight.webp` | แสงชำระ |
| ล่างขวา | `cards/skills/dawnWard.webp` | อรุณคุ้มครอง |

```text
PANEL 1 (upper left): a hand in a cloth sleeve casts a small violet bolt; a glowing thread stays in the air behind it and already forms the first ring of the next spell.
PANEL 2 (upper right): no person. A huge violet magic circle in the sky breaks and falls onto a ruined courtyard, stone slabs caving in below it.
PANEL 3 (lower left): a hooded healer kneels and opens both hands; soft gold light washes the last flames off a companion's cloak.
PANEL 4 (lower right): a healer lifts a staff on a hill at dawn; a wide dome of warm sunrise light closes over three companions seen from behind.
```

## ชีท 3

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/shadowFlip.webp` | เงาพลิกหลัง |
| บนขวา | `cards/skills/moonless.webp` | คืนไร้เงา |
| ล่างซ้าย | `cards/skills/coverShield.webp` | โล่กำบังเพื่อน |
| ล่างขวา | `cards/skills/lastRampart.webp` | ปราการสุดท้าย |

```text
PANEL 1 (upper left): a hooded fighter somersaults over the shoulder of an armoured silhouette, a ribbon of shadow following, one knife in hand.
PANEL 2 (upper right): a night without a moon: one thin silver line of a knife cut across the dark, the cloak of the attacker already dissolving into smoke.
PANEL 3 (lower left): a fighter steps in front of a companion and holds a round wooden shield over both, sparks and splinters glancing off.
PANEL 4 (lower right): a lone shield bearer braces in a broken castle gate; behind the shield a ghostly wall of blue stone light rises from edge to edge.
```

## ชีท 4

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixWR.webp` | คมไล่ศร |
| บนขวา | `cards/skills/mixWM.webp` | ดาบอาคมเพลิง |
| ล่างซ้าย | `cards/skills/mixWC.webp` | ดาบชุบแสง |
| ล่างขวา | `cards/skills/mixWS.webp` | คมเงาคู่ |

```text
PANEL 1 (upper left): a wanderer runs right behind the arrow that was just shot, sword drawn back, the arrow about to hit a stone figure.
PANEL 2 (upper right): a swordsman swings and a crescent wave of fire leaves the edge of the blade and rolls over the grass.
PANEL 3 (lower left): a sword wrapped in warm white light cuts a dark silhouette; the light flows back along the blade into the hand that holds it.
PANEL 4 (lower right): two crossing knife-thin cuts, one silver and one violet-black, made by one hooded swordsman and the shadow on the wall behind.
```

## ชีท 5

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixWG.webp` | ฝ่าแนวรบ |
| บนขวา | `cards/skills/mixRM.webp` | ศรดารา |
| ล่างซ้าย | `cards/skills/mixRC.webp` | เมล็ดแห่งพนา |
| ล่างขวา | `cards/skills/mixRS.webp` | ศรกลางหมอก |

```text
PANEL 1 (upper left): a commander rams a line of shield silhouettes with a round shield, the line bursting open, dust and earth flying.
PANEL 2 (upper right): an arrow with a small rainbow star for a head jumps from one stone target to a second one, a trail of tiny stars between them.
PANEL 3 (lower left): no person. A glowing green seed stuck in a dark armoured chest plate sprouts vines; drops of green light float back toward the viewer.
PANEL 4 (lower right): an archer steps backward into thick forest fog; only the bow, one hand and a flying arrow are still clear.
```

## ชีท 6

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixRG.webp` | ศรตรึงแนว |
| บนขวา | `cards/skills/mixMC.webp` | ดาวอวยพร |
| ล่างซ้าย | `cards/skills/mixMS.webp` | สลับเงาลวง |
| ล่างขวา | `cards/skills/mixMG.webp` | เสาผลึกศิลา |

```text
PANEL 1 (upper left): a border guard on a watch wall, shield slung on the arm, pins the boot of a dark silhouette to the ground with one arrow.
PANEL 2 (upper right): no person. A small bright star falls into a ruined circle: its red-hot side burns stone figures, its golden side makes flowers bloom.
PANEL 3 (lower left): two identical hooded figures trade places through a violet mirror-like tear in the air; an armoured silhouette looks the wrong way.
PANEL 4 (lower right): no person. A tall pillar of rock and amber crystal shoots up from the ground behind a stumbling silhouette.
```

## ชีท 7

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixCS.webp` | เข็มยาเข็มพิษ |
| บนขวา | `cards/skills/mixCG.webp` | โล่ประภา |
| ล่างซ้าย | `cards/skills/mixSG.webp` | รับแล้วสวน |
| ล่างขวา | `cards/skills/mixWRM.webp` | สามศาสตรา |

```text
PANEL 1 (upper left): a gloved hand throws two thin needles at once, one leaves a drop of clear gold medicine, the other a drop of green poison.
PANEL 2 (upper right): a temple guard plants a shield whose emblem shines; the light makes a wide warm fan over the backs of three companions.
PANEL 3 (lower left): in a dark hall a guard catches a sword blow on a small shield while the other hand already turns a short blade for the answer.
PANEL 4 (lower right): three attacks in one breath: a sword arc, an arrow and a violet bolt fly side by side at the same stone target; one fighter seen from behind.
```

## ชีท 8

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixWRC.webp` | ธงนำทาง |
| บนขวา | `cards/skills/mixWRS.webp` | เขี้ยวฝูงหมาป่า |
| ล่างซ้าย | `cards/skills/mixWRG.webp` | สั่งระดมยิง |
| ล่างขวา | `cards/skills/mixWMC.webp` | คมแสงสามชั้น |

```text
PANEL 1 (upper left): an old, many times patched caravan banner in golden wind, travellers seen from behind walking after it on a mountain road.
PANEL 2 (upper right): a hooded hunter leaps with one knife; the shadow on the ground is a whole pack of running wolves.
PANEL 3 (lower left): an officer drops a raised arm; from a wooden rampart behind, a volley of arrows flies over the shoulder toward the viewer's right.
PANEL 4 (lower right): one sword swing leaves three separate layers of light in the air: red-gold, white and pale blue, stacked like petals.
```

## ชีท 9

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixWMS.webp` | ดาบลวงตา |
| บนขวา | `cards/skills/mixWMG.webp` | เกราะอสนี |
| ล่างซ้าย | `cards/skills/mixWCS.webp` | คมแลกชีวิต |
| ล่างขวา | `cards/skills/mixWCG.webp` | ปักธงแสง |

```text
PANEL 1 (upper left): a dark silhouette cuts through a swordsman who breaks into violet glass; the real one stands behind, blade ready.
PANEL 2 (upper right): a fighter in plate armour with lightning running in the grooves; a ring of blue-white sparks bursts out to every side.
PANEL 3 (lower left): one knife cut with two colours: crimson light opens on a dark silhouette, the same light in gold closes a tear in the attacker's own sleeve.
PANEL 4 (lower right): a banner pole of light is driven into the battlefield; a circle of gold spreads over the grass and the soldiers inside it raise their shields.
```

## ชีท 10

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixWSG.webp` | แหวกค่าย |
| บนขวา | `cards/skills/mixRMC.webp` | ฝนดาราโปรย |
| ล่างซ้าย | `cards/skills/mixRMS.webp` | ศรลวงดูด |
| ล่างขวา | `cards/skills/mixRMG.webp` | หอศิลาดารา |

```text
PANEL 1 (upper left): at night a commander pushes one shield silhouette aside and opens a narrow gap in a camp fence of spears; shadows of allies run through.
PANEL 2 (upper right): no person. A quiet drizzle of tiny golden stars falls over a wide forest clearing, small rings of light where each one lands.
PANEL 3 (lower left): an arrow already stuck in a tree pulls a long violet thread of light; at its end a dark silhouette is dragged forward off balance.
PANEL 4 (lower right): no person. An old round stone tower made of see-through starry rock rises between the viewer and the enemy, an arrow of light leaving its window.
```

## ชีท 11

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixRCS.webp` | ลูกดอกยาสลบ |
| บนขวา | `cards/skills/mixRCG.webp` | รากโอบอุ้ม |
| ล่างซ้าย | `cards/skills/mixRSG.webp` | ลวดหนามพราง |
| ล่างขวา | `cards/skills/mixMCS.webp` | จันทร์กลืนเงา |

```text
PANEL 1 (upper left): a small feathered dart in the neck armour of a huge drowsy bear, soft green sleep mist, poppies around its paws.
PANEL 2 (upper right): thick roots on one side bind a dark silhouette, on the other side the same roots bend into a gentle shelter over a kneeling traveller.
PANEL 3 (lower left): no person. A nearly invisible thorn wire between mossy trees, glinting in one ray of sun, with dark boots about to touch it.
PANEL 4 (lower right): a full moon slides over a caster in silhouette; the violet words of the spell break off and fade in the middle of the air.
```

## ชีท 12

| ช่อง | ไฟล์ | การ์ด |
|---|---|---|
| บนซ้าย | `cards/skills/mixMCG.webp` | ผลึกแสงคุ้มภัย |
| บนขวา | `cards/skills/mixMSG.webp` | กระจกเงามืด |
| ล่างซ้าย | `cards/skills/mixCSG.webp` | ม่านราตรี |

```text
PANEL 1 (upper left): no person. Hexagonal crystals of captured daylight stand in a circle around three small camp lanterns, dark forest outside.
PANEL 2 (upper right): a black mirror as tall as a person catches an arrow; the arrow comes back out of the surface, pointing the other way.
PANEL 3 (lower left): a hooded keeper spreads a cloak that is the night sky itself, with soft stars, over two sleeping companions by a fire.
PANEL 4 (lower right): leave it plain white.
```
