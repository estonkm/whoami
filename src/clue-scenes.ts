export interface ClueScene {
  from: string;
  to: string;
  bits: string[];
}

const scenes: Record<string, ClueScene> = {};

function s(id: string, from: string, to: string, ...bits: string[]) {
  scenes[id] = { from, to, bits };
}

s("vaccine-1", "#fff1df", "#ffc7a8", "kid:plain@58,92,0.82", "bandage@132,78,1", "heart@150,46,0.55");
s("vaccine-2", "#e7f6ff", "#c9e4ff", "shield@64,78,1.05", "memory@138,74,0.95", "spark@108,40,0.6");
s("vaccine-3", "#e5fff4", "#b7efd4", "clinic@58,80,1", "playground@142,86,0.9", "sun@156,36,0.55");
s("vaccine-4", "#fff7df", "#ffe0a3", "chalk@70,80,1.05", "shield@140,76,0.8");
s("vaccine-5", "#fff4cc", "#ffd166", "sticker@100,78,1.15", "star@100,78,0.7");

s("giraffe-1", "#fff3c4", "#f4c56a", "acacia@46,88,1", "binoculars@128,70,0.95", "sun@164,36,0.5");
s("giraffe-2", "#e7f8d8", "#b7e39a", "highleaf@118,48,1", "ladder@62,96,1", "leaf@150,42,0.6");
s("giraffe-3", "#fff1d6", "#e7b15a", "puzzle@100,78,1.2");
s("giraffe-4", "#e5f6d8", "#8dce7a", "tree@100,86,1.15", "peek@100,58,0.8");
s("giraffe-5", "#f3e6ff", "#d7b8f0", "tongue@78,90,1.1", "leaf@150,48,0.85");

s("pillow-1", "#e7f0ff", "#c9d7ff", "bed@78,96,0.95", "moon@150,42,0.7", "zzz@120,36,0.7");
s("pillow-2", "#efe7ff", "#d5c7ff", "bed@70,96,0.9", "fluff@138,70,1");
s("pillow-3", "#ffe8f1", "#ffc2d8", "hug@100,82,1.15");
s("pillow-4", "#fff6e8", "#f4d2b0", "feather@62,74,1", "fluff@130,82,0.95");
s("pillow-5", "#1d2444", "#3d4d7a", "lamp@70,84,1", "moon@140,50,0.8");

s("toothbrush-1", "#e5fbff", "#b6ecf5", "mouth@70,80,1", "sun@150,40,0.55", "moon@38,40,0.45");
s("toothbrush-2", "#e7fff4", "#b7efd0", "bristles@100,78,1.25");
s("toothbrush-3", "#e5fff6", "#b6f0d8", "mint@62,78,1", "paste@132,80,1");
s("toothbrush-4", "#e7f4ff", "#c5e4f8", "cup@70,86,1", "sink@136,82,1");
s("toothbrush-5", "#fff6df", "#ffd9a0", "calendar@100,80,1.1");

s("rainbow-1", "#e7f4ff", "#d7f0d4", "sun@46,46,0.7", "rain@150,50,0.75", "prism@100,96,1");
s("rainbow-2", "#fff4d6", "#ffd0a8", "runner@70,90,1", "road@100,120,1", "xmark@150,48,0.7");
s("rainbow-3", "#e7f6ff", "#d5e8ff", "drops@64,70,1", "light@140,78,1");
s("rainbow-4", "#fff0f3", "#ffd0dc", "redEdge@100,82,1.2");
s("rainbow-5", "#e7f6ff", "#d5ead8", "halfLoop@100,78,1.15");

s("circle-1", "#fff6df", "#ffe0a8", "hoop@78,78,1.05", "xmark@148,70,0.65");
s("circle-2", "#fff8e6", "#d7ecff", "wheel@48,84,0.75", "coin@108,80,0.8", "moon@158,52,0.55");
s("circle-3", "#efe7ff", "#d9ccff", "loop@100,78,1.15", "spark@152,46,0.55");
s("circle-4", "#e7f6ff", "#c9e4ff", "spokes@100,78,1.2");
s("circle-5", "#fff1e4", "#ffd0b0", "hoop@100,86,1.2");

