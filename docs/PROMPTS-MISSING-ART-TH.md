# พรอมต์รวม: ภาพที่ยังขาดทั้งหมด (27 ธ.ค. 2026)

> **เสร็จแล้ว (v98.1689):** ทั้ง 15 ชีทเจนและใส่เข้าเกมแล้ว ไม่ต้องเจนซ้ำ

## สำหรับ AI ที่รับงานต่อ

งานคือเจนภาพให้เกม Agrenor (การ์ด RPG แฟนตาซี) รวม 15 ชีท แบ่งเป็น 3 ชุด ใช้ prompt ภาษาอังกฤษในแต่ละชีทได้ตรง ๆ

| ชุด | จำนวน | ของ |
|---|---|---|
| A | 8 ชีท 30 ท่า | ท่าโจมตีของมอนสเตอร์ 15 ชนิด (ด้านหน้าและด้านหลัง) |
| B | 3 ชีท 12 ท่า | ชาวเมือง 6 คน |
| C | 4 ชีท 16 ภาพ | ไอเทม: เกราะ 8 เครื่องประดับ 5 ของดรอป 3 |

**ภาพอ้างอิง:** แต่ละชีทมีไฟล์ `ref-…` ของตัวเองในโฟลเดอร์เดียวกัน แนบไฟล์นั้นไปกับ prompt ทุกครั้ง ถ้าไม่มีไฟล์ ให้ขอจาก Arze ก่อน เพราะตัวละครต้องเหมือนเดิม

**ขั้นตอน**
1. เจนทีละชีท ขนาดใหญ่สุดที่ทำได้ สัดส่วนภาพเท่ากับไฟล์ ref
2. ส่งชีทแรกของแต่ละชุด (A1, B1, C1) ให้ Arze ดูก่อน ผ่านแล้วค่อยทำต่อ
3. ช่องไหนผิด ให้เจนใหม่เฉพาะช่องนั้น
4. ส่งทั้งชีทกลับมาได้เลย ชื่อไฟล์ตามหัวข้อ เช่น `A1.png` ไม่ต้องตัดหรือลบพื้น Claude ตัด ลบพื้น ปรับขนาด และต่อเข้าเกมเอง

**เช็กก่อนส่งชุด A และ B:** ตัวครบไม่โดนตัดขอบหรือทับช่องอื่น (อาวุธ หาง เขา ปีก) · หน้าตา สี ชุด เหมือน ref · หันทางเดียวกับ ref · พื้นสีเดียวล้วน ไม่มีเงา ไม่มีเอฟเฟกต์ · ขนาดตัวเท่ากันทั้งสองช่องในแถว

**เช็กก่อนส่งชุด C:** ช่องละชิ้นเดียว เห็นครบทั้งชิ้น · ไม่มีตัวหนังสือ คน หรือกรอบการ์ด · ย่อเหลือ 100 พิกเซลแล้วยังรู้ว่าเป็นอะไร

---

# ชุด A · ท่าโจมตีของมอนสเตอร์

ตอนนี้มอนสเตอร์เหล่านี้มีแต่ภาพยืน เวลาโจมตีจึงเลื่อนไปทั้งตัวโดยท่าไม่เปลี่ยน ส่วนโจรป่ามีภาพโจมตีแต่มือกับมีดโดนตัดขอบไป

## A1 · ทหารลาดตระเวนนูเลธ และ โจรป่า

แนบ `ref-A1.png`

| แถว | ซ้าย (ด้านหน้า) | ขวา (ด้านหลัง) | ไฟล์ในเกม |
|---|---|---|---|
| บน | ทหารลาดตระเวนนูเลธ โจมตี | ทหารลาดตระเวนนูเลธ โจมตี | `enemies/new-art/nulethSoldier-poses.webp` |
| ล่าง | โจรป่า โจมตี | โจรป่า โจมตี | `enemies/new-art/bandit-poses.webp` |

```text
Redraw the attached reference sheet with new poses. Keep the same layout: exactly 2 columns x 2 rows, four equal square panels, with no lines between them. The reference shows two creatures, one per row: LEFT panel seen from the front (facing the lower left), RIGHT panel seen from behind (facing the upper left).

In every panel draw the SAME creature or character as in that panel of the reference, now at the peak of its ATTACK. Keep the identical design: same face, colours, markings, materials, outfit, body proportions, line weight and painted anime-style shading. Keep the same viewing angle and the same facing direction as the reference panel. Do not mirror anything. Only the pose changes.

TOP ROW: a young scout soldier with an iron helmet, round wooden shield and short sword. Left panel: lunging forward on the front leg, sword arm fully stretched in a thrust toward the lower left, shield pulled in against the body, mouth open in a shout. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. The sword stays in the same hand as in the reference and the full blade is visible.

BOTTOM ROW: a hooded forest bandit with one curved dagger. Left panel: a fast low slash: front knee bent, dagger arm swung out toward the lower left with the full curved blade visible, cloak streaming behind. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. Exactly one dagger, held firmly by the grip, never cut off.

SIZE: the body is drawn at exactly the same scale as in the reference, the same in the left and right panels. The whole figure, including every limb, weapon, wing, tail and horn, stays inside its own panel with at least 6% empty space to every edge.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no outline glow. No motion lines, no slash trails, no sparks, no dust, no magic effects, no text, no labels, no watermark.
```

