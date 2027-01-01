/* Fernvale courtyard · docs/DIALOGUE-ART-STANDARD-TH.md
   Static house, sky, masonry and earth. Each articulated piece is a separate
   RGBA cell. Rigid occluders sit between depths. Laundry stays in LivingDialogue. */
(function(root){
'use strict';
const rects={
  "shade-3":[3,3,620,504],
  "rope":[629,3,872,497],
  "vines-2":[1507,3,189,470],
  "shade-4":[3,513,620,362],
  "shade-1":[629,513,620,328],
  "vines-4":[1255,513,134,328],
  "shade-2":[3,881,620,292],
  "bough-5":[629,881,193,290],
  "bough-2":[828,881,358,244],
  "grasses-6":[1192,881,254,244],
  "grasses-4":[1452,881,243,227],
  "vines-1":[1701,881,268,226],
  "flowers-4":[3,1179,193,225],
  "flowers-1":[202,1179,233,224],
  "vines-3":[441,1179,102,219],
  "flowers-5":[549,1179,203,208],
  "canopy-4":[758,1179,355,207],
  "jar":[1119,1179,191,205],
  "flowers-6":[1316,1179,186,203],
  "canopy-3":[1508,1179,250,203],
  "flowers-2":[1764,1179,184,200],
  "barrel":[3,1410,264,196],
  "canopy-2":[273,1410,409,193],
  "flowers-3":[688,1410,186,187],
  "bough-1":[880,1410,365,167],
  "sun-3":[1251,1410,433,164],
  "canopy-1":[1690,1410,308,163],
  "sun-2":[3,1612,417,160],
  "bough-4":[426,1612,125,156],
  "grasses-3":[557,1612,219,156],
  "sun-1":[782,1612,413,153],
  "bough-6":[1201,1612,127,138],
  "stone-left":[1334,1612,240,132],
  "stone-right":[1580,1612,316,132],
  "grasses-1":[3,1778,193,129],
  "grasses-2":[202,1778,170,128],
  "bough-3":[378,1778,146,121],
  "bucket":[530,1778,95,104],
  "grasses-5":[631,1778,113,83]
};
const scene={width:1168,height:657,layers:[
  {"group":"sun","asset":"sun-1","x":85,"y":436,"w":413,"h":153,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.86,"flip":false,"phase":1},
  {"group":"sun","asset":"sun-2","x":389,"y":443,"w":417,"h":160,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.86,"flip":false,"phase":2},
  {"group":"sun","asset":"sun-3","x":695,"y":447,"w":433,"h":164,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.86,"flip":false,"phase":3},
  {"group":"sun","asset":"shade-2","x":451,"y":444,"w":390,"h":57,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.19,"flip":true,"link":2,"phase":4},
  {"group":"sun","asset":"shade-3","x":119,"y":482,"w":322,"h":80,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.2,"flip":false,"link":3,"phase":5},
  {"group":"sun","asset":"shade-1","x":727,"y":456,"w":385,"h":88,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.16,"flip":true,"link":1,"phase":6},
  {"group":"sun","asset":"shade-4","x":652,"y":449,"w":326,"h":68,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.15,"flip":false,"link":4,"phase":7},
  {"group":"sun","asset":"shade-3","x":1152,"y":520,"w":396,"h":83,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.13,"flip":true,"link":3,"phase":8},
  {"group":"sun","asset":"shade-4","x":-76,"y":546,"w":425,"h":110,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.13,"flip":false,"link":4,"phase":9},
  {"group":"sun","asset":"shade-2","x":832,"y":570,"w":384,"h":70,"px":0,"py":0,"amp":0,"tilt":0,"alpha":0.1,"flip":true,"link":2,"phase":10},
  {"group":"forest","asset":"bough-3","x":215,"y":177,"w":55,"h":45.4,"px":0.5,"py":0.97,"amp":1.12,"tilt":0,"alpha":0.52,"flip":false,"phase":11},
  {"group":"forest","asset":"bough-1","x":259,"y":168,"w":48,"h":21.9,"px":0.5,"py":0.97,"amp":1.4,"tilt":2,"alpha":0.48,"flip":false,"phase":12},
  {"group":"forest","asset":"bough-3","x":352,"y":145,"w":58,"h":47.9,"px":0.5,"py":0.97,"amp":1.18,"tilt":3,"alpha":0.42,"flip":false,"phase":13},
  {"group":"forest","asset":"bough-3","x":411,"y":128,"w":62,"h":51.2,"px":0.5,"py":0.97,"amp":1.01,"tilt":2,"alpha":0.44,"flip":true,"phase":14},
  {"group":"forest","asset":"bough-1","x":184,"y":183,"w":105,"h":48,"px":0.5,"py":0.97,"amp":1.1,"tilt":1,"alpha":0.64,"flip":false,"phase":15},
  {"group":"forest","asset":"bough-3","x":303,"y":192,"w":53,"h":43.8,"px":0.5,"py":0.97,"amp":1.25,"tilt":-2,"alpha":0.42,"flip":false,"phase":16},
  {"group":"forest","asset":"bough-2","x":502,"y":139,"w":122,"h":83.2,"px":0.5,"py":0.97,"amp":1.28,"tilt":4,"alpha":0.68,"flip":false,"phase":17},
  {"group":"forest","asset":"bough-1","x":484,"y":172,"w":155,"h":70.8,"px":0.5,"py":0.97,"amp":1.22,"tilt":-3,"alpha":0.74,"flip":false,"phase":18},
  {"group":"forest","asset":"bough-2","x":390,"y":193,"w":137,"h":93.4,"px":0.5,"py":0.97,"amp":1.41,"tilt":0,"alpha":0.7,"flip":false,"phase":19},
  {"group":"forest","asset":"bough-1","x":354,"y":209,"w":135,"h":61.7,"px":0.5,"py":0.97,"amp":1.4,"tilt":-3,"alpha":0.55,"flip":false,"phase":20},
  {"group":"forest","asset":"bough-1","x":517,"y":210,"w":103,"h":47,"px":0.5,"py":0.97,"amp":1.6,"tilt":-9,"alpha":0.66,"flip":false,"phase":21},
  {"group":"forest","asset":"bough-1","x":147,"y":261,"w":102,"h":46.6,"px":0.5,"py":0.97,"amp":1.4,"tilt":-5,"alpha":0.77,"flip":false,"phase":22},
  {"group":"forest","asset":"bough-2","x":283,"y":296,"w":113,"h":77,"px":0.5,"py":0.97,"amp":1.24,"tilt":0,"alpha":0.61,"flip":true,"phase":23},
  {"group":"forest","asset":"bough-2","x":461,"y":307,"w":127,"h":86.6,"px":0.5,"py":0.97,"amp":1.45,"tilt":0,"alpha":0.57,"flip":false,"phase":24},
  {"group":"forest","asset":"bough-1","x":511,"y":337,"w":126,"h":57.5,"px":0.5,"py":0.97,"amp":1.75,"tilt":0,"alpha":0.65,"flip":false,"phase":25},
  {"group":"forest","asset":"bough-2","x":43,"y":361,"w":66,"h":45,"px":0.5,"py":0.97,"amp":1.68,"tilt":0,"alpha":1,"flip":true,"phase":26},
  {"group":"forest","asset":"bough-1","x":45,"y":300,"w":48,"h":21.9,"px":0.5,"py":0.97,"amp":2.3,"tilt":0,"alpha":0.9,"flip":false,"phase":27},
  {"group":"forest","asset":"bough-2","x":166,"y":360,"w":152,"h":103.6,"px":0.5,"py":0.97,"amp":1.34,"tilt":0,"alpha":0.99,"flip":false,"phase":28},
  {"group":"forest","asset":"bough-1","x":228,"y":368,"w":138,"h":63,"px":0.5,"py":0.97,"amp":1.65,"tilt":-8,"alpha":0.81,"flip":false,"phase":29},
  {"group":"forest","asset":"bough-2","x":337,"y":369,"w":139,"h":94.8,"px":0.5,"py":0.97,"amp":1.45,"tilt":0,"alpha":0.73,"flip":false,"phase":30},
  {"group":"forest","asset":"bough-1","x":428,"y":362,"w":122,"h":55.7,"px":0.5,"py":0.97,"amp":1.72,"tilt":0,"alpha":0.72,"flip":false,"phase":31},
  {"group":"mask","asset":"rope","x":0,"y":70,"w":612,"h":349,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":32},
  {"group":"bush","asset":"bough-5","x":638,"y":371,"w":82,"h":123.1,"px":0.51,"py":0.97,"amp":2.85,"tilt":-13,"alpha":1,"flip":false,"phase":33},
  {"group":"bush","asset":"bough-6","x":623,"y":366,"w":54,"h":58.8,"px":0.14,"py":0.97,"amp":3.48,"tilt":-10,"alpha":1,"flip":false,"phase":34},
  {"group":"bush","asset":"bough-4","x":644,"y":362,"w":53,"h":66.2,"px":0.81,"py":0.97,"amp":3.85,"tilt":-4,"alpha":1,"flip":false,"phase":35},
  {"group":"bush","asset":"bough-5","x":665,"y":397,"w":46,"h":69.1,"px":0.51,"py":0.97,"amp":3.7,"tilt":-1,"alpha":1,"flip":false,"phase":36},
  {"group":"bush","asset":"bough-6","x":657,"y":389,"w":36,"h":39.2,"px":0.14,"py":0.97,"amp":4.2,"tilt":-8,"alpha":1,"flip":false,"phase":37},
  {"group":"bush","asset":"bough-4","x":635,"y":354,"w":44,"h":55,"px":0.81,"py":0.97,"amp":3.6,"tilt":-12,"alpha":1,"flip":false,"phase":38},
  {"group":"bush","asset":"bough-5","x":1156,"y":414,"w":64,"h":96.1,"px":0.51,"py":0.97,"amp":3.25,"tilt":3,"alpha":1,"flip":false,"phase":39},
  {"group":"bush","asset":"bough-4","x":1147,"y":413,"w":41,"h":51.2,"px":0.81,"py":0.97,"amp":4,"tilt":6,"alpha":1,"flip":false,"phase":40},
  {"group":"bush","asset":"bough-6","x":1152,"y":400,"w":47,"h":51.2,"px":0.14,"py":0.97,"amp":3.45,"tilt":-10,"alpha":1,"flip":false,"phase":41},
  {"group":"mask","asset":"bucket","x":642,"y":372,"w":67,"h":73,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":42},
  {"group":"mask","asset":"jar","x":1034,"y":313,"w":134,"h":144,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":43},
  {"group":"dust","asset":"pollen","x":122,"y":141,"w":1,"h":1,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":11},
  {"group":"dust","asset":"pollen","x":152,"y":152,"w":0.86,"h":0.86,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":12},
  {"group":"dust","asset":"pollen","x":263,"y":166,"w":1.1,"h":1.1,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":13},
  {"group":"dust","asset":"pollen","x":355,"y":161,"w":1,"h":1,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":14},
  {"group":"dust","asset":"pollen","x":395,"y":177,"w":0.8,"h":0.8,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":15},
  {"group":"dust","asset":"pollen","x":437,"y":142,"w":1.15,"h":1.15,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":16},
  {"group":"dust","asset":"pollen","x":475,"y":165,"w":0.84,"h":0.84,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":17},
  {"group":"dust","asset":"pollen","x":342,"y":131,"w":0.86,"h":0.86,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":18},
  {"group":"dust","asset":"pollen","x":217,"y":139,"w":0.9,"h":0.9,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":19},
  {"group":"dust","asset":"pollen","x":172,"y":355,"w":1.36,"h":1.36,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":20},
  {"group":"dust","asset":"pollen","x":316,"y":349,"w":1.22,"h":1.22,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":21},
  {"group":"dust","asset":"pollen","x":423,"y":325,"w":1.24,"h":1.24,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":22},
  {"group":"dust","asset":"pollen","x":491,"y":306,"w":1.08,"h":1.08,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":23},
  {"group":"dust","asset":"pollen","x":211,"y":327,"w":1.14,"h":1.14,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":24},
  {"group":"grass","asset":"grasses-6","x":229,"y":428,"w":62,"h":59.5,"px":0.458,"py":0.976,"amp":3,"tilt":-8,"alpha":1,"flip":false,"phase":31},
  {"group":"grass","asset":"grasses-4","x":298,"y":425,"w":68,"h":63.6,"px":0.45,"py":0.976,"amp":4,"tilt":5,"alpha":1,"flip":true,"phase":32},
  {"group":"grass","asset":"grasses-6","x":341,"y":426,"w":55,"h":52.8,"px":0.458,"py":0.976,"amp":4,"tilt":-8,"alpha":1,"flip":false,"phase":33},
  {"group":"grass","asset":"grasses-3","x":399,"y":416,"w":80,"h":56.8,"px":0.435,"py":0.976,"amp":5,"tilt":2,"alpha":1,"flip":false,"phase":34},
  {"group":"grass","asset":"grasses-6","x":452,"y":413,"w":69,"h":66.2,"px":0.458,"py":0.976,"amp":3,"tilt":7,"alpha":1,"flip":true,"phase":35},
  {"group":"grass","asset":"grasses-4","x":520,"y":412,"w":76,"h":71.1,"px":0.45,"py":0.976,"amp":3,"tilt":6,"alpha":1,"flip":true,"phase":36},
  {"group":"grass","asset":"grasses-3","x":488,"y":407,"w":48,"h":34.1,"px":0.435,"py":0.976,"amp":4,"tilt":-6,"alpha":1,"flip":false,"phase":37},
  {"group":"grass","asset":"grasses-6","x":549,"y":407,"w":56,"h":53.8,"px":0.458,"py":0.976,"amp":3,"tilt":0,"alpha":1,"flip":false,"phase":38},
  {"group":"bloom","asset":"flowers-2","x":518,"y":402,"w":78,"h":84.9,"px":0.485,"py":0.976,"amp":5,"tilt":-8,"alpha":1,"flip":false,"phase":39},
  {"group":"bloom","asset":"flowers-3","x":450,"y":411,"w":79,"h":79.5,"px":0.485,"py":0.976,"amp":4,"tilt":-4,"alpha":1,"flip":false,"phase":40},
  {"group":"bloom","asset":"flowers-2","x":369,"y":425,"w":72,"h":78.3,"px":0.485,"py":0.976,"amp":5.6,"tilt":4,"alpha":1,"flip":false,"phase":41},
  {"group":"bloom","asset":"flowers-1","x":262,"y":428,"w":99,"h":95.2,"px":0.51,"py":0.976,"amp":3.3,"tilt":-7,"alpha":1,"flip":false,"phase":42},
  {"group":"bloom","asset":"flowers-1","x":305,"y":420,"w":48,"h":46.1,"px":0.51,"py":0.976,"amp":4,"tilt":8,"alpha":1,"flip":true,"phase":43},
  {"group":"bloom","asset":"flowers-5","x":424,"y":414,"w":50,"h":51.3,"px":0.46,"py":0.976,"amp":4,"tilt":6,"alpha":1,"flip":true,"phase":44},
  {"group":"bloom","asset":"flowers-3","x":484,"y":399,"w":41,"h":41.3,"px":0.485,"py":0.976,"amp":6,"tilt":-10,"alpha":1,"flip":true,"phase":45},
  {"group":"grass","asset":"grasses-3","x":217,"y":432,"w":50,"h":35.5,"px":0.435,"py":0.976,"amp":5,"tilt":-8,"alpha":1,"flip":false,"phase":46},
  {"group":"grass","asset":"grasses-1","x":233,"y":433,"w":39,"h":26.2,"px":0.29,"py":0.976,"amp":8,"tilt":0,"alpha":1,"flip":true,"phase":47},
  {"group":"grass","asset":"grasses-4","x":281,"y":430,"w":43,"h":40.2,"px":0.45,"py":0.976,"amp":5,"tilt":6,"alpha":1,"flip":false,"phase":48},
  {"group":"grass","asset":"grasses-1","x":316,"y":428,"w":32,"h":21.5,"px":0.29,"py":0.976,"amp":8,"tilt":-6,"alpha":1,"flip":false,"phase":49},
  {"group":"grass","asset":"grasses-4","x":355,"y":424,"w":45,"h":42.1,"px":0.45,"py":0.976,"amp":4,"tilt":-6,"alpha":1,"flip":false,"phase":50},
  {"group":"grass","asset":"grasses-3","x":386,"y":426,"w":38,"h":27,"px":0.435,"py":0.976,"amp":6,"tilt":9,"alpha":1,"flip":true,"phase":51},
  {"group":"grass","asset":"grasses-1","x":405,"y":427,"w":35,"h":23.5,"px":0.29,"py":0.976,"amp":6,"tilt":4,"alpha":1,"flip":false,"phase":52},
  {"group":"grass","asset":"grasses-5","x":449,"y":420,"w":31,"h":22.8,"px":0.25,"py":0.976,"amp":6,"tilt":-10,"alpha":1,"flip":false,"phase":53},
  {"group":"grass","asset":"grasses-3","x":505,"y":412,"w":44,"h":31.3,"px":0.435,"py":0.976,"amp":4,"tilt":6,"alpha":1,"flip":false,"phase":54},
  {"group":"grass","asset":"grasses-1","x":521,"y":419,"w":35,"h":23.5,"px":0.29,"py":0.976,"amp":7,"tilt":10,"alpha":1,"flip":true,"phase":55},
  {"group":"mask","asset":"barrel","x":534,"y":336,"w":132,"h":98,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":56},
  {"group":"grass","asset":"grasses-3","x":124,"y":457,"w":59,"h":41.9,"px":0.435,"py":0.976,"amp":5,"tilt":0,"alpha":1,"flip":false,"phase":57},
  {"group":"grass","asset":"grasses-1","x":109,"y":448,"w":54,"h":36.2,"px":0.29,"py":0.976,"amp":7,"tilt":-6,"alpha":1,"flip":true,"phase":58},
  {"group":"grass","asset":"grasses-5","x":145,"y":449,"w":39,"h":28.7,"px":0.25,"py":0.976,"amp":6,"tilt":9,"alpha":1,"flip":false,"phase":59},
  {"group":"grass","asset":"grasses-2","x":176,"y":442,"w":42,"h":31.5,"px":0.3,"py":0.976,"amp":7,"tilt":3,"alpha":1,"flip":false,"phase":60},
  {"group":"grass","asset":"grasses-1","x":191,"y":443,"w":28,"h":18.8,"px":0.29,"py":0.976,"amp":5,"tilt":2,"alpha":1,"flip":true,"phase":61},
  {"group":"grass","asset":"grasses-6","x":147,"y":463,"w":39,"h":37.4,"px":0.458,"py":0.976,"amp":4,"tilt":-3,"alpha":1,"flip":false,"phase":62},
  {"group":"grass","asset":"grasses-1","x":161,"y":464,"w":36,"h":24.1,"px":0.29,"py":0.976,"amp":9,"tilt":-5,"alpha":1,"flip":false,"phase":63},
  {"group":"grass","asset":"grasses-2","x":578,"y":428,"w":28,"h":21,"px":0.3,"py":0.976,"amp":7,"tilt":-4,"alpha":1,"flip":true,"phase":64},
  {"group":"grass","asset":"grasses-3","x":628,"y":427,"w":29,"h":20.6,"px":0.435,"py":0.976,"amp":6,"tilt":4,"alpha":1,"flip":false,"phase":65},
  {"group":"grass","asset":"grasses-1","x":660,"y":441,"w":24,"h":16.1,"px":0.29,"py":0.976,"amp":7,"tilt":9,"alpha":1,"flip":false,"phase":66},
  {"group":"grass","asset":"grasses-1","x":730,"y":430,"w":27,"h":18.1,"px":0.29,"py":0.976,"amp":8,"tilt":5,"alpha":1,"flip":true,"phase":67},
  {"group":"grass","asset":"grasses-3","x":808,"y":434,"w":23,"h":16.3,"px":0.435,"py":0.976,"amp":6,"tilt":5,"alpha":1,"flip":false,"phase":68},
  {"group":"grass","asset":"grasses-1","x":956,"y":452,"w":34,"h":22.8,"px":0.29,"py":0.976,"amp":6,"tilt":-7,"alpha":1,"flip":false,"phase":69},
  {"group":"grass","asset":"grasses-3","x":1001,"y":455,"w":43,"h":30.5,"px":0.435,"py":0.976,"amp":4,"tilt":0,"alpha":1,"flip":true,"phase":70},
  {"group":"grass","asset":"grasses-5","x":1030,"y":456,"w":48,"h":35.3,"px":0.25,"py":0.976,"amp":6,"tilt":-5,"alpha":1,"flip":true,"phase":71},
  {"group":"grass","asset":"grasses-1","x":1050,"y":452,"w":36,"h":24.1,"px":0.29,"py":0.976,"amp":7,"tilt":7,"alpha":1,"flip":false,"phase":72},
  {"group":"grass","asset":"grasses-2","x":1092,"y":457,"w":41,"h":30.8,"px":0.3,"py":0.976,"amp":8,"tilt":1,"alpha":1,"flip":false,"phase":73},
  {"group":"grass","asset":"grasses-3","x":1149,"y":457,"w":58,"h":41.2,"px":0.435,"py":0.976,"amp":5,"tilt":5,"alpha":1,"flip":true,"phase":74},
  {"group":"grass","asset":"grasses-1","x":1113,"y":465,"w":48,"h":32.2,"px":0.29,"py":0.976,"amp":7,"tilt":6,"alpha":1,"flip":false,"phase":75},
  {"group":"bloom","asset":"flowers-5","x":147,"y":448,"w":41,"h":42.1,"px":0.46,"py":0.976,"amp":5,"tilt":-9,"alpha":1,"flip":false,"phase":76},
  {"group":"bloom","asset":"flowers-6","x":1131,"y":451,"w":34,"h":37.2,"px":0.212,"py":0.976,"amp":5,"tilt":7,"alpha":1,"flip":true,"phase":77},
  {"group":"leaves","asset":"canopy-2","x":126,"y":59,"w":174,"h":82,"px":0.01,"py":0.046,"amp":2.9,"tilt":-12,"alpha":1,"flip":false,"phase":78},
  {"group":"leaves","asset":"canopy-3","x":140,"y":54,"w":106,"h":86.2,"px":0.01,"py":0.019,"amp":4,"tilt":2,"alpha":1,"flip":false,"phase":79},
  {"group":"leaves","asset":"canopy-4","x":223,"y":23,"w":125,"h":73,"px":0.01,"py":0.022,"amp":3,"tilt":-4,"alpha":1,"flip":false,"phase":80},
  {"group":"leaves","asset":"canopy-1","x":228,"y":22,"w":131,"h":69.2,"px":0.029,"py":0.08,"amp":3.4,"tilt":-16,"alpha":1,"flip":false,"phase":81},
  {"group":"leaves","asset":"canopy-2","x":353,"y":21,"w":166,"h":78.3,"px":0.01,"py":0.046,"amp":3.2,"tilt":3,"alpha":1,"flip":false,"phase":82},
  {"group":"leaves","asset":"canopy-4","x":450,"y":19,"w":151,"h":88.2,"px":0.01,"py":0.022,"amp":2.9,"tilt":-5,"alpha":1,"flip":false,"phase":83},
  {"group":"leaves","asset":"canopy-1","x":519,"y":23,"w":128,"h":67.7,"px":0.029,"py":0.08,"amp":3.6,"tilt":5,"alpha":1,"flip":true,"phase":84},
  {"group":"leaves","asset":"canopy-3","x":406,"y":24,"w":98,"h":79.7,"px":0.01,"py":0.019,"amp":4,"tilt":8,"alpha":1,"flip":false,"phase":85},
  {"group":"leaves","asset":"canopy-1","x":153,"y":48,"w":92,"h":48.6,"px":0.029,"py":0.08,"amp":3.8,"tilt":5,"alpha":1,"flip":false,"phase":86},
  {"group":"leaves","asset":"canopy-3","x":113,"y":65,"w":61,"h":49.6,"px":0.01,"py":0.019,"amp":5,"tilt":8,"alpha":1,"flip":false,"phase":87},
  {"group":"ivy","asset":"vines-2","x":1106,"y":66,"w":104,"h":258.6,"px":0.797,"py":0.014,"amp":1.9,"tilt":-5,"alpha":1,"flip":false,"phase":88},
  {"group":"ivy","asset":"vines-2","x":1094,"y":124,"w":68,"h":169.1,"px":0.797,"py":0.014,"amp":2.6,"tilt":-4,"alpha":1,"flip":false,"phase":89},
  {"group":"ivy","asset":"vines-4","x":1117,"y":72,"w":57,"h":139.5,"px":0.77,"py":0.014,"amp":3.6,"tilt":-6,"alpha":1,"flip":false,"phase":90},
  {"group":"ivy","asset":"vines-1","x":1144,"y":32,"w":114,"h":96.2,"px":0.83,"py":0.014,"amp":1.8,"tilt":9,"alpha":1,"flip":false,"phase":91},
  {"group":"ivy","asset":"vines-1","x":1051,"y":45,"w":101,"h":85.3,"px":0.83,"py":0.014,"amp":2.6,"tilt":12,"alpha":1,"flip":false,"phase":92},
  {"group":"ivy","asset":"vines-3","x":1037,"y":66,"w":43,"h":92.3,"px":0.555,"py":0.014,"amp":4,"tilt":11,"alpha":1,"flip":false,"phase":93},
  {"group":"ivy","asset":"vines-3","x":1060,"y":53,"w":33,"h":70.8,"px":0.555,"py":0.014,"amp":4.6,"tilt":8,"alpha":1,"flip":false,"phase":94},
  {"group":"ivy","asset":"vines-1","x":1061,"y":40,"w":70,"h":59.1,"px":0.83,"py":0.014,"amp":2.2,"tilt":1,"alpha":1,"flip":true,"phase":95},
  {"group":"ivy","asset":"vines-4","x":1088,"y":75,"w":37,"h":90.6,"px":0.77,"py":0.014,"amp":3.9,"tilt":4,"alpha":1,"flip":false,"phase":96},
  {"group":"grass","asset":"grasses-6","x":14,"y":637,"w":108,"h":103.7,"px":0.458,"py":0.976,"amp":3.1,"tilt":-10,"alpha":1,"flip":false,"phase":97},
  {"group":"grass","asset":"grasses-4","x":110,"y":666,"w":103,"h":96.3,"px":0.45,"py":0.976,"amp":4.2,"tilt":9,"alpha":1,"flip":false,"phase":98},
  {"group":"grass","asset":"grasses-3","x":150,"y":674,"w":93,"h":66.1,"px":0.435,"py":0.976,"amp":5,"tilt":-10,"alpha":1,"flip":false,"phase":99},
  {"group":"grass","asset":"grasses-1","x":174,"y":655,"w":82,"h":55,"px":0.29,"py":0.976,"amp":6,"tilt":6,"alpha":1,"flip":false,"phase":100},
  {"group":"grass","asset":"grasses-6","x":1129,"y":637,"w":100,"h":96,"px":0.458,"py":0.976,"amp":3.7,"tilt":6,"alpha":1,"flip":true,"phase":101},
  {"group":"grass","asset":"grasses-4","x":1050,"y":669,"w":99,"h":92.6,"px":0.45,"py":0.976,"amp":4.3,"tilt":-7,"alpha":1,"flip":false,"phase":102},
  {"group":"grass","asset":"grasses-3","x":998,"y":668,"w":77,"h":54.7,"px":0.435,"py":0.976,"amp":5,"tilt":4,"alpha":1,"flip":false,"phase":103},
  {"group":"grass","asset":"grasses-1","x":958,"y":657,"w":72,"h":48.3,"px":0.29,"py":0.976,"amp":6,"tilt":5,"alpha":1,"flip":false,"phase":104},
  {"group":"bloom","asset":"flowers-4","x":65,"y":638,"w":82,"h":95.6,"px":0.73,"py":0.976,"amp":5,"tilt":10,"alpha":1,"flip":false,"phase":105},
  {"group":"bloom","asset":"flowers-6","x":83,"y":657,"w":79,"h":86.4,"px":0.212,"py":0.976,"amp":5.3,"tilt":-6,"alpha":1,"flip":false,"phase":106},
  {"group":"bloom","asset":"flowers-5","x":1096,"y":650,"w":86,"h":88.3,"px":0.46,"py":0.976,"amp":5.1,"tilt":-8,"alpha":1,"flip":true,"phase":107},
  {"group":"bloom","asset":"flowers-6","x":1037,"y":653,"w":79,"h":86.4,"px":0.212,"py":0.976,"amp":5.6,"tilt":4,"alpha":1,"flip":false,"phase":108},
  {"group":"grass","asset":"grasses-3","x":94,"y":656,"w":62,"h":44,"px":0.435,"py":0.976,"amp":5,"tilt":4,"alpha":1,"flip":false,"phase":109},
  {"group":"grass","asset":"grasses-1","x":119,"y":666,"w":66,"h":44.3,"px":0.29,"py":0.976,"amp":7,"tilt":4,"alpha":1,"flip":false,"phase":110},
  {"group":"grass","asset":"grasses-3","x":1111,"y":651,"w":80,"h":56.8,"px":0.435,"py":0.976,"amp":5,"tilt":4,"alpha":1,"flip":true,"phase":111},
  {"group":"grass","asset":"grasses-2","x":1016,"y":666,"w":72,"h":54.1,"px":0.3,"py":0.976,"amp":5,"tilt":-5,"alpha":1,"flip":false,"phase":112},
  {"group":"mask","asset":"stone-left","x":0,"y":591,"w":120,"h":66,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":113},
  {"group":"mask","asset":"stone-right","x":1010,"y":591,"w":158,"h":66,"px":0,"py":0,"amp":0,"tilt":0,"alpha":1,"flip":false,"phase":114}
]};
'use strict';
function Garden(scene,img,background){
 const {width,height,layers}=scene,rad=Math.PI/180;
 const {sin,cos}=Math;
 const plants=['grass','bloom'];
 const cache=Object.create(null);
 // Only pre-sized standalone RGBA pieces are animated. Nothing ever reads or displaces a background pixel.
 function texture(a){
  if(a.asset==='pollen')return;
  const key=a.asset+'-'+a.w+'-'+a.h;
  if(cache[key])return cache[key];
  const im=img[a.asset];
  if(!im)throw Error('Missing '+a.asset);

  const plant=['bloom','grass','ivy','leaves','bush'].includes(a.group);
  if(!plant && (a.group==='grain'||im.width<=a.w*1.9))return im;
  let c=document.createElement('canvas'); c.width=Math.ceil(a.w*2);c.height=Math.ceil(a.h*2);
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);
  if(plant){
    g.globalCompositeOperation='source-atop';
    let power={grass:.29,bloom:.20,ivy:.22,leaves:.16,bush:.25}[a.group],fade=g.createLinearGradient(0,0,0,c.height);
    let stops=(a.group==='leaves'||a.group==='ivy')?[.43,.70,1]:[.04,.45,1.65];
    stops.forEach((v,i)=>fade.addColorStop(i/2,'rgba(12,23,12,'+v*power+')'));g.fillStyle=fade;g.fillRect(0,0,c.width,c.height);
  }
  return cache[key]=c
 }
 const tex=layers.map(texture);
 // Reuse one transparent surface per water pose size. Add the weighted, premultiplied
 // frames here, never on the background, so the cascade does not pulse as poses blend.
 const waterFrames=new Map();
 function waterPose(a,clock){
   const key=a.frames[0];
   if(!waterFrames.has(key)){
     const c=document.createElement('canvas');
     c.width=img[key].width;c.height=img[key].height;
     waterFrames.set(key,c.getContext('2d'));
   }
   const g=waterFrames.get(key),c=g.canvas,k=Math.floor(clock),f=clock-k;
   g.clearRect(0,0,c.width,c.height);
   g.globalCompositeOperation='lighter';
   for(let i=0;i<2;i++){
     g.globalAlpha=i?f:1-f;
     g.drawImage(img[a.frames[(k+i)%a.frames.length]],0,0,c.width,c.height);
   }
   return c
 }
 function breeze(t,x){
   const u=t-.00165*x;
   const gust=.60+.24*sin(.95*u-.36)+.16*cos(1.67*u-.57);
   return gust*(.86*sin(2.06*u-.82)+.3*sin(3.88*u+.2))+.23*sin(.79*u+.26)
 }
 // Each receiver is an empty alpha buffer clipped to one physical surface.
 // Unite the branch silhouettes before applying opacity so overlaps never darken twice.
 const shadows=new Map();
 for(const plane of layers){
   if(!plane.cast)continue;
   const c=document.createElement('canvas');
   c.width=plane.w;c.height=plane.h;
   const branches=plane.cast.map(b=>{
     const leaf=layers.find(a=>a.group==='leaves'&&a.phase===b.source);
     if(!leaf||!img[b.asset])throw Error('Incomplete leaf projection');
     return {b,leaf};
   });
   shadows.set(plane,{g:c.getContext('2d'),branches});
 }
 function swing(a,t){
   const phase=3.8*a.phase+a.x*.021;
   return a.amp*(.89*breeze(t-.19,a.x)+.25*sin(2.94*t+phase)+.12*sin(t*4.7+phase))*(a.flip?-1:1);
 }
 function castShadow(ctx,plane,t){
   const {g,branches}=shadows.get(plane);
   g.clearRect(0,0,plane.w,plane.h);
   for(const {b,leaf} of branches){
     const wind=swing(leaf,t)*rad;
     g.save();
     g.translate(b.x,b.y);
     // Foreshorten the rotation as well as the silhouette on horizontal ground.
     g.scale(b.flip?-b.w:b.w,b.h);
     g.rotate((b.flip?-1:1)*(b.tilt*rad+wind));
     g.drawImage(img[b.asset],-.02,-.04,1,1);
     g.restore();
   }
   g.save();
   // Window light passes through the gaps between leaves. It cannot darken the floor.
   g.globalCompositeOperation=plane.daylight?'source-out':'destination-in';
   g.drawImage(img[plane.asset],0,0,plane.w,plane.h);
   g.restore();
   ctx.save();
   if(plane.daylight)ctx.globalCompositeOperation='screen';
   ctx.globalAlpha=plane.alpha*(plane.daylight ? .91+.065*sin(.62*t)+.025*sin(1.49*t):1);
   ctx.drawImage(g.canvas,plane.x,plane.y,plane.w,plane.h);
   ctx.restore();
 }
 function draw(ctx,t,options={}){
  const {solo,hidden,baseOnly}=options;
  const scale=ctx.canvas.width/width;
  ctx.setTransform(scale,0,0,scale,0,0);

  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
  const shade=(x,y,r,alpha)=>{
   ctx.save();ctx.translate(x,y);ctx.scale(r,r*.194);
   const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(37,23,9,'+alpha+')');g.addColorStop(1,'rgba(37,23,9,0)');
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  if(solo)ctx.clearRect(0,0,width,height);
  else ctx.drawImage(background,0,0,width,height);
  if(baseOnly){ctx.resetTransform();return}
  let inLake=false;
  for(let i=0;i<layers.length;i++){
   const a=layers[i],group=a.group;
   if(scene.shore){
     const wet=group==='water'||group==='current'||group==='landing';
     if(wet&&!inLake){
       ctx.save();ctx.beginPath();
       for(const [u,v] of scene.shore)ctx.lineTo(u,v);
       ctx.closePath();ctx.clip();
     }else if(!wet&&inLake)ctx.restore();
     inLake=wet;
   }
   if(solo?group!==solo:hidden?.has(group))continue;
   let {x,y,w,h,px,py,tilt,amp,flip,alpha}=a;
   let angle=tilt,phase=3.8*a.phase+x*.021;
   if(group==='cloud'){
     x+=22*sin(.115*t+phase)+5*sin(.2*t+.3*phase);
     y+=1.25*sin(.21*t+.1*phase);
   }
   if(group==='net'||group==='blind'||group==='towel'){
     // Only the loose hanging piece swings. Both ties stay on the crossbar.
     const net=group==='net',u=t-(net?.23:.11);
     const wind=.8*breeze(u,x)+.19*sin(u*(net?2.32:3.43)+phase);
     const fall=amp*wind*rad;
     ctx.save();ctx.globalAlpha=alpha;
     ctx.translate(x,y);ctx.rotate(angle*rad);
     ctx.transform(1,0,sin(fall),cos(fall),0,0);
     ctx.drawImage(tex[i],-px*w,-py*h,w,h);
     ctx.restore();continue;
   }
   if(group==='pans'){
     angle+=amp*(.77*breeze(.74*t-.11,x)+.27*sin(3.54*t+phase));
   }
   if(group==='millwheel'){
     // One axle for the rotor and its offset silhouette. The stream hides the lower paddles.
     ctx.save();
     ctx.beginPath();ctx.rect(0,0,width,a.waterline);ctx.clip();
     ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate((tilt+amp*t)*rad);
     ctx.drawImage(tex[i],-px*w,-py*h,w,h);
     ctx.restore();continue;
   }
   if(group==='boats'){
     // Each mooring samples the same two swells. The reflection turns about the waterline.
     const swell=1.74*t-.016*x, ripple=2.83*t-.032*x;
     const roll=amp*(.74*cos(swell)+.26*cos(ripple));
     x+=1.7*sin(swell-.6);y+=amp*(1.18*sin(swell)+.36*sin(ripple));
     angle+=a.reflection?-roll:roll;
     if(a.tether){
       // The line joins the moving gunwale to a fixed post, with slack above the water.
       const [u,v,postX,postY,sag,weight]=a.tether,r=angle*rad;
       const bx=x+u*w*cos(r)-v*h*sin(r),by=y+u*w*sin(r)+v*h*cos(r);
       ctx.save();ctx.beginPath();ctx.moveTo(bx,by);
       ctx.quadraticCurveTo((bx+postX)/2,(by+postY)/2+sag,postX,postY);
       ctx.lineWidth=weight;ctx.strokeStyle='#503928';ctx.stroke();
       ctx.lineWidth=weight*.58;ctx.strokeStyle='#c29159';ctx.stroke();ctx.restore();
     }
   }
   if(group==='gulls'){
     // Register the six painted wing poses at the breast. Hold the level wings between beats.
     const f=((t+a.offset)%a.period)/a.duration;
     if(f>=1)continue;
     const u=flip?1-f:f,arc=Math.PI*u,beat=(t+a.offset)*a.rate;
     const frames=[0,1,2,3,4,3,2,5];
     const gliding=beat%4.6>=3;
     const pose=gliding?2:frames[Math.floor(beat*8)%8];
     x+=u*a.span;
     y-=amp*sin(arc)+4*sin(arc*3)+(gliding?0:1.25*sin(beat*2*Math.PI));
     angle=(flip?-1:1)*(-6*cos(arc)+1.4*sin(4*arc));
     ctx.save();ctx.translate(x,y);ctx.rotate(angle*rad);ctx.scale(flip?-1:1,1);
     ctx.globalAlpha=alpha*Math.min(1,f*8,(1-f)*8);
     ctx.drawImage(img[a.frames[pose]],-px*w,-py*h,w,h);
     ctx.restore();continue;
   }
   if(group==='chime'){
     // A gentle sway above the checkpoint. Keep the clapper within the bell.
     const beat=t*2*Math.PI/6.8,drive=.5+.5*cos(beat*.25);
     const swing=(1.7+2.8*drive)*sin(beat)+.42*breeze(.26*t,x);
     angle+=swing;
     if(a.asset==='clapper'){
       // Occlude the upper rod with the bell's lip, in bell coordinates.
       ctx.save();ctx.translate(x,y);ctx.rotate(swing*rad);
       ctx.beginPath();ctx.moveTo(-57,102);ctx.bezierCurveTo(-44,81,44,81,57,102);
       ctx.lineTo(72,152);ctx.lineTo(-72,152);ctx.closePath();ctx.clip();
       ctx.translate(0,a.arm);ctx.rotate((2.2+3.4*drive)*sin(beat-1.15)*rad);
       ctx.drawImage(tex[i],-px*w,-py*h,w,h);ctx.restore();continue;
     }
   }
   if(group==='plume'||group==='spill'){
     const jet=group==='plume',clock=t*a.rate*.30+a.phase*.37;
     ctx.save();ctx.translate(x,y);ctx.scale(flip?-1:1,1);
     ctx.globalAlpha=alpha;
     ctx.drawImage(waterPose(a,clock),-px*w,-py*h,w,h);
     if(!jet){
       // Let a few soft highlights drift down each stream, from lip to basin.
       for(let j=0;j<3;j++){
         const u=(clock*.31+j/3)%1;
         ctx.globalAlpha=.34*sin(u*Math.PI);
         ctx.drawImage(img.wave,w*(.336*u-.051),h*(.184*u+.726*u*u),w*.13,2.7);
       }
     }
     ctx.restore();continue;
   }
   if(group==='ferry'||group==='landing'){
     const ferry=group==='ferry',swell=t*.46;
     ctx.save();
     if(ferry){
       // Keep the sloop behind the open doors and well beyond the stone posts.
       ctx.beginPath();ctx.rect(610,327,348,126);ctx.clip();
       x+=((t*.36+6.3)%17)*28;
     }else{
       // Ease into the berth once, then ride the swell until the conversation ends.
       const progress=Math.min(1,t/20);
       const u=progress*(1+progress*(1-progress));
       x-=u*199;y+=u*78;w*=1+.52*u;h*=1+.52*u;
     }
     y+=amp*(.44*sin(2.12*swell)+.19*sin(3.42*swell+.6));
     x+=amp*.85*sin(1.05*swell);
     angle=rad*(.48*sin(swell*1.53)+.16*sin(swell*3.12+.5));
     ctx.translate(x,y);
     // Broken reflection sampled only from the boat cutout.
     if(!solo){
       const depth=ferry?9:33;
       for(let j=0;j<depth;j+=1.6){
         const f=j/depth,v=(1-f*.89)*tex[i].height*.965;
         ctx.globalAlpha=(1-f)*(.24+.05*sin(j*4+swell*4));
         ctx.drawImage(tex[i],0,v,tex[i].width,tex[i].height*.038,
           -w*.5+2.5*sin(3*swell+1.84*j),j-1,w,1.65);
       }
     }
     ctx.rotate(angle);ctx.globalAlpha=alpha;
     ctx.drawImage(tex[i],-w*.5,-h*.971,w,h);
     for(let j=0;j<12;j++){
       const u=(swell*.51+j*.382)%1;
       ctx.globalAlpha=.44*sin(u*Math.PI);
       ctx.drawImage(ferry?img.wave:img.blueWave,(j*.078-.53+(ferry?-1:1)*.104*u)*w,4*u+sin(j*2.3)-3,w*.19,ferry?3:6);
     }
     ctx.restore();continue;
   }
   if(group==='current'){
     const f=(t/a.period+a.phase*.381966)%1;
     alpha*=sin(f*Math.PI)**2;
     x+=a.dx*(f-.5);y+=a.dy*(f-.5);
   }
   if(group==='hearth'||group==='flame'){
     // Dissolve adjacent paintings in light space. The iron guard is a separate foreground cutout.
     const frame=t*(group==='flame'?6:10)+.18*sin(3*t),step=Math.floor(frame),f=frame-step;
     const mix=(a.frame-step%12+12)%12;
     if(mix>1)continue;
     ctx.save();
     ctx.globalCompositeOperation='lighter';
     ctx.globalAlpha=alpha*(mix===0?1-f:f);
     ctx.drawImage(tex[i],x-w*px,y-h*py,w,h);
     ctx.restore();continue;
   }
   if(group==='firelight'){
     const pulse=.8+.09*sin(t*7.3)+.06*sin(t*13.1+.23)+.05*sin(t*5.1);
     alpha*=pulse;
     ctx.globalCompositeOperation='screen';
   }
   if(group==='palm')angle+=amp*(.83*breeze(t*.68,x)+.24*sin(2.1*t+phase));
   if(group==='pennant'||group==='valance'||group==='banner'||group==='drapes'){
     // The seam is pinned. The heavier panels lag behind the gust along the beam.
     const flag=group==='pennant',u=t-(flag?0:.24);
     const wind=.86*breeze(u,x)+.21*sin(u*(flag?4.6:2.5)+phase);
     const swing=amp*wind*rad;
     ctx.save();ctx.translate(x,y);ctx.rotate(tilt*rad);
     ctx.transform(flip?-1:1,Math.tan((a.slope||0)*rad)*(flip?-1:1),sin(swing),cos(swing),0,0);
     ctx.drawImage(tex[i],-px*w,-py*h,w,h);ctx.restore();continue;
   }
   if(group==='fruit'||group==='vine'){
     // The fruit hangs from its stem. Its weight damps and delays the same gust.
     const fruit=group==='fruit',u=t-(fruit?.46:.14);
     const gust=breeze(u,x);
     angle-=amp*(.92*gust+(fruit?.12:.29)*sin((fruit?2.4:3.7)*u+phase));
   }
   if(group==='water'){
     const f=(t/2.45+a.phase*.381966)%1;
     alpha*=sin(f*Math.PI)**2;
     x+=6*(f-.5);y+=1.4*(f-.5);
   }
   if(group==='lantern'||group==='candle'){
     const flicker=.09*sin(6.1*t)+.057*sin(11.7*t+.7)+.035*sin(17.2*t+1.3);
     if(a.asset==='wick')angle+=amp*(.58*sin(5.7*t)+.49*sin(9.6*t+1.2));
     else alpha*=.82+(group==='candle'?1:.8)*flicker;
   }
   if(group==='tips'){
     // Only the loose heads move. Each origin is fixed to its own twine.
     angle+=amp*(.77*breeze(t-.21,x)+.22*sin(3.9*t+phase));
   }
   if(group==='balance'){
     // The eye at the top of the beam stays on the hook. Each dish hangs from its moving end.
     const [cx,cy]=a.pivot;
     const phi=5.4*sin(2.3*t)*(.76+.24*cos(.69*t))+.65*breeze(t,cx);
     if(a.asset==='brass')angle+=phi;
     else{
       const dx=x-cx,dy=y-cy,r=phi*rad;
       x=cx+dx*cos(r)-dy*sin(r);y=cy+dx*sin(r)+dy*cos(r);
       angle+=amp*(.68*breeze(t-.14,x)+.28*sin(3.6*t+phase))-.23*phi;
     }
   }
   if(group==='scales'){
     // Rotate the beam about the knife edge, then hang each pan from its moving hook.
     const tiltDeg=1.35*sin(2.64*t)*(.59+.31*sin(.83*t))+.32*breeze(t,128);
     if(a.asset==='beam')angle+=tiltDeg;
     else{
       const dx=x-128,dy=y-270,r=tiltDeg*rad;
       x=128+dx*cos(r)-dy*sin(r);
       y=270+dx*sin(r)+dy*cos(r);
       angle+=amp*(.56*breeze(t-.18,x)+.26*sin(3.87*t+.21*phase));
     }
   }
   if(group==='grain'){
     // The breeze travels across the rows. Roots stay behind the rail.
     angle+=amp*(.82*breeze(t-1.5-x*.002,x)+.21*sin(3.3*t-x*.024)+.095*sin(4.8*t+phase));
   }
   if(group==='curtain'||group==='linen'||group==='lamp'){
     angle-=amp*(.82*breeze(t*(group==='lamp'?.69:.9)-.15,x)+.24*sin(2*t+phase));
     if(group==='lamp'&&!solo){
       ctx.save();
       const drop=a.drop||43;ctx.translate(x-drop*sin(angle*rad),y+drop*Math.cos(angle*rad));
       const glow=ctx.createRadialGradient(0,0,4,0,0,60);
       glow.addColorStop(0,'rgba(255,182,68,.25)');
       glow.addColorStop(1,'rgba(255,161,55,0)');
       ctx.globalAlpha=.8+.10*sin(5.6*t)+.07*sin(9.13*t);
       ctx.fillStyle=glow;ctx.fillRect(-60,-60,120,120);ctx.restore();
     }
   }
   if(group==='steam'){
     // Successive painted wisps rise from the spout and dissipate.
     const f=(t/3.8+(a.phase%3)/3)%1;
     alpha*=sin(Math.PI*f)**1.6;
     x+=f*(6*sin(phase+t*1.4)-4);y-=26*f;angle=6*sin(phase+t);
   }
   if(group==='bees'){
     const f=(t/a.period+a.offset)%1;
     const u=Math.max(0,Math.min(1,(f-.075)/.86));
     const z=u*5,j=Math.min(4,Math.floor(z)),r=z-j,q=r*r*(3-2*r);
     const from=a.route[j],to=a.route[j+1];
     const hover=sin(Math.PI*u);
     x=from[0]+(to[0]-from[0])*q+hover*3*cos(t*6.1+phase);
     y=from[1]+(to[1]-from[1])*q+hover*(2.1*sin(t*8.1+phase)-9*sin(Math.PI*r));
     flip=to[0]<from[0];angle=hover*10*sin(4.2*t+phase);
     const body=u===0||u===1||sin(62*t+phase)>0?img.bee2:img.bee1;
     ctx.save();ctx.translate(x,y);ctx.rotate(angle*rad);
     if(flip)ctx.scale(-1,1);
     ctx.drawImage(body,-w*px,-h*py,w,h);ctx.restore();continue;
   }
   if(group==='dust'){
    // Distant motes stay behind the hanging cloth. No trails, sparks or additive halo.
    let f=(t/(9.8+2*(a.phase%3))+a.phase*.382)%1;
    const opacity=sin(Math.PI*f)**4*(.77+.12*sin(t*2+phase));
    if(opacity<.04)continue;
    x+=36*(f-.5)+3*sin(t*.92+phase);
    y+=4*sin(5*f+phase)+1.3*cos(t*.98+phase);
    ctx.save();ctx.globalAlpha=opacity;ctx.translate(x,y);
    const g=ctx.createRadialGradient(0,0,0,0,0,w*2.3);
    g.addColorStop(0,'#fffbe2');g.addColorStop(.39,'#fff7cd');g.addColorStop(1,'rgba(255,251,221,0)');
    ctx.fillStyle=g;ctx.fillRect(-3,-3,6,6);ctx.restore();continue
   }
   if(a.cast){castShadow(ctx,a,t);continue}
   if(group==='sun'){
     let k=a.link||Number(a.asset.slice(-1));
     let n=breeze(t,95+110*k),m=sin(t*1.85+k*2);
     if(a.link){
       x+=10*n+3*m;y+=2*m+1.3*n;angle+=n*.45;
       alpha*=.93+.11*cos(t*1.59+k);
     }else{
       x+=6*n+1.9*m;y+=2*m;
       alpha*=.84+.14*sin(t*1.68+k*3)+.13*n;
       ctx.globalCompositeOperation='screen'
     }
   }
   if(plants.includes(group)){
     const wild=group==='grass';
     const sway=breeze(t-(wild ? .07:.22),x);
     const note=sin(t*(wild?4.75:3.36)+phase);
     angle+=amp*(.97*sway+.17*note+.066*sin(6.1*t+phase));
     if(!solo)shade(x-3,y,Math.min(49,w*.57),.44)
   }
   if(group==='forest'){
     // Small, slow motion at the treetops. Individual pivots leave the hills fixed.
     const far=y<200;
     angle+=amp*(.85*breeze(t*(far ? .53:.72)-.11,x)+.23*sin(t*1.25+phase))*(flip?-1:1)
   }
   if(group==='bush'){
     angle+=amp*(.91*breeze(t-.16,x)+.19*sin(t*2.78+phase)+.1*cos(t*3.15+phase))*(flip?-1:1)
   }
   if(group==='leaves'){
     angle+=swing(a,t);
   }
   if(group==='ivy'){
     const lag=h*.0018;
     angle-=amp*(.94*breeze(t-lag,x)+.22*cos(3.05*t+phase)+.16*sin(1.35*t+phase))
   }
   ctx.save();ctx.globalAlpha=Math.min(1,alpha);
   ctx.translate(x,y);
   if(angle)ctx.rotate(angle*rad);
   if(flip)ctx.scale(-1,1);
   ctx.drawImage(tex[i],-px*w,-py*h,w,h);ctx.restore();
   ctx.globalCompositeOperation='source-over'
  }
  if(inLake)ctx.restore();
  ctx.resetTransform()
 }
 return draw;
}

function painter(base,atlas,id) {
  const layout=root.RuralPaintings?.[id]||scene;
  const cells=layout.rects||rects;
  const img=Object.create(null);
  for(const [key,[x,y,w,h]] of Object.entries(cells)){
    if(x+w>atlas.naturalWidth||y+h>atlas.naturalHeight)throw Error('Incomplete courtyard atlas');
    const cell=document.createElement('canvas');
    cell.width=w;cell.height=h;
    cell.getContext('2d').drawImage(atlas,x,y,w,h,0,0,w,h);
    img[key]=cell;
  }
  return Garden(layout,img,base);
}
function prepare(base,atlas,id) {
  const render=painter(base,atlas,id),canvas=document.createElement('canvas');
  canvas.className='cs-courtyard';
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.width=window.innerWidth<900?1168:1664;
  canvas.height=canvas.width*9/16;
  const ctx=canvas.getContext('2d',{alpha:false});
  render(ctx,0);
  let request=0,prev=0,time=0;
  function frame(now){
    if(!canvas.isConnected)return;
    if(now-prev>=1000/31){
      time+=prev?Math.min((now-prev)*.001,.1):0;
      render(ctx,time);prev=now;
    }
    request=requestAnimationFrame(frame);
  }
  return {canvas,start(){request=requestAnimationFrame(frame)},cancel(){cancelAnimationFrame(request)}};
}
root.CourtyardArt={prepare,painter};
})(typeof window==='undefined'?globalThis:window);
