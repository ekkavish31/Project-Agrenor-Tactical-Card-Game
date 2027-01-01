/* v98.1784 · ความสัมพันธ์ของสหาย ส่วนที่ 2: แกน −7 ถึง +7 · ของขวัญ · สถานะชั่วคราว · สมุดสหาย
   ตัวเลขและตารางอนุมัติโดยเจ้าของ 31 ธ.ค. 2026 (https://claude.ai/artifact/3gdUdaDbHRq4r9ATcu3ojy) ห้ามเปลี่ยนเอง
   ค่าความสัมพันธ์อยู่ที่ Mind.npc(id).aff (js/village-mind.js) · ที่เหลืออยู่ใน g.village.bonds[id] = { seen:{ของ:ผล}, clues:[…], giftDay, loveDay, askDay, asked }
   ใช้โดย: village-mind (เพดาน) · place-services (คุยและให้ของในอาคาร) · world-map (ข้างกองไฟ · ที่มาของของขวัญ · หลังชนะ) · progression.battleParam → flat-battle (สถานะ) · character-ui (สมุด) */
(function (root) {
  'use strict';
  const CAP = 7, LOW = 4;
  /* love = +2 · like = +1 · hate = −2 · อย่างอื่น 0. st = สถานะที่คนนั้นให้ตัวเอก [ที่ +4, ที่ +7] */
  const P = {
    kier: { name: 'เคียร์', love: 'giftSword', like: 'yetiHorn', hate: 'scorpionTail', st: ['ไปก่อนเลย', n => `การ์ดอาวุธใบแรกของศึก +${n}`, 3, 6],
      clue: { love: 'ตอนเด็กข้าใช้ดาบไม้ฝึกจนหัก ไม่เคยมีเล่มที่เป็นชื่อข้าจริง ๆ เลย', like: 'ถ้าล้มเยติได้ ข้าจะเอาเขามันไปแขวนให้คนทั้งเมืองดู', hate: 'ชนะด้วยยาพิษน่ะหรือ แบบนั้นไม่เรียกว่าชนะ' },
      say: { love: 'ชื่อข้า… เจ้าสลักเองหรือ ข้าจะไม่ทำเล่มนี้หักเด็ดขาด', like: 'โอ้โห เขาเยติ! คราวหน้าไปล่าด้วยกันนะ', hate: 'เหล็กในพิษหรือ เจ้าคิดว่าข้าต้องใช้ของแบบนี้ถึงจะชนะ?' },
      ask: [{ q: 'ถ้ามีประตูสองบาน บานหนึ่งปลอดภัย อีกบานไม่มีใครเคยกลับออกมา เจ้าจะเปิดบานไหน', a: [['บานที่ไม่มีใครกลับมา ไปด้วยกันสิ', 1, 'ฮ่า! ข้ารู้อยู่แล้วว่าเลือกคนไม่ผิด'], ['ขอฟังเสียงหลังประตูก่อน', 0, 'ก็ได้ แต่ฟังเร็ว ๆ หน่อยนะ'], ['บานปลอดภัย เจ้าก็ห้ามเปิดอีกบาน', -1, 'ห้ามข้าหรือ… ข้าไม่ใช่เด็กนะ']] },
        { q: 'วันนี้ข้าแพ้เจ้าไปหนึ่งแต้ม เจ้าออมมือให้ข้าหรือเปล่า', a: [['ไม่ได้ออม เจ้าเกือบชนะจริง ๆ', 1, 'ดี! งั้นพรุ่งนี้ข้าชนะแน่'], ['จำไม่ได้แล้ว', 0, 'ข้าจำได้ทุกแต้มเลยนะ'], ['ออมให้นิดหน่อย', -1, 'อย่าทำแบบนั้นอีก แพ้จริงยังดีกว่าชนะปลอม']] }] },
    sigrid: { name: 'ซิกริด', love: 'giftBeer', like: 'frostFur', hate: 'wolfFang', st: ['หลังชนหลัง', n => `เกราะ +${n} เมื่อมีศัตรูประชิดตัวเอก 2 ตัวขึ้นไป`, 1, 2],
      clue: { love: 'เบียร์ใต้นี่ใสเหมือนน้ำ ที่บ้านข้าดำจนมองไม่เห็นก้นแก้ว', like: 'ขนเย็น ๆ พวกนั้นอุ่นกว่าที่คนใต้คิดนะ', hate: 'หมาป่าหิมะไม่ใช่สัตว์ร้ายสำหรับข้า อย่าเอาชิ้นส่วนมันมาให้ดู' },
      say: { love: 'กลิ่นนี้… กลิ่นบ้านข้า นั่งก่อน แก้วนี้เจ้าต้องดื่มด้วย', like: 'ขนน้ำแข็งแท้ เย็บบุถุงมือได้พอดี ขอบใจ', hate: 'เขี้ยวหมาป่า… เจ้าเก็บไปเถอะ ข้าไม่อยากเห็น' },
      ask: [{ q: 'ถ้ารับปากคนไว้ แล้วทำตามคำแล้วเราเสียเปรียบ เจ้าจะทำไหม', a: [['ทำ รับปากแล้วก็ต้องทำ', 1, 'ดี คำพูดคือสิ่งเดียวที่ไม่มีใครแย่งไปได้'], ['ขอไปคุยกับเขาใหม่ก่อน', 0, 'ก็ยังดีกว่าหายไปเฉย ๆ'], ['ไม่ทำ เขาคงเข้าใจ', -1, 'เขาจะเข้าใจว่าเจ้าเชื่อไม่ได้ เท่านั้นแหละ']] },
        { q: 'คืนนี้หนาว เจ้าอยากให้ข้าเฝ้ายามแทนไหม', a: [['เฝ้าด้วยกัน คนละฝั่งกองไฟ', 1, 'หลังชนหลังสินะ แบบนั้นข้าหลับตาได้เลย'], ['สลับกันคนละครึ่งคืน', 0, 'ยุติธรรมดี'], ['ก็ดี เจ้าทนหนาวได้นี่', -1, 'ทนได้ไม่ได้แปลว่าชอบนะ']] }] },
    bram: { name: 'บรัม', love: 'giftTea', like: 'bearPelt', hate: 'koboldLamp', st: ['ข้ากันไว้แล้ว', n => `ดาเมจครั้งแรกที่ตัวเอกโดน −${n}%`, 20, 40],
      clue: { love: 'ชาในป้อมยามรสแย่มาก แต่ข้าคิดถึงมัน', like: 'เข้าเวรหน้าหนาว ใครมีหนังหมีคลุมไหล่คือราชา', hate: 'ตะเกียงแตก ๆ ข้างทางน่ะ ข้าเห็นแล้วนอนไม่หลับ' },
      say: { love: 'ชาป้อมยาม! ขมเหมือนเดิมเลย… ขอบใจนะ จริง ๆ', like: 'หนังหมีหนาดี คืนนี้ใครหนาวมาเอาไปคลุมได้', hate: '…ตะเกียงแบบนี้เคยแขวนอยู่นอกประตู เอาออกไปก่อนเถอะ' },
      ask: [{ q: 'ถ้าต้องปิดประตูตอนที่ยังมีคนวิ่งมา เจ้าจะรอไหม', a: [['รอ ข้าจะค้ำประตูไว้เอง', 1, '…ถ้าวันนั้นมีเจ้าอยู่ด้วยก็คงดี'], ['ขอนับก่อนว่าเหลือกี่คน', 0, 'นับน่ะดี แต่บางทีก็นับไม่ทัน'], ['ปิด คนข้างในมีมากกว่า', -1, 'ข้าเคยได้ยินคำนี้มาแล้ว']] },
        { q: 'ข้าตัวใหญ่ กินเยอะ เดินช้า เจ้าไม่รำคาญหรือ', a: [['ข้าหลับสบายเพราะมีเจ้าอยู่ข้างประตู', 1, 'งั้นข้าจะนั่งตรงนี้ทุกคืนเลย'], ['ก็กินเยอะจริง', 0, 'ฮะ ๆ พูดตรงดี'], ['เดินให้เร็วขึ้นหน่อยก็ดี', -1, 'ข้าจะพยายาม…']] }] },
    luna: { name: 'ลูน่า', love: 'giftRubbing', like: 'crystalShard', hate: 'wispAsh', st: ['อ่านให้แล้ว', n => `การ์ดธาตุใบแรกของศึก +${n}`, 3, 6],
      clue: { love: 'ลายบนหินเก่าน่ะ ถ้าลอกมาได้ครบสักแผ่น ข้าอ่านได้ทั้งคืน', like: 'ผลึกก้อนเล็ก ๆ ข้าใช้ทับหน้ากระดาษ แสงมันช่วยอ่านด้วย', hate: 'เถ้าติดสมุดแล้วเอาไม่ออกเลย ข้าเสียไปทั้งบทแล้วนะ' },
      say: { love: 'ลายแผ่นนี้ไม่มีในหอสมุดไหนเลย! คืนนี้ข้าไม่นอนแล้ว', like: 'แสงสวยดี เอามาทับสมุดได้พอดีเลย', hate: 'เถ้า! อย่าวางใกล้สมุดข้านะ เอาออกไปเร็ว' },
      ask: [{ q: 'ถ้าความจริงทำให้คนที่เรารักเสียใจ ควรบอกไหม', a: [['บอก แล้วอยู่ข้าง ๆ เขา', 1, 'ใช่ ความจริงไม่ควรมาคนเดียว'], ['รอเวลาที่เหมาะก่อน', 0, 'เวลาที่เหมาะ… มันมาช้าเสมอเลยนะ'], ['ไม่ต้องบอกหรอก', -1, 'งั้นเขาก็จะรู้จากคนอื่น']] },
        { q: 'ข้าอ่านเรื่องนี้ให้ฟังได้นะ แต่มันยาวมาก', a: [['อ่านเลย ข้าจะเติมฟืนให้', 1, 'งั้นเริ่มที่บทนำเลยนะ ห้ามหลับล่ะ'], ['เอาแบบย่อได้ไหม', 0, 'แบบย่อก็ยังยาวอยู่ดี'], ['ไว้วันหลังเถอะ', -1, 'ทุกคนก็พูดแบบนี้']] }] },
    ren: { name: 'เรน', love: 'giftArrow', like: 'owlFeather', hate: 'wolfFang', st: ['เล็งตามข้า', n => `คริติคอลของตัวเอก +${n}%`, 3, 6],
      clue: { love: 'ขนอินทรีทำให้ลูกธนูไม่ส่าย แต่รังมันอยู่บนผาสูงโน่น', like: 'ขนนกเค้าเงียบดี ยิงแล้วไม่มีใครรู้ตัว', hate: 'อย่าเอาอะไรของหมาป่ามาใกล้ข้า' },
      say: { love: 'เจ้าปีนขึ้นไปเอามาหรือ… ลูกนี้ข้าจะเก็บไว้ยิงนัดสำคัญ', like: 'ขนเบาดี พอทำลูกธนูได้สามดอก', hate: 'เอาเขี้ยวนั่นออกไป เดี๋ยวนี้' },
      ask: [{ q: 'เห็นรอยเท้าศัตรูตอนนี้ จะตามเลยหรือรอทีม', a: [['ตามเลย ข้าไปกับเจ้า', 1, 'งั้นเดินเบา ๆ ตามหลังข้ามา'], ['ทำเครื่องหมายไว้ก่อน', 0, 'พอฝนตกเครื่องหมายก็หาย'], ['รอ เจ้าใจร้อนเกินไป', -1, 'ใจร้อน… ก็คงใช่']] },
        { q: 'เจ้าเคยโกรธใครนาน ๆ ไหม', a: [['เคย และยังไม่หาย', 1, '…ขอบใจที่ไม่บอกให้ข้าลืม'], ['ไม่ค่อย', 0, 'ดีแล้ว มันหนัก'], ['โกรธไปก็ไม่ได้อะไร', -1, 'คนที่ไม่เคยเสียอะไรก็พูดได้']] }] },
    berg: { name: 'เบิร์ก', love: 'giftMeat', like: 'spiderSilk', hate: 'crystalShard', st: ['ทางนี้ปลอดภัย', n => `เดินเพิ่ม 1 ช่อง${n > 1 ? 'ใน 2 เทิร์นแรก' : 'ในเทิร์นแรก'}`, 1, 2],
      clue: { love: 'เนื้อรมควันไม้สน กินช้า ๆ ข้างไฟ แค่นั้นก็พอแล้วชีวิต', like: 'ใยแมงมุมฟั่นดี ๆ เหนียวกว่าเชือกป่านอีก', hate: 'ของที่เรืองแสงเองได้ ข้าไม่แตะ และเจ้าก็อย่าแตะ' },
      say: { love: 'ไม้สนแท้ เจ้ารมเองหรือ ฝีมือใช้ได้เลยนะ', like: 'ใยเส้นยาวดี ฟั่นเชือกได้อีกเส้น', hate: 'วางมันลงเบา ๆ แล้วถอยออกมา ข้าไม่ได้ล้อเล่น' },
      ask: [{ q: 'ทางลัดผ่านหุบ กับทางอ้อมบนสัน เจ้าชอบทางไหน', a: [['ทางที่ทุกคนถึงพร้อมกัน', 1, 'พูดเหมือนคนเดินป่ามานานเลย'], ['แล้วแต่ฟ้า', 0, 'ก็จริง วันนี้ฟ้ายังดี'], ['ทางลัด เสียเวลาไม่ได้', -1, 'คนที่รีบ ข้าเคยหามกลับมาหลายคนแล้ว']] },
        { q: 'เสบียงเหลือน้อย ควรทำอย่างไร', a: [['แบ่งเท่ากัน แล้วหาเพิ่มพรุ่งนี้', 1, 'ดี พรุ่งนี้ข้าพาไปดูรอยกวาง'], ['กินครึ่งเดียวไปก่อน', 0, 'ได้ แต่อย่าให้ถึงกับหน้ามืด'], ['ให้คนสู้กินก่อน', -1, 'หิวเท่ากันทุกคนนั่นแหละ']] }] },
    olwen: { name: 'โอลเวน', love: 'giftWine', like: 'wispAsh', hate: 'iceCore', st: ['ไฟของเพื่อน', n => n > 1 ? 'ตัวเอกไม่เสียเลือดจากสถานะไหม้' : 'ตัวเอกเสียเลือดจากสถานะไหม้ครึ่งเดียว', 1, 2],
      clue: { love: 'หอคอยเก่า ๆ มักมีห้องใต้ดิน และห้องใต้ดินดี ๆ มักมีเหล้าองุ่น', like: 'เถ้าวิสป์ยังอุ่นอยู่ข้างใน รู้ไหม', hate: 'ของเย็นจัดทำให้มือข้าไม่ฟังคำสั่ง ไม่ชอบเลย' },
      say: { love: 'ปีนี้… ปีที่ข้ายังหนุ่มอยู่เลย เจ้าไปได้มาจากไหน', like: 'ยังอุ่นอยู่จริงด้วย ขอบใจ ข้าจะเก็บไว้ในอกเสื้อ', hate: 'เย็น! เอาไปไกล ๆ มือข้าเลย' },
      ask: [{ q: 'คนทำผิดไว้นานแล้ว ไม่มีใครรู้ เขาควรเล่าไหม', a: [['ข้าจะฟังจนจบ ถ้าเขาอยากเล่า', 1, '…เขาคงดีใจที่ได้ยินแบบนั้น'], ['ขึ้นกับว่าผิดเรื่องอะไร', 0, 'อืม ก็คงอย่างนั้น'], ['ควรถูกลงโทษก่อน', -1, 'เขาอาจลงโทษตัวเองมานานแล้วก็ได้']] },
        { q: 'แก้วสุดท้ายแล้ว ดื่มให้อะไรดี', a: [['ให้คนที่ไม่ได้นั่งอยู่ตรงนี้', 1, 'ดื่มให้พวกเขา'], ['ให้วันพรุ่งนี้', 0, 'พรุ่งนี้ปวดหัวแน่'], ['พอได้แล้ว เจ้าดื่มมากไป', -1, 'ข้ารู้ตัวหรอกน่า']] }] },
    nadia: { name: 'นาเดีย', love: 'giftBox', like: 'pearl', hate: 'boneCharm', st: ['จุดบอด', n => `ตีข้างหรือหลังแรงขึ้น ${n}%`, 5, 10],
      clue: { love: 'กล่องที่ไม่มีใครเปิดได้น่ะ ไม่มีจริงหรอก มีแต่คนที่ยังไม่ได้เจอข้า', like: 'ไข่มุกพกง่าย ขายง่าย และไม่มีใครถามว่าได้มาจากไหน', hate: 'เครื่องรางหรือ ของที่ให้คนอื่นผูกเราไว้ ข้าไม่เอา' },
      say: { love: 'ไม่มีรูกุญแจ ไม่มีรอยต่อ… อย่าเพิ่งบอกนะ ให้ข้าลองเอง', like: 'เม็ดนี้แท้ เจ้าตาดีใช้ได้', hate: 'เครื่องราง… เจ้าอยากให้ข้าสาบานกับใครล่ะ' },
      ask: [{ q: 'ประตูล็อก ยามหลับ เจ้าจะปลุกเขาไหม', a: [['ปล่อยให้เขาหลับ แล้วเจ้าเปิดประตู', 1, 'ข้าเริ่มชอบทำงานกับเจ้าแล้วสิ'], ['หาหน้าต่างก่อน', 0, 'คลาสสิกดี'], ['ปลุก แล้วขอดี ๆ', -1, 'แล้วก็โดนจับดี ๆ ด้วยสินะ']] },
        { q: 'เจ้าไม่ถามหรือว่าข้าไปไหนมาเมื่อคืน', a: [['ไม่ถาม เจ้ากลับมาก็พอ', 1, '…แปลกคนจริง ๆ'], ['ถ้าอยากเล่าก็ฟัง', 0, 'ไว้วันหลังแล้วกัน'], ['บอกมาเดี๋ยวนี้', -1, 'ข้ายิ่งไม่บอกเลย']] }] },
    mil: { name: 'มิล', love: 'giftBook', like: 'koboldLamp', hate: 'oldCoin', st: ['จดไว้ให้', n => `ตัวเอกได้แต้มคลาสหลังชนะเพิ่ม ${n}%`, 5, 10],
      clue: { love: 'สมุดข้าเหลืออีกสามหน้า ถ้าหมดแล้วเรื่องหลังจากนั้นจะไปอยู่ไหนล่ะ', like: 'ตะเกียงเล็ก ๆ แบบพวกโคโบลด์ จดตอนกลางคืนได้พอดีเลย', hate: 'เคยมีคนยื่นเหรียญเก่าให้ข้า แลกกับการไม่จด ข้ายังจำหน้าเขาได้' },
      say: { love: 'สมุดเปล่าทั้งเล่ม! หน้าแรกข้าจะเขียนชื่อเจ้า', like: 'ตะเกียง! คืนนี้จดต่อได้แล้ว', hate: 'เหรียญ… เจ้าอยากให้ข้าไม่จดเรื่องอะไรหรือ' },
      ask: [{ q: 'ถ้าข้าจดเรื่องที่เจ้าทำพลาดด้วย จะโกรธไหม', a: [['จดเลย มันเกิดขึ้นจริง', 1, 'งั้นเรื่องนี้ก็เชื่อได้ทั้งเล่ม'], ['ขออ่านก่อนนะ', 0, 'อ่านได้ แต่ห้ามขีดฆ่า'], ['ข้ามเรื่องนั้นไปเถอะ', -1, 'งั้นมันก็ไม่ใช่บันทึกแล้วสิ']] },
        { q: 'คนตัวเล็ก ๆ ในเรื่องใหญ่ ๆ ควรมีชื่อไหม', a: [['ควร ทุกคนเลย', 1, 'ข้าจะถามชื่อทุกคนที่เราเจอ'], ['ถ้ามีที่พอ', 0, 'ข้าเขียนตัวเล็กได้'], ['ไม่จำเป็นหรอก', -1, 'ข้าก็เป็นคนตัวเล็กนะ']] }] },
    orla: { name: 'ออร์ลา', love: 'giftFlower', like: 'herb', hate: 'scorpionTail', st: ['พักก่อนนะ', n => `ชนะแล้วตัวเอกฟื้น ${n} HP`, 4, 8],
      clue: { love: 'ดอกไม้สีฟ้าในป่าบานแค่ตอนฟ้าสาง สายหน่อยก็หุบแล้ว', like: 'สมุนไพรป่าแค่กำเดียว ช่วยคนได้ทั้งบ้าน', hate: 'วันทั้งวันข้าล้างพิษให้คน เห็นเหล็กในแล้วใจหาย' },
      say: { love: 'เจ้าตื่นก่อนฟ้าสางเพื่อสิ่งนี้หรือ… ข้าจะวางไว้ข้างเตียงคนไข้ที่ยังไม่ตื่น', like: 'สมุนไพรสดดี คืนนี้ต้มแบ่งกันนะ', hate: 'อันตรายนะคะ… วางลงก่อน มือเจ้าโดนพิษหรือเปล่า' },
      ask: [{ q: 'ถ้าคนเจ็บเป็นฝ่ายศัตรู ควรรักษาไหม', a: [['รักษา แผลไม่เลือกข้าง', 1, 'ข้าดีใจที่เจ้าคิดแบบนั้น'], ['รักษาคนของเราก่อน', 0, 'ถ้ายาเหลือ ข้าขอไปหาเขานะ'], ['ไม่ เขาจะกลับมาสู้เราอีก', -1, 'เขาอาจไม่ได้กลับบ้านเลยก็ได้']] },
        { q: 'วันนี้ข้ายังไม่ได้นั่งเลย เจ้าว่าข้าควรทำอย่างไร', a: [['นั่งลง ข้าต้มน้ำเอง', 1, '…ไม่มีใครบอกข้าแบบนี้นานแล้ว'], ['อีกนิดเดียวก็เสร็จ', 0, 'นั่นสิ อีกนิดเดียว'], ['ยังมีคนรออยู่นะ', -1, 'จริงด้วย ข้าไม่ควรเหนื่อย']] }] },
    sib: { name: 'พี่น้อง', love: 'giftBread', like: 'driftwood', hate: 'sporeCap', st: ['รู้ใจกัน', n => `การ์ดใบแรกของศึกใช้แรงน้อยลง ${n}`, 4, 8],
      clue: { love: 'ขนมปังน้ำผึ้งที่บ้านน่ะ กินข้างนอกยังไงก็ไม่เหมือน', like: 'ไม้ลอยน้ำรูปร่างแปลกดี เอามาแกะเล่นได้', hate: 'เห็ดแบบนั้นเคยกินแล้วปวดท้องไปสามวัน จำได้ไหม' },
      say: { love: 'สูตรบ้านเรานี่! แบ่งครึ่งกันนะ เหมือนเมื่อก่อน', like: 'ท่อนนี้แกะเป็นเรือได้เลย', hate: 'เห็ดนี่อีกแล้วหรือ แกล้งกันใช่ไหม' },
      ask: [{ q: 'ถ้าวันหนึ่งไม่ต้องสู้แล้ว อยากทำอะไร', a: [['กลับบ้านไปซ่อมหลังคาด้วยกัน', 1, 'รั่วมาตั้งนานแล้วนะหลังคานั่น'], ['ยังไม่ได้คิดเลย', 0, 'งั้นคิดไว้บ้างก็ดี'], ['แยกกันไปคนละทาง', -1, '…จะไปไหนก็บอกกันก่อนนะ']] },
        { q: 'จำตอนเด็กที่เราหลงในไร่ฟักทองได้ไหม', a: [['จำได้ จับมือกันเดินจนเจอทาง', 1, 'มือเย็นมากเลยตอนนั้น'], ['ลาง ๆ', 0, 'เดี๋ยวเล่าให้ฟังใหม่'], ['ใครพาหลงล่ะ', -1, 'ก็ช่วยกันหลงนั่นแหละ']] }] }
  };
  const KEYS = Object.keys(P);
  /* 11 ชิ้นที่ไม่มีขายในร้าน · from = ที่มา (ขึ้นในสมุดหลังเคยได้) · art = วาดด้วยโค้ดไปก่อน */
  const GIFTS = {
    giftSword: { name: 'ดาบไม้สลักชื่อ', element: 'nature', text: 'ดาบไม้ขัดมือ ที่ด้ามมีชื่อคนสลักไว้', from: 'ทำเองที่โรงตีเหล็ก' },
    giftBeer: { name: 'เบียร์ดำจากทางเหนือ', element: 'ice', text: 'ถังเล็ก ดำข้น กลิ่นข้าวคั่ว', from: 'คุ้มกันกองคาราวานที่ขึ้นเหนือ' },
    giftTea: { name: 'ชาป้อมยาม', element: 'fire', text: 'ชาขมห่อกระดาษ ยามเวรดึกต้มดื่มกันหลับ', from: 'ช่วยยามเวรดึกที่ชอราซา' },
    giftRubbing: { name: 'แผ่นลอกลายโบราณ', element: 'light', text: 'กระดาษลอกลายจากผนังหินที่ไม่มีใครอ่านออก', from: 'สำรวจซากโบราณจนสุดทาง' },
    giftArrow: { name: 'ลูกธนูขนนกอินทรี', element: 'wind', text: 'ลูกธนูติดขนอินทรี พุ่งตรงไม่ส่าย', from: 'ปีนไปที่รังบนหน้าผา' },
    giftMeat: { name: 'เนื้อรมควันไม้สน', element: 'fire', text: 'เนื้อล่ามาเอง รมควันไม้สนข้างกองไฟ', from: 'ล่าสัตว์ แล้วรมควันตอนพักแรม' },
    giftWine: { name: 'เหล้าองุ่นปีเก่า', element: 'dark', text: 'ขวดฝุ่นจับจากห้องใต้ดินที่ไม่มีใครลงไปนานแล้ว', from: 'ห้องใต้ดินของหอคอยร้าง' },
    giftBox: { name: 'กล่องกลที่ไม่มีใครเปิดได้', element: 'dark', text: 'กล่องไม้ไม่มีรูกุญแจ เขย่าแล้วมีเสียง', from: 'หีบในถ้ำและซากโบราณ' },
    giftBook: { name: 'สมุดเปล่าปกหนัง', element: 'nature', text: 'สมุดหนาเย็บมือ ยังไม่มีใครเขียนสักหน้า', from: 'คนที่เราช่วยไว้ให้มา' },
    giftFlower: { name: 'ดอกไม้ป่าสีฟ้า', element: 'nature', text: 'ดอกเล็กสีฟ้า บานเฉพาะตอนฟ้าสาง', from: 'เก็บในป่าหรือทุ่งตอนฟ้าสาง' },
    giftBread: { name: 'ขนมปังน้ำผึ้งสูตรบ้านเรา', element: 'light', text: 'ขนมปังนุ่มทาน้ำผึ้ง สูตรที่บ้านทำกินกันมาตลอด', from: 'อบเองที่บ้าน' }
  };
  const has = k => Object.prototype.hasOwnProperty.call(P, k);
  /* v98.1796 · ฝั่งมืด (ตารางของบรัมอนุมัติ 31 ธ.ค. 2026 · https://claude.ai/artifact/D8W8MVRJpEZwtRAok7JjsC): สหายที่มีท่าฝั่งมืดแล้วเท่านั้นที่ไปต่อถึง −8 −9 −10 ได้
     ค่า −8 ลงไปถูกแช่แข็ง: คุย ของขวัญ และคำตอบไม่ขยับ ขยับด้วยการใช้ท่าและเหตุการณ์ของเขาเท่านั้น */
  const DARK = { bram: { move: 'ปิดประตู', uses: 3, last: 'ใช้ครั้งนี้ บรัมจะจากไปตลอด', call: 'guardWhistle' }, kier: { move: 'ไม่หันกลับ', uses: 3, last: 'ใช้ครั้งนี้ เคียร์จะจากไปตลอด', call: 'oldWoodSword' }, sigrid: { move: 'ไม่ต้องมีใคร', uses: 3, last: 'ใช้ครั้งนี้ ซิกริดจะจากไปตลอด', call: 'seventhPile' }, ren: { move: 'ยิงก่อนถาม', uses: 3, last: 'ใช้ครั้งนี้ เรนจะจากไปตลอด', call: 'fatherArrow' }, berg: { move: 'เหยื่อล่อ', uses: 3, last: 'ใช้ครั้งนี้ เบิร์กจะจากไปตลอด', call: 'huntHorn' }, luna: { move: 'หน้าต้องห้าม', uses: 3, last: 'ใช้ครั้งนี้ ลูน่าจะจากไปตลอด', call: 'tracedSheet' }, nadia: { move: 'ทางของข้าเอง', uses: 3, last: 'ใช้ครั้งนี้ นาเดียจะจากไปตลอด', call: 'unopenedBox' }, olwen: { move: 'ไฟเกินกำลัง', uses: 3, last: 'ใช้ครั้งนี้ โอลเวนจะจากไปตลอด', call: 'everLamp' }, orla: { move: 'รับไว้เอง', uses: 3, last: 'ใช้ครั้งนี้ ออร์ลาจะจากไปตลอด', call: 'lastWrap' }, mil: { move: 'แต่งให้จบสวย', uses: 3, last: 'ใช้ครั้งนี้ มิลจะจากไปตลอด', call: 'firstPage' } }, FROZEN = -8;
  /* ฝั่งดี: จบเควสตอน 3 = ขั้น +8 (คลาสที่ปิดใบแรกเปิด) · ตอน 4 = +9 · ตอน 5 = +10 (คลาสที่ปิดใบที่สองเปิด) · ขั้นไม่ลดอีก และค่าไม่ตกไปฝั่งมืด */
  const risen = who => g => { const F = g?.village?.main?.flags || {}, n = i => +(F['sq_' + who + i] || 0) >= 2; return n(5) ? 10 : n(4) ? 9 : n(3) ? 8 : 0 }, RISE = { bram: risen('bram'), kier: risen('kier'), sigrid: risen('sigrid'), ren: risen('ren'), berg: risen('berg'), luna: risen('luna'), nadia: risen('nadia'), olwen: risen('olwen'), orla: risen('orla'), mil: risen('mil') };
  const game = () => { try { return root.WorldState?.game?.() || (typeof s !== 'undefined' ? s : null) } catch (e) { return null } };
  const rise = (key, g = game()) => { try { return RISE[key]?.(g) || 0 } catch (e) { return 0 } };
  const clamp = (key, v) => Math.max(key === 'sib' || rise(key) ? 0 : -CAP, Math.min(CAP, v));
  const read = (key, v) => DARK[key] && v <= FROZEN ? Math.max(-10, v) : clamp(key, v);
  /* ค่าใหม่หลังคุย ให้ของ หรือเลือกคำตอบ (js/village-mind.js affect) */
  const moved = (key, v, d) => DARK[key] && v <= FROZEN ? v : clamp(key, v + d);
  /* เหตุการณ์ของเขาวางค่าลงตรง ๆ */
  function put(key, v, M = root.Mind) { M.npc(key).aff = v; M.save?.(); return v }
  /* ท่าฝั่งมืดที่ใช้ได้ตอนนี้: { stage 1–3, left: ใช้ได้อีกกี่ครั้งก่อนความสัมพันธ์ลด, last } */
  function dark(g, key) { const D = DARK[key], a = D ? aff(key) : 0; if (!D || a >= 0 || a <= -10) return null; return { stage: a <= FROZEN ? 3 : a <= -4 ? 2 : 1, left: D.uses - (of(g, key).uses || 0), last: a === -9 } }
  /* ใช้ท่าไปหนึ่งครั้งในศึกที่จบแล้ว: ครบ 3 ครั้ง = −1 · คืนข้อความให้ผู้เล่นอ่าน */
  function useDark(g, key, M = root.Mind) {
    const D = dark(g, key); if (!D || aff(key) === -CAP) return '';   /* at −7 the event comes first */ const b = of(g, key), n = P[key].name; b.uses = (b.uses || 0) + 1;
    if (b.uses < DARK[key].uses) return `${n} · ${DARK[key].move} อีก ${DARK[key].uses - b.uses} ครั้ง ความสัมพันธ์จะลด`;
    b.uses = 0; const v = put(key, Math.max(-10, Math.min(-1, aff(key)) - 1), M); return `${n} · ▼ ความสัมพันธ์ −1 (ตอนนี้ ${v < 0 ? '−' + -v : v})`;
  }
  /* เหตุการณ์ที่ค้างอยู่ของคนที่เดินทางด้วย: 'break' = จุดแตกหักที่ −7 · 'shut' = −9 เขาปิดประตูเอง · 'lost' = −10 จากไป */
  function due(g, key) { if (!DARK[key]) return ''; const a = aff(key), b = of(g, key); return a === -CAP ? 'break' : a <= -10 ? 'lost' : a === -9 && !b.shut ? 'shut' : '' }
  function of(g, key) { const v = g.village ||= {}, b = (v.bonds ||= {})[key] ||= {}; b.seen ||= {}; b.clues ||= []; b.asked ||= 0; return b }
  /* หน้าหลักไม่ได้โหลด Mind จึงอ่านจากที่เก็บตรง ๆ */
  function aff(key) {
    try { if (root.Mind?.npc) return read(key, root.Mind.npc(key).aff || 0) } catch (e) { }
    try { return read(key, JSON.parse(root.localStorage.getItem('agrenor-mind-v1') || '{}').npc?.[key]?.aff || 0) } catch (e) { return 0 }
  }
  const level = a => a >= CAP ? 2 : a >= LOW ? 1 : 0;
  const mood = a => a >= 7 ? 'ไว้ใจเต็มที่' : a >= 4 ? 'เพื่อน' : a >= 1 ? 'เริ่มคุ้นเคย' : a > -1 ? 'ยังไม่รู้จักกันดี' : a > -5 ? 'ไม่พอใจ' : a > FROZEN ? 'ใกล้แตกหัก' : a > -10 ? 'ถูกบังคับ' : 'จากไปแล้ว';
  /* คำเตือนในสมุดและข้างกองไฟ */
  const warning = (g, key) => { const a = aff(key); if (!DARK[key]) return ''; return a <= -9 ? 'ถ้าใช้ท่า “' + DARK[key].move + '” ต่อ เขาจะจากไปและไม่กลับมาอีก' : a <= FROZEN ? 'เขาอยู่เพราะถูกขอให้อยู่ และไม่ทำตามคำสั่งทุกครั้ง' : a <= -5 ? 'เขาไม่มานั่งข้างกองไฟกับคนอื่นแล้ว ถ้าถึง −7 จะมีเรื่อง' : '' };
  /* สถานะที่คนคนหนึ่งให้ตัวเอกในขั้น 1 / 2 */
  const status = (key, lv) => { const s = P[key].st, n = s[1 + lv]; return { name: s[0], n, text: s[1](n) } };
  /* param = ตัวเลขของสถานะที่ใช้ในศึก (มิลกับออร์ลาให้ผลหลังชนะ) · คนที่เดินทางด้วยและยังไม่ล้ม → { key: 1 | 2 } */
  function active(party) { const o = {}; for (const m of party || []) if (has(m.key) && !(m.hp <= 0)) { const l = level(aff(m.key)); if (l) o[m.key] = l } return o }
  function param(g) { const o = active(g?.village?.party); const s = Object.entries(o).filter(([k]) => k !== 'mil' && k !== 'orla').map(([k, l]) => k + ':' + status(k, l).n).join(','); 
    const D = (g?.village?.party || []).filter(m => DARK[m.key] && !(m.hp <= 0)).map(m => { const d = dark(g, m.key); return d && [m.key, d.stage, d.left, d.last && d.left < 2 ? 1 : 0, aff(m.key) <= -6 ? 1 : 0, ...(m.key === 'orla' && aff('orla') === -9 ? [1] : [])].join('.') }).filter(Boolean).join(',');
    const c = Object.keys(DARK).filter(k => g?.village?.bag?.[DARK[k].call] > 0 && g.village.bonds?.[k]).map(k => k + ':' + (g.village.bonds[k].lv || 1) + ':' + (g.village.bonds[k].max || 0)), C = c.length ? '&call=' + c.join(',') : '';   /* what they left behind (js/bond-dark.js): the guard whistle, the old wooden sword */
    return (s ? '&bond=' + s : '') + (D ? '&dark=' + D : '') + C }
  const num = (m, key) => m?.[key] ? status(key, m[key]).n : 0;

  /* ---------- ของขวัญ ---------- */
  const taste = (key, id) => id === P[key].love ? 'love' : id === P[key].like ? 'like' : id === P[key].hate ? 'hate' : /^veg_/.test(id) && root.FarmYear?.taste(key, id) === 'like' ? 'like' : 'none';   /* v98.1823 · food from our own farm: js/farm-year.js MATES */
  const goodsOf = g => { const G = root.ADVENTURE_DATA?.GOODS || GIFTS, B = g.village?.bag || {}; return Object.keys(B).filter(id => B[id] > 0 && G[id]).map(id => ({ id, n: B[id], name: G[id].name })) };
  /* give one thing: { ok, d, kind, line } · one a day per person · the loved thing again within 7 days counts +1 */
  function gift(g, key, id, day, M = root.Mind) {
    const b = of(g, key), B = g.village.bag ||= {}; if (!has(key) || !(B[id] > 0)) return { ok: false, line: 'ไม่มีของชิ้นนี้แล้ว' };
    if (b.giftDay === day) return { ok: false, line: 'วันนี้ให้ข้ามาแล้ว ไว้วันหลังเถอะ' };
    const kind = taste(key, id), d = kind === 'love' ? (b.loveDay != null && day - b.loveDay < 7 ? 1 : 2) : kind === 'like' ? 1 : kind === 'hate' ? -2 : 0;
    if (--B[id] <= 0) delete B[id]; b.giftDay = day; if (kind === 'love') b.loveDay = day; b.seen[id] = kind;
    if (d) { M.affect(key, d); M.save() }
    return { ok: true, d, kind, line: /^veg_/.test(id) ? (kind === 'like' ? 'จากไร่ของเจ้าเองหรือ ของชอบข้าเลย ขอบใจนะ' : 'ของจากไร่หรือ ขอบใจนะ') : P[key].say[kind] || 'ขอบใจนะ ข้าจะเก็บไว้' };
  }
  /* ---------- คุย: คำใบ้ และคำถามที่มีผล ---------- */
  function clue(g, key, day) { const b = of(g, key); if (b.clueDay === day) return ''; const k = ['love', 'hate', 'like'].find(x => !b.clues.includes(x) && !b.seen[P[key][x]]); if (!k) return ''; b.clueDay = day; b.clues.push(k); return P[key].clue[k] }
  function question(g, key, day) { const b = of(g, key), Q = P[key].ask[b.asked]; return Q && !(b.askDay != null && day - b.askDay < 3) ? Q : null }
  function answer(g, key, i, day, M = root.Mind) { const Q = question(g, key, day), A = Q?.a[i]; if (!A) return null; const b = of(g, key); b.askDay = day; b.asked++; if (A[1]) { M.affect(key, A[1]); M.save() } return { d: A[1], line: A[2] } }
  /* ---------- ที่มาของของขวัญ ---------- */
  function found(g, id) { if (!g?.village || !GIFTS[id]) return ''; const B = g.village.bag ||= {}; B[id] = (B[id] || 0) + 1; (g.village.giftFound ||= {})[id] = 1; return GIFTS[id].name }
  /* once a day per source */
  function daily(g, k, day) { const D = g.village.giftDay ||= {}; if (D[k] === day) return false; D[k] = day; return true }
  const told = d => d > 0 ? '▲ ความสัมพันธ์ +' + d : d < 0 ? '▼ ความสัมพันธ์ −' + -d : 'ความสัมพันธ์เท่าเดิม';

  /* ---------- สมุดสหาย: ข้อมูลหนึ่งคน ---------- */
  function page(g, key) {
    const b = of(g, key), G = root.ADVENTURE_DATA?.GOODS || GIFTS, a = aff(key), l = level(a);
    const row = k => { const id = P[key][k]; return { kind: k, known: !!b.seen[id], id, name: b.seen[id] ? G[id]?.name || GIFTS[id]?.name || id : '?', from: b.seen[id] ? GIFTS[id]?.from || '' : '', quote: b.clues.includes(k) ? P[key].clue[k] : '' } };
    return { key, aff: a, mood: key === 'sib' && a < 4 ? 'พี่น้องกัน' : mood(a), level: l, rise: rise(key, g), warn: warning(g, key), dark: (d => d && { name: DARK[key].move, stage: d.stage, left: d.left })(dark(g, key)), status: [1, 2].map(n => ({ ...status(key, n), at: n === 1 ? LOW : CAP, on: l === n })), tastes: ['love', 'like', 'hate'].map(row), plain: Object.keys(b.seen).filter(id => b.seen[id] === 'none').map(id => G[id]?.name || id) };
  }
  const GOODS = Object.fromEntries(Object.entries(GIFTS).map(([k, v]) => [k, { name: v.name, element: v.element, rarity: 'good', use: 'ของขวัญให้สหาย', price: 0, gift: true, noLoot: true, text: v.text }]));
  const api = { DARK, dark, useDark, due, put, moved, rise, warning, P, KEYS, CAP, GIFTS, GOODS, has, clamp, of, aff, level, mood, status, active, param, num, taste, goodsOf, gift, clue, question, answer, found, daily, told, page };
  root.Bond = api; if (root.ADVENTURE_DATA?.GOODS) Object.assign(root.ADVENTURE_DATA.GOODS, GOODS);
  /* two gifts are made by hand, once a day each: the anvil of the forge and the table at home (js/station-actions.js · an action joins the station that has one of `with`) */
  const MAKE = { giftSword: { at: 'forge', with: ['forge'], mat: 'wood', word: 'ไม้', name: 'เหลาดาบไม้สลักชื่อ' }, giftBread: { at: 'home', with: ['deck'], mat: 'food', word: 'เสบียง', name: 'อบขนมปังน้ำผึ้ง' } };
  function makeAction(g, id) { const m = MAKE[id], v = g?.village; if (!m || v?.location !== m.at) return null;
    return { id, name: m.name, image: 'action-recipes', kind: 'bond', value: id, cost: m.word + ' 2', effect: 'ของขวัญ · วันละ 1 ชิ้น', with: m.with, reason: (v.giftDay || {})[id] === g.day ? 'วันนี้ทำไปแล้ว พรุ่งนี้ทำใหม่ได้' : (v.materials?.[m.mat] || 0) < 2 ? m.word + 'ไม่พอ (ต้อง 2)' : '' } }
  function make(g, id) { const a = makeAction(g, id); if (!a || a.reason) return ''; g.village.materials[MAKE[id].mat] -= 2; daily(g, id, g.day); return found(g, id) }
  Object.assign(api, { MAKE, makeAction, make });
  if (typeof placeActions === 'function' && typeof runPlaceAction === 'function' && !root.__bondMake) { root.__bondMake = true;
    const base = placeActions, run = runPlaceAction;
    placeActions = function () { const l = base.apply(this, arguments); try { for (const id in MAKE) { const a = makeAction(s, id); if (a) l.push(a) } } catch (e) { } return l };
    runPlaceAction = async function (id) { if (!MAKE[id]) return run.apply(this, arguments); const a = makeAction(s, id), n = make(s, id); if (n) { save(); try { render() } catch (e) { } } try { root.Toast?.show(n ? '🎁 ได้' + n + ' · เก็บไว้ให้คนที่ชอบ' : a?.reason || '') } catch (e) { } } }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