## A2 · หมาป่าทมิฬ และ ค้างคาวทมิฬ

แนบ `ref-A2.png`

| แถว | ซ้าย (ด้านหน้า) | ขวา (ด้านหลัง) | ไฟล์ในเกม |
|---|---|---|---|
| บน | หมาป่าทมิฬ โจมตี | หมาป่าทมิฬ โจมตี | `enemies/new-art/blightWolf-poses.webp` |
| ล่าง | ค้างคาวทมิฬ โจมตี | ค้างคาวทมิฬ โจมตี | `enemies/new-art/blightBat-poses.webp` |

```text
Redraw the attached reference sheet with new poses. Keep the same layout: exactly 2 columns x 2 rows, four equal square panels, with no lines between them. The reference shows two creatures, one per row: LEFT panel seen from the front (facing the lower left), RIGHT panel seen from behind (facing the upper left).

In every panel draw the SAME creature as in that panel of the reference, now at the peak of its ATTACK. Keep the identical design: same face, colours, markings, materials, outfit, body proportions, line weight and painted anime-style shading. Keep the same viewing angle and the same facing direction as the reference panel. Do not mirror anything. Only the pose changes.

TOP ROW: a black wolf with purple crystals along the spine and wisps of purple smoke-like fur. Left panel: leaping bite: front paws off the ground, jaws wide open toward the lower left, ears flat, tail streaming behind. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. Same number of crystals as the reference.

BOTTOM ROW: a brown bat with large ears and dusky red-purple wings, flying. Left panel: diving bite: body tilted head-first toward the lower left, mouth open with fangs, both wings swept up and back, claws forward. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. Both wings complete, with every wing tip visible.

SIZE: the body is drawn at exactly the same scale as in the reference, the same in the left and right panels. The whole figure, including every limb, weapon, wing, tail and horn, stays inside its own panel with at least 6% empty space to every edge.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no outline glow. No motion lines, no slash trails, no sparks, no dust, no magic effects, no text, no labels, no watermark.
```

## A3 · ลิงทมิฬ และ หมีป่า

แนบ `ref-A3.png`

| แถว | ซ้าย (ด้านหน้า) | ขวา (ด้านหลัง) | ไฟล์ในเกม |
|---|---|---|---|
| บน | ลิงทมิฬ โจมตี | ลิงทมิฬ โจมตี | `enemies/new-art/blightApe-poses.webp` |
| ล่าง | หมีป่า โจมตี | หมีป่า โจมตี | `enemies/new-art/forestBear-poses.webp` |

```text
Redraw the attached reference sheet with new poses. Keep the same layout: exactly 2 columns x 2 rows, four equal square panels, with no lines between them. The reference shows two creatures, one per row: LEFT panel seen from the front (facing the lower left), RIGHT panel seen from behind (facing the upper left).

In every panel draw the SAME creature as in that panel of the reference, now at the peak of its ATTACK. Keep the identical design: same face, colours, markings, materials, outfit, body proportions, line weight and painted anime-style shading. Keep the same viewing angle and the same facing direction as the reference panel. Do not mirror anything. Only the pose changes.

TOP ROW: a huge black ape with small purple crystals on the shoulder. Left panel: hurling throw: one arm swung down and forward toward the lower left with an open hand, the other arm back for balance, body leaning into it, teeth bared. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. The hands are empty, there is no rock.

BOTTOM ROW: a big brown forest bear. Left panel: reared up on the hind legs, one front paw swiping down toward the lower left with claws spread, mouth roaring. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. 

SIZE: the body is drawn at exactly the same scale as in the reference, the same in the left and right panels. The whole figure, including every limb, weapon, wing, tail and horn, stays inside its own panel with at least 6% empty space to every edge.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no outline glow. No motion lines, no slash trails, no sparks, no dust, no magic effects, no text, no labels, no watermark.
```

## A4 · หมูป่าพุ่งชน และ กวางหิมะเขาน้ำแข็ง