s("yawn-1", "#fff4e4", "#ffd7b0", "kid:stretch@100,88,1.05");
s("yawn-2", "#fff6ea", "#ffe0c2", "kid:stretch@52,92,0.72", "arrow@108,70,0.7", "kid:plain@156,92,0.62");
s("yawn-3", "#e7f4ff", "#d5e6ff", "kid:stretch@78,90,0.9", "drops@142,64,0.8");
s("yawn-4", "#fffdf6", "#efe4c8", "sentence@100,78,1.15");
s("yawn-5", "#e7e9ff", "#c9c8ee", "bed@68,96,0.85", "hourglass@142,78,0.95");

s("shadow-1", "#fff6d4", "#f0d2a4", "sun@150,40,0.6", "kid:plain@62,92,0.8", "blob@118,108,0.9");
s("shadow-2", "#ffe8c2", "#f0b878", "sun@36,108,0.55", "blob@120,96,1.15");
s("shadow-3", "#fff4e0", "#e7d2b0", "puppet@100,78,1.15");
s("shadow-4", "#fff8e8", "#f0e0c0", "grab@70,82,1", "light@140,60,0.85", "xmark@118,108,0.5");
s("shadow-5", "#fff6c8", "#ffe08a", "noon@100,42,0.7", "kid:plain@100,100,0.7", "blob@100,128,0.45");

s("magnet-1", "#fff0f3", "#ffd0dc", "clips@130,80,1", "arrow@78,78,0.8", "spark@108,48,0.55");
s("magnet-2", "#ffe8ee", "#ffc2d4", "bar@100,78,1.2");
s("magnet-3", "#fff0f4", "#ffd6e0", "push@100,80,1.15");
s("magnet-4", "#e7f6ff", "#c9e6f5", "compass@70,80,1.05", "earth@145,82,0.75");
s("magnet-5", "#fff4f0", "#ffd8cc", "chain@100,80,1.15", "clips@100,80,0.7");

s("seashell-1", "#e5f6ff", "#c5ead8", "wave@100,100,1.1", "spiral@78,72,0.85", "sand@100,124,1");
s("seashell-2", "#e7f4ff", "#d5e8ff", "ear@68,78,1.1", "wave@142,90,0.7", "voice@108,48,0.6");
s("seashell-3", "#fff0f4", "#ffd6e0", "spiral@48,78,0.7", "fan@108,78,0.75", "bowl@158,84,0.7");
s("seashell-4", "#fff6df", "#f0ddb8", "sand@100,112,1.1", "spiral@100,68,0.85");
s("seashell-5", "#fff4ea", "#ffd8c4", "spiral@48,80,0.6", "fan@100,76,0.6", "bowl@152,82,0.55");

s("eraser-1", "#fff6ea", "#ffe0c0", "undo@70,78,1.1", "pencil@140,78,0.9");
s("eraser-2", "#f4f6f8", "#e0e4ea", "pencil@64,80,0.85", "crumbs@138,86,1");
s("eraser-3", "#fff0f4", "#ffd0dc", "pencil@100,80,1.2");
s("eraser-4", "#fff6df", "#ffd9a8", "crumbs@70,84,1", "mouth@140,74,0.75");
s("eraser-5", "#ffe8ee", "#ffc2d0", "crumbs@64,80,0.7", "arrow@130,80,0.8", "crumbs@160,96,0.45");

s("cloud-1", "#e7f4ff", "#d5e6f5", "cotton@100,86,1.15", "sun@150,42,0.55");
s("cloud-2", "#f4fbff", "#d5e8f5", "cotton@70,78,0.9", "drops@140,80,0.9");
s("cloud-3", "#e7f6ff", "#d7f0e0", "cotton@70,64,0.85", "rain@120,96,0.7", "flower@150,108,0.65");
s("cloud-4", "#fff8ee", "#e7e0f5", "sheep@70,90,0.9", "cotton@140,70,0.75");
s("cloud-5", "#e7f4ff", "#d5e4f8", "cotton@70,74,0.85", "breeze@130,80,0.8", "road@100,122,0.9");

