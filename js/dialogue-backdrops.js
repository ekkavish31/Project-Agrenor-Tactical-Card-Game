/* v98.1027 · Authored dialogue locations. Scene/event/service IDs, never speaker names or guessed keywords.
   NPC quest talks use the NPC's actual scheduled place. Ordinary NPC/battle bubbles keep their live map.
   This is presentation only: no quest, schedule, geography or save changes. */
(function (root) {
  'use strict';
  const painted = id => 'assets/scenes/dialogue/' + id + '.webp';
  const IMG = {
    home: 'assets/home.webp', square: 'assets/market.webp', forge: 'assets/forge.webp', workshop: 'assets/workshop.webp',
    house: 'assets/new-game-prologue/images/hero-house.webp', inn: 'assets/generated-village/inn.webp',
    guild: 'assets/generated-village/guild.webp', healer: 'assets/generated-village/healer.webp', temple: 'assets/generated-village/temple.webp',
    farm: 'assets/generated-village/farm.webp', door: 'assets/generated-village/door.webp', camp: 'assets/camp.webp',
    road: 'assets/new-game-prologue/images/road-to-fernvale.webp', forest: 'assets/scenes/area-forest.webp', mine: 'assets/scenes/area-mine.webp', ruins: 'assets/scenes/area-ruins.webp',
    snow: 'assets/scenes/area-frost.webp', coast: 'assets/scenes/area-coast.webp', swamp: 'assets/scenes/area-swamp.webp', quarry: 'assets/scenes/area-quarry.webp'
  };
  for (const id of 'northgate haven brookmere refugee-camp royal-office deep-mine market-alley teahouse-yard forest-camp royal-library moon-shrine pilgrim-room wheat-field granary war-clinic supply-warehouse forest-stream village-gate vineyard volcanic-crater hot-spring mage-hall museum holding-room army-camp mine-tool-yard deep-mine-inner cathedral'.split(' ')) IMG[id] = painted(id);
  for (const id of ['lakenhold', 'willowshore', 'deepcairn', 'thornwatch', 'vinehollow']) IMG[id] = painted(id);
  /* v98.1739 · eight places of their own (the user's pictures) · in Fernvale the place where the talk began decides: the same quest can be accepted and returned at different places · nets3: she holds a net without a single hole, so not the yard with the torn one */
  for (const name of ['fernvale-elder','fernvale-fisher','fernvale-square','brookmere-apiary','brookmere-seed-cart','willowshore-old-pier','willowshore-fish-stall','willowshore-net-yard']) IMG[name] = painted(name);
  const SIDE = {
    bees0:'brookmere-apiary', bees2:'brookmere-apiary', seeds0:'brookmere-seed-cart',
    letters1:'willowshore-fish-stall', nets0:'willowshore-net-yard', nets3:'willowshore-fish-stall',
    light1:'willowshore-old-pier',
    divers0:'lake-gate', divers1:'lake-wharf', divers2:'lake-gate',
    fort0:'wall', front0:'garrison', front1:'wall', fort3:'wall', run0:'garrison', run3:'garrison', warm0:'crystal', warm2:'crystal',
    ore0:'mine-mouth', ore2:'mine-mouth', cart0:'mine-yard', cart1:'mine-yard',
    winch0:'winch-day', winch1:'bridge', winch2:'winch-night',
    red0:'saw', red3:'saw', redNew:'saw', red2:'red-cloth', redOld:'red-cloth',
    raft0:'raft', raft2:'raft', names0:'warden', names4:'warden'
  };
  function sideLocation(step, spokenAt) {
    if (step.villager && spokenAt && (Object.hasOwn(PLACES, spokenAt) || /^npc\d+$/.test(spokenAt))) return village(spokenAt);
    return SIDE[step.id] || step.location || (step.inn ? 'inn' : step.place === 'mouth' ? 'deep-mine' : undefined);
  }
  const TOWNS = { fernvale: 'fernvale-square', home: 'fernvale-square', lakenhold: 'lakenhold', willowshore: 'willowshore', deepcairn: 'deepcairn', thornwatch: 'thornwatch', vinehollow: 'vinehollow', northgate: 'northgate', haven: 'haven', brookmere: 'brookmere', nirasa: 'haven', nolasa: 'road', palasa: 'granary', nulasa: 'snow', talmir: 'village-gate', logham: 'forest-camp', raftham: 'forest-stream' };   /* v98.1318 · neighbours' capitals: nearest existing scenes until they have their own */
  const PLACES = { home: 'home', forge: 'forge', market: 'square', shop: 'shop', square: 'fernvale-square', npc10: 'fernvale-elder', npc6: 'fernvale-fisher', inn: 'inn', guild: 'guild', healer: 'healer', temple: 'temple', farm: 'farm', hildaFarm: 'farm', east: 'village-gate', west: 'village-gate', gate: 'village-gate', training: 'training',
    npc0: 'may', npc1: 'tom', npc2: 'lin', npc3: 'ken', npc4: 'berg', npc5: 'mira', npc7: 'shep',
    npc8: 'ella', npc9: 'saf', npc11: 'gus', npc12: 'dork', npc13: 'hilda', npc14: 'bryn', npc15: 'kier' };
  for (const key of [...Object.values(SIDE), ...Object.values(PLACES)]) IMG[key] ||= painted(key);
  const INTRO = {
    breadHungry: 'square', breadDone: 'square', tomHint: 'square',   /* v98.1316 · the bread tutorial + Tom's hint happen at the market (their own bg = assets/market.webp) */
    opening: 'home', bookExit: 'house', bookFirst: 'house', elderMeet: 'square', goatsLook: 'square', goatsDone: 'square', homeWelcome: 'home',
    pumpkinDone: 'farm', seeds: 'farm', tomStall: 'square', stallDone: 'square', day2: 'home', guardTalk: 'village-gate',
    crystal: 'mine', gusLantern: 'forge', lanternsDone: 'workshop', craftDone: 'forge', hireDone: 'square', day3: 'square',
    soldOne: 'square', raid: 'fernvale-square', awaken: 'fernvale-square', plate: 'square', safTalk: 'healer', sibSwordIntro: 'forge',
    sibSwordDone: 'forge', sigLight: 'guild', potionsDone: 'healer', kierHurt: 'forest-stream', kierAdmitted: 'healer', homeKier: 'square',
    departure: 'forest', camp: 'camp', guildFirst: 'guild', home: 'house', finale: 'home', contest: 'fernvale-square', farmGift: 'house', farmReady: 'farm'
  };
  const EVENTS = {
    gravenPartner: 'supply-warehouse', gravenCart: 'road', supplyLedger: 'royal-office', gusOrders: null, darrenArmor: 'deep-mine', jobWatch: 'deep-mine', jobHunt: 'forest-camp', jobMagus: 'royal-library', jobWarden: 'refugee-camp', jobEye: 'northgate',
    lightNews: 'forest-camp', shadowTrail: 'forest-camp', rangersMeet: 'forest-camp', northAsk: 'snow', n9Ask: 'royal-library', n9Mine: 'mine-tool-yard', n9Shrine: 'moon-shrine', n9Swamp: null,   /* v98.1465 · Phase D (null = the town's own backdrop) */
    nirasaLedger: 'haven', nolasaVote: 'road', palasaTable: 'granary', nulasaThaw: 'snow',   /* v98.1336 */
    firstRumor: 'inn', brookHarvest: 'wheat-field', brookBees: 'wheat-field', nirtalToll: 'haven', noluthCaravan: 'road', urathalGrain: 'granary', mirnulPapers: 'northgate', texiaLetter: 'inn',   /* v98.1318 */
    knightWatch: 'deep-mine', prisonerLedger: 'holding-room',   /* v98.1316 · the night watch at the mine mouth · the prisoners' list in a guard room */
    fugitive: 'market-alley', callup: null, firstSick: 'teahouse-yard', mayaBroker: 'market-alley', corvinInvite: 'royal-office',
    convoy: 'northgate', moonRite: 'moon-shrine', scent: 'forest-camp', armor: null, sickRefugee: 'refugee-camp',
    languageLeaf: 'royal-library', gouge: null, boudilList: 'mine-tool-yard', lightPass: 'forest-camp', sigrid: null,
    bram: null, kier: null, luna: null, armySupply: 'supply-warehouse', caravanEscort: null,
    gravenWar: 'supply-warehouse', farmLabor: 'wheat-field', refugeeShelter: 'square', granaryAsk: 'granary',
    leafBeetle: 'wheat-field', pilgrimTwo: 'inn', northPriest: 'holding-room', godAnswers: null,
    manMadeGod: 'army-camp', dragonTale: null, dragonAsh: null, dragonOmen: null,
    dragonName: 'royal-library', dragonWell: 'forest-camp'
  };
  const SERVICES = {
    barge: 'haven', caravan: 'road', granary: 'granary',   /* v98.1318 */
    collar: 'forest-camp', collarTalk: 'forest-camp', feed: 'forest-camp', circuit: 'museum', trail: 'forest', front: 'northgate',   /* v98.1316 · the collar scenes at a campfire · Odette's circuit study at the museum · Mip's trail in the wild · the front from the Mirnul wall */
    news: null, camp: 'refugee-camp', ruin: 'ruins', epilogue: null, dragon: 'volcanic-crater', finale: 'deep-mine',
    pit: 'deep-mine', faith: 'pilgrim-room', clinic: 'war-clinic', army: 'supply-warehouse',
    ferry: null, bounty: 'guild', tower: 'mage-hall', museum: 'museum', blessing: 'cathedral',
    mine: 'mine', guide: 'forest-camp', tales: 'forest-camp', spring: 'hot-spring', rumor: 'inn', inn: 'inn', hall: 'royal-office'
  };
  const BIOMES = { forest: 'forest', snow: 'snow', frost: 'snow', sand: 'coast', coast: 'coast', swamp: 'swamp', hills: 'quarry', stone: 'quarry', ruins: 'ruins', mine: 'mine', volcano: 'volcanic-crater', grass: 'road' };
  function village(place) { return PLACES[place] || (/^npc\d+$/.test(place || '') ? 'door' : 'square'); }
  function resolve(context = {}) {
    const { town, place, event, service, location, biome } = context;
    // Multi-town events keep the real host map. Their prose sometimes names a different settlement's landmark.
    const localEvent = event === 'luna' && town === 'lakenhold' ? 'royal-library' :
      event === 'godAnswers' ? (town === 'vinehollow' ? 'vineyard' : 'moon-shrine') :
      event === 'dragonAsh' && town === 'vinehollow' ? 'vineyard' : null;
    const key = location || localEvent || (event && EVENTS[event]) || (service && SERVICES[String(service).replace(/^st:/, '')]) ||
      (place && village(place)) || TOWNS[town] || BIOMES[biome];
    return key && IMG[key] ? { key, src: IMG[key], town: town || null } : null;
  }
  function intro(id, scene, place) {
    if (!scene) return scene;
    const key = place ? village(place) : INTRO[id];
    return key && IMG[key] ? { ...scene, art: null, bg: IMG[key], dialogueLocation: { map: 'fernvale', place: place || key, scene: id } } : scene;
  }
  root.DialogueBackdrops = { IMG, TOWNS, PLACES, INTRO, EVENTS, SERVICES, resolve, intro, village, sideLocation };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.DialogueBackdrops;
})(typeof window !== 'undefined' ? window : globalThis);