แนบ `ref-A4.png`

| แถว | ซ้าย (ด้านหน้า) | ขวา (ด้านหลัง) | ไฟล์ในเกม |
|---|---|---|---|
| บน | หมูป่าพุ่งชน โจมตี | หมูป่าพุ่งชน โจมตี | `enemies/new-art/charger-poses.webp` |
| ล่าง | กวางหิมะเขาน้ำแข็ง โจมตี | กวางหิมะเขาน้ำแข็ง โจมตี | `enemies/new-art/iceStag-poses.webp` |

```text
Redraw the attached reference sheet with new poses. Keep the same layout: exactly 2 columns x 2 rows, four equal square panels, with no lines between them. The reference shows two creatures, one per row: LEFT panel seen from the front (facing the lower left), RIGHT panel seen from behind (facing the upper left).

In every panel draw the SAME creature as in that panel of the reference, now at the peak of its ATTACK. Keep the identical design: same face, colours, markings, materials, outfit, body proportions, line weight and painted anime-style shading. Keep the same viewing angle and the same facing direction as the reference panel. Do not mirror anything. Only the pose changes.

TOP ROW: a wild boar with a dark red mane and white tusks. Left panel: full charge: head lowered, tusks thrust toward the lower left, front legs stretched forward, hind legs pushing off, mane raised. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. 

BOTTOM ROW: a white stag with glowing pale blue ice antlers. Left panel: antler charge: neck bent down so the antlers point toward the lower left, front legs braced wide, hind legs driving forward. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. Antlers have the same number of branches as in the reference and are fully visible.

SIZE: the body is drawn at exactly the same scale as in the reference, the same in the left and right panels. The whole figure, including every limb, weapon, wing, tail and horn, stays inside its own panel with at least 6% empty space to every edge.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no outline glow. No motion lines, no slash trails, no sparks, no dust, no magic effects, no text, no labels, no watermark.
```

## A5 · เม่นหนามเหล็ก และ ปูก้ามยักษ์

แนบ `ref-A5.png`

| แถว | ซ้าย (ด้านหน้า) | ขวา (ด้านหลัง) | ไฟล์ในเกม |
|---|---|---|---|
| บน | เม่นหนามเหล็ก โจมตี | เม่นหนามเหล็ก โจมตี | `enemies/new-art/thornHog-poses.webp` |
| ล่าง | ปูก้ามยักษ์ โจมตี | ปูก้ามยักษ์ โจมตี | `enemies/new-art/sandCrab-poses.webp` |

```text
Redraw the attached reference sheet with new poses. Keep the same layout: exactly 2 columns x 2 rows, four equal square panels, with no lines between them. The reference shows two creatures, one per row: LEFT panel seen from the front (facing the lower left), RIGHT panel seen from behind (facing the upper left).

In every panel draw the SAME creature as in that panel of the reference, now at the peak of its ATTACK. Keep the identical design: same face, colours, markings, materials, outfit, body proportions, line weight and painted anime-style shading. Keep the same viewing angle and the same facing direction as the reference panel. Do not mirror anything. Only the pose changes.

TOP ROW: a cream hedgehog-like beast covered in dark steel quills. Left panel: ramming: body curled forward, head tucked, all quills raised and pointing outward toward the lower left, front paws pushing off. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. 

BOTTOM ROW: a big orange crab with one very large red claw. Left panel: the large claw stretched far out toward the lower left, wide open and about to snap, the small claw held back, legs braced. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. The large claw stays on the same side as in the reference.

SIZE: the body is drawn at exactly the same scale as in the reference, the same in the left and right panels. The whole figure, including every limb, weapon, wing, tail and horn, stays inside its own panel with at least 6% empty space to every edge.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no outline glow. No motion lines, no slash trails, no sparks, no dust, no magic effects, no text, no labels, no watermark.
```

## A6 · จระเข้บึง และ ปลิงยักษ์

แนบ `ref-A6.png`

| แถว | ซ้าย (ด้านหน้า) | ขวา (ด้านหลัง) | ไฟล์ในเกม |
|---|---|---|---|
| บน | จระเข้บึง โจมตี | จระเข้บึง โจมตี | `enemies/new-art/swampCroc-poses.webp` |
| ล่าง | ปลิงยักษ์ โจมตี | ปลิงยักษ์ โจมตี | `enemies/new-art/leech-poses.webp` |