s("snore-1", "#1e2444", "#3a4570", "kid:sleep@78,96,0.85", "engine@142,70,0.75", "zzz@46,42,0.6");
s("snore-2", "#241c40", "#3d355f", "kid:sleep@58,96,0.75", "kid:surprise@142,92,0.7");
s("snore-3", "#1b2448", "#33406e", "trumpet@100,78,1", "moon@156,40,0.5", "zzz@40,46,0.55");
s("snore-4", "#241e44", "#3a4068", "kid:sleep@78,98,0.8", "arrow@140,70,0.7");
s("snore-5", "#2a2148", "#4a3d6e", "throat@100,80,1.15", "breeze@150,50,0.55");

s("hiccup-1", "#e7fff8", "#c8f3e4", "breath@70,80,1.1", "arrow@145,60,0.75");
s("hiccup-2", "#e7f6ff", "#cfe8ff", "cup@68,84,1", "water@120,78,0.7", "arrow@156,70,0.6");
s("hiccup-3", "#fff8ee", "#ffe4c4", "sentence@70,80,0.9", "arrow@150,70,0.75");
s("hiccup-4", "#fff4ea", "#ffd8c0", "fizzy@70,82,1", "spark@140,60,0.8");
s("hiccup-5", "#e7f4ff", "#d5e4ff", "cheeks@100,80,1.15");

s("fart-1", "#f3e9ff", "#d9c8ff", "eyeOff@62,78,1", "handOff@140,80,0.95", "ghost@100,40,0.55");
s("fart-2", "#fff4e6", "#ffd7b5", "kid:point@48,96,0.7,-1", "kid:shrug@108,94,0.68", "kid:pretend@162,96,0.62");
s("fart-3", "#fff0f6", "#ffd0e0", "kid:giggle@62,94,0.85", "kid:nose@138,92,0.8");
s("fart-4", "#e7f6ff", "#d5e6ff", "speaker@58,76,1", "tiptoe@130,96,0.9", "shush@156,48,0.6");
s("fart-5", "#fff6e4", "#ffe0b8", "plate@58,96,0.9", "belly@112,82,1", "breeze@160,58,0.7");

s("echo-1", "#e7f0e8", "#d5e0d4", "canyon@100,90,1.1", "hello@70,48,0.7");
s("echo-2", "#e7f4ff", "#d5e6f8", "voice@60,78,1", "arrow@130,70,0.85", "arrow@150,100,0.6,-1");
s("echo-3", "#efe8dc", "#e0d4c4", "canyon@58,90,0.75", "hall@140,82,0.95");
s("echo-4", "#fff0f3", "#ffd6e0", "delay@70,80,1", "heart@145,70,0.7");
s("echo-5", "#e7f6ff", "#d7ecff", "hello@60,70,0.8", "mouth@140,82,0.8", "xmark@140,82,0.45");

s("triangle-1", "#fff6df", "#ffe3a8", "triangle@100,80,1.25");
s("triangle-2", "#fff0e0", "#ffd0b0", "pizza@62,82,0.95", "mountain@140,84,0.9");
s("triangle-3", "#e7fff4", "#c8f0dc", "triangle@100,78,1", "ruler@100,118,0.7");
s("triangle-4", "#fff8ee", "#ffe4c8", "triangle@70,80,0.9", "ruler@145,84,0.85");
s("triangle-5", "#fff4e8", "#f0d2b4", "roof@100,70,1.1", "house@100,108,0.7");

s("zipper-1", "#e7f4ff", "#d0e4f8", "teeth@100,80,1.25");
s("zipper-2", "#fff6ea", "#ffd8b8", "teeth@78,80,0.9", "arrow@145,70,0.75");
s("zipper-3", "#fff0f0", "#ffd0d0", "tug@70,84,1", "kid:surprise@145,90,0.7");
s("zipper-4", "#fff8e6", "#ffe4a8", "spark@70,70,0.8", "arrow@130,80,0.9");
s("zipper-5", "#e7f6ff", "#d5e8f5", "train@100,70,0.9", "tracks@100,112,1");

