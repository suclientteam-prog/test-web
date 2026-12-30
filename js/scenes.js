/* Learning English with Mây – the maps of "Find the sticker" (drawn here, no picture files).
   Every map is an 800 × 520 drawing.
     spots: where a sticker can stand, by kind of place: [x, y] = the middle of its bottom edge
            (leave out things already drawn in the map, like the trees of the park)
     words: which lesson words may stand on each kind of place (only words already taught, with a sentence, are used)
   Adding a word to a map: put its id in `words`. Pictures that could both answer one sentence go in APART. */
window.SCENES = (() => {
  "use strict";
  const K = "#3a2a1f";
  const box = (x, y, w, h, fill, r = 10, sw = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${K}" stroke-width="${sw}"/>`;
  const flat = (x, y, w, h, fill, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" opacity="${o}"/>`;
  const dot = (x, y, r, fill, sw = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${K}" stroke-width="${sw}"/>`;
  const oval = (x, y, rx, ry, fill, sw = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${K}" stroke-width="${sw}"/>`;
  const line = (d, w = 4, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shape = (d, fill, sw = 4) => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const cloud = (x, y, s = 1, o = .95) => `<path transform="translate(${x} ${y}) scale(${s})" d="M18 40h64a17 17 0 0 0 1-34 24 24 0 0 0-44-5A19 19 0 0 0 18 40z" fill="#fff" opacity="${o}"/>`;
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shape("M-9 0v-50h18V0z", "#a8703c")}${shape("M0-150c30 0 44 22 38 42 18 12 14 48-16 50h-44c-30-2-34-38-16-50-6-20 8-42 38-42z", "#6cc067")}</g>`;
  const win = (x, y, w, h) => box(x, y, w, h, "#bfe9ff", 12, 5) + cloud(x + w * .2, y + h * .3, w / 190) + line(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, 5);
  const row = (y, ...xs) => xs.map(x => [x, y]);

  const MAPS = [
    {
      id: "kitchen", en: "Kitchen", vi: "Nhà bếp", tint: "#ffe9c2",
      svg: flat(0, 0, 800, 440, "#fff1d2")
        + Array.from({ length: 10 }, (_, i) => flat(i * 80 + 2, 180, 76, 66, i % 2 ? "#ffe2b0" : "#ffebc7") + flat(i * 80 + 2, 250, 76, 66, i % 2 ? "#ffebc7" : "#ffe2b0")).join("")
        + flat(0, 440, 800, 80, "#e9b981") + line("M0 440h800")
        + win(500, 36, 112, 112)
        + box(28, 150, 444, 16, "#c98a4b", 6) + line("M70 168v16M430 168v16", 8)
        + box(-10, 330, 632, 112, "#ff9f80", 6) + box(-10, 326, 640, 18, "#fff8ea", 6)
        + [20, 172, 324, 476].map(x => box(x, 358, 134, 72, "#ffb59c", 8, 3) + dot(x + 118, 392, 5, "#ffd76b", 3)).join("")
        + box(640, 96, 142, 352, "#a9dcf2", 18, 5) + line("M640 214h142", 5) + line("M660 150v38M660 240v60", 7)
        + oval(330, 494, 300, 22, "#ffd76b"),
      spots: { on: [...row(152, 84, 196, 308, 418), ...row(330, 74, 196, 318, 440, 556), ...row(502, 120, 262, 404, 546)] },
      words: { on: ["apple", "banana", "orangefruit", "pear", "pineapple", "lemon", "watermelon", "coconut", "sandwich", "hotdog", "icecream", "mooncake", "egg", "milk", "water", "juice", "yogurt", "sweets", "doughnut", "sausages", "seafood"] },
    },
    {
      id: "bedroom", en: "Bedroom", vi: "Phòng ngủ", tint: "#e6dcff",
      svg: flat(0, 0, 800, 400, "#e9defd")
        + Array.from({ length: 24 }, (_, i) => `<circle cx="${(i % 8) * 106 + (i > 7 && i < 16 ? 80 : 28)}" cy="${Math.floor(i / 8) * 108 + 36}" r="6" fill="#fff" opacity=".7"/>`).join("")
        + flat(0, 400, 800, 120, "#f0c592") + line("M0 400h800")
        + win(80, 40, 160, 120)
        + shape("M66 30h188v14H66z", "#ff8fb1") + shape("M70 44c28 60 10 90-6 126h34c10-50 8-90-2-126zM250 44c-28 60-10 90 6 126h-34c-10-50-8-90 2-126z", "#ffb3ca")
        + box(316, 150, 320, 16, "#b98cf0", 6) + line("M352 168v14M600 168v14", 8)
        + box(8, 226, 26, 196, "#b98cf0", 10) + box(26, 336, 356, 66, "#7fc4f2", 16) + box(26, 318, 356, 34, "#fff", 16) + box(372, 290, 22, 132, "#b98cf0", 10)
        + box(462, 326, 312, 96, "#ffcf7a", 10) + line("M618 330v88", 4) + dot(598, 374, 6, "#fff", 3) + dot(638, 374, 6, "#fff", 3)
        + oval(400, 488, 350, 28, "#ffb3ca") + `<ellipse cx="400" cy="488" rx="318" ry="18" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 12"/>`,
      spots: { on: [...row(152, 366, 476, 586), ...row(324, 96, 208, 318), ...row(328, 516, 618, 720), ...row(502, 130, 265, 400, 535, 670)] },
      words: { on: ["hat", "dress", "skirt", "shorts", "tshirt", "sunglasses", "towel", "watch", "umbrella", "doll", "ball", "yoyo", "kite", "violin", "fan", "soap", "book", "robot", "teddy", "clown", "boat", "toybox", "car"] },
    },
    {
      id: "living", en: "Living room", vi: "Phòng khách", tint: "#ffd6e5",
      svg: flat(0, 0, 800, 400, "#d6f2e4") + Array.from({ length: 10 }, (_, i) => flat(i * 80, 0, 38, 400, "#c8ebd9")).join("")
        + flat(0, 400, 800, 120, "#e2b07a") + line("M0 400h800")
        + [100, 250, 400, 550].map((x, i) => line(`M${x} 14l-26 26M${x} 14l26 26`, 3) + box(x - 62, 38, 124, 124, ["#ffcf7a", "#ff9fb8", "#9fd4ff", "#c8a8f5"][i], 12, 5) + box(x - 50, 50, 100, 100, "#fff", 6, 3)).join("")
        + line("M712 400V190", 8) + shape("M664 196l22-76h52l22 76z", "#ffe28a") + oval(712, 402, 36, 9, "#8a5a34")
        + box(54, 226, 560, 130, "#ff8f7a", 34) + box(88, 322, 492, 66, "#ffb09e", 18) + line("M334 324v62", 4)
        + box(30, 284, 70, 116, "#ff8f7a", 26) + box(568, 284, 70, 116, "#ff8f7a", 26)
        + oval(390, 486, 360, 30, "#8fd0f5") + `<ellipse cx="390" cy="486" rx="322" ry="19" fill="none" stroke="#fff" stroke-width="4"/>`,
      spots: { on: [...row(148, 100, 250, 400, 550), ...row(334, 160, 275, 393, 508), ...row(504, 120, 255, 390, 525, 660)] },
      words: { on: ["mummy", "daddy", "brother", "sister", "grandma", "grandad", "family", "friends", "happy", "sad", "angry", "hungry", "cold", "monster", "santa", "gift", "christmastree", "snowman", "gingerbread", "cat", "dog", "queen", "quiet", "mouse", "violin", "book", "robot", "teddy", "toybox"] },
    },
    {
      id: "class", en: "Classroom", vi: "Lớp học", tint: "#ffe28a",
      svg: flat(0, 0, 800, 400, "#fff6cf") + flat(0, 400, 800, 120, "#dba56c") + line("M0 400h800")
        + box(40, 26, 480, 160, "#b87a45", 12, 5) + box(54, 40, 452, 132, "#3f8f6b", 6, 3) + line("M70 190h60M400 190h40", 7, "#fff")
        + win(580, 34, 180, 130)
        + box(20, 328, 360, 20, "#f5c078", 8) + line("M50 350v88M350 350v88", 12, "#8a5a34")
        + box(420, 328, 360, 20, "#f5c078", 8) + line("M450 350v88M750 350v88", 12, "#8a5a34")
        + oval(400, 490, 340, 24, "#a6dd8f"),
      spots: { board: row(156, 116, 226, 336, 446), on: [...row(330, 84, 200, 316, 484, 600, 716), ...row(504, 140, 270, 400, 530, 660)] },
      words: {
        board: ["circle", "square", "triangle", "red", "yellow", "blue", "green", "orange", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "star"],
        on: ["backpack", "book", "chair", "crayon", "gluestick", "pencil", "scissors", "pen", "ink", "computer", "teacher", "flag"],
      },
    },
    {
      id: "park", en: "Park", vi: "Công viên", tint: "#c7f0b5",
      svg: flat(0, 0, 800, 300, "#bfe9ff") + cloud(60, 60, 1.2) + cloud(350, 30, .9) + cloud(610, 80, 1.3)
        + shape("M-10 290c120-90 260-80 380-20 140-70 300-70 440 0v260H-10z", "#a6dd8f") + shape("M-10 380c200-50 420-50 820 0v160H-10z", "#8dcf74")
        + shape("M330 530c10-70 60-100 40-150-12-34 20-60 44-84l26 4c-14 30-30 50-16 84 22 56-10 90 10 146z", "#f3d9a0", 3)
        + tree(46, 320, .95) + tree(752, 318, 1)
        + line("M560 300l26-92h84l26 92M586 208h84M608 210v60M646 210v60", 7, "#e8742a") + box(600, 268, 54, 10, "#ffcf3d", 4, 3),
      spots: { sky: row(140, 160, 290, 420, 550, 670), on: [...row(316, 150, 270, 480), ...row(408, 90, 216, 340, 466, 590, 712), ...row(508, 130, 262, 394, 526, 658)] },
      words: {
        sky: ["sun", "bird", "flyaway", "kite", "plane", "jet", "sunny", "rainy", "windy", "stormy", "snowy"],
        on: ["flowers", "rose", "dog", "cat", "bike", "ball", "car", "nest", "ant", "rabbit", "mouse", "house", "train", "run", "jump", "lake", "girl", "playing", "snowman"],
      },
    },
    {
      id: "beach", en: "Beach", vi: "Bãi biển", tint: "#cdeffd",
      svg: flat(0, 0, 800, 170, "#c9efff") + cloud(80, 40, 1.1) + cloud(560, 30, 1.2)
        + flat(0, 160, 800, 220, "#4fbce8") + line("M0 160h800", 4)
        + [200, 250, 300].map((y, j) => line(`M${j % 2 ? -20 : 10} ${y}` + "q20-12 40 0t40 0".repeat(11), 4, "#a8e4fb")).join("")
        + shape("M-10 366c120-34 220 14 340-6s260-30 480 4v170H-10z", "#ffe3a3")
        + line("M-10 358c120-34 220 14 340-6s260-30 480 4", 8, "#fff")
        + `<g fill="#e9c27a">${[[60, 420], [190, 400], [330, 512], [460, 404], [600, 420], [740, 400], [700, 508], [40, 506]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join("")}</g>`,
      spots: { sky: row(132, 110, 400, 690), sea: [...row(232, 90, 246, 402, 558, 714), ...row(322, 168, 324, 480, 636)], on: [...row(416, 80, 208, 336, 464, 592, 720)], low: row(512, 144, 272, 400, 528, 656) },
      words: {
        sky: ["sun", "plane", "bird"],
        sea: ["whale", "shark", "fish", "turtle", "octopus", "jellyfish", "ray", "bananaboat", "boat", "swimming"],
        on: ["sandcastle", "bucket", "shovel", "shell", "float", "ball", "towel", "sunglasses", "umbrella", "lobster", "starfish", "coconut", "walrus"],
      },
    },
    {
      id: "zoo", en: "Zoo", vi: "Sở thú", tint: "#d9f7d0",
      svg: flat(0, 0, 800, 240, "#cdf0ff") + cloud(250, 30, 1) + cloud(560, 44, 1.1)
        + shape("M-10 200c180-50 560-60 820 0v340H-10z", "#b4e39a") + shape("M-10 296h820v240H-10z", "#9bd67f") + shape("M-10 404h820v130H-10z", "#f3d9a0")
        + tree(50, 226, 1) + tree(754, 226, 1)
        + [290, 398].map(y => box(-10, y, 820, 9, "#c98a4b", 3, 3) + Array.from({ length: 17 }, (_, i) => box(i * 50 - 4, y - 14, 10, 34, "#e0a562", 4, 3)).join("")).join("")
        + oval(664, 366, 92, 18, "#7fd0f2"),
      spots: { sky: row(120, 200, 400, 600), on: [...row(272, 160, 290, 420, 550, 666), ...row(382, 80, 210, 340, 470, 600, 724), ...row(504, 130, 262, 394, 526, 658)] },
      words: { sky: ["bird", "bat"], on: ["lion", "monkey", "elephant", "zebra", "gorilla", "kangaroo", "ostrich", "iguana", "snake", "fox", "horse", "turtle", "walrus", "vet", "mouse", "rabbit"] },
    },
    {
      id: "night", en: "Night party", vi: "Đêm hội", tint: "#ddd6ff",
      svg: flat(0, 0, 800, 520, "#3b3f7d") + flat(0, 150, 800, 180, "#555aa3", .6)
        + [[40, 40], [120, 96], [222, 30], [330, 70], [452, 26], [520, 104], [640, 34], [752, 84], [706, 150], [60, 170], [280, 160]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 + 2}" fill="#fff3b8"/>`).join("")
        + shape("M-10 300c140-90 260-60 400-20 150-60 280-50 420 10v250H-10z", "#4f8a6a") + shape("M-10 392c240-40 560-40 820 0v140H-10z", "#63a37b")
        + box(40, 236, 110, 78, "#8a6bd1", 6) + shape("M26 240l69-56 69 56z", "#e8742a") + box(62, 258, 26, 26, "#ffe28a", 4, 3) + box(104, 258, 26, 26, "#ffe28a", 4, 3)
        + line("M180 206q110 60 220 8t220-4 190 0", 4) + [[232, 226, "#ff7d9c"], [300, 234, "#ffcf3d"], [372, 224, "#7fd0f2"], [470, 198, "#ff9f5a"], [550, 200, "#8fe08a"], [650, 210, "#ff7d9c"], [730, 202, "#ffcf3d"]].map(([x, y, c]) => oval(x, y + 12, 11, 14, c, 3)).join(""),
      spots: { sky: row(140, 110, 250, 390, 530, 670), on: [...row(326, 224, 350, 476, 602, 724), ...row(416, 90, 216, 342, 468, 594, 716), ...row(508, 152, 278, 404, 530, 656)] },
      words: {
        sky: ["moon", "star", "fireworks", "bat", "witch"],
        on: ["lantern", "mooncake", "moonlady", "rabbit", "pumpkin", "ghost", "skeleton", "blackcat", "campfire", "tent", "lamp", "flashlight", "flag"],
      },
    },
  ];
  // places that take the same things
  MAPS.forEach(m => { if (m.spots.low) { m.spots.on = [...m.spots.on, ...m.spots.low]; delete m.spots.low; } });

  /* pictures that are never in one round together: a child could rightly tap either of them */
  const APART = [
    ["family", "mummy", "friends"], ["family", "daddy"], ["family", "brother"], ["family", "sister"], ["family", "grandma"], ["family", "grandad"],
    ["grandma", "grandad"], ["mummy", "happy", "sister"], ["hungry", "daddy"], ["sister", "sad", "friends"], ["queen", "happy"],
    ["sun", "sunny"], ["rainy", "stormy", "snowy", "windy"], ["bird", "flyaway"], ["plane", "jet"],
    ["circle", "blue"], ["square", "yellow", "star"], ["triangle", "red"], ["star", "flag"],
    ["sandcastle", "bucket", "shovel"], ["bucket", "starfish"], ["flowers", "rose"], ["juice", "orangefruit", "watermelon"], ["lamp", "campfire", "lantern"],
    ["girl", "playing"], ["cold", "snowy", "snowman"], ["santa", "gift"], ["christmastree", "gift"],
    ["toybox", "car", "teddy"], ["boat", "bananaboat"],
  ];
  /* lesson sentences that do not fit the picture of their word (the square is yellow, the bird is one bird) */
  const SKIP = ["It's a blue square.", "Two little birds."];
  return { MAPS, APART, SKIP, art: m => `<svg viewBox="0 0 800 520" preserveAspectRatio="none" aria-hidden="true">${m.svg}</svg>` };
})();