```text
Redraw the attached reference sheet with new poses. Keep the same layout: exactly 2 columns x 2 rows, four equal square panels, with no lines between them. The reference shows two creatures, one per row: LEFT panel seen from the front (facing the lower left), RIGHT panel seen from behind (facing the upper left).

In every panel draw the SAME creature as in that panel of the reference, now at the peak of its ATTACK. Keep the identical design: same face, colours, markings, materials, outfit, body proportions, line weight and painted anime-style shading. Keep the same viewing angle and the same facing direction as the reference panel. Do not mirror anything. Only the pose changes.

TOP ROW: a green swamp crocodile with raised back plates. Left panel: lunging bite: jaws wide open toward the lower left with all teeth visible, front legs pushing the chest up, tail swung to the side. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. 

BOTTOM ROW: a giant green striped leech standing on its coiled tail. Left panel: striking like a snake: the upper body stretched out toward the lower left, round toothed mouth wide open, the tail coil still on the ground. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. In the right panel the mouth is hidden or only just visible.

SIZE: the body is drawn at exactly the same scale as in the reference, the same in the left and right panels. The whole figure, including every limb, weapon, wing, tail and horn, stays inside its own panel with at least 6% empty space to every edge.

BACKGROUND: one flat, pure #0000FF blue colour everywhere, no gradient, no ground, no shadow, no outline glow. No motion lines, no slash trails, no sparks, no dust, no magic effects, no text, no labels, no watermark.
```

## A7 · เจ้าป่ากวางงาม และ แม่ปลิงบึง

> ✅ ไม่ต้องเจนแล้ว: v98.1731 ใช้ชีทใหม่ชุดบอส (`gladeStag-front/rear.webp`, `bogMother-front/rear.webp`)

แนบ `ref-A7.png`

| แถว | ซ้าย (ด้านหน้า) | ขวา (ด้านหลัง) | ไฟล์ในเกม |
|---|---|---|---|
| บน | เจ้าป่ากวางงาม โจมตี | เจ้าป่ากวางงาม โจมตี | `enemies/new-art/gladeStag-poses.webp` |
| ล่าง | แม่ปลิงบึง โจมตี | แม่ปลิงบึง โจมตี | `enemies/new-art/bogMother-poses.webp` |

```text
Redraw the attached reference sheet with new poses. Keep the same layout: exactly 2 columns x 2 rows, four equal square panels, with no lines between them. The reference shows two creatures, one per row: LEFT panel seen from the front (facing the lower left), RIGHT panel seen from behind (facing the upper left).

In every panel draw the SAME creature as in that panel of the reference, now at the peak of its ATTACK. Keep the identical design: same face, colours, markings, materials, outfit, body proportions, line weight and painted anime-style shading. Keep the same viewing angle and the same facing direction as the reference panel. Do not mirror anything. Only the pose changes.

TOP ROW: a noble brown forest stag with golden mossy antlers and a mantle of green leaves. Left panel: rearing on the hind legs and driving the antlers down toward the lower left, front hooves raised. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. Antlers and the leaf mantle are the same as in the reference and fully visible.

BOTTOM ROW: a massive swamp leech mother with green plated back, pale green glowing spots and a pink ringed mouth. Left panel: the heavy upper body slammed forward toward the lower left, huge round mouth stretched wide open, the tail coil anchored on the ground. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. In the right panel the mouth is hidden or only just visible.

SIZE: the body is drawn at exactly the same scale as in the reference, the same in the left and right panels. The whole figure, including every limb, weapon, wing, tail and horn, stays inside its own panel with at least 6% empty space to every edge.

BACKGROUND: one flat, pure #0000FF blue colour everywhere, no gradient, no ground, no shadow, no outline glow. No motion lines, no slash trails, no sparks, no dust, no magic effects, no text, no labels, no watermark.
```

## A8 · ตะขาบทราย

แนบ `ref-A8.png`

| แถว | ซ้าย (ด้านหน้า) | ขวา (ด้านหลัง) | ไฟล์ในเกม |
|---|---|---|---|
| บน | ตะขาบทราย โจมตี | ตะขาบทราย โจมตี | `enemies/new-art/sandCentipede-poses.webp` |

```text
Redraw the attached reference sheet with new poses. Keep the same layout: exactly 2 columns x 1 row, two equal square panels, with no lines between them. The reference shows one creature: LEFT panel seen from the front (facing the lower left), RIGHT panel seen from behind (facing the upper left).

In every panel draw the SAME creature as in that panel of the reference, now at the peak of its ATTACK. Keep the identical design: same face, colours, markings, materials, outfit, body proportions, line weight and painted anime-style shading. Keep the same viewing angle and the same facing direction as the reference panel. Do not mirror anything. Only the pose changes.

BOTH PANELS: a sand-coloured giant centipede with a dark red head. Left panel: the front half reared up and shot forward toward the lower left, red pincers wide open, front legs spread, the rear half still on the ground. Right panel: the same moment of the same attack seen from behind, striking toward the upper left. Same number of body segments as the reference.

SIZE: the body is drawn at exactly the same scale as in the reference, the same in the left and right panels. The whole figure, including every limb, weapon, wing, tail and horn, stays inside its own panel with at least 6% empty space to every edge.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no outline glow. No motion lines, no slash trails, no sparks, no dust, no magic effects, no text, no labels, no watermark.
```