s("starfish-1", "#e5f6ff", "#c5eadc", "five@78,78,1.1", "wave@140,108,0.75");
s("starfish-2", "#fff6df", "#ffe0b0", "slow@60,74,0.9", "clock@130,78,0.75", "rock@150,112,0.5");
s("starfish-3", "#e7fff4", "#c8f0dc", "five@70,80,0.85", "regrow@140,74,1");
s("starfish-4", "#e7f0ff", "#d5e4f5", "blank@70,74,0.9", "seabed@120,112,1", "wave@150,40,0.45");
s("starfish-5", "#fff4e6", "#f0d4b4", "rock@70,96,0.9", "hug@130,74,0.7", "slow@40,48,0.45");

s("tickle-1", "#fff0f6", "#ffd0e4", "kid:wiggle@100,92,1.05", "spark@150,48,0.6");
s("tickle-2", "#fff6ea", "#ffd8c0", "ribs@70,78,1", "mapdots@140,80,0.9");
s("tickle-3", "#e7f6ff", "#d5e8ff", "selfReach@62,90,0.95", "kid:plain@148,92,0.7");
s("tickle-4", "#fff8ee", "#ffe0cc", "kid:serious@58,94,0.75", "kid:wiggle@138,92,0.75");
s("tickle-5", "#fff0f4", "#ffd6e4", "ear@58,74,0.85", "xmark@58,74,0.4", "spark@140,78,0.9");

s("octopus-1", "#e8e4ff", "#c8c4f5", "arms@78,86,1.1", "color@145,60,0.85");
s("octopus-2", "#fff6ea", "#ffd8c0", "bone@100,78,1.15", "xmark@100,78,0.7");
s("octopus-3", "#2a2148", "#4a3d70", "ink@100,82,1.2");
s("octopus-4", "#e5f4ff", "#c5e0f5", "ocean@100,108,1", "clever@70,58,0.8", "fish@145,80,0.55");
s("octopus-5", "#fff0f3", "#ffd0dc", "hearts3@100,78,1.2");

s("gravity-1", "#e7f6ff", "#d5ead8", "earth@100,112,1", "kid:plain@100,68,0.65", "hug@100,90,0.7");
s("gravity-2", "#fff8ee", "#ffe4c8", "feather@58,70,1", "rock@140,96,0.8", "arrow@100,120,0.5");
s("gravity-3", "#e7f0ff", "#d5e4f8", "earth@78,90,0.85", "wave@70,78,0.4", "moon@148,48,0.65");
s("gravity-4", "#fff4e4", "#ffd4b0", "jump@80,82,1", "arrow@145,90,0.7");
s("gravity-5", "#fff6df", "#ffd9a0", "apple@60,86,0.9", "kid:think@138,90,0.85");
s("gravity-6", "#e7f4ff", "#d5e6f5", "fall@100,78,1.15", "nohands@150,46,0.6");

s("mirror-1", "#e7ecff", "#d5d8ff", "faceSwap@100,78,1.15");
s("mirror-2", "#f4f6ff", "#e0e4f8", "shiny@70,78,1", "kid:plain@145,92,0.65");
s("mirror-3", "#fff4ea", "#ffd8c0", "doorSmile@78,82,1", "mouth@145,70,0.7");
s("mirror-4", "#fff8e0", "#ffe4a0", "light@100,78,1.2");
s("mirror-5", "#e7eeff", "#d5def5", "shards@100,80,1.2");
s("mirror-6", "#eef2ff", "#d8def0", "vanish@78,80,1", "door@145,86,0.75");

