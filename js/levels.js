// 4 Complete, Progressively Challenging Levels for Gondola Periscope
// All coordinates are in world pixels. Logical viewport is 1280x720.

window.LEVELS = [
  {
    id: 1,
    code: "01",
    name: "Snowy Mountain Station",
    subtitle: "Ride the gondola, dodge 2 sentries, align 1 prism stalk to open the safe corridor.",
    palette: {
      skyTop: "#0a1d38",
      skyMid: "#1e4470",
      skyBot: "#6fa6cf",
      sunColor: "#ffe3a8",
      sunX: 0.76,
      sunY: 0.24,
      mountainFar: "#1a3556",
      mountainMid: "#132946",
      mountainNear: "#0c1d34",
      fogColor: "rgba(182, 219, 247, 0.22)",
      wind: 18
    },
    worldWidth: 2100,
    worldHeight: 820,
    spawn: { x: 110, y: 500 },
    exit: { x: 1920, y: 460 },
    towers: [
      { x: 240, y: 580, height: 340 },
      { x: 980, y: 580, height: 360 },
      { x: 1700, y: 560, height: 350 }
    ],
    cables: [
      { x1: 240, y1: 245, x2: 980, y2: 225, sag: 42 },
      { x1: 980, y1: 225, x2: 1700, y2: 215, sag: 38 }
    ],
    platforms: [
      { x: 20, y: 580, w: 340, h: 240, type: "snow" },
      { x: 430, y: 530, w: 200, h: 36, type: "steel" },
      { x: 760, y: 490, w: 260, h: 36, type: "snow" },
      { x: 1120, y: 450, w: 210, h: 36, type: "steel" },
      { x: 1410, y: 520, w: 220, h: 36, type: "snow" },
      { x: 1700, y: 560, w: 360, h: 260, type: "snow" }
    ],
    conveyors: [],
    gondolas: [
      { x1: 420, y1: 270, x2: 860, y2: 260, speed: 0.34, w: 120, h: 68, cableDrop: 125 }
    ],
    prisms: [
      { id: "p1", x: 1225, y: 450, angle: 1, targetAngle: 0, label: "E / Click" }
    ],
    reflectors: [
      { x: 1510, y: 310, r: 22 }
    ],
    sentries: [
      { x: 800, y: 452, minX: 785, maxX: 990, speed: 75 },
      { x: 1450, y: 482, minX: 1435, maxX: 1605, speed: 80 }
    ],
    hazards: [],
    shards: [
      { x: 530, y: 470 },
      { x: 890, y: 430 },
      { x: 1225, y: 340 },
      { x: 1520, y: 460 },
      { x: 1800, y: 500 }
    ],
    tutorials: [
      { x: 220, y: 430, text: "A / D · MOVE   SPACE · JUMP" },
      { x: 890, y: 370, text: "AVOID SENTRY CONE" },
      { x: 1225, y: 270, text: "E / CLICK · ALIGN PRISM" },
      { x: 1880, y: 390, text: "ENTER BEACON → LVL 2" }
    ]
  },

  {
    id: 2,
    code: "02",
    name: "Glacier Ridge",
    subtitle: "Conveyor walkways, patrol sentries, and twin prism alignment.",
    palette: {
      skyTop: "#081930",
      skyMid: "#193b63",
      skyBot: "#5c94bd",
      sunColor: "#ffd494",
      sunX: 0.25,
      sunY: 0.28,
      mountainFar: "#183050",
      mountainMid: "#11243f",
      mountainNear: "#0a172a",
      fogColor: "rgba(155, 206, 240, 0.24)",
      wind: 42
    },
    worldWidth: 2550,
    worldHeight: 860,
    spawn: { x: 100, y: 520 },
    exit: { x: 2360, y: 420 },
    towers: [
      { x: 260, y: 600, height: 360 },
      { x: 960, y: 560, height: 360 },
      { x: 1620, y: 520, height: 360 },
      { x: 2240, y: 520, height: 360 }
    ],
    cables: [
      { x1: 260, y1: 245, x2: 960, y2: 205, sag: 46 },
      { x1: 960, y1: 205, x2: 1620, y2: 165, sag: 42 },
      { x1: 1620, y1: 165, x2: 2240, y2: 165, sag: 40 }
    ],
    platforms: [
      { x: 20, y: 600, w: 300, h: 260, type: "snow" },
      { x: 390, y: 560, w: 220, h: 36, type: "steel" },
      { x: 980, y: 520, w: 280, h: 36, type: "snow" },
      { x: 1360, y: 480, w: 220, h: 36, type: "steel" },
      { x: 1680, y: 440, w: 230, h: 36, type: "snow" },
      { x: 2140, y: 520, w: 380, h: 340, type: "snow" }
    ],
    conveyors: [
      { x: 670, y: 560, w: 240, h: 30, speed: 95 },
      { x: 1940, y: 520, w: 170, h: 30, speed: -85 }
    ],
    gondolas: [
      { x1: 1020, y1: 220, x2: 1560, y2: 185, speed: 0.42, w: 120, h: 68, cableDrop: 140 }
    ],
    prisms: [
      { id: "p1", x: 500, y: 560, angle: 3, targetAngle: 1 },
      { id: "p2", x: 1795, y: 440, angle: 2, targetAngle: 0 }
    ],
    reflectors: [
      { x: 1120, y: 310, r: 22 },
      { x: 2020, y: 290, r: 22 }
    ],
    sentries: [
      { x: 1020, y: 482, minX: 1000, maxX: 1230, speed: 90 },
      { x: 1410, y: 442, minX: 1380, maxX: 1550, speed: 105 }
    ],
    hazards: [
      { x: 860, y: 740, w: 100, h: 80, type: "void" },
      { x: 1300, y: 516, w: 48, h: 36, type: "icicle" }
    ],
    shards: [
      { x: 450, y: 500 },
      { x: 780, y: 490 },
      { x: 1120, y: 450 },
      { x: 1470, y: 410 },
      { x: 1795, y: 350 },
      { x: 2030, y: 440 },
      { x: 2260, y: 450 }
    ]
  },

  {
    id: 3,
    code: "03",
    name: "Cloudspire Towers",
    subtitle: "High-altitude ascents across swinging cables and ice hazards.",
    palette: {
      skyTop: "#0c1633",
      skyMid: "#263d6e",
      skyBot: "#859bc7",
      sunColor: "#ffcca3",
      sunX: 0.62,
      sunY: 0.2,
      mountainFar: "#202e54",
      mountainMid: "#152140",
      mountainNear: "#0c142a",
      fogColor: "rgba(195, 206, 240, 0.22)",
      wind: 64
    },
    worldWidth: 2800,
    worldHeight: 920,
    spawn: { x: 110, y: 640 },
    exit: { x: 2590, y: 340 },
    towers: [
      { x: 260, y: 720, height: 420 },
      { x: 900, y: 640, height: 420 },
      { x: 1580, y: 560, height: 420 },
      { x: 2200, y: 460, height: 390 }
    ],
    cables: [
      { x1: 260, y1: 305, x2: 900, y2: 225, sag: 48 },
      { x1: 900, y1: 225, x2: 1580, y2: 145, sag: 44 },
      { x1: 1580, y1: 145, x2: 2200, y2: 75, sag: 40 }
    ],
    platforms: [
      { x: 20, y: 720, w: 300, h: 200, type: "snow" },
      { x: 400, y: 650, w: 190, h: 36, type: "steel" },
      { x: 670, y: 590, w: 230, h: 36, type: "snow" },
      { x: 1140, y: 550, w: 240, h: 36, type: "steel" },
      { x: 1480, y: 490, w: 240, h: 36, type: "snow" },
      { x: 1840, y: 440, w: 220, h: 36, type: "steel" },
      { x: 2380, y: 440, w: 380, h: 480, type: "snow" }
    ],
    conveyors: [
      { x: 920, y: 590, w: 190, h: 30, speed: 110 },
      { x: 2110, y: 440, w: 230, h: 30, speed: 105 }
    ],
    gondolas: [
      { x1: 380, y1: 310, x2: 860, y2: 240, speed: 0.48, w: 120, h: 68, cableDrop: 135 },
      { x1: 1620, y1: 160, x2: 2140, y2: 100, speed: 0.52, w: 120, h: 68, cableDrop: 150 }
    ],
    prisms: [
      { id: "p1", x: 785, y: 590, angle: 2, targetAngle: 0 },
      { id: "p2", x: 1600, y: 490, angle: 1, targetAngle: 3 },
      { id: "p3", x: 1950, y: 440, angle: 3, targetAngle: 0 }
    ],
    reflectors: [
      { x: 1080, y: 360, r: 22 },
      { x: 1790, y: 270, r: 22 },
      { x: 2280, y: 270, r: 22 }
    ],
    sentries: [
      { x: 1180, y: 512, minX: 1160, maxX: 1345, speed: 115 },
      { x: 1510, y: 452, minX: 1495, maxX: 1690, speed: 125 }
    ],
    hazards: [
      { x: 470, y: 620, w: 36, h: 30, type: "spikes" },
      { x: 1390, y: 520, w: 38, h: 30, type: "icicle" },
      { x: 1875, y: 410, w: 36, h: 30, type: "spikes" }
    ],
    shards: [
      { x: 495, y: 560 },
      { x: 785, y: 500 },
      { x: 1010, y: 520 },
      { x: 1260, y: 480 },
      { x: 1600, y: 400 },
      { x: 1950, y: 350 },
      { x: 2225, y: 375 },
      { x: 2490, y: 375 }
    ]
  },

  {
    id: 4,
    code: "04",
    name: "Summit Citadel",
    subtitle: "The final ascent — align all four prism stalks to light the Grand Beacon.",
    palette: {
      skyTop: "#061024",
      skyMid: "#1b335c",
      skyBot: "#d99d73",
      sunColor: "#ffdf99",
      sunX: 0.5,
      sunY: 0.22,
      mountainFar: "#1e2e52",
      mountainMid: "#14203b",
      mountainNear: "#091124",
      fogColor: "rgba(245, 198, 152, 0.18)",
      wind: 80
    },
    worldWidth: 3150,
    worldHeight: 940,
    spawn: { x: 110, y: 660 },
    exit: { x: 2940, y: 320 },
    towers: [
      { x: 250, y: 740, height: 430 },
      { x: 940, y: 640, height: 430 },
      { x: 1660, y: 560, height: 430 },
      { x: 2360, y: 470, height: 410 },
      { x: 2820, y: 420, height: 390 }
    ],
    cables: [
      { x1: 250, y1: 315, x2: 940, y2: 215, sag: 50 },
      { x1: 940, y1: 215, x2: 1660, y2: 135, sag: 46 },
      { x1: 1660, y1: 135, x2: 2360, y2: 65, sag: 42 },
      { x1: 2360, y1: 65, x2: 2820, y2: 35, sag: 30 }
    ],
    platforms: [
      { x: 20, y: 740, w: 300, h: 200, type: "snow" },
      { x: 390, y: 660, w: 200, h: 36, type: "steel" },
      { x: 840, y: 600, w: 250, h: 36, type: "snow" },
      { x: 1190, y: 540, w: 220, h: 36, type: "steel" },
      { x: 1560, y: 500, w: 250, h: 36, type: "snow" },
      { x: 2080, y: 460, w: 240, h: 36, type: "steel" },
      { x: 2420, y: 420, w: 210, h: 36, type: "snow" },
      { x: 2740, y: 420, w: 380, h: 520, type: "snow" }
    ],
    conveyors: [
      { x: 630, y: 640, w: 180, h: 30, speed: 120 },
      { x: 1850, y: 490, w: 200, h: 30, speed: -115 }
    ],
    gondolas: [
      { x1: 370, y1: 315, x2: 900, y2: 230, speed: 0.54, w: 120, h: 68, cableDrop: 145 },
      { x1: 1700, y1: 150, x2: 2300, y2: 85, speed: 0.58, w: 120, h: 68, cableDrop: 155 }
    ],
    prisms: [
      { id: "p1", x: 490, y: 660, angle: 3, targetAngle: 0 },
      { id: "p2", x: 1300, y: 540, angle: 2, targetAngle: 0 },
      { id: "p3", x: 1685, y: 500, angle: 1, targetAngle: 3 },
      { id: "p4", x: 2525, y: 420, angle: 2, targetAngle: 0 }
    ],
    reflectors: [
      { x: 800, y: 390, r: 22 },
      { x: 1510, y: 310, r: 22 },
      { x: 2140, y: 270, r: 22 },
      { x: 2790, y: 240, r: 22 }
    ],
    sentries: [
      { x: 870, y: 562, minX: 855, maxX: 1060, speed: 125 },
      { x: 1590, y: 462, minX: 1575, maxX: 1785, speed: 135 },
      { x: 2110, y: 422, minX: 2095, maxX: 2295, speed: 140 }
    ],
    hazards: [
      { x: 960, y: 570, w: 36, h: 30, type: "spikes" },
      { x: 1435, y: 500, w: 38, h: 32, type: "icicle" },
      { x: 2220, y: 430, w: 36, h: 30, type: "spikes" },
      { x: 2660, y: 420, w: 46, h: 30, type: "icicle" }
    ],
    shards: [
      { x: 490, y: 570 },
      { x: 720, y: 575 },
      { x: 960, y: 500 },
      { x: 1300, y: 450 },
      { x: 1685, y: 410 },
      { x: 1950, y: 420 },
      { x: 2200, y: 390 },
      { x: 2525, y: 330 },
      { x: 2860, y: 350 }
    ]
  }
];