---

# ชุด B · ชาวเมือง

เมย์ ฮิลดา ลิน: ภาพยืนใส่บูตสีน้ำตาล แต่ตอนเดินเป็นรองเท้าอีกคู่ ชุดนี้ทำภาพยืนใหม่ให้ใส่รองเท้าคู่เดียวกับตอนเดิน เพราะเมย์มีภาพเดินอยู่แล้ว 12 เฟรมต่อทิศ
ดาร์เรน เฮลกา อิงริด: ยังไม่มีภาพหันหลังเลย

## B1 · เมย์ ฮิลดา ลิน ยืน ใส่รองเท้าคู่เดียวกับตอนเดิน

แนบ `ref-B1.png` (ภาพยืนที่จะแก้) และ `ref-B1-shoes.png` (รองเท้าที่ถูกต้อง)

| แถว | ซ้าย | กลาง | ขวา |
|---|---|---|---|
| บน (หันหน้า) | `npc/may/sw-stand.webp` | `npc/hilda/sw-stand.webp` | `npc/lin/sw-stand.webp` |
| ล่าง (หันหลัง) | `npc/may/ne-stand.webp` | `npc/hilda/ne-stand.webp` | `npc/lin/ne-stand.webp` |

```text
Edit the FIRST attached picture (ref-B1). It shows three women standing, 3 columns x 2 rows: seen from the front in the top row and from behind in the bottom row. Change ONLY the footwear. Everything else stays exactly the same: pose, face, hair, clothes, colours, basket, cane, position and size.

Replace the brown laced boots with the shoes each woman wears in the SECOND attached picture (ref-B1-shoes):
LEFT COLUMN: plain mustard-yellow clogs, bare ankles.
MIDDLE COLUMN: low dark grey-brown laced shoes with grey stockings.
RIGHT COLUMN: soft plum-coloured slippers with pale grey stockings. The brown wooden cane does not change.

Both feet stay flat on the ground in the same place as before, and the lower legs show the stockings or bare ankles down to the shoe.

STYLE: identical to the reference: painted anime-style fantasy RPG sprite, semi-chibi body, dark thin outlines, warm soft light. Same head size and same body height as the reference figure.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no glow. No text, no labels, no lines between panels, no watermark. Every figure is complete, stays inside its own panel and keeps at least 6% empty space to every edge.
```

## B2 · ดาร์เรน และ เฮลกา ด้านหลัง

แนบ `ref-B2.png` (ด้านหน้าของคนเดียวกัน) และ `ref-back-angle.png` (มุมด้านหลังที่ถูกต้อง ใช้ดูมุมเท่านั้น)

| แถว | ซ้าย (ยืน) | ขวา (ก้าวเดิน) |
|---|---|---|
| บน · ดาร์เรน | `npc/darren/ne-stand.webp` | `npc/darren/ne-walk1.webp` |
| ล่าง · เฮลกา | `npc/helga/ne-stand.webp` | `npc/helga/ne-walk1.webp` |

```text
Draw the BACK VIEW of the attached character sheet (ref-B2): 2 columns x 2 rows, two people, one per row. The reference shows the front view: LEFT panel standing, RIGHT panel taking a step. Draw a new sheet with exactly the same layout, the same people and the same two poses, now turned around: we see the back, and the body faces the UPPER RIGHT, walking away from the viewer. Use the second attached picture (ref-back-angle) only for the camera angle and how far the body is turned. Do not copy its people or clothes.

The clothes, colours, materials, hair and body proportions match the front view exactly. Only a sliver of the cheek is visible, no eyes.

TOP ROW: a knight in worn steel plate armour over a dark navy tunic. From behind: closed-back steel helmet with the long red plume falling behind it, layered shoulder plates, back plate, brown leather strap crossing the back diagonally, brown belt, navy tunic skirt with a pale edge, steel leg armour. The sheathed sword hangs on the same hip as in the front view. Hands are empty.
BOTTOM ROW: a woman in a long hooded cloak of muted purple-grey with a pale embroidered border along every edge. From behind: hood up, the cloak covering the back down to the calves, the pale shawl just visible around the neck, brown boots.

STYLE: identical to the reference: painted anime-style fantasy RPG sprite, semi-chibi body, dark thin outlines, warm soft light. Same head size and same body height as the reference figure.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no glow. No text, no labels, no lines between panels, no watermark. Every figure is complete, stays inside its own panel and keeps at least 6% empty space to every edge.
```