s("chameleon-1", "#e7f8df", "#c5e6b0", "leafBlend@100,80,1.2", "leaf@150,46,0.55");
s("chameleon-2", "#e8f6df", "#d0e8c0", "eyes2@78,70,1.1", "branch@100,112,1");
s("chameleon-3", "#f3ffe8", "#d7f0c0", "tongue@80,80,1", "bug@150,64,0.65", "slow@40,48,0.45");
s("chameleon-4", "#fff0f6", "#e7f0d4", "mood@70,78,1", "color@140,74,0.9");
s("chameleon-5", "#e7f6df", "#cfe8c0", "branch@100,100,1.15", "still@100,58,0.8");
s("chameleon-6", "#eef8e4", "#d5ecc4", "scales@78,80,1.1", "leaf@145,70,0.7");

s("zero-1", "#fff8ee", "#ffe4c4", "zeroO@78,78,1.15", "book@145,86,0.7");
s("zero-2", "#e7f6ff", "#d5e8ff", "ten@100,80,1.2");
s("zero-3", "#fff4e0", "#ffd9a8", "hero@70,86,1", "zeroO@145,70,0.7");
s("zero-4", "#fff6ea", "#ffe0c0", "zeroO@70,78,0.9", "arrow@140,78,0.8");
s("zero-5", "#fff0e8", "#ffd4b8", "argue@100,86,1.1", "zeroO@100,42,0.5");
s("zero-6", "#e7f4ff", "#d7e6ff", "ten@70,82,0.85", "zeroO@145,74,0.8");

s("scissors-1", "#f4f6f8", "#e4e8ee", "silver@70,78,1", "bite@130,90,0.8", "confetti@145,48,0.6");
s("scissors-2", "#eef2f6", "#e0e4ec", "silver@78,80,1", "arrow@145,70,0.7");
s("scissors-3", "#fff4ea", "#ffd8c0", "loops@70,80,1.05", "confetti@145,70,0.85");
s("scissors-4", "#fff0f4", "#ffd6e0", "bite@68,82,0.9", "hair@140,74,0.95");
s("scissors-5", "#f6f7fb", "#e4e7f0", "silver@100,78,1", "xmark@150,48,0.5");
s("scissors-6", "#fff6ea", "#ffe0c4", "one@100,80,1.2", "xmark@150,50,0.55");

s("sneeze-1", "#fff8ee", "#ffe4c8", "kid:burst@78,92,0.95", "dusty@145,60,0.8", "pepper@40,48,0.45");
s("sneeze-2", "#fff4f0", "#ffd8d0", "heart@60,60,0.7", "kid:plain@130,94,0.85");
s("sneeze-3", "#fff6ea", "#ffd8c0", "kid:burst@52,94,0.7", "arrow@108,70,0.65", "kid:plain@156,94,0.65");
s("sneeze-4", "#fff8e6", "#ffe8b0", "pepper@48,78,0.8", "flower@108,82,0.75", "sun@156,48,0.55");
s("sneeze-5", "#fff0f0", "#ffd4d4", "louder@70,78,1", "trumpet@145,80,0.7");
s("sneeze-6", "#e7f4ff", "#d5e6ff", "eyesShut@78,74,1", "storm@145,80,0.85");

s("booger-1", "#fff6e4", "#ffe0b8", "crumb@78,84,1.1", "dusty@145,64,0.8");
s("booger-2", "#fff0f6", "#ffd4e4", "kid:giggle@60,94,0.8", "kid:pretend@140,94,0.78");
s("booger-3", "#e7fff4", "#d0f0e0", "tissue@62,80,1", "table@140,100,0.85", "xmark@140,70,0.45");
s("booger-4", "#fff4ea", "#ffd8c4", "caves@100,70,1.15", "mouth@100,112,0.7");
s("booger-5", "#fff8ee", "#ffe4c8", "drops@58,70,0.7", "crumb@110,90,0.8", "breeze@155,60,0.6");
s("booger-6", "#e7f6ff", "#d5e8f5", "sniffle@62,74,0.9", "tissue@120,90,0.75", "door@160,80,0.55");

