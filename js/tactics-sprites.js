/* Weaponless sprites with runtime equipment anchors. */
const TACTICS_SPRITES = {
  "version": 1,
  "size": [
    384,
    384
  ],
  "anchor": [
    0.5,
    0.9375
  ],
  "note": "Native SW/NW idle/action poses in v26 recovery. Legacy SW/NW walking retained; new six-frame candidates require limb-phase review. Runtime main/offhand anchors explicit per pose.",
  "directions": {
    "SE": {
      "idle": {
        "src": "assets/tactics/imported/idle-sw-mvvjerz1-zo68/frame-01.webp",
        "flipImage": true,
        "right": [
          0.4951,
          0.5981
        ],
        "left": [
          0.7235,
          0.6034
        ],
        "rotation": 20,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false
      },
      "windup": {
        "src": "assets/tactics/imported/windup-se-mvvhkd3a-auu4/frame-01.webp",
        "right": [
          0.715,
          0.17
        ],
        "left": [
          0.655,
          0.63
        ],
        "rotation": 35,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false
      },
      "strike": {
        "src": "assets/tactics/imported/strike-se-mvvhoka7-0loq/frame-01.webp",
        "right": [
          0.496,
          0.75
        ],
        "left": [
          0.432,
          0.62
        ],
        "rotation": 85,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false
      },
      "guard": {
        "src": "assets/tactics/imported/guard-sw-mvvhoxmf-c3j0/frame-01.webp",
        "right": [
          0.84,
          0.45
        ],
        "left": [
          0.67,
          0.43
        ],
        "rotation": 10,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false
      },
      "hit": {
        "src": "assets/tactics/imported/hit-sw-mvvhr073-521a/frame-01.webp",
        "right": [
          0.82,
          0.46
        ],
        "left": [
          0.515,
          0.655
        ],
        "rotation": 20,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false
      },
      "down": {
        "src": "assets/tactics/imported/down-se-mvvhrfux-4v3k/frame-01.webp",
        "right": [
          0.5107,
          0.68729
        ],
        "left": [
          0.1771,
          0.80639
        ],
        "rotation": 70,
        "rightBehind": true,
        "leftBehind": false,
        "mirrored": false
      },
      "walk": [
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-01.webp",
          "right": [
            0.4,
            0.67
          ],
          "left": [
            0.74,
            0.58
          ],
          "rotation": 15,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-03.webp",
          "right": [
            0.38,
            0.67
          ],
          "left": [
            0.74,
            0.58
          ],
          "rotation": 15,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-05.webp",
          "right": [
            0.37,
            0.64
          ],
          "left": [
            0.74,
            0.57
          ],
          "rotation": 15,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-08.webp",
          "right": [
            0.65,
            0.59
          ],
          "left": [
            0.7,
            0.58
          ],
          "rotation": 30,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-10.webp",
          "right": [
            0.73,
            0.57
          ],
          "left": [
            0.68,
            0.6
          ],
          "rotation": 30,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-12.webp",
          "right": [
            0.55,
            0.62
          ],
          "left": [
            0.76,
            0.62
          ],
          "rotation": 30,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": false
        }
      ]
    },
    "SW": {
      "idle": {
        "src": "assets/tactics/imported/idle-sw-mvvjerz1-zo68/frame-01.webp",
        "right": [
          0.3375,
          0.62613
        ],
        "left": [
          0.59662,
          0.63634
        ],
        "rotation": -18,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false,
        "flipImage": false
      },
      "windup": {
        "src": "assets/tactics/imported/windup-sw-mvvhk7df-zgsl/frame-01.webp",
        "right": [
          0.285,
          0.17
        ],
        "left": [
          0.345,
          0.63
        ],
        "rotation": -35,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false,
        "flipImage": false
      },
      "strike": {
        "src": "assets/tactics/imported/strike-sw-mvvhofqt-j7ko/frame-01.webp",
        "right": [
          0.504,
          0.75
        ],
        "left": [
          0.568,
          0.62
        ],
        "rotation": -85,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false,
        "flipImage": false
      },
      "guard": {
        "src": "assets/tactics/imported/guard-sw-mvvhoxmf-c3j0/frame-01.webp",
        "right": [
          0.16,
          0.45
        ],
        "left": [
          0.33,
          0.43
        ],
        "rotation": -10,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false,
        "flipImage": false
      },
      "hit": {
        "src": "assets/tactics/imported/hit-sw-mvvhr073-521a/frame-01.webp",
        "right": [
          0.18,
          0.46
        ],
        "left": [
          0.485,
          0.655
        ],
        "rotation": -20,
        "rightBehind": false,
        "leftBehind": false,
        "mirrored": false,
        "flipImage": false
      },
      "down": {
        "src": "assets/tactics/imported/down-sw-mvvhrikm-61it/frame-01.webp",
        "right": [
          0.48929,
          0.68729
        ],
        "left": [
          0.82286,
          0.80639
        ],
        "rotation": -70,
        "rightBehind": true,
        "leftBehind": false,
        "mirrored": false,
        "flipImage": false
      },
      "walk": [
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-01.webp",
          "right": [
            0.6,
            0.67
          ],
          "left": [
            0.26,
            0.58
          ],
          "rotation": -15,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-03.webp",
          "right": [
            0.62,
            0.67
          ],
          "left": [
            0.26,
            0.58
          ],
          "rotation": -15,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-05.webp",
          "right": [
            0.63,
            0.64
          ],
          "left": [
            0.26,
            0.57
          ],
          "rotation": -15,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-08.webp",
          "right": [
            0.35,
            0.59
          ],
          "left": [
            0.30000000000000004,
            0.58
          ],
          "rotation": -30,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-10.webp",
          "right": [
            0.27,
            0.57
          ],
          "left": [
            0.31999999999999995,
            0.6
          ],
          "rotation": -30,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-sw-mvke05mg-w0yc/frame-12.webp",
          "right": [
            0.44999999999999996,
            0.62
          ],
          "left": [
            0.24,
            0.62
          ],
          "rotation": -30,
          "rightBehind": false,
          "leftBehind": false,
          "mirrored": true,
          "flipImage": true
        }
      ]
    },
    "NE": {
      "idle": {
        "src": "assets/tactics/imported/idle-ne-mvvjf26d-mdg1/frame-01.webp",
        "flipImage": true,
        "right": [
          0.7026,
          0.5706
        ],
        "left": [
          0.5272,
          0.5945
        ],
        "rotation": 20,
        "rightBehind": true,
        "leftBehind": true,
        "mirrored": false
      },
      "windup": {
        "src": "assets/tactics/imported/windup-ne-mvvhkbuj-rih1/frame-01.webp",
        "right": [
          0.58,
          0.156
        ],
        "left": [
          0.2591,
          0.6961
        ],
        "rotation": -25,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false
      },
      "strike": {
        "src": "assets/tactics/imported/strike-ne-mvvhoil0-2lp4/frame-01.webp",
        "right": [
          0.862,
          0.475
        ],
        "left": [
          0.5712,
          0.5412
        ],
        "rotation": 100,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false
      },
      "guard": {
        "src": "assets/tactics/imported/guard-ne-mvvhp548-lcca/frame-01.webp",
        "right": [
          0.74,
          0.43
        ],
        "left": [
          0.62,
          0.47
        ],
        "rotation": 10,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false
      },
      "hit": {
        "src": "assets/tactics/imported/hit-nw-mvvhr93y-rs2g/frame-01.webp",
        "right": [
          0.2495,
          0.4498
        ],
        "left": [
          0.81,
          0.46
        ],
        "rotation": -20,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false
      },
      "down": {
        "src": "assets/tactics/imported/down-ne-mvviei73-503a/frame-01.webp",
        "right": [
          0.7658,
          0.8488
        ],
        "left": [
          0.5772,
          0.8328
        ],
        "rotation": 80,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false
      },
      "walk": [
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-01.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-02.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-03.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-04.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-05.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-06.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-07.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-08.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-09.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-10.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-11.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-12.webp",
          "ms": 90,
          "right": [
            0.75,
            0.65
          ],
          "left": [
            0.56,
            0.59
          ],
          "rotation": 15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": false
        }
      ]
    },
    "NW": {
      "idle": {
        "src": "assets/tactics/imported/idle-nw-mvvjex4z-jav0/frame-01.webp",
        "right": [
          0.57575,
          0.53585
        ],
        "left": [
          0.31808,
          0.56988
        ],
        "rotation": -20,
        "rightBehind": true,
        "leftBehind": false,
        "mirrored": false,
        "flipImage": false
      },
      "windup": {
        "src": "assets/tactics/imported/windup-nw-mvvhkaci-m1zc/frame-01.webp",
        "right": [
          0.42,
          0.156
        ],
        "left": [
          0.7409,
          0.6961
        ],
        "rotation": 25,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false,
        "flipImage": false
      },
      "strike": {
        "src": "assets/tactics/imported/strike-nw-mvvhom9j-3pug/frame-01.webp",
        "right": [
          0.138,
          0.475
        ],
        "left": [
          0.4288,
          0.5412
        ],
        "rotation": -100,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false,
        "flipImage": false
      },
      "guard": {
        "src": "assets/tactics/imported/guard-ne-mvvhp548-lcca/frame-01.webp",
        "right": [
          0.26,
          0.43
        ],
        "left": [
          0.38,
          0.47
        ],
        "rotation": -10,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false,
        "flipImage": false
      },
      "hit": {
        "src": "assets/tactics/imported/hit-nw-mvvhr93y-rs2g/frame-01.webp",
        "right": [
          0.7505,
          0.4498
        ],
        "left": [
          0.19,
          0.46
        ],
        "rotation": 20,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false,
        "flipImage": false
      },
      "down": {
        "src": "assets/tactics/imported/down-nw-mvvhrkjk-mt1h/frame-01.webp",
        "right": [
          0.2342,
          0.8488
        ],
        "left": [
          0.4228,
          0.8328
        ],
        "rotation": -80,
        "rightBehind": false,
        "leftBehind": true,
        "mirrored": false,
        "flipImage": false
      },
      "walk": [
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-01.webp",
          "right": [
            0.25,
            0.65
          ],
          "left": [
            0.43999999999999995,
            0.59
          ],
          "rotation": -15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-03.webp",
          "right": [
            0.25,
            0.65
          ],
          "left": [
            0.43999999999999995,
            0.59
          ],
          "rotation": -15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-05.webp",
          "right": [
            0.25,
            0.65
          ],
          "left": [
            0.43999999999999995,
            0.59
          ],
          "rotation": -15,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-08.webp",
          "right": [
            0.26,
            0.58
          ],
          "left": [
            0.43999999999999995,
            0.57
          ],
          "rotation": -30,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-10.webp",
          "right": [
            0.26,
            0.59
          ],
          "left": [
            0.43999999999999995,
            0.57
          ],
          "rotation": -30,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": true,
          "flipImage": true
        },
        {
          "src": "assets/tactics/imported/walk-nw-mvke36hd-xj6u/frame-12.webp",
          "right": [
            0.29000000000000004,
            0.56
          ],
          "left": [
            0.43999999999999995,
            0.57
          ],
          "rotation": -30,
          "rightBehind": true,
          "leftBehind": true,
          "mirrored": true,
          "flipImage": true
        }
      ]
    }
  },
  "equipment": {
    "sword": {
      "src": "assets/tactics/sword.webp",
      "pivot": [
        0.4969,
        0.8173
      ],
      "size": [
        157,
        512
      ]
    },
    "hammer": {
      "src": "assets/tactics/hammer.webp",
      "pivot": [
        0.502,
        0.721
      ],
      "size": [
        253,
        509
      ]
    },
    "shield": {
      "src": "assets/tactics/shield.webp",
      "pivot": [
        0.5015,
        0.5025
      ],
      "size": [
        333,
        396
      ]
    },
    "staff": {
      "src": "assets/tactics/staff.webp",
      "pivot": [
        0.5474,
        0.7741
      ],
      "size": [
        128,
        512
      ]
    },
    "oldKnife": {
      "src": "assets/tactics/oldKnife.webp",
      "pivot": [
        0.5,
        0.8
      ],
      "size": [
        77,
        512
      ],
      "scale": 0.34
    },
    "oldKnife-sheathed": {
      "src": "assets/tactics/oldKnife-sheathed.webp",
      "pivot": [
        0.5,
        0.8
      ],
      "size": [
        122,
        512
      ],
      "scale": 0.34
    }
  },
  "props": {
    "tree": {
      "src": "assets/tactics/tree.webp",
      "pivot": [
        0.5067,
        0.9369
      ],
      "size": [
        375,
        428
      ]
    },
    "rock": {
      "src": "assets/tactics/rock.webp",
      "pivot": [
        0.5,
        0.9394
      ],
      "size": [
        338,
        330
      ]
    },
    "stump": {
      "src": "assets/tactics/stump.webp",
      "pivot": [
        0.4972,
        0.9349
      ],
      "size": [
        354,
        292
      ]
    },
    "fence": {
      "src": "assets/tactics/fence.webp",
      "pivot": [
        0.512,
        0.9494
      ],
      "size": [
        334,
        356
      ]
    }
  }
};
// v41: imported walk sets live in the asset manifest, leaving the original sprite definitions intact.
(function(root){
 'use strict';
 function apply(t,manifest){
  if(!t?.directions)return;
  if(!t._studioBaseWalks)Object.defineProperty(t,'_studioBaseWalks',{value:Object.fromEntries(Object.entries(t.directions).map(([d,p])=>[d,JSON.parse(JSON.stringify(p.walk||[]))])),enumerable:false});
  if(!t._studioCreatedDirections)Object.defineProperty(t,'_studioCreatedDirections',{value:new Set(),enumerable:false});
  let requested=new Set([...Object.keys(manifest?.studioWalks||{}),...Object.keys(manifest?.studioWalkMirrors||{}),...Object.values(manifest?.studioWalkMirrors||{})]);
  for(let d of t._studioCreatedDirections)if(!requested.has(d)){delete t.directions[d];delete t._studioBaseWalks[d];t._studioCreatedDirections.delete(d)}
  for(let d of requested)if(['SE','SW','NE','NW','E','W'].includes(d)&&!t.directions[d]){t.directions[d]={idle:{...t.directions.SE.idle},walk:[]};t._studioBaseWalks[d]=[];t._studioCreatedDirections.add(d)}
  for(let [dir,base]of Object.entries(t._studioBaseWalks)){
   let config=manifest?.studioWalks?.[dir];
   if(!config?.frames?.length){t.directions[dir].walk=base;continue}
   t.directions[dir].walk=config.frames.map((f,i)=>({...((base.length?base[Math.round(i*(base.length-1)/Math.max(1,config.frames.length-1))]:t.directions[dir].idle)||{}),src:(manifest.assets||[]).find(a=>a.id===f.assetId)?.file||f.src,ms:Math.max(20,Number(f.ms)||80),flipImage:false,mirrored:false}));
  }
  for(let [target,source]of Object.entries(manifest?.studioWalkMirrors||{})){if(target===source||!t.directions[target]||!t.directions[source])continue;let src=t.directions[source].walk;if(!src?.length)continue;t.directions[target].walk=src.map(flipFrame)}
  // v81: any hero pose can have its own frame list (studioPoses[pose][dir]) and copy the opposite direction mirrored (studioPoseMirrors[pose][target]=source)
  if(!t._studioBasePoses)Object.defineProperty(t,'_studioBasePoses',{value:Object.fromEntries(Object.entries(t.directions).map(([d,p])=>[d,JSON.parse(JSON.stringify(Object.fromEntries(POSES.filter(k=>p[k]).map(k=>[k,p[k]]))))])),enumerable:false});
  for(let [d,p]of Object.entries(t.directions)){for(let k of POSES){delete p[k+'Frames'];if(t._studioBasePoses[d]?.[k])p[k]=JSON.parse(JSON.stringify(t._studioBasePoses[d][k]))}}
  for(let [pose,dirs]of Object.entries(manifest?.studioPoses||{}))for(let [d,config]of Object.entries(dirs||{})){let p=t.directions[d];if(!p||!config?.frames?.length)continue;let base=p[pose]||p.idle;p[pose+'Frames']=config.frames.map(f=>({...base,src:(manifest.assets||[]).find(a=>a.id===f.assetId)?.file||f.src,ms:Math.max(20,Number(f.ms)||120),flipImage:false,mirrored:!!base.mirrored&&false}));p[pose]={...p[pose+'Frames'][0]}}
  for(let [pose,links]of Object.entries(manifest?.studioPoseMirrors||{}))for(let [target,source]of Object.entries(links||{})){let a=t.directions[target],b=t.directions[source];if(!a||!b||target===source)continue;if(b[pose+'Frames']?.length){a[pose+'Frames']=b[pose+'Frames'].map(flipFrame);a[pose]={...a[pose+'Frames'][0]}}else if(b[pose]){delete a[pose+'Frames'];a[pose]=flipFrame(b[pose])}}
 }
 function flipFrame(f){return {...f,flipImage:!f.flipImage,mirrored:!f.mirrored,right:f.right?[1-f.right[0],f.right[1]]:[.5,.5],left:f.left?[1-f.left[0],f.left[1]]:[.5,.5],rotation:-(f.rotation||0)}}
 const POSES=['idle','windup','strike','guard','hit','down','slash','thrust','thrust2','slash2','bowdraw','read'];
 function frame(frames,time){if(!frames?.length)return null;let total=frames.reduce((n,f)=>n+(Number(f.ms)||110),0),t=((time%total)+total)%total;for(let f of frames){let ms=Number(f.ms)||110;if(t<ms)return f;t-=ms}return frames.at(-1)}
 root.StudioWalks={apply,frame};apply(TACTICS_SPRITES,root.ASSET_MANIFEST);
})(globalThis);