## B3 · อิงริด ด้านหลัง

แนบ `ref-B3.png` (ด้านหน้าของคนเดียวกัน) และ `ref-back-angle.png` (มุมด้านหลังที่ถูกต้อง ใช้ดูมุมเท่านั้น)

| แถว | ซ้าย (ยืน) | ขวา (ก้าวเดิน) |
|---|---|---|
| บน · อิงริด | `npc/ingrid/ne-stand.webp` | `npc/ingrid/ne-walk1.webp` |

```text
Draw the BACK VIEW of the attached character sheet (ref-B3): 2 columns x 1 row, one person. The reference shows the front view: LEFT panel standing, RIGHT panel taking a step. Draw a new sheet with exactly the same layout, the same person and the same two poses, now turned around: we see the back, and the body faces the UPPER RIGHT, walking away from the viewer. Use the second attached picture (ref-back-angle) only for the camera angle and how far the body is turned. Do not copy its people or clothes.

The clothes, colours, materials, hair and body proportions match the front view exactly. Only a sliver of the cheek is visible, no eyes.

A traveller in ragged clothes. From behind: patched grey hood up with a few strands of brown hair at the side, torn layered grey-blue cape with ragged edges, brown leather belt and torn brown tunic below it, wrapped forearms, baggy brown trousers tucked into brown wrapped boots.

STYLE: identical to the reference: painted anime-style fantasy RPG sprite, semi-chibi body, dark thin outlines, warm soft light. Same head size and same body height as the reference figure.

BACKGROUND: one flat, pure #00FF00 green colour everywhere, no gradient, no ground, no shadow, no glow. No text, no labels, no lines between panels, no watermark. Every figure is complete, stays inside its own panel and keeps at least 6% empty space to every edge.
```

---

# ชุด C · ไอเทม

ใช้ภาพทึบเต็มช่อง ฉากโต๊ะช่างตีเหล็กแบบเดียวกับไอเทมชุดก่อน ไฟล์ปลายทาง `cards/item/<ชื่อ>.webp` ขนาด 900×900

## C1 · เสื้อบุผ้าช่างฝึก · เสื้อหนังหมาป่า · เกราะโซ่ช่างตี · เกราะเกล็ดแมงป่องหิน

แนบ `ref-C1.jpg` (ไอเทมเดิมในเกม ใช้เฉพาะสไตล์ แสง ฉาก และมุมกล้อง)

| ช่อง | ไฟล์ | ของ |
|---|---|---|
| บนซ้าย | `cards/item/clothVest.webp` | เสื้อบุผ้าช่างฝึก |
| บนขวา | `cards/item/wolfJerkin.webp` | เสื้อหนังหมาป่า |
| ล่างซ้าย | `cards/item/chainMail.webp` | เกราะโซ่ช่างตี |
| ล่างขวา | `cards/item/scorpionScale.webp` | เกราะเกล็ดแมงป่องหิน |

```text
A 2x2 SHEET of four separate square game item illustrations for a fantasy RPG. Exactly 2 columns x 2 rows, four equal square panels, separated by a straight pure white gutter about 2% of the sheet width, with the same white margin around the outside. Each panel is one complete picture that fills its panel edge to edge. Exactly ONE item per panel. No text, no labels, no numbers, no card frame, no people, no hands, no watermark.

STYLE: match the attached reference pictures exactly in painting style, light, scene and camera, but do not copy their items. Semi-realistic painted fantasy item art with rich material detail, crisp focus on the item, softly blurred background, strong warm light, deep shadows. Not pixel art, not anime, not flat vector.

SCENE (identical in all four panels): the item rests on a dark forest-green wool cloth draped over a scarred oak workbench inside a blacksmith forge. Upper left: glowing orange furnace and an anvil, out of focus. Upper right: a small opening to a cool blue-green pine forest, out of focus. Warm orange key light from the upper left, cool rim light from the upper right.

COMPOSITION (identical in all four panels): The garment is laid out flat and neat on the cloth, front side up, collar toward the top of the panel, no mannequin and no body inside it. The whole item is visible and never cropped, fills about 85% of the panel, and keeps a small gap to every edge. Same camera height, same scale of detail and same light in all four panels.

The four items must be clearly different from each other in silhouette and colour, and still readable when shrunk to 100 pixels.

PANEL 1 (upper left): an apprentice smith's sleeveless padded vest. Undyed cream-beige quilted linen in simple vertical channels, a few scorch marks, brown cord ties down the front. Humble and clean.
PANEL 2 (upper right): a short-sleeved dark brown leather jerkin with a thick grey wolf-fur collar and fur shoulders, laced front, two small wolf fangs as toggles.
PANEL 3 (lower left): a short-sleeved shirt of riveted steel ring mail, bright grey, with a plain brown leather collar and leather-bound hem. Every ring row reads clearly.
PANEL 4 (lower right): a sleeveless scale cuirass of overlapping stone-grey and sandy-brown scorpion shell plates riveted to dark leather, with one curved segmented tail piece forming the ridge of each shoulder.
```

