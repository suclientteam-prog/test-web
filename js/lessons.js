/* Learning English with Mây – lesson content.
   One entry per week of the class "Báo bài" PDFs (pdf/ folder), grouped by school month.
   Adding a week: add its words to WORDS, its picture to assets/images/<id>.webp, a WEEKS entry,
   then run `node tools/build.mjs` (lists the voice lines) and `python tools/make_audio.py` (records them). */
window.LESSONS = (() => {
  "use strict";

  /* ---------- word bank ----------
     a: the word inside a sentence ("I have a book.")  find: Listen & find prompt (default "Find the <en>.")
     pl: plural (Where are your ears?)  same: another word with the same English (never shown together) */
  const WORDS = [
    // Tháng 8 – tuần 2: camping
    { id: "camping",    en: "camping",      vi: "cắm trại",          a: "camping", find: "Find camping." },
    { id: "tent",       en: "tent",         vi: "cái lều",           a: "a tent" },
    { id: "campfire",   en: "campfire",     vi: "lửa trại",          a: "a campfire" },
    { id: "mountains",  en: "mountains",    vi: "núi",               a: "mountains", pl: true },
    { id: "beach",      en: "beach",        vi: "bãi biển",          a: "a beach" },
    { id: "campbag",    en: "backpack",     vi: "cái ba lô",         a: "a backpack", same: "backpack" },
    { id: "lamp",       en: "camping lamp", vi: "đèn cắm trại",      a: "a camping lamp" },
    { id: "flashlight", en: "flashlight",   vi: "đèn pin",           a: "a flashlight" },
    // Tháng 8 – tuần 3: picnic
    { id: "picnic",     en: "picnic",       vi: "dã ngoại",          a: "a picnic" },
    { id: "basket",     en: "basket",       vi: "cái giỏ",           a: "a basket" },
    { id: "blanket",    en: "blanket",      vi: "tấm thảm",          a: "a blanket" },
    { id: "apple",      en: "apple",        vi: "quả táo",           a: "an apple" },
    { id: "banana",     en: "banana",       vi: "quả chuối",         a: "a banana" },
    { id: "sandwich",   en: "sandwich",     vi: "bánh mì kẹp",       a: "a sandwich" },
    { id: "hotdog",     en: "hot dog",      vi: "bánh mì xúc xích",  a: "a hot dog" },
    { id: "icecream",   en: "ice cream",    vi: "kem",               a: "an ice cream" },
    { id: "water",      en: "water",        vi: "nước",              a: "some water" },
    { id: "juice",      en: "juice",        vi: "nước ép",           a: "some juice" },
    { id: "milk",       en: "milk",         vi: "sữa",               a: "some milk" },
    // Tháng 8 – tuần 4: Vietnam (2/9)
    { id: "vietnam",    en: "Vietnam",      vi: "Việt Nam",          a: "Vietnam", find: "Find Vietnam." },
    { id: "flag",       en: "flag",         vi: "lá cờ",             a: "a flag" },
    { id: "star",       en: "star",         vi: "ngôi sao",          a: "a star" },
    { id: "yellow",     en: "yellow",       vi: "màu vàng",          a: "yellow", find: "Find yellow." },
    { id: "red",        en: "red",          vi: "màu đỏ",            a: "red", find: "Find red." },
    { id: "fireworks",  en: "fireworks",    vi: "pháo hoa",          a: "fireworks", pl: true },
    { id: "bird",       en: "bird",         vi: "con chim",          a: "a bird" },
    // Tháng 9 – tuần 3: school things
    { id: "backpack",   en: "backpack",     vi: "cái ba lô",         a: "a backpack", same: "campbag" },
    { id: "book",       en: "book",         vi: "quyển sách",        a: "a book" },
    { id: "chair",      en: "chair",        vi: "cái ghế",           a: "a chair" },
    { id: "crayon",     en: "crayon",       vi: "bút sáp màu",       a: "a crayon" },
    { id: "gluestick",  en: "glue stick",   vi: "keo dán",           a: "a glue stick" },
    { id: "pencil",     en: "pencil",       vi: "bút chì",           a: "a pencil" },
    { id: "table",      en: "table",        vi: "cái bàn",           a: "a table" },
    // Tháng 9 – tuần 4: Mid-Autumn
    { id: "moon",       en: "moon",         vi: "mặt trăng",         a: "the moon" },
    { id: "mooncake",   en: "moon cake",    vi: "bánh trung thu",    a: "a moon cake" },
    { id: "lantern",    en: "lantern",      vi: "đèn lồng",          a: "a lantern" },
    { id: "moonlady",   en: "moon lady",    vi: "chị Hằng",          a: "the moon lady" },
    { id: "rabbit",     en: "rabbit",       vi: "con thỏ",           a: "a rabbit" },
    // Tháng 9 – tuần 5: letter S
    { id: "school",     en: "school",       vi: "trường học",        a: "a school" },
    { id: "scissors",   en: "scissors",     vi: "cái kéo",           a: "scissors", pl: true },
    { id: "snake",      en: "snake",        vi: "con rắn",           a: "a snake" },
    { id: "tidyup",     en: "tidy up",      vi: "dọn dẹp",           a: "tidy up", noQuiz: true },
    // Tháng 10 – tuần 1: my face, feelings
    { id: "face",       en: "face",         vi: "khuôn mặt",         a: "a face" },
    { id: "ears",       en: "ears",         vi: "đôi tai",           a: "ears", pl: true },
    { id: "eyes",       en: "eyes",         vi: "đôi mắt",           a: "eyes", pl: true },
    { id: "mouth",      en: "mouth",        vi: "cái miệng",         a: "a mouth" },
    { id: "nose",       en: "nose",         vi: "cái mũi",           a: "a nose" },
    { id: "angry",      en: "angry",        vi: "tức giận",          a: "angry", find: "Who is angry?" },
    { id: "happy",      en: "happy",        vi: "vui vẻ",            a: "happy", find: "Who is happy?" },
    { id: "sad",        en: "sad",          vi: "buồn",              a: "sad", find: "Who is sad?" },
    { id: "monster",    en: "monster",      vi: "quái vật",          a: "a monster" },
    { id: "one",        en: "one",          vi: "số một",            a: "one", find: "Find number one." },
    // Tháng 10 – tuần 2: letter A, family
    { id: "ant",        en: "ant",          vi: "con kiến",          a: "an ant" },
    { id: "mummy",      en: "mummy",        vi: "mẹ",                a: "mummy", find: "Where is mummy?" },
    { id: "daddy",      en: "daddy",        vi: "bố",                a: "daddy", find: "Where is daddy?" },
    { id: "brother",    en: "brother",      vi: "anh / em trai",     a: "my brother", find: "Where is brother?" },
    { id: "sister",     en: "sister",       vi: "chị / em gái",      a: "my sister", find: "Where is sister?" },
    { id: "family",     en: "family",       vi: "gia đình",          a: "my family", find: "Find the family." },
    { id: "grandma",    en: "grandma",      vi: "bà",                a: "grandma", find: "Where is grandma?" },
    { id: "grandad",    en: "grandad",      vi: "ông",               a: "grandad", find: "Where is grandad?" },
    // Tháng 10 – tuần 3: actions, letter P
    { id: "jump",       en: "jump",         vi: "nhảy",              a: "jump", find: "Who can jump?" },
    { id: "run",        en: "run",          vi: "chạy",              a: "run", find: "Who can run?" },
    { id: "swim",       en: "swim",         vi: "bơi",               a: "swim", find: "Who can swim?" },
    { id: "gingerbread", en: "gingerbread man", vi: "người bánh gừng", a: "the gingerbread man" },
    { id: "paintbrush", en: "paintbrush",   vi: "cọ vẽ",             a: "a paintbrush" },
    { id: "pineapple",  en: "pineapple",    vi: "quả dứa",           a: "a pineapple" },
    // Tháng 10 – tuần 4: Halloween
    { id: "halloween",  en: "Halloween",    vi: "lễ Halloween",      a: "Halloween", find: "Find Halloween." },
    { id: "blackcat",   en: "black cat",    vi: "con mèo đen",       a: "a black cat" },
    { id: "witch",      en: "witch",        vi: "phù thủy",          a: "a witch" },
    { id: "ghost",      en: "ghost",        vi: "con ma",            a: "a ghost" },
    { id: "skeleton",   en: "skeleton",     vi: "bộ xương",          a: "a skeleton" },
    { id: "pumpkin",    en: "pumpkin",      vi: "quả bí ngô",        a: "a pumpkin" },
    // Tháng 11 – tuần 3: counting, colors, shapes
    { id: "boy",        en: "boy",          vi: "bạn trai",          a: "a boy" },
    { id: "girl",       en: "girl",         vi: "bạn gái",           a: "a girl" },
    { id: "children",   en: "children",     vi: "các bạn nhỏ",       a: "children", pl: true, find: "Find the children." },
    { id: "two",        en: "two",          vi: "số hai",            a: "two", find: "Find number two." },
    { id: "blue",       en: "blue",         vi: "màu xanh dương",    a: "blue", find: "Find blue." },
    { id: "circle",     en: "circle",       vi: "hình tròn",         a: "a circle" },
    { id: "square",     en: "square",       vi: "hình vuông",        a: "a square" },
    { id: "triangle",   en: "triangle",     vi: "hình tam giác",     a: "a triangle" },
    // Tháng 12 – tuần 1: little birds, letter I, friends (bird, igloo, iguana are above / in the summer words)
    { id: "comeback",   en: "come back",    vi: "bay về",            a: "come back", find: "Find come back." },
    { id: "flyaway",    en: "fly away",     vi: "bay đi",            a: "fly away", find: "Find fly away." },
    { id: "ink",        en: "ink",          vi: "lọ mực",            a: "ink", find: "Find the ink." },
    { id: "friends",    en: "friends",      vi: "những người bạn",   a: "friends", pl: true, find: "Find the friends." },
    // Tháng 12 – tuần 2: fruit, colors, big & small, bat, hungry (apple, banana, colors, one, two are above)
    { id: "orangefruit", en: "orange",      vi: "quả cam",           a: "an orange", find: "Find the orange." },
    { id: "pear",       en: "pear",         vi: "quả lê",            a: "a pear" },
    { id: "big",        en: "big",          vi: "to",                a: "big", find: "Find big." },
    { id: "small",      en: "small",        vi: "nhỏ",               a: "small", find: "Find small." },
    { id: "bat",        en: "bat",          vi: "con dơi",           a: "a bat" },
    { id: "hungry",     en: "hungry",       vi: "đói bụng",          a: "hungry", find: "Who is hungry?" },
    // Tháng 12 – tuần 3: letter T (table, teacher are above), treats
    { id: "train",      en: "train",        vi: "tàu hỏa",           a: "a train" },
    { id: "doughnut",   en: "doughnut",     vi: "bánh donut",        a: "a doughnut" },
    { id: "sweets",     en: "sweets",       vi: "kẹo",               a: "some sweets", pl: true },
    { id: "yogurt",     en: "yogurt",       vi: "sữa chua",          a: "some yogurt" },
    // Tháng 12 – tuần 4: numbers 1 – 10, Christmas (one, two, six, ten, gingerbread, snowy are above)
    { id: "three",      en: "three",        vi: "số ba",             a: "three", find: "Find number three." },
    { id: "four",       en: "four",         vi: "số bốn",            a: "four", find: "Find number four." },
    { id: "five",       en: "five",         vi: "số năm",            a: "five", find: "Find number five." },
    { id: "seven",      en: "seven",        vi: "số bảy",            a: "seven", find: "Find number seven." },
    { id: "eight",      en: "eight",        vi: "số tám",            a: "eight", find: "Find number eight." },
    { id: "nine",       en: "nine",         vi: "số chín",           a: "nine", find: "Find number nine." },
    { id: "santa",      en: "Santa",        vi: "ông già Noel",      a: "Santa" },
    { id: "gift",       en: "gift",         vi: "món quà",           a: "a gift" },
    { id: "christmastree", en: "Christmas tree", vi: "cây thông Noel", a: "a Christmas tree" },
    { id: "snowman",    en: "snowman",      vi: "người tuyết",       a: "a snowman" },
    { id: "cold",       en: "cold",         vi: "lạnh",              a: "cold", find: "Who is cold?" },
    // Tháng 12 – tuần 5: toys, in / on / under, furniture (ball, car, doll, chair, table, one, two, three are above)
    { id: "robot",      en: "robot",        vi: "rô-bốt",            a: "a robot" },
    { id: "teddy",      en: "teddy bear",   vi: "gấu bông",          a: "a teddy bear" },
    { id: "clown",      en: "clown",        vi: "chú hề",            a: "a clown" },
    { id: "boat",       en: "boat",         vi: "cái thuyền",        a: "a boat" },
    { id: "toybox",     en: "toy box",      vi: "thùng đồ chơi",     a: "a toy box" },
    { id: "in",         en: "in",           vi: "ở trong",           a: "in", find: "Who is in the box?" },
    { id: "on",         en: "on",           vi: "ở trên",            a: "on", find: "Who is on the box?" },
    { id: "under",      en: "under",        vi: "ở dưới",            a: "under", find: "Who is under the table?" },
    { id: "bed",        en: "bed",          vi: "cái giường",        a: "a bed" },
    { id: "shelf",      en: "shelf",        vi: "cái kệ",            a: "a shelf" },
    // Trước tháng 8 (hè) – flashcards of the summer class (Downloads/english-nemo2), deduplicated:
    // words already above (apple, ant, bird, banana, girl, juice, nose, pineapple, rabbit, water, yellow, red, blue,
    // beach, picnic, camping, hot dog, ice cream, mountains) keep their picture and are reused by id.
    // ABC A – F
    { id: "cat",        en: "cat",          vi: "con mèo",           a: "a cat" },
    { id: "computer",   en: "computer",     vi: "máy tính",          a: "a computer" },
    { id: "doll",       en: "doll",         vi: "búp bê",            a: "a doll" },
    { id: "dog",        en: "dog",          vi: "con chó",           a: "a dog" },
    { id: "elephant",   en: "elephant",     vi: "con voi",           a: "an elephant" },
    { id: "egg",        en: "egg",          vi: "quả trứng",         a: "an egg" },
    { id: "fish",       en: "fish",         vi: "con cá",            a: "a fish" },
    { id: "fan",        en: "fan",          vi: "cái quạt",          a: "a fan" },
    // ABC G – L
    { id: "gorilla",    en: "gorilla",      vi: "con khỉ đột",       a: "a gorilla" },
    { id: "house",      en: "house",        vi: "ngôi nhà",          a: "a house" },
    { id: "horse",      en: "horse",        vi: "con ngựa",          a: "a horse" },
    { id: "igloo",      en: "igloo",        vi: "nhà băng",          a: "an igloo" },
    { id: "iguana",     en: "iguana",       vi: "con kỳ nhông",      a: "an iguana" },
    { id: "jet",        en: "jet",          vi: "máy bay phản lực",  a: "a jet" },
    { id: "kangaroo",   en: "kangaroo",     vi: "con chuột túi",     a: "a kangaroo" },
    { id: "kite",       en: "kite",         vi: "con diều",          a: "a kite" },
    { id: "lemon",      en: "lemon",        vi: "quả chanh",         a: "a lemon" },
    { id: "lion",       en: "lion",         vi: "con sư tử",         a: "a lion" },
    // ABC M – R ("quite" on the card is a typo: the picture means quiet)
    { id: "monkey",     en: "monkey",       vi: "con khỉ",           a: "a monkey" },
    { id: "mouse",      en: "mouse",        vi: "con chuột",         a: "a mouse" },
    { id: "nest",       en: "nest",         vi: "cái tổ chim",       a: "a nest" },
    { id: "octopus",    en: "octopus",      vi: "con bạch tuộc",     a: "an octopus" },
    { id: "ostrich",    en: "ostrich",      vi: "con đà điểu",       a: "an ostrich" },
    { id: "pen",        en: "pen",          vi: "cái bút",           a: "a pen" },
    { id: "queen",      en: "queen",        vi: "nữ hoàng",          a: "a queen" },
    { id: "quiet",      en: "quiet",        vi: "im lặng",           a: "quiet", find: "Who is quiet?" },
    { id: "rose",       en: "rose",         vi: "bông hồng",         a: "a rose" },
    // ABC S – V
    { id: "sun",        en: "sun",          vi: "mặt trời",          a: "the sun" },
    { id: "soap",       en: "soap",         vi: "xà phòng",          a: "soap" },
    { id: "teacher",    en: "teacher",      vi: "cô giáo",           a: "a teacher" },
    { id: "ten",        en: "ten",          vi: "số mười",           a: "ten", find: "Find number ten." },
    { id: "up",         en: "up",           vi: "lên trên",          a: "up", find: "Which way is up?" },
    { id: "umbrella",   en: "umbrella",     vi: "cái ô",             a: "an umbrella" },
    { id: "vet",        en: "vet",          vi: "bác sĩ thú y",      a: "a vet" },
    { id: "violin",     en: "violin",       vi: "đàn vi-ô-lông",     a: "a violin" },
    // ABC W – Z
    { id: "watch",      en: "watch",        vi: "đồng hồ đeo tay",   a: "a watch" },
    { id: "fox",        en: "fox",          vi: "con cáo",           a: "a fox" },
    { id: "six",        en: "six",          vi: "số sáu",            a: "six", find: "Find number six." },
    { id: "yoyo",       en: "yo-yo",        vi: "con quay yo-yo",    a: "a yo-yo" },
    { id: "zebra",      en: "zebra",        vi: "con ngựa vằn",      a: "a zebra" },
    { id: "zoo",        en: "zoo",          vi: "sở thú",            a: "a zoo" },
    // colors & weather
    { id: "orange",     en: "orange",       vi: "màu cam",           a: "orange", find: "Find orange." },
    { id: "green",      en: "green",        vi: "màu xanh lá",       a: "green", find: "Find green." },
    { id: "sunny",      en: "sunny",        vi: "trời nắng",         a: "sunny", find: "Find sunny." },
    { id: "rainy",      en: "rainy",        vi: "trời mưa",          a: "rainy", find: "Find rainy." },
    { id: "windy",      en: "windy",        vi: "trời gió",          a: "windy", find: "Find windy." },
    { id: "snowy",      en: "snowy",        vi: "trời có tuyết",     a: "snowy", find: "Find snowy." },
    { id: "stormy",     en: "stormy",       vi: "trời bão",          a: "stormy", find: "Find stormy." },
    // under the sea
    { id: "starfish",   en: "starfish",     vi: "con sao biển",      a: "a starfish" },
    { id: "whale",      en: "whale",        vi: "cá voi",            a: "a whale" },
    { id: "shark",      en: "shark",        vi: "cá mập",            a: "a shark" },
    { id: "jellyfish",  en: "jellyfish",    vi: "con sứa",           a: "a jellyfish" },
    { id: "turtle",     en: "turtle",       vi: "con rùa",           a: "a turtle" },
    { id: "walrus",     en: "walrus",       vi: "con hải mã",        a: "a walrus" },
    { id: "lobster",    en: "lobster",      vi: "tôm hùm",           a: "a lobster" },
    { id: "ray",        en: "ray",          vi: "cá đuối",           a: "a ray" },
    // at the beach
    { id: "sea",        en: "sea",          vi: "biển",              a: "the sea" },
    { id: "sand",       en: "sand",         vi: "cát",               a: "sand" },
    { id: "pool",       en: "pool",         vi: "bể bơi",            a: "a pool" },
    { id: "sandcastle", en: "sandcastle",   vi: "lâu đài cát",       a: "a sandcastle" },
    { id: "shell",      en: "shell",        vi: "vỏ sò",             a: "a shell" },
    { id: "float",      en: "float",        vi: "phao bơi",          a: "a float" },
    { id: "bucket",     en: "bucket",       vi: "cái xô",            a: "a bucket" },
    { id: "shovel",     en: "shovel",       vi: "cái xẻng",          a: "a shovel" },
    { id: "ball",       en: "ball",         vi: "quả bóng",          a: "a ball" },
    { id: "bananaboat", en: "banana boat",  vi: "thuyền chuối",      a: "a banana boat" },
    // summer food & fun
    { id: "watermelon", en: "watermelon",   vi: "dưa hấu",           a: "watermelon" },
    { id: "coconut",    en: "coconut",      vi: "quả dừa",           a: "a coconut" },
    { id: "seafood",    en: "seafood",      vi: "hải sản",           a: "seafood" },
    { id: "sausages",   en: "sausages",     vi: "xúc xích",          a: "sausages", pl: true },
    { id: "fishing",    en: "fishing",      vi: "câu cá",            a: "fishing", find: "Who is fishing?" },
    { id: "swimming",   en: "swimming",     vi: "đang bơi",          a: "swimming", find: "Who is swimming?" },
    { id: "playing",    en: "playing",      vi: "đang chơi",         a: "playing", find: "Who is playing?" },
    // places & transport
    { id: "river",      en: "river",        vi: "dòng sông",         a: "a river" },
    { id: "lake",       en: "lake",         vi: "cái hồ",            a: "a lake" },
    { id: "sky",        en: "sky",          vi: "bầu trời",          a: "the sky" },
    { id: "flowers",    en: "flowers",      vi: "những bông hoa",    a: "flowers", pl: true },
    { id: "trees",      en: "trees",        vi: "cây",               a: "trees", pl: true },
    { id: "car",        en: "car",          vi: "ô tô",              a: "a car" },
    { id: "plane",      en: "plane",        vi: "máy bay",           a: "a plane" },
    { id: "bike",       en: "bike",         vi: "xe đạp",            a: "a bike" },
    // summer clothes
    { id: "hat",        en: "hat",          vi: "cái mũ",            a: "a hat" },
    { id: "dress",      en: "dress",        vi: "váy liền",          a: "a dress" },
    { id: "skirt",      en: "skirt",        vi: "chân váy",          a: "a skirt" },
    { id: "shorts",     en: "shorts",       vi: "quần soóc",         a: "shorts", pl: true },
    { id: "tshirt",     en: "T-shirt",      vi: "áo phông",          a: "a T-shirt" },
    { id: "sunglasses", en: "sunglasses",   vi: "kính râm",          a: "sunglasses", pl: true },
    { id: "bag",        en: "bag",          vi: "cái túi",           a: "a bag" },
    { id: "towel",      en: "towel",        vi: "khăn tắm",          a: "a towel" },
    // counting pictures for "How many …?" (only used as question pictures, never in a day's flashcards)
    { id: "n_boy1",     en: "one boy",      vi: "một bạn trai",      a: "one boy", noQuiz: true },
    { id: "n_boy2",     en: "two boys",     vi: "hai bạn trai",      a: "two boys", noQuiz: true },
    { id: "n_girl1",    en: "one girl",     vi: "một bạn gái",       a: "one girl", noQuiz: true },
    { id: "n_girl2",    en: "two girls",    vi: "hai bạn gái",       a: "two girls", noQuiz: true },
    { id: "n_kids2",    en: "two children", vi: "hai bạn nhỏ",       a: "two children", noQuiz: true },
    { id: "n_bird1",    en: "one bird",     vi: "một con chim",      a: "one bird", noQuiz: true },
    { id: "n_bird2",    en: "two birds",    vi: "hai con chim",      a: "two birds", noQuiz: true },
    { id: "n_gift1",    en: "one gift",     vi: "một món quà",       a: "one gift", noQuiz: true },
    { id: "n_gift2",    en: "two gifts",    vi: "hai món quà",       a: "two gifts", noQuiz: true },
    { id: "n_gift3",    en: "three gifts",  vi: "ba món quà",        a: "three gifts", noQuiz: true },
    { id: "n_doll1",    en: "one doll",     vi: "một búp bê",        a: "one doll", noQuiz: true },
    { id: "n_doll2",    en: "two dolls",    vi: "hai búp bê",        a: "two dolls", noQuiz: true },
    { id: "n_doll3",    en: "three dolls",  vi: "ba búp bê",         a: "three dolls", noQuiz: true },
    { id: "n_robot1",   en: "one robot",    vi: "một rô-bốt",        a: "one robot", noQuiz: true },
    { id: "n_robot2",   en: "two robots",   vi: "hai rô-bốt",        a: "two robots", noQuiz: true },
    { id: "n_robot3",   en: "three robots", vi: "ba rô-bốt",         a: "three robots", noQuiz: true },
    // place pictures for "Where is …?" (question pictures only, like the counting pictures)
    { id: "p_ollie_on_table",   en: "on the table",    vi: "trên bàn",       a: "on the table", noQuiz: true, find: "Ollie is on the table." },
    { id: "p_ollie_under_bed",  en: "under the bed",   vi: "dưới gầm giường", a: "under the bed", noQuiz: true, find: "Ollie is under the bed." },
    { id: "p_ollie_in_box",     en: "in the toy box",  vi: "trong thùng đồ chơi", a: "in the toy box", noQuiz: true, find: "Ollie is in the toy box." },
    { id: "p_car_under_bed",    en: "under the bed",   vi: "dưới gầm giường", a: "under the bed", noQuiz: true, find: "The car is under the bed." },
    { id: "p_car_on_shelf",     en: "on the shelf",    vi: "trên kệ",        a: "on the shelf", noQuiz: true, find: "The car is on the shelf." },
    { id: "p_car_in_box",       en: "in the toy box",  vi: "trong thùng đồ chơi", a: "in the toy box", noQuiz: true, find: "The car is in the toy box." },
    { id: "p_ball_on_chair",    en: "on the chair",    vi: "trên ghế",       a: "on the chair", noQuiz: true, find: "The ball is on the chair." },
    { id: "p_ball_under_table", en: "under the table", vi: "dưới gầm bàn",   a: "under the table", noQuiz: true, find: "The ball is under the table." },
    { id: "p_ball_in_box",      en: "in the toy box",  vi: "trong thùng đồ chơi", a: "in the toy box", noQuiz: true, find: "The ball is in the toy box." },
  ];
  const EDGES = ["#ff4f9a", "#ff2d2d", "#a83232", "#7a3a10", "#f07a10", "#7cc02a", "#1a8ac6", "#8a4fd8", "#e0a800"];
  WORDS.forEach((w, i) => { w.edge = EDGES[i % EDGES.length]; });
  const W = Object.fromEntries(WORDS.map(w => [w.id, w]));

  /* ---------- weeks (school calendar) ----------
     days: what was taught on which day (the "Ngày học" pages)
     qa:   the "Cấu trúc" box, as listen-and-choose questions
       ask   – a picture + a question; the child chooses the answer sentence
       yesno – "Do you have …?" / "Do you want …?"; the child looks at the picture and chooses yes or no
       point – "Where is your …? Point to the …" – the child taps the right picture
       say   – a sentence to listen to and say together
     {a} / {en} in a sentence are replaced by the word.
     extra: special activities of the week; song: the class song (YouTube) */
  const SONG_FAMILY = "https://youtu.be/d_WQEw13TCo?si=UbhVZFhQyYRm0I9p";
  const SONG_MOON = "https://youtu.be/tyxhkJau1O0?si=nCEM7StysrX0Qn9J";
  /* before August: the summer class flashcards, as lessons (pre: true → "Bài 1, 2…", not part of the school tests).
     ABC lessons: one "day" per letter. */
  const abc = (letters) => letters.map(([l, ws]) => ({ d: l, label: `Letter ${l}`, words: ws }));
  const abcSay = (letters) => ({ type: "say", lines: letters.map(([l, ws]) => `${l} is for ${W[ws[0]].en}.`), pic: letters[0][1][0] });
  const ABC1 = [["A", ["apple", "ant"]], ["B", ["bird", "banana"]], ["C", ["cat", "computer"]], ["D", ["doll", "dog"]], ["E", ["elephant", "egg"]], ["F", ["fish", "fan"]]];
  const ABC2 = [["G", ["gorilla", "girl"]], ["H", ["house", "horse"]], ["I", ["igloo", "iguana"]], ["J", ["jet", "juice"]], ["K", ["kangaroo", "kite"]], ["L", ["lemon", "lion"]]];
  const ABC3 = [["M", ["monkey", "mouse"]], ["N", ["nose", "nest"]], ["O", ["octopus", "ostrich"]], ["P", ["pineapple", "pen"]], ["Q", ["queen", "quiet"]], ["R", ["rabbit", "rose"]]];
  const ABC4 = [["S", ["sun", "soap"]], ["T", ["teacher", "ten"]], ["U", ["umbrella", "up"]], ["V", ["vet", "violin"]]];
  const ABC5 = [["W", ["watch", "water"]], ["X", ["fox", "six"]], ["Y", ["yellow", "yoyo"]], ["Z", ["zebra", "zoo"]]];
  const PRE = (n, en, vi, theme, cover, days, qa) => ({
    id: "t7w" + n, month: 7, pre: true, from: `2026-07-${String(n).padStart(2, "0")}`, to: `2026-07-${String(n).padStart(2, "0")}`,
    dates: "Hè 2026", en, vi, theme, cover, days, qa, extra: [],
  });
  const WHAT = items => ({ type: "ask", q: "What is it?", a: "It's {a}.", items });
  const WEEKS = [
    PRE(1, "ABC: A – F", "Chữ cái A – F", "abc", "elephant", abc(ABC1), [
      WHAT(["apple", "ant", "bird", "banana", "cat", "computer", "doll", "dog", "elephant", "egg", "fish", "fan"]), abcSay(ABC1)]),
    PRE(2, "ABC: G – L", "Chữ cái G – L", "abc", "lion", abc(ABC2), [
      WHAT(["gorilla", "house", "horse", "igloo", "iguana", "jet", "kangaroo", "kite", "lemon", "lion"]),
      { type: "ask", q: "Who is she?", a: "She is {a}.", items: ["girl"] }, abcSay(ABC2)]),
    PRE(3, "ABC: M – R", "Chữ cái M – R", "abc", "monkey", abc(ABC3), [
      WHAT(["monkey", "mouse", "nose", "nest", "octopus", "ostrich", "pineapple", "pen", "rabbit", "rose"]),
      { type: "ask", q: "Who is she?", a: "She is {a}.", items: ["queen"] },
      { type: "say", lines: ["Be quiet, please."], pic: "quiet" }, abcSay(ABC3)]),
    PRE(4, "ABC: S – V", "Chữ cái S – V", "abc", "umbrella", abc(ABC4), [
      WHAT(["sun", "soap", "umbrella", "violin"]),
      { type: "ask", q: "Who is she?", a: "She is {a}.", items: ["teacher", "vet"] },
      { type: "ask", q: "What number is it?", a: "It's {en}.", items: ["ten"] },
      { type: "say", lines: ["Stand up!"], pic: "up" }, abcSay(ABC4)]),
    PRE(5, "ABC: W – Z", "Chữ cái W – Z", "abc", "zebra", abc(ABC5), [
      WHAT(["watch", "fox", "yoyo", "zebra", "zoo"]),
      { type: "ask", q: "What number is it?", a: "It's {en}.", items: ["six"] },
      { type: "ask", q: "What color is it?", a: "It's {en}.", items: ["yellow"] }, abcSay(ABC5)]),
    PRE(6, "Colors & weather", "Màu sắc & thời tiết", "color", "sunny", [
      { d: "Colors", label: "Colors", words: ["red", "orange", "yellow", "green", "blue"] },
      { d: "Weather", label: "Weather", words: ["sunny", "rainy", "windy", "snowy", "stormy"] }], [
      { type: "ask", q: "What color is it?", a: "It's {en}.", items: ["red", "orange", "yellow", "green", "blue"] },
      { type: "ask", q: "How's the weather?", a: "It's {en}.", items: ["sunny", "rainy", "windy", "snowy", "stormy"] }]),
    PRE(7, "Under the sea", "Dưới đáy biển", "sea", "whale", [
      { d: "Sea animals", label: "Sea animals", words: ["starfish", "whale", "shark", "jellyfish", "turtle", "walrus", "lobster", "ray"] },
      { d: "ABC", label: "Review", words: ["fish", "octopus"], review: true }], [
      WHAT(["starfish", "whale", "shark", "jellyfish", "turtle", "walrus", "lobster", "ray", "fish", "octopus"]),
      { type: "ask", q: "What can you see?", a: "I can see {a}.", items: ["whale", "shark", "turtle", "starfish", "jellyfish", "fish"] }]),
    PRE(8, "At the beach", "Đi biển", "beach", "sandcastle", [
      { d: "Beach", label: "Beach", words: ["sea", "sand", "beach", "pool", "sandcastle", "shell"] },
      { d: "Beach toys", label: "Beach toys", words: ["bucket", "shovel", "ball", "float", "bananaboat"] }], [
      { type: "ask", q: "What do you have?", a: "I have {a}.", items: ["bucket", "shovel", "ball", "float", "shell"] },
      { type: "ask", q: "Where are you?", a: "I'm at the {en}.", items: ["beach", "pool"] },
      WHAT(["sea", "sand", "sandcastle", "bananaboat"]),
      { type: "say", lines: ["Let's go to the beach!"], pic: "beach" }]),
    PRE(9, "Summer food", "Đồ ăn mùa hè", "summer", "watermelon", [
      { d: "Summer food", label: "Food", words: ["icecream", "watermelon", "juice", "coconut", "hotdog", "seafood", "sausages"] }], [
      { type: "yesno", q: "Do you want {a}?", yes: "Yes, please.", no: "No, thank you.", scene: "want", items: ["icecream", "watermelon", "juice", "coconut", "hotdog", "sausages"] },
      WHAT(["icecream", "watermelon", "coconut", "seafood", "sausages", "hotdog"])]),
    PRE(10, "Summer fun", "Vui chơi mùa hè", "summer", "fishing", [
      { d: "Summer fun", label: "Fun", words: ["camping", "fishing", "swimming", "playing", "picnic"] }], [
      { type: "ask", q: "What are you doing?", a: "I'm {en}.", items: ["camping", "fishing", "swimming", "playing"] },
      { type: "say", lines: ["Let's have a picnic!"], pic: "picnic" }]),
    PRE(11, "Places & transport", "Nơi chốn & xe cộ", "places", "plane", [
      { d: "Places", label: "Places", words: ["mountains", "river", "lake", "sky", "flowers", "trees"] },
      { d: "Transport", label: "Transport", words: ["car", "plane", "bike"] }], [
      { type: "ask", q: "What can you see?", a: "I can see {a}.", items: ["mountains", "river", "lake", "sky", "flowers", "trees"] },
      { type: "ask", q: "How do you go?", a: "I go by {en}.", items: ["car", "plane", "bike"] }]),
    PRE(12, "Summer clothes", "Quần áo mùa hè", "clothes", "tshirt", [
      { d: "Clothes", label: "Clothes", words: ["hat", "dress", "skirt", "shorts", "tshirt", "sunglasses"] },
      { d: "Bags", label: "Beach bag", words: ["bag", "towel"] }], [
      { type: "ask", q: "What are you wearing?", a: "I'm wearing {a}.", items: ["hat", "dress", "skirt", "shorts", "tshirt", "sunglasses"] },
      { type: "yesno", q: "Do you have {a}?", yes: "Yes, I do.", no: "No, I don't.", scene: "bag", items: ["towel", "hat", "sunglasses", "ball", "bucket"] }]),
    {
      id: "t8w2", month: 8, from: "2026-08-10", to: "2026-08-14", dates: "10 – 14/8",
      en: "Camping", vi: "Cắm trại", theme: "camp", cover: "tent",
      days: [
        { d: "10 – 14/8", words: ["camping", "tent", "campfire"] },
        { d: "11 – 14/8", words: ["mountains", "beach"] },
        { d: "12 – 14/8", words: ["campbag", "lamp", "flashlight"] },
      ],
      qa: [
        { type: "ask", q: "What do you need?", a: "I need {a}.", items: ["tent", "campfire", "campbag", "lamp", "flashlight"] },
        { type: "ask", q: "What is this?", a: "This is {a}.", items: ["tent", "campfire", "beach", "campbag", "lamp", "flashlight"] },
        { type: "yesno", q: "Do you have {a}?", yes: "Yes, I do.", no: "No, I don't.", scene: "bag", items: ["flashlight", "tent", "lamp", "campbag"] },
      ],
      extra: ["explore"],
    },
    {
      id: "t8w3", month: 8, from: "2026-08-17", to: "2026-08-21", dates: "17 – 21/8",
      en: "Picnic", vi: "Dã ngoại", theme: "picnic", cover: "basket",
      days: [
        { d: "17 – 21/8", words: ["picnic", "basket", "blanket"] },
        { d: "18 – 21/8", words: ["apple", "banana"] },
        { d: "19 – 21/8", words: ["sandwich", "hotdog", "icecream"] },
        { d: "20 – 21/8", words: ["water", "juice", "milk"] },
      ],
      qa: [
        { type: "ask", q: "What do you have?", a: "I have {a}.", items: ["basket", "blanket", "apple", "banana", "sandwich", "hotdog", "icecream"] },
        { type: "yesno", q: "Do you want {a}?", yes: "Yes, please.", no: "No, thank you.", scene: "want", items: ["banana", "apple", "sandwich", "hotdog", "icecream", "juice", "water", "milk"] },
      ],
      extra: ["explore"],
    },
    {
      id: "t8w4", month: 8, from: "2026-08-24", to: "2026-08-28", dates: "24 – 28/8",
      en: "Vietnam", vi: "Ngày 2/9", theme: "vietnam", cover: "flag",
      days: [
        { d: "24 – 28/8", words: ["vietnam", "flag", "star"] },
        { d: "25 – 28/8", words: ["yellow", "red"] },
        { d: "26 – 28/8", words: ["fireworks", "bird"] },
      ],
      qa: [
        { type: "ask", q: "What is this?", a: "This is {a}.", items: ["flag", "star", "bird"] },
        { type: "ask", q: "What can you see?", a: "I can see {a}.", items: ["flag", "star", "bird", "fireworks"] },
        { type: "say", lines: ["I love Vietnam."], pic: "vietnam" },
      ],
      extra: ["explore"],
    },
    {
      id: "t9w3", month: 9, from: "2026-09-14", to: "2026-09-18", dates: "14 – 18/9",
      en: "School things", vi: "Đồ dùng học tập", theme: "school", cover: "backpack",
      days: [{ d: "14 – 18/9", words: ["backpack", "book", "chair", "crayon", "gluestick", "pencil", "table"] }],
      qa: [
        { type: "ask", q: "What is this?", a: "This is {a}.", items: ["backpack", "book", "chair", "crayon", "gluestick", "pencil", "table"] },
        { type: "ask", q: "What do you have?", a: "I have {a}.", items: ["backpack", "book", "crayon", "gluestick", "pencil"] },
      ],
      extra: ["pack"],
    },
    {
      id: "t9w4", month: 9, from: "2026-09-21", to: "2026-09-25", dates: "21 – 25/9",
      en: "Mid-Autumn", vi: "Trung thu", theme: "moon", cover: "lantern", song: SONG_MOON,
      days: [{ d: "21 – 25/9", words: ["moon", "mooncake", "lantern", "moonlady", "rabbit"] }],
      qa: [
        { type: "ask", q: "What is it?", a: "It's {a}.", items: ["moon", "mooncake", "lantern", "rabbit"] },
        { type: "ask", q: "Who is this?", a: "Moon lady.", items: ["moonlady"] },
      ],
      extra: ["moon"],
    },
    {
      id: "t9w5", month: 9, from: "2026-09-28", to: "2026-10-02", dates: "28/9 – 02/10",
      en: "Letter S", vi: "Chữ S", theme: "school", cover: "snake",
      days: [
        { d: "28, 29/9 + 01, 02/10", words: ["school", "scissors", "snake"] },
        { d: "30/9 – 02/10", words: ["tidyup"] },
        { d: "01, 02/10", words: ["backpack", "book", "chair", "crayon", "gluestick", "pencil", "table"], review: true },
      ],
      letter: "S",
      qa: [
        { type: "ask", q: "What is this?", a: "This is {a}.", over: { scissors: "These are scissors." }, items: ["school", "scissors", "snake", "book", "chair", "table"] },
        { type: "ask", q: "What do you have?", a: "I have {a}.", items: ["book", "pencil", "crayon", "scissors"] },
      ],
      extra: ["letter", "tidy"],
    },
    {
      id: "t10w1", month: 10, from: "2026-10-05", to: "2026-10-09", dates: "05 – 09/10",
      en: "My face & feelings", vi: "Khuôn mặt & cảm xúc", theme: "face", cover: "happy",
      days: [
        { d: "05, 06/10", words: ["face", "ears", "eyes", "mouth", "nose"] },
        { d: "07, 08/10", words: ["angry", "happy", "sad"] },
        { d: "08/10", words: ["monster", "one"] },
        { d: "09/10", words: ["backpack", "book", "chair", "crayon", "gluestick", "pencil", "table"], review: true },
      ],
      qa: [
        { type: "point", q: "Where is your {en}?", qPl: "Where are your {en}?", a: "Point to the {en}.", items: ["face", "ears", "eyes", "mouth", "nose"] },
        { type: "ask", q: "How are you?", a: "I'm {en}.", items: ["angry", "happy", "sad"] },
        { type: "ask", q: "What is it?", a: "It is {a}.", items: ["monster", "backpack", "book", "chair", "crayon", "pencil", "table"] },
      ],
      extra: [],
    },
    {
      id: "t10w2", month: 10, from: "2026-10-12", to: "2026-10-16", dates: "12 – 16/10",
      en: "Letter A & my family", vi: "Chữ A & gia đình", theme: "family", cover: "family", song: SONG_FAMILY,
      days: [
        { d: "13, 14/10", words: ["angry", "ant", "apple"] },
        { d: "13, 14/10", words: ["angry", "happy", "sad"], review: true },
        { d: "14/10", words: ["face", "ears", "eyes", "mouth", "nose"], review: true },
        { d: "14/10", words: ["backpack", "book", "chair", "crayon", "gluestick", "pencil", "table"], review: true },
        { d: "15/10", words: ["mummy", "daddy", "brother", "sister", "family"] },
        { d: "16/10", words: ["grandad", "grandma"] },
      ],
      letter: "A",
      qa: [
        { type: "ask", q: "Who is this?", a: "This is {a}.", items: ["mummy", "daddy", "brother", "sister", "grandma", "grandad"] },
        { type: "say", lines: ["I love my family."], pic: "family" },
        { type: "point", q: "Where is your {en}?", qPl: "Where are your {en}?", a: "Point to the {en}.", items: ["face", "ears", "eyes", "mouth", "nose"] },
        { type: "ask", q: "How are you?", a: "I'm {en}.", items: ["angry", "happy", "sad"] },
        { type: "ask", q: "What is it?", a: "It is {a}.", items: ["backpack", "book", "chair", "crayon", "pencil", "table"] },
      ],
      extra: ["letter"],
    },
    {
      id: "t10w3", month: 10, from: "2026-10-19", to: "2026-10-23", dates: "19 – 23/10",
      en: "Letter P & I can jump", vi: "Chữ P & vận động", theme: "family", cover: "jump", song: SONG_FAMILY,
      days: [
        { d: "19 – 21, 23/10", words: ["mummy", "daddy", "grandma", "grandad", "brother", "sister", "family"], review: true },
        { d: "20, 21/10", words: ["jump", "run", "swim", "gingerbread"] },
        { d: "22/10", words: ["paintbrush", "pencil", "pineapple"] },
      ],
      letter: "P",
      qa: [
        { type: "ask", q: "What can you do?", a: "I can {a}.", items: ["jump", "run", "swim"] },
        { type: "ask", q: "Who is this?", a: "This is {a}.", items: ["mummy", "daddy", "brother", "sister", "grandma", "grandad"] },
        { type: "say", lines: ["I love my mummy."], pic: "mummy" },
      ],
      extra: ["letter", "gingerbread"],
    },
    {
      id: "t10w4", month: 10, from: "2026-10-26", to: "2026-10-30", dates: "26 – 30/10",
      en: "Halloween", vi: "Lễ hội Halloween", theme: "halloween", cover: "pumpkin",
      days: [{ d: "26 – 30/10", words: ["halloween", "blackcat", "witch", "ghost", "skeleton", "pumpkin"] }],
      qa: [
        { type: "say", lines: ["Happy Halloween!"], pic: "halloween" },
        { type: "ask", q: "What is it?", a: "It's {a}.", items: ["blackcat", "ghost", "skeleton", "pumpkin"] },
        { type: "ask", q: "Who is she?", a: "She is {a}.", items: ["witch"] },
      ],
      extra: ["explore"],
    },
    {
      id: "t11w3", month: 11, from: "2026-11-23", to: "2026-11-27", dates: "23 – 27/11",
      en: "How many? Colors & shapes", vi: "Đếm số, màu sắc & hình học", theme: "shapes", cover: "triangle",
      days: [
        { d: "23, 27/11", words: ["boy", "girl", "children", "one", "two"] },
        { d: "24 – 27/11", words: ["red", "blue", "yellow"] },
        { d: "24 – 27/11", words: ["circle", "square", "triangle"] },
      ],
      qa: [
        { type: "ask", q: "How many boys are there?", a: "{a}.", items: ["n_boy1", "n_boy2"] },
        { type: "ask", q: "How many girls are there?", a: "{a}.", items: ["n_girl1", "n_girl2"] },
        { type: "ask", q: "How many children are there?", a: "{a}.", items: ["n_kids2"] },
        { type: "ask", q: "What color is it?", a: "It's {en}.", items: ["red", "blue", "yellow"] },
        { type: "ask", q: "What is it?", a: "It's {a}.", items: ["circle", "square", "triangle"] },
        { type: "say", lines: ["It's a blue circle."], pic: "circle" },
        { type: "say", lines: ["It's a yellow square."], pic: "square" },
        { type: "say", lines: ["It's a red triangle."], pic: "triangle" },
      ],
      extra: [],
    },
    {
      id: "t12w1", month: 12, from: "2026-11-30", to: "2026-12-04", dates: "30/11 – 04/12",
      en: "Little birds, letter I & friends", vi: "Chú chim nhỏ, chữ I & bạn bè", theme: "birds", cover: "flyaway",
      days: [
        { d: "30/11 + 01, 04/12", words: ["bird", "flyaway", "comeback"] },
        { d: "30/11 + 01, 04/12", words: ["one", "two"], review: true },
        { d: "02, 04/12", words: ["igloo", "iguana", "ink"] },
        { d: "03, 04/12", words: ["friends"] },
        { d: "03, 04/12", words: ["boy", "girl", "children"], review: true },
        { d: "03, 04/12", words: ["red", "blue", "yellow"], review: true },
        { d: "04/12", words: ["circle", "square", "triangle"], review: true },
      ],
      letter: "I",
      qa: [
        { type: "ask", q: "How many birds are there?", a: "{a}.", items: ["n_bird1", "n_bird2"] },
        { type: "say", lines: ["One little bird.", "Two little birds."], pic: "bird" },
        { type: "say", lines: ["Fly away, little bird!", "Come back, little bird!"], pic: "flyaway" },
        { type: "ask", q: "What is this?", a: "This is {a}.", items: ["igloo", "iguana", "ink"] },
        { type: "say", lines: ["I have friends."], pic: "friends" },
        { type: "ask", q: "What is it?", a: "It's {a}.", items: ["circle", "square", "triangle"] },
        { type: "say", lines: ["It's a blue square."], pic: "square" },
      ],
      extra: ["letter"],
    },
    {
      id: "t12w2", month: 12, from: "2026-12-07", to: "2026-12-11", dates: "07 – 11/12",
      en: "Fruit, colors, big & small", vi: "Hoa quả, màu sắc, to & nhỏ", theme: "fruit", cover: "pear",
      days: [
        { d: "07 – 11/12", words: ["apple", "banana", "orangefruit", "pear"] },
        { d: "07 – 09/12", words: ["red", "yellow", "orange", "green"], review: true },
        { d: "08 – 11/12", words: ["big", "small"] },
        { d: "10, 11/12", words: ["bat", "hungry"] },
        { d: "10, 11/12", words: ["one", "two"], review: true },
      ],
      qa: [
        { type: "ask", q: "What do you like to eat?", a: "I like to eat {en}s.", items: ["apple", "banana", "orangefruit", "pear"] },
        { type: "ask", q: "What has Annie got?", a: "Annie has got {a}.", items: ["apple", "banana", "orangefruit", "pear"] },
        { type: "ask", q: "What color is it?", a: "It's {en}.", items: ["red", "yellow", "orange", "green"] },
        { type: "ask", q: "Is it big or small?", a: "It's {en}.", items: ["big", "small"] },
        { type: "say", lines: ["It is a big green pear."], pic: "pear" },
        { type: "say", lines: ["It is a small red apple."], pic: "apple" },
        { type: "say", lines: ["It is a big yellow banana."], pic: "banana" },
        { type: "ask", q: "What is it?", a: "It's {a}.", items: ["bat", "orangefruit"] },
        { type: "say", lines: ["I'm hungry!", "I like to eat apples."], pic: "hungry" },
      ],
      extra: [],
    },
    {
      id: "t12w3", month: 12, from: "2026-12-14", to: "2026-12-18", dates: "14 – 18/12",
      en: "Letter T & sweet treats", vi: "Chữ T & đồ ăn ngọt", theme: "treats", cover: "doughnut",
      days: [
        { d: "14, 17, 18/12", words: ["table", "train", "teacher"] },
        { d: "15 – 18/12", words: ["doughnut", "sweets", "yogurt"] },
        { d: "17, 18/12", words: ["apple", "banana", "orangefruit", "pear"], review: true },
        { d: "17, 18/12", words: ["yellow", "orange", "green", "red"], review: true },
        { d: "17, 18/12", words: ["big", "small"], review: true },
        { d: "17, 18/12", words: ["bat", "hungry", "one", "two"], review: true },
      ],
      letter: "T",
      qa: [
        { type: "ask", q: "What is this?", a: "This is {a}.", items: ["table", "train", "teacher"] },
        { type: "ask", q: "What should you eat?", a: "{en}.", over: { apple: "Apples.", pear: "Pears." }, items: ["yogurt", "apple", "pear"] },
        { type: "ask", q: "What should you not eat?", a: "{en}.", over: { doughnut: "Doughnuts." }, items: ["sweets", "doughnut"] },
        { type: "ask", q: "What do you like to eat?", a: "I like to eat {en}s.", items: ["apple", "banana", "orangefruit", "pear"] },
        { type: "ask", q: "What has Annie got?", a: "Annie has got {a}.", items: ["doughnut", "yogurt", "banana", "pear"] },
        { type: "ask", q: "What is it?", a: "It is {a}.", items: ["doughnut", "train", "bat"] },
        { type: "say", lines: ["It is a big green pear."], pic: "pear" },
        { type: "say", lines: ["I'm hungry!", "I like to eat yogurt."], pic: "yogurt" },
      ],
      extra: ["letter"],
    },
    {
      id: "t12w4", month: 12, from: "2026-12-21", to: "2026-12-25", dates: "21 – 25/12",
      en: "Numbers 1 – 10 & Christmas", vi: "Số đếm 1 – 10 & Giáng sinh", theme: "christmas", cover: "santa",
      days: [
        { d: "21 – 25/12", words: ["three", "four", "five", "seven", "eight", "nine"] },
        { d: "21 – 25/12", words: ["santa", "gift", "christmastree", "snowman", "cold"] },
        { d: "21 – 25/12", words: ["one", "two", "six", "ten"], review: true },
        { d: "21 – 25/12", words: ["gingerbread", "snowy"], review: true },
      ],
      qa: [
        { type: "ask", q: "What number is it?", a: "{en}.", items: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] },
        { type: "ask", q: "How many gifts?", a: "{a}.", items: ["n_gift1", "n_gift2", "n_gift3"] },
        { type: "ask", q: "Who is he?", a: "He is {a}.", items: ["santa", "snowman", "gingerbread"] },
        { type: "ask", q: "What is this?", a: "This is {a}.", items: ["gift", "christmastree", "snowman"] },
        { type: "say", lines: ["It is snowy.", "I'm cold!"], pic: "cold" },
      ],
      extra: [],
    },
    {
      id: "t12w5", month: 12, from: "2026-12-28", to: "2027-01-01", dates: "28/12 – 01/01",
      en: "Toys: in, on, under", vi: "Đồ chơi: trong, trên, dưới", theme: "toys", cover: "toybox",
      days: [
        { d: "28, 29/12", words: ["ball", "car", "doll", "robot", "teddy", "clown", "boat", "toybox"] },
        { d: "28, 29/12", words: ["in", "on", "under"] },
        { d: "29 – 31/12", words: ["bed", "chair", "shelf", "table"] },
        { d: "31/12", words: ["one", "two", "three"], review: true },
      ],
      qa: [
        { type: "yesno", q: "Is this {a}?", yes: "Yes, it is.", no: "No, it isn't.", scene: "this", items: ["ball", "car", "doll", "robot", "teddy", "clown", "boat", "toybox"] },
        { type: "ask", q: "Where is Ollie?", a: "Ollie is {en}.", items: ["p_ollie_on_table", "p_ollie_under_bed", "p_ollie_in_box"] },
        { type: "ask", q: "Where is the car?", a: "The car is {en}.", items: ["p_car_under_bed", "p_car_on_shelf", "p_car_in_box"] },
        { type: "ask", q: "Where is the ball?", a: "The ball is {en}.", items: ["p_ball_on_chair", "p_ball_under_table", "p_ball_in_box"] },
        { type: "ask", q: "How many dolls?", a: "{a}.", items: ["n_doll1", "n_doll2", "n_doll3"] },
        { type: "ask", q: "How many robots?", a: "{a}.", items: ["n_robot1", "n_robot2", "n_robot3"] },
        { type: "say", lines: ["Put the ball in the box."], pic: "p_ball_in_box" },
        { type: "say", lines: ["Put the car in the box."], pic: "p_car_in_box" },
      ],
      extra: ["toybox"],
    },
  ];
  const MONTHS = [
    { id: 7,  en: "Summer",   vi: "Trước tháng 8", art: "sun" },
    { id: 8,  en: "August",   vi: "Tháng 8",  art: "beach" },
    { id: 9,  en: "September", vi: "Tháng 9", art: "school" },
    { id: 10, en: "October",  vi: "Tháng 10", art: "pumpkin" },
    { id: 11, en: "November", vi: "Tháng 11", art: "triangle" },
    { id: 12, en: "December", vi: "Tháng 12", art: "toybox" },
  ];

  /* ---------- tests (the school's "Lịch thi" sheets) ----------
     upTo: the test covers the weeks that started before that day */
  const EXAMS = [
    {
      id: "pc1", en: "Progress check 1", vi: "Kiểm tra định kỳ 1", cls: "Little Star 2", upTo: "2026-11-09",
      days: [
        { d: "2026-11-09", kind: "mock" }, { d: "2026-11-10", kind: "mock" },
        { d: "2026-11-11", kind: "speak" }, { d: "2026-11-12", kind: "speak" }, { d: "2026-11-13", kind: "speak" },
        { d: "2026-11-16", kind: "speak" }, { d: "2026-11-17", kind: "speak" }, { d: "2026-11-18", kind: "speak" },
        { d: "2026-11-19", kind: "backup" }, { d: "2026-11-20", kind: "backup" },
        { d: "2026-11-29", kind: "result" },
      ],
    },
  ];
  const EXAM_KINDS = {
    mock: { en: "Mock test", vi: "Thi thử" }, speak: { en: "Speaking test", vi: "Các lớp thi nói" },
    backup: { en: "Backup", vi: "Quay bổ sung" }, result: { en: "Result", vi: "Kết quả thi (dự kiến)" },
  };

  /* ---------- virtual teacher: what she says, and the answer Mây can copy ---------- */
  const TEACHER = {
    hello: { q: "Hello, Mây!", a: "Hello, teacher!" },
    chat: [
      { id: "feel", q: "How are you?", a: "I'm happy." },
      { id: "name", q: "What's your name?", a: "My name is Mây." },
      { id: "age", q: "How old are you?", a: null }, // answer = the age chosen on the teacher page
    ],
    ages: { 3: "I'm three.", 4: "I'm four.", 5: "I'm five.", 6: "I'm six.", 7: "I'm seven." },
    keys: {
      intro: "I'm your teacher. Let's talk!", turn: "Your turn!", repeat: "Can you say it?", together: "Let's say it together.",
      again: "Say it again, please.", good: "Good job, Mây!", bye: "Goodbye, Mây! See you next time!",
      speak: "Speaking test! Let's practice.", mock: "Mock test! Listen and choose.",
    },
  };
  WEEKS.forEach((wk, i) => {
    wk.n = WEEKS.filter((x, j) => j <= i && x.month === wk.month).length;
    wk.fresh = [...new Set(wk.days.filter(d => !d.review).flatMap(d => d.words))];
    wk.review = [...new Set(wk.days.filter(d => d.review).flatMap(d => d.words))].filter(id => !wk.fresh.includes(id));
    wk.all = [...wk.fresh, ...wk.review];
  });

  /* ---------- letters ---------- */
  const LETTERS = {
    S: { up: "S", low: "s", words: ["school", "scissors", "snake"], sound: "s_hiss", soundText: "sss", color: "#5dbb63" },
    A: { up: "A", low: "a", words: ["ant", "apple", "angry"], sound: "snd_a", soundText: "a, a, ant!", color: "#ff5c8a" },
    P: { up: "P", low: "p", words: ["paintbrush", "pencil", "pineapple"], sound: "snd_p", soundText: "p, p, pineapple!", color: "#3aa0e8" },
    I: { up: "I", low: "i", words: ["igloo", "iguana", "ink"], sound: "snd_i", soundText: "i, i, igloo!", color: "#8a4fd8" },
    T: { up: "T", low: "t", words: ["table", "teacher", "train"], sound: "snd_t", soundText: "t, t, table!", color: "#e8742a" },
  };

  /* ---------- voice lines ---------- */
  const slug = t => "s_" + t.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const fill = (tpl, w) => cap(tpl.replace("{a}", w.a).replace("{en}", w.en));
  /* the sentences of one question about one word */
  function qaLines(qa, id) {
    const w = W[id];
    if (qa.type === "point") return { q: fill(w.pl ? qa.qPl : qa.q, w), a: fill(qa.a, w) };
    if (qa.type === "yesno") return { q: fill(qa.q, w), yes: qa.yes, no: qa.no };
    return { q: qa.q, a: (qa.over && qa.over[id]) || fill(qa.a, w) };
  }
  /* fixed lines used by the games (file name = key) */
  const UI = {
    q_letter: "What letter is it?", q_sound: "What sound is it?", a_sound: "Sound", s_hiss: "sss",
    a_letter: "Letter S.", a_letter_A: "Letter A.", a_letter_P: "Letter P.", a_letter_I: "Letter I.", a_letter_T: "Letter T.", snd_a: "a, a, ant!", snd_p: "p, p, pineapple!", snd_i: "i, i, igloo!", snd_t: "t, t, table!",
    q_this: "What is this?", q_have: "What do you have?", q_whatisit: "What is it?", q_who: "Who is this?",
    tidy_intro: "Let's tidy up!", w_tidyup: "Tidy up!", done: "All tidy! Good job!",
    ok1: "Great job!", ok2: "Well done!", ok3: "Super!", yay: "Yay!", hooray: "Hooray!", no1: "Oops! Try again.", think: "Hmm. Try again!",
    listen: "Listen and find.", shoot_bubbles: "Shoot the bubbles! Three the same, pop!", match_three: "Match three pictures!", find_shadow: "Find the shadow!", find_same: "Find the same picture!",
    pack_bag: "Pack your backpack!", go_school: "Let's go to school!", sticker: "You got a sticker!", tap_hear: "Tap and listen!",
    hello_ready: "Hello Mây! Let's learn English together!", lets_play: "Yes! Let's play!", bye: "Bye bye!", welcome_back: "Welcome back!", what_play: "What shall we play?",
    good_morning: "Good morning!", pick_friend: "Choose your friend!", care_hi: "Hi! I'm your friend.", giggle: "Hee hee!",
    w_bunny: "Bunny.", w_cat: "Cat. Meow!", w_bear: "Bear.",
    hungry: "I'm hungry!", yummy: "Yummy!", full: "I'm full! Thank you!",
    eat_apple: "Eat an apple.", eat_banana: "Eat a banana.", drink_milk: "Drink some milk.", eat_mooncake: "Eat a moon cake.", eat_carrot: "Eat a carrot.", eat_cookie: "Eat a cookie.",
    bath_time: "Bath time!", use_soap: "Soap. Bubbles, bubbles!", use_sponge: "Wash, wash, wash!", use_shower: "Water. Splash, splash!", all_clean: "All clean!",
    dress_up: "Let's get dressed!", put_shirt: "Put on your shirt.", put_shoes: "Put on your shoes.", put_hat: "Put on your hat.", put_socks: "Put on your socks.",
    put_sunglasses: "Put on your sunglasses.", put_crown: "Put on your crown.", look_great: "You look great!",
    bed_time: "Time for bed.", use_pillow: "Here is your pillow.", use_teddy: "Here is your teddy bear.", good_night: "Good night!", locked: "Get more stars to open it!",
    w_carrot: "Carrot.", w_cookie: "Cookie.", w_soap: "Soap.", w_sponge: "Sponge.", w_shower: "Water.", w_shirt: "Shirt.", w_shoes: "Shoes.", w_hat: "Hat.",
    w_socks: "Socks.", w_sunglasses: "Sunglasses.", w_crown: "Crown.", w_pillow: "Pillow.", w_teddy: "Teddy bear.", w_heart: "Heart.", w_rainbow: "Rainbow.", w_balloon: "Balloon.", w_sun: "Sun.",
    put_backpack: "Put away the backpack.", put_book: "Put away the book.", put_crayon: "Put away the crayon.", put_gluestick: "Put away the glue stick.",
    put_pencil: "Put away the pencil.", put_scissors: "Put away the scissors.", put_pens: "Put away the pens.",
    have_backpack: "I have a backpack.", have_book: "I have a book.", have_crayon: "I have a crayon.", have_gluestick: "I have a glue stick.", have_pencil: "I have a pencil.", have_scissors: "I have scissors.",
    mid_happy: "Happy Mid-Autumn Festival!", light_lanterns: "Let's light the lanterns!",
    itis_moon: "It's the moon.", itis_mooncake: "It's a moon cake.", itis_lantern: "It's a lantern.", itis_rabbit: "It's a rabbit.", a_moonlady: "Moon lady.",
    // new in "Learning English with Mây"
    new_words: "Let's learn new words!", choose_answer: "Listen and choose the answer.", your_turn: "Your turn! Say it with me.",
    say_it: "Say it with me!", tap_explore: "Tap and explore!", found_all: "You found them all!", review_time: "Review time!",
    week_done: "You finished this week! Hooray!", trace_it: "Trace the letter with your finger.", point_now: "Point to it!",
    look_bag: "Look in your bag.", look_want: "Look! What do you want?", look_this: "Look at the picture.", you_said: "Great talking!",
    ginger_run: "Run, run, as fast as you can!", ginger_catch: "You can't catch me! I'm the gingerbread man!",
    ginger_go: "Help the gingerbread man run!", day_review: "Let's review!", month_review: "Month review!",
    play_out: "Let's go out and play!", decorate: "Let's decorate!", all_used: "Get more stickers to put more!",
    // My friend: needs and outings
    sleepy: "I'm sleepy.", tired: "I'm tired.", want_play: "I want to play!", not_sleepy: "I'm not sleepy! Let's play!",
    too_tired: "I'm tired. Let's sleep first.", too_hungry: "I'm hungry. Let's eat first.",
    where_go: "Where shall we go?", go_market: "Let's go to the supermarket!", go_gym: "Let's exercise!",
    shop_list: "Listen! What do I need?", shop_done: "Thank you! Bye bye!", park_done: "What a fun day!",
    gym_watch: "Watch me!", breathe: "Breathe in. Breathe out.", gym_done: "Phew! I'm tired. I'm hungry!",
    pose_tree: "Be a tree!", pose_star: "Be a star!", pose_cat: "Be a cat! Stretch!", pose_butterfly: "Be a butterfly! Flap, flap!",
    // cheering and guiding: after a wrong answer, or when the answer takes long
    try1: "Almost! Try again.", try2: "Good try! Look again.", try3: "Don't worry. You can do it!", try4: "Listen again. Try one more time.",
    got_it: "You got it! Good job!", look_shine: "Look at the shining one!",
    test_start: "Let's start the test!", test_done: "You finished the test! Well done!",
    // supermarket aisles, copy-the-cards game, review, the microphone
    shop_pick: "What shall we buy today?", copy_cards: "Look! Make the same cards!", copy_more: "More cards!",
    num_go: "Let's find the numbers! Listen carefully!", num_more: "Yay! More numbers!",
    hunt_pick: "Where shall we look for stickers?", hunt_go: "Listen, and find the sticker!", hunt_done: "You found all the stickers!",
    hunt_in_kitchen: "Let's look in the kitchen!", hunt_in_bedroom: "Let's look in the bedroom!", hunt_in_living: "Let's look in the living room!", hunt_in_class: "Let's look in the classroom!",
    hunt_in_park: "Let's look in the park!", hunt_in_beach: "Let's look at the beach!", hunt_in_zoo: "Let's look in the zoo!", hunt_in_night: "Let's look at the night party!",
    review_all: "Let's review everything!", weak_words: "Let's practise these words!",
    t_yourvoice: "Listen! This is you!", t_hear_you: "I can hear you!", t_tap_mic: "Tap the microphone and talk!",
    slow1: "Take your time.", slow2: "Listen carefully.", slow3: "Are you ready? Tap your answer!", need_help: "Need help? Look at the shining one!",
  };
  /* the supermarket sells the food words of the lessons */
  /* ---------- stickers: one for every 5 stars, drawn at random (doubles are counted).
     Every sticker is used in "My friend": food → Eat, wear → Dress, scene/deco → Play, bath/sleep → their rooms.
     voice: an older line key that already has an mp3; otherwise the key is made from the kind (eat_, put_, go_, use_) */
  const FOOD = ["apple", "banana", "orangefruit", "pear", "doughnut", "sweets", "yogurt", "sandwich", "hotdog", "icecream", "water", "juice", "milk", "mooncake", "pineapple", "egg", "lemon", "coconut", "seafood", "sausages"];
  const STICKERS = [
    // food
    { id: "banana", en: "banana", art: "e_banana", kind: "food", say: "Eat a banana." },
    { id: "milk", en: "milk", art: "e_milk", kind: "food", say: "Drink some milk.", voice: "drink_milk" },
    { id: "carrot", en: "carrot", art: "e_carrot", kind: "food", say: "Eat a carrot." },
    { id: "cookie", en: "cookie", art: "e_cookie", kind: "food", say: "Eat a cookie." },
    { id: "mooncake", en: "moon cake", art: "mooncake", kind: "food", say: "Eat a moon cake." },
    { id: "icecream", en: "ice cream", art: "icecream", kind: "food", say: "Eat some ice cream." },
    { id: "sandwich", en: "sandwich", art: "sandwich", kind: "food", say: "Eat a sandwich." },
    { id: "hotdog", en: "hot dog", art: "hotdog", kind: "food", say: "Eat a hot dog." },
    { id: "juice", en: "juice", art: "juice", kind: "food", say: "Drink some juice." },
    { id: "pineapple", en: "pineapple", art: "pineapple", kind: "food", say: "Eat some pineapple." },
    { id: "lollipop", en: "lollipop", art: "e_lollipop", kind: "food", say: "Lick the lollipop." },
    { id: "strawberry", en: "strawberry", art: "f_strawberry", kind: "food", say: "Eat a strawberry." },
    { id: "watermelon", en: "watermelon", art: "f_watermelon", kind: "food", say: "Eat some watermelon." },
    { id: "cupcake", en: "cupcake", art: "f_cupcake", kind: "food", say: "Eat a cupcake." },
    { id: "pizza", en: "pizza", art: "f_pizza", kind: "food", say: "Eat some pizza." },
    { id: "grapes", en: "grapes", art: "f_grapes", kind: "food", say: "Eat some grapes." },
    { id: "doughnut", en: "doughnut", art: "f_doughnut", kind: "food", say: "Eat a doughnut." },
    // bath & sleep
    { id: "sponge", en: "wash", art: "e_sponge", kind: "bath", say: "Wash, wash, wash!", voice: "use_sponge" },
    { id: "toothbrush", en: "toothbrush", art: "f_toothbrush", kind: "bath", say: "Brush your teeth!" },
    { id: "teddy", en: "teddy bear", art: "e_teddy", kind: "sleep", say: "Here is your teddy bear.", voice: "use_teddy" },
    // clothes: one thing per slot; x, y, w = where a picture sits on the friend (% of the friend's box).
    // shoes, socks, hat, crown and sunglasses are drawn inside the friend picture (art.js) instead.
    { id: "shoes", en: "shoes", art: "e_shoes", kind: "wear", slot: "feet", say: "Put on your shoes." },
    { id: "socks", en: "socks", art: "e_socks", kind: "wear", slot: "socks", say: "Put on your socks." },
    { id: "hat", en: "hat", art: "e_hat", kind: "wear", slot: "head", say: "Put on your hat." },
    { id: "crown", en: "crown", art: "e_crown", kind: "wear", slot: "head", say: "Put on your crown." },
    { id: "sunglasses", en: "sunglasses", art: "e_sunglasses", kind: "wear", slot: "face", say: "Put on your sunglasses." },
    { id: "cap", en: "cap", art: "f_cap", kind: "wear", slot: "head", say: "Put on your cap.", x: 50, y: 13, w: 52 },
    { id: "tophat", en: "top hat", art: "f_tophat", kind: "wear", slot: "head", say: "Put on your top hat.", x: 50, y: 9, w: 46 },
    { id: "gradcap", en: "graduation cap", art: "f_gradcap", kind: "wear", slot: "head", say: "Put on your graduation cap.", x: 50, y: 11, w: 54 },
    { id: "bow", en: "bow", art: "f_bow", kind: "wear", slot: "bow", say: "Put on your bow.", x: 72, y: 20, w: 28 },
    { id: "glasses", en: "glasses", art: "f_glasses", kind: "wear", slot: "face", say: "Put on your glasses.", x: 50, y: 37, w: 50 },
    { id: "scarf", en: "scarf", art: "f_scarf", kind: "wear", slot: "neck", say: "Put on your scarf.", x: 50, y: 68, w: 42 },
    { id: "wand", en: "magic wand", art: "f_wand", kind: "wear", slot: "hand", say: "Hold the magic wand.", x: 88, y: 64, w: 30 },
    { id: "umbrella", en: "umbrella", art: "f_umbrella", kind: "wear", slot: "hand", say: "Hold the umbrella.", x: 84, y: 40, w: 52 },
    // places for the Play room
    { id: "beach", en: "beach", art: "beach", kind: "scene", say: "Let's go to the beach!" },
    { id: "mountains", en: "mountains", art: "mountains", kind: "scene", say: "Let's go to the mountains!" },
    { id: "camping", en: "camping", art: "camping", kind: "scene", say: "Let's go camping!" },
    { id: "picnic", en: "picnic", art: "picnic", kind: "scene", say: "Let's have a picnic!" },
    { id: "school", en: "school", art: "school", kind: "scene", say: "Let's go to school!", voice: "go_school" },
    { id: "moon", en: "moon", art: "moon", kind: "scene", say: "Look at the moon!" },
    { id: "halloween", en: "Halloween", art: "halloween", kind: "scene", say: "Happy Halloween!" },
    { id: "vietnam", en: "Vietnam", art: "vietnam", kind: "scene", say: "I love Vietnam!" },
    { id: "snow", en: "snow", art: "f_snowman", kind: "scene", say: "Let's play in the snow!" },
    { id: "space", en: "space", art: "f_rocket", kind: "scene", say: "Let's fly to space!" },
    { id: "sea", en: "sea", art: "f_fish", kind: "scene", say: "Let's swim in the sea!" },
    // decorations for the Play room (one copy on the scene for each sticker you have)
    { id: "balloon", en: "balloon", art: "e_balloon", kind: "deco" }, { id: "rainbow", en: "rainbow", art: "e_rainbow", kind: "deco" },
    { id: "heart", en: "heart", art: "e_heart", kind: "deco" }, { id: "sun", en: "sun", art: "e_sun", kind: "deco" },
    { id: "glowstar", en: "star", art: "e_glowstar", kind: "deco" }, { id: "flower", en: "flower", art: "e_flower", kind: "deco" },
    { id: "lantern", en: "lantern", art: "lantern", kind: "deco" }, { id: "redlantern", en: "red lantern", art: "e_redlantern", kind: "deco" },
    { id: "rabbit", en: "rabbit", art: "rabbit", kind: "deco" }, { id: "moonlady", en: "moon lady", art: "moonlady", kind: "deco" },
    { id: "snake", en: "snake", art: "snake", kind: "deco" }, { id: "book", en: "book", art: "book", kind: "deco" },
    { id: "pencil", en: "pencil", art: "pencil", kind: "deco" }, { id: "gift", en: "gift", art: "e_gift", kind: "deco" },
    { id: "pumpkin", en: "pumpkin", art: "pumpkin", kind: "deco" }, { id: "ghost", en: "ghost", art: "ghost", kind: "deco" },
    { id: "blackcat", en: "black cat", art: "blackcat", kind: "deco" }, { id: "flag", en: "flag", art: "flag", kind: "deco" },
    { id: "firework", en: "fireworks", art: "e_firework", kind: "deco" }, { id: "tent", en: "tent", art: "tent", kind: "deco" },
    { id: "campfire", en: "campfire", art: "campfire", kind: "deco" }, { id: "bird", en: "bird", art: "bird", kind: "deco" },
    { id: "gingerbread", en: "gingerbread man", art: "gingerbread", kind: "deco" }, { id: "butterfly", en: "butterfly", art: "f_butterfly", kind: "deco" },
    { id: "kite", en: "kite", art: "f_kite", kind: "deco" }, { id: "unicorn", en: "unicorn", art: "f_unicorn", kind: "deco" },
    { id: "dino", en: "dinosaur", art: "f_dino", kind: "deco" }, { id: "puppy", en: "puppy", art: "f_puppy", kind: "deco" },
    { id: "castle", en: "castle", art: "f_castle", kind: "deco" }, { id: "tree", en: "tree", art: "f_tree", kind: "deco" },
    { id: "sunflower", en: "sunflower", art: "f_sunflower", kind: "deco" }, { id: "mushroom", en: "mushroom", art: "f_mushroom", kind: "deco" },
    { id: "ladybug", en: "ladybug", art: "f_ladybug", kind: "deco" }, { id: "turtle", en: "turtle", art: "f_turtle", kind: "deco" },
    { id: "xmastree", en: "Christmas tree", art: "f_xmastree", kind: "deco" }, { id: "planet", en: "planet", art: "f_planet", kind: "deco" },
    { id: "shell", en: "shell", art: "f_shell", kind: "deco" },
  ];
  /* lesson stickers: every picture of a lesson is also a sticker (food can be eaten, the rest decorates the Play room).
     Adding a week adds its stickers – nothing to do by hand. week = the week that taught it (the sticker book groups them by month). */
  const DRINKS = ["water", "milk", "juice"];
  const STARTER_IDS = ["apple"]; // My friend always has these
  WEEKS.forEach(wk => wk.fresh.forEach(id => {
    const w = W[id];
    if (!w || w.noQuiz || STARTER_IDS.includes(id) || STICKERS.some(st => st.id === id || st.art === id)) return;
    const food = FOOD.includes(id);
    STICKERS.push(food
      ? { id, en: w.en, art: id, kind: "food", week: wk.id, say: `${DRINKS.includes(id) ? "Drink" : "Eat"} ${w.a}.` }
      : { id, en: w.en, art: id, kind: "deco", week: wk.id });
  }));
  const USE_KEY = { food: "eat_", wear: "put_", scene: "go_", bath: "use_", sleep: "use_" };
  STICKERS.forEach(s => { if (s.say) s.voice = s.voice || USE_KEY[s.kind] + s.id; });

  /* ---------- supermarket: aisles to choose from; each one is a different shopping list ----------
     items: lesson words (only once taught) or stickers (always there). "I need …" is said with `a`. */
  const SHOP_A = { strawberry: "a strawberry", grapes: "some grapes", cupcake: "a cupcake", pizza: "some pizza", doughnut: "a doughnut",
    cookie: "a cookie", shoes: "shoes", socks: "socks", teddy: "a teddy bear", balloon: "a balloon", carrot: "a carrot", lollipop: "a lollipop" };
  const SHOP = [
    { id: "fruit",   en: "Fruit",         vi: "Hoa quả",          art: "pineapple", items: ["apple", "banana", "orangefruit", "pear", "pineapple", "watermelon", "lemon", "coconut", "strawberry", "grapes"] },
    { id: "food",    en: "Food & drinks", vi: "Đồ ăn, đồ uống",   art: "sandwich",  items: ["sandwich", "hotdog", "icecream", "mooncake", "egg", "sausages", "seafood", "water", "juice", "milk", "yogurt", "sweets", "cupcake", "pizza", "doughnut", "cookie", "carrot"] },
    { id: "clothes", en: "Clothes",       vi: "Quần áo",          art: "dress",     items: ["hat", "dress", "skirt", "shorts", "tshirt", "sunglasses", "bag", "shoes", "socks", "umbrella"] },
    { id: "toys",    en: "Toys",          vi: "Đồ chơi",          art: "ball",      items: ["ball", "kite", "doll", "yoyo", "teddy", "balloon", "car", "plane", "bike", "lollipop", "robot", "boat"] },
    { id: "school",  en: "School things", vi: "Đồ dùng học tập",  art: "backpack",  items: ["backpack", "book", "crayon", "gluestick", "pencil", "scissors", "pen", "paintbrush"] },
    { id: "beach",   en: "Beach shop",    vi: "Đồ đi biển",       art: "bucket",    items: ["bucket", "shovel", "float", "ball", "sunglasses", "hat", "towel", "umbrella", "shell"] },
  ];
  /* one shop item: picture, word, and the "a …" used in "I need …" */
  function shopItem(id) {
    const w = W[id];
    if (w) return { id, en: w.en, a: w.a, art: id, word: true };
    const s = STICKERS.find(x => x.id === id);
    return s ? { id, en: s.en, a: SHOP_A[id] || "a " + s.en, art: s.art, word: false } : null;
  }

  /* the toys of "Toy box" (week t12w5): "Put the … in the box." */
  const TOYS = ["ball", "car", "doll", "robot", "teddy", "clown", "boat"];

  /* every line the app can say: key → text (used for the voice files and as speech fallback) */
  function allLines() {
    const L = { ...UI };
    WORDS.forEach(w => {
      L["w_" + w.id] = cap(w.en) + (w.id === "tidyup" ? "!" : ".");
      L["find_" + w.id] = w.find || `Find the ${w.en}.`;
    });
    WEEKS.forEach(wk => wk.qa.forEach(qa => {
      if (qa.type === "say") { qa.lines.forEach(t => { L[slug(t)] = t; }); return; }
      qa.items.forEach(id => Object.values(qaLines(qa, id)).forEach(t => { L[slug(t)] = t; }));
    }));
    STICKERS.forEach(s => {
      if (!L["w_" + s.id]) L["w_" + s.id] = cap(s.en) + ".";
      if (s.say && !L[s.voice]) L[s.voice] = s.say;
    });
    TOYS.forEach(id => { const t = `Put the ${W[id].en} in the box.`; L[slug(t)] = t; });
    L.go_park = "Let's go to the park!";
    ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"].forEach((t, i) => { L["num_" + (i + 1)] = cap(t) + "!"; L["numq_" + (i + 1)] = "Where is number " + t + "?"; });
    [TEACHER.hello, ...TEACHER.chat].forEach(x => { L[slug(x.q)] = x.q; if (x.a) L[slug(x.a)] = x.a; });
    Object.values(TEACHER.ages).forEach(t => { L[slug(t)] = t; });
    Object.entries(TEACHER.keys).forEach(([k, t]) => { L["t_" + k] = t; });
    FOOD.forEach(id => { L["need_" + id] = `I need ${W[id].a}.`; });
    SHOP.forEach(sh => { L["aisle_" + sh.id] = `Let's buy ${sh.id === "beach" ? "things for the beach" : sh.en.toLowerCase().replace("&", "and")}!`; sh.items.forEach(id => { const it = shopItem(id); L["need_" + id] = `I need ${it.a}.`; if (!L["w_" + id]) L["w_" + id] = cap(it.en) + "."; }); });
    return L;
  }

  return { WORDS, W, WEEKS, MONTHS, EXAMS, EXAM_KINDS, TEACHER, LETTERS, STICKERS, FOOD, SHOP, TOYS, shopItem, slug, qaLines, allLines };
})();