s("lightning-1", "#2a3158", "#1a2040", "cloud@100,48,0.9", "flash@108,100,0.9", "dont@40,80,0.7");
s("lightning-2", "#2e3458", "#222848", "particles@100,78,1.2", "rub@100,78,0.85");
s("lightning-3", "#2a3158", "#1c2244", "flash@70,80,0.8", "boom@140,78,0.95", "cloud@100,36,0.6");
s("lightning-4", "#32385e", "#222846", "build@78,70,1", "cloud@130,50,0.75", "flash@140,108,0.5");
s("lightning-5", "#3a3058", "#241c40", "heat@70,80,1", "sun@145,60,0.65", "flash@40,50,0.4");
s("lightning-6", "#2a3458", "#1e2848", "gap@100,82,1.15", "spark@100,70,0.6", "cloud@100,36,0.55");

s("narwhal-1", "#e7f6ff", "#c5e0f0", "horn@80,70,1", "unicorn@140,78,0.75", "wave@100,118,0.8");
s("narwhal-2", "#fff8ee", "#ffe4c8", "tooth@70,82,1.1", "horn@145,70,0.7");
s("narwhal-3", "#e7f4ff", "#d5e8f5", "icy@100,78,1.15", "wave@100,118,0.7");
s("narwhal-4", "#efe4d4", "#e4d2b8", "sailor@62,92,0.9", "bookUni@140,74,0.9");
s("narwhal-5", "#fff6ea", "#ffd8c0", "measure@100,80,1.2");
s("narwhal-6", "#e7f2ff", "#c5dcf0", "whale@78,86,1", "tooth@145,60,0.7");

s("infinity-1", "#f4f0ff", "#e0d8ff", "infinity@100,78,1.3");
s("infinity-2", "#fff8ee", "#ffe4c4", "count@70,74,1", "road@110,116,1");
s("infinity-3", "#fff6e8", "#ffe0c0", "notebook@78,84,1", "sparkle@145,50,0.8");
s("infinity-4", "#e7f6ff", "#d5e8ff", "signpost@70,86,1", "keep@140,70,0.9");
s("infinity-5", "#fff4ea", "#ffd8c0", "circleArrow@100,80,1.2");
s("infinity-6", "#e7f4ff", "#d7e6f5", "road@100,96,1.15", "arrow@150,60,0.7");

s("parallel-1", "#e7f6ff", "#d5eadc", "parallel@100,70,1.15", "road@100,112,0.9");
s("parallel-2", "#efe8dc", "#e4d4bc", "rail@100,80,1.2");
s("parallel-3", "#fff4ea", "#ffd8c0", "friends@90,92,1", "nobump@140,50,0.7");
s("parallel-4", "#fff8ee", "#ffe4c8", "angles@100,80,1.25");
s("parallel-5", "#e7f4ff", "#d5e6f5", "rulerEdge@100,80,1.2");
s("parallel-6", "#f4f6ff", "#e0e4f5", "apart@100,80,1.2", "parallel@100,80,0.7");

s("static-1", "#fff0f6", "#ffd6e6", "sock@58,90,0.9", "sweater@110,80,0.85", "hair@155,60,0.75");
s("static-2", "#fff6ea", "#ffe0c0", "rub@78,82,1.05", "spark@145,60,0.8");
s("static-3", "#e7f4ff", "#d5e6f5", "knob@78,80,1", "ice@150,50,0.65");
s("static-4", "#fff4f8", "#ffd6e4", "balloon@70,64,0.9", "balloonWall@130,90,1");
s("static-5", "#fff8e6", "#ffe4a8", "wire@60,90,0.8", "homeZap@130,78,1", "house@150,100,0.45");
s("static-6", "#fff0f4", "#ffd4e0", "fuzzy@70,82,1", "sweater@140,80,0.7");

s("half-1", "#fff6ea", "#ffd8c0", "fair@70,82,1", "cookie@145,78,0.75");
s("half-2", "#fff4e4", "#ffd0b0", "cookieSplit@100,80,1.2");
s("half-3", "#fff0e0", "#ffd0b0", "pizzaMid@100,80,1.2");
s("half-4", "#e7f0ff", "#d5e0ff", "stack@100,80,1.25");
s("half-5", "#e7f6ff", "#d5e8f5", "glassLine@100,80,1.2");
s("half-6", "#fff6df", "#ffd9a8", "cookie@70,82,0.9", "fair@140,80,0.85");