## C2 · เสื้อคลุมขนหิมะ · เกราะผลึกแร่ · เกราะน้ำค้างแข็งหนา · เกราะผสมแร่ Xyriel

แนบ `ref-C2.jpg` (ไอเทมเดิมในเกม ใช้เฉพาะสไตล์ แสง ฉาก และมุมกล้อง)

| ช่อง | ไฟล์ | ของ |
|---|---|---|
| บนซ้าย | `cards/item/snowCloak.webp` | เสื้อคลุมขนหิมะ |
| บนขวา | `cards/item/crystalMail.webp` | เกราะผลึกแร่ |
| ล่างซ้าย | `cards/item/frostPlate.webp` | เกราะน้ำค้างแข็งหนา |
| ล่างขวา | `cards/item/xyrielMail.webp` | เกราะผสมแร่ Xyriel |

```text
A 2x2 SHEET of four separate square game item illustrations for a fantasy RPG. Exactly 2 columns x 2 rows, four equal square panels, separated by a straight pure white gutter about 2% of the sheet width, with the same white margin around the outside. Each panel is one complete picture that fills its panel edge to edge. Exactly ONE item per panel. No text, no labels, no numbers, no card frame, no people, no hands, no watermark.

STYLE: match the attached reference pictures exactly in painting style, light, scene and camera, but do not copy their items. Semi-realistic painted fantasy item art with rich material detail, crisp focus on the item, softly blurred background, strong warm light, deep shadows. Not pixel art, not anime, not flat vector.

SCENE (identical in all four panels): the item rests on a dark forest-green wool cloth draped over a scarred oak workbench inside a blacksmith forge. Upper left: glowing orange furnace and an anvil, out of focus. Upper right: a small opening to a cool blue-green pine forest, out of focus. Warm orange key light from the upper left, cool rim light from the upper right.

COMPOSITION (identical in all four panels): The garment is laid out flat and neat on the cloth, front side up, collar toward the top of the panel, no mannequin and no body inside it. The whole item is visible and never cropped, fills about 85% of the panel, and keeps a small gap to every edge. Same camera height, same scale of detail and same light in all four panels.

The four items must be clearly different from each other in silhouette and colour, and still readable when shrunk to 100 pixels.

PANEL 1 (upper left): a long hooded cloak of thick snow-white fur with a pale blue-grey wool lining, white owl feathers along the shoulders, silver clasp at the neck.
PANEL 2 (upper right): a steel breastplate with clusters of clear violet and teal ore crystals growing from the chest centre and shoulders, dark iron frame, soft inner glow of the crystals.
PANEL 3 (lower left): a heavy, thick breastplate with big rounded pauldrons in pale icy-blue steel, layers of frost over the edges, white fur at the neck, one round glowing ice core with a pearl in the middle of the chest.
PANEL 4 (lower right): an army-pattern armour: a fitted cuirass of dark gunmetal alloy plates over fine mail, with thin straight veins of luminous cyan-white Xyriel ore inlaid along the plate edges, black leather straps. Precise and military, no loose crystals.
```

## C3 · จี้เขี้ยวหมาป่า · เข็มกลัดขนนกเค้า · สายรัดใยแมงมุม · กำไลไข่มุก

แนบ `ref-C3.jpg` (ไอเทมเดิมในเกม ใช้เฉพาะสไตล์ แสง ฉาก และมุมกล้อง)

| ช่อง | ไฟล์ | ของ |
|---|---|---|
| บนซ้าย | `cards/item/fangCharm.webp` | จี้เขี้ยวหมาป่า |
| บนขวา | `cards/item/owlPin.webp` | เข็มกลัดขนนกเค้า |
| ล่างซ้าย | `cards/item/silkCord.webp` | สายรัดใยแมงมุม |
| ล่างขวา | `cards/item/pearlBand.webp` | กำไลไข่มุก |

```text
A 2x2 SHEET of four separate square game item illustrations for a fantasy RPG. Exactly 2 columns x 2 rows, four equal square panels, separated by a straight pure white gutter about 2% of the sheet width, with the same white margin around the outside. Each panel is one complete picture that fills its panel edge to edge. Exactly ONE item per panel. No text, no labels, no numbers, no card frame, no people, no hands, no watermark.

STYLE: match the attached reference pictures exactly in painting style, light, scene and camera, but do not copy their items. Semi-realistic painted fantasy item art with rich material detail, crisp focus on the item, softly blurred background, strong warm light, deep shadows. Not pixel art, not anime, not flat vector.

SCENE (identical in all four panels): the item rests on a dark forest-green wool cloth draped over a scarred oak workbench inside a blacksmith forge. Upper left: glowing orange furnace and an anvil, out of focus. Upper right: a small opening to a cool blue-green pine forest, out of focus. Warm orange key light from the upper left, cool rim light from the upper right.

COMPOSITION (identical in all four panels): The item sits in the centre of the panel in three-quarter view, seen from slightly above. Cords and chains are gathered in a loose loop around the item. The whole item is visible and never cropped, fills about 85% of the panel, and keeps a small gap to every edge. Same camera height, same scale of detail and same light in all four panels.

The four items must be clearly different from each other in silhouette and colour, and still readable when shrunk to 100 pixels.

PANEL 1 (upper left): a pendant of three ivory wolf fangs side by side, held in a small dark iron cap, on a braided brown leather cord.
PANEL 2 (upper right): a round iron cloak brooch with a fan of three white and brown barred owl feathers behind it, long pin visible.
PANEL 3 (lower left): a wrist strap woven from many shining silver-white spider silk threads in a flat braid, closed with a small carved wooden toggle.
PANEL 4 (lower right): a slim open iron bangle polished bright, set with one large cream pearl and two small ones.
```

## C4 · สร้อยผลึกเรืองแสง · เขี้ยวน้ำแข็ง · ตะเกียงโคโบลด์แตก · เขาเยติ

แนบ `ref-C4.jpg` (ไอเทมเดิมในเกม ใช้เฉพาะสไตล์ แสง ฉาก และมุมกล้อง)

| ช่อง | ไฟล์ | ของ |
|---|---|---|
| บนซ้าย | `cards/item/glowChain.webp` | สร้อยผลึกเรืองแสง |
| บนขวา | `cards/item/frostFang.webp` | เขี้ยวน้ำแข็ง |
| ล่างซ้าย | `cards/item/koboldLamp.webp` | ตะเกียงโคโบลด์แตก |
| ล่างขวา | `cards/item/yetiHorn.webp` | เขาเยติ |

```text
A 2x2 SHEET of four separate square game item illustrations for a fantasy RPG. Exactly 2 columns x 2 rows, four equal square panels, separated by a straight pure white gutter about 2% of the sheet width, with the same white margin around the outside. Each panel is one complete picture that fills its panel edge to edge. Exactly ONE item per panel. No text, no labels, no numbers, no card frame, no people, no hands, no watermark.

STYLE: match the attached reference pictures exactly in painting style, light, scene and camera, but do not copy their items. Semi-realistic painted fantasy item art with rich material detail, crisp focus on the item, softly blurred background, strong warm light, deep shadows. Not pixel art, not anime, not flat vector.

SCENE (identical in all four panels): the item rests on a dark forest-green wool cloth draped over a scarred oak workbench inside a blacksmith forge. Upper left: glowing orange furnace and an anvil, out of focus. Upper right: a small opening to a cool blue-green pine forest, out of focus. Warm orange key light from the upper left, cool rim light from the upper right.

COMPOSITION (identical in all four panels): The item sits in the centre of the panel in three-quarter view, seen from slightly above. Cords and chains are gathered in a loose loop around the item. The whole item is visible and never cropped, fills about 85% of the panel, and keeps a small gap to every edge. Same camera height, same scale of detail and same light in all four panels.

The four items must be clearly different from each other in silhouette and colour, and still readable when shrunk to 100 pixels.

PANEL 1 (upper left): a necklace of dark iron links with three glowing blue-green crystals in simple claw settings, the light falling softly on the cloth.
PANEL 2 (upper right): one single large curved wolf fang, ivory at the root, encased in clear blue ice toward the tip, with frost spreading on the cloth. No cord, no metal: a raw trophy.
PANEL 3 (lower left): a small crude miner's lantern of dented brass and iron, its glass cracked with one piece missing, a weak orange flame still burning inside, a little snow on the lid. Clearly broken.
PANEL 4 (lower right): one single heavy, thick, strongly curved horn, dark grey-blue at the base and pale at the tip, with deep growth ridges and a tuft of white fur at the broken base. A raw trophy, not a musical horn.
```