s("beehive-1", "#fff6d8", "#ffe08a", "hexCity@100,80,1.2");
s("beehive-2", "#fff4df", "#ffd9a0", "crown@60,58,0.75", "queen@70,96,0.7", "workers@140,70,1");
s("beehive-3", "#fff8e0", "#ffe4a0", "wax@70,82,1", "goldrop@140,74,0.95");
s("beehive-4", "#fff0d0", "#ffd080", "hex@70,80,0.9", "shake@140,78,1");
s("beehive-5", "#e7f6df", "#d5ecc0", "branch@100,100,1", "smoke@120,58,0.9");
s("beehive-6", "#fff6df", "#ffe0a8", "lantern@62,74,0.85", "maze@140,82,0.95");

s("pick-giggle", "#fff0f6", "#ffd0e2", "kid:giggle@100,90,1.05", "sparkle@150,42,0.6");
s("pick-shrug", "#fff6ea", "#ffd8c0", "kid:shrug@100,90,1.1");
s("pick-ocean", "#d7f3ff", "#8ecae6", "wave@100,90,1.3");
s("pick-tree", "#e7f8df", "#b7e39a", "tree@100,88,1.25");
s("pick-moon", "#1b2148", "#3a3f78", "moon@100,74,1.15", "sparkle@46,40,0.5", "sparkle@156,60,0.4");
s("pick-sun", "#fff6c8", "#ffd166", "sun@100,76,1.3");
s("pick-bed", "#e7ecff", "#d0d6f5", "bed@100,90,1.2", "zzz@150,42,0.55");
s("pick-book", "#fff4e4", "#ffd7b0", "book@100,80,1.25");
s("pick-heart", "#fff0f4", "#ffc2d4", "heart@100,78,1.35");
s("pick-star", "#fff6d0", "#ffd166", "star@100,76,1.35");
s("pick-home", "#fff4e4", "#ffd0b0", "house@100,86,1.25");
s("pick-bug", "#e7fff0", "#c8f0d4", "bug@100,80,1.3");
s("pick-fish", "#e5f6ff", "#b7ddf0", "fish@100,80,1.3");
s("pick-bird", "#fff6ea", "#ffd8b8", "bird@100,78,1.25");
s("pick-flower", "#fff0f6", "#ffd0e4", "flower@100,84,1.3");
s("pick-rain", "#e7f2ff", "#c5d8f0", "rain@100,74,1.25", "cloud@100,42,0.7");
s("pick-snow", "#f4fbff", "#d5e8f5", "ice@100,78,1.2", "sparkle@50,46,0.45");
s("pick-mountain", "#e7f6ff", "#d5e6d8", "mountain@100,86,1.25");
s("pick-key", "#fff6df", "#f4c56a", "key@100,80,1.25");
s("pick-clock", "#fff8ee", "#ffe0b0", "clock@100,78,1.25");
s("pick-music", "#f4f0ff", "#e0d4ff", "trumpet@100,80,1.15", "voice@140,50,0.5");
s("pick-ball", "#fff0f0", "#ffd0d0", "ball@100,80,1.3");
s("pick-hat", "#fff4e8", "#ffd4b0", "hat@100,78,1.25");
s("pick-cup", "#fff8ee", "#ffe0c4", "cup@100,82,1.3");
s("pick-apple", "#fff0f0", "#ffc8c0", "apple@100,80,1.3");
s("pick-rocket", "#e7f0ff", "#c9d8ff", "rocket@100,80,1.25");
s("pick-paw", "#fff4e8", "#ffd4b4", "paw@100,80,1.3");
s("pick-spark", "#fff8df", "#ffd98a", "spark@100,76,1.35");
s("pick-question", "#efe7ff", "#d9ccff", "question@100,76,1.3");

export const CLUE_SCENES: Record<string, ClueScene> = scenes;

export function hasClueScene(id: string): boolean {
  return id in scenes;
}
