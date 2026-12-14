import { useId, type ReactNode } from "react";

interface ArtProps {
  letter: string;
}

function Scene({ from, to, children }: { from: string; to: string; children: ReactNode }) {
  const uid = useId().replace(/:/g, "");
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="32" fill={`url(#${uid}-bg)`} />
      {children}
    </>
  );
}

function Eyes({ y = 86, gap = 18, color = "#241842" }: { y?: number; gap?: number; color?: string }) {
  return (
    <>
      <circle cx={100 - gap} cy={y} r="5" fill={color} />
      <circle cx={100 + gap} cy={y} r="5" fill={color} />
      <circle cx={101 - gap} cy={y - 1.4} r="1.5" fill="#fff" />
      <circle cx={101 + gap} cy={y - 1.4} r="1.5" fill="#fff" />
    </>
  );
}

function Smile({ y = 102, color = "#241842" }: { y?: number; color?: string }) {
  return (
    <path
      d={`M${100 - 16} ${y} Q100 ${y + 12} ${100 + 16} ${y}`}
      fill="none"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  );
}

function Vaccine() {
  return (
    <Scene from="#e7fff4" to="#b7efd4">
      <rect x="78" y="48" width="28" height="78" rx="12" fill="#f8fbff" stroke="#4c8dff" strokeWidth="4" />
      <rect x="84" y="70" width="16" height="36" rx="6" fill="#cfe4ff" />
      <rect x="86" y="36" width="12" height="16" rx="3" fill="#8d99ae" />
      <path d="M100 118c-22 8-34 28-28 40h56c6-12-6-32-28-40z" fill="#4c8dff" />
      <path d="M100 132l8 6-8 14-8-14z" fill="#fff" />
      <circle cx="148" cy="58" r="16" fill="#ffd166" />
      <path d="M148 48l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#fff" />
    </Scene>
  );
}

function Giraffe() {
  return (
    <Scene from="#ffe29a" to="#f4a261">
      <ellipse cx="118" cy="168" rx="46" ry="16" fill="#e7b15a" />
      <rect x="96" y="78" width="16" height="78" rx="8" fill="#f6c56e" />
      <rect x="122" y="92" width="14" height="66" rx="7" fill="#e7a84a" />
      <path d="M104 78c0-34 8-52 22-58 8 10 14 28 14 52" fill="#f6c56e" />
      <ellipse cx="132" cy="28" rx="22" ry="16" fill="#f6c56e" />
      <path d="M118 18c2-12 8-16 8-16s2 8 6 12" fill="none" stroke="#c47b2b" strokeWidth="3" strokeLinecap="round" />
      <path d="M140 16c2-10 8-12 8-12s1 6 5 9" fill="none" stroke="#c47b2b" strokeWidth="3" strokeLinecap="round" />
      <circle cx="146" cy="26" r="2.4" fill="#241842" />
      <circle cx="118" cy="34" r="3" fill="#d9893a" />
      <circle cx="108" cy="70" r="5" fill="#d9893a" />
      <circle cx="126" cy="96" r="6" fill="#d9893a" />
      <rect x="36" y="126" width="8" height="36" rx="3" fill="#2f9e44" />
      <circle cx="40" cy="118" r="16" fill="#3cb043" />
    </Scene>
  );
}

function Pillow() {
  return (
    <Scene from="#e8f7ff" to="#bde0fe">
      <rect x="28" y="78" width="144" height="28" rx="8" fill="#8d6e63" />
      <rect x="40" y="96" width="120" height="58" rx="26" fill="#fff" stroke="#f4a261" strokeWidth="4" />
      <path d="M62 118c16 10 24 10 36-2M108 122c12 8 22 6 32-6" fill="none" stroke="#ffcad4" strokeWidth="3" strokeLinecap="round" />
      <path d="M150 46c8 8 8 18 0 24" fill="none" stroke="#8ecae6" strokeWidth="3" />
    </Scene>
  );
}

function Toothbrush() {
  return (
    <Scene from="#e0fbfc" to="#90e0ef">
      <rect x="36" y="92" width="108" height="18" rx="9" fill="#48cae4" transform="rotate(-28 90 100)" />
      <rect x="118" y="58" width="34" height="22" rx="6" fill="#caf0f8" transform="rotate(-28 130 70)" />
      <g stroke="#0077b6" strokeWidth="2" strokeLinecap="round">
        <path d="M122 62l6 12M130 58l6 12M138 54l6 12M146 50l6 12" transform="rotate(-8 134 64)" />
      </g>
      <path d="M70 156c10 8 20 8 30 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </Scene>
  );
}

function Rainbow() {
  return (
    <Scene from="#bde0fe" to="#cde7d2">
      <circle cx="154" cy="46" r="16" fill="#ffe08a" />
      <path d="M36 150a64 64 0 0 1 128 0" fill="none" stroke="#ef476f" strokeWidth="10" />
      <path d="M46 150a54 54 0 0 1 108 0" fill="none" stroke="#ffd166" strokeWidth="10" />
      <path d="M56 150a44 44 0 0 1 88 0" fill="none" stroke="#06d6a0" strokeWidth="10" />
      <path d="M66 150a34 34 0 0 1 68 0" fill="none" stroke="#118ab2" strokeWidth="10" />
      <ellipse cx="46" cy="162" rx="22" ry="10" fill="#fff" />
      <ellipse cx="154" cy="162" rx="24" ry="12" fill="#fff" />
    </Scene>
  );
}

function CircleArt() {
  return (
    <Scene from="#fff6df" to="#ffd7a8">
      <circle cx="100" cy="104" r="52" fill="none" stroke="#ef5d3c" strokeWidth="14" />
      <Eyes y={96} gap={14} />
      <Smile y={112} />
    </Scene>
  );
}

function Yawn() {
  return (
    <Scene from="#fff4e4" to="#ffd0b0">
      <circle cx="100" cy="96" r="46" fill="#ffd0b4" />
      <path d="M70 70q30-28 60 0" fill="#3a2158" />
      <path d="M78 88q8 6 14 0M108 88q8 6 14 0" fill="none" stroke="#241842" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="100" cy="118" rx="14" ry="16" fill="#241842" />
      <path d="M46 120l-16-20M154 120l16-20" stroke="#ffd0b4" strokeWidth="10" strokeLinecap="round" />
      <circle cx="150" cy="48" r="3" fill="#8ecae6" />
    </Scene>
  );
}

function Shadow() {
  return (
    <Scene from="#fff3bf" to="#fae0b5">
      <circle cx="150" cy="42" r="16" fill="#ffd166" />
      <circle cx="78" cy="118" r="18" fill="#f4a261" />
      <rect x="70" y="136" width="16" height="28" rx="8" fill="#f4a261" />
      <ellipse cx="124" cy="132" rx="22" ry="28" fill="#3a2158" opacity="0.55" />
      <rect x="116" y="156" width="16" height="16" fill="#3a2158" opacity="0.55" />
    </Scene>
  );
}

function Magnet() {
  return (
    <Scene from="#fff0f3" to="#ffc2d4">
      <path d="M58 48h28v62a28 28 0 0 0 56 0V48h28v66a52 52 0 0 1-104 0V48z" fill="#ef476f" />
      <path d="M58 48h28v24H58z" fill="#d90429" />
      <path d="M142 48h28v24h-28z" fill="#edf2f4" />
      <text x="72" y="66" textAnchor="middle" fontSize="16" fontFamily="Fredoka, sans-serif" fill="#fff" fontWeight="700">N</text>
      <text x="156" y="66" textAnchor="middle" fontSize="16" fontFamily="Fredoka, sans-serif" fill="#d90429" fontWeight="700">S</text>
    </Scene>
  );
}

function Seashell() {
  return (
    <Scene from="#d7f3ff" to="#f8d7c4">
      <path d="M30 150q40-10 140-6" fill="none" stroke="#4cc9f0" strokeWidth="8" />
      <path d="M70 150c8-40 30-70 40-78 8 20 18 48 10 78" fill="#ffe0cc" />
      <path d="M96 132c6-24 16-40 22-48" fill="none" stroke="#f4a261" strokeWidth="3" />
      <path d="M88 140c8-16 16-28 18-36" fill="none" stroke="#ef8f6b" strokeWidth="2" />
      <ellipse cx="100" cy="168" rx="50" ry="10" fill="#f0ddb8" />
    </Scene>
  );
}

function Eraser() {
  return (
    <Scene from="#fff6ea" to="#ffd0dc">
      <rect x="46" y="88" width="108" height="28" rx="8" fill="#ff8fab" transform="rotate(-18 100 102)" />
      <rect x="40" y="88" width="28" height="28" rx="6" fill="#ffd166" transform="rotate(-18 54 102)" />
      <circle cx="70" cy="150" r="5" fill="#e7b98a" />
      <circle cx="92" cy="158" r="4" fill="#d7c4a8" />
      <path d="M120 150h28" stroke="#b0b6c0" strokeWidth="3" strokeLinecap="round" />
    </Scene>
  );
}

function Cloud() {
  return (
    <Scene from="#d7ecff" to="#eef6ff">
      <circle cx="78" cy="108" r="28" fill="#fff" />
      <circle cx="112" cy="96" r="36" fill="#fff" />
      <circle cx="142" cy="112" r="24" fill="#fff" />
      <ellipse cx="110" cy="124" rx="48" ry="18" fill="#fff" />
      <Eyes y={108} gap={12} />
      <Smile y={122} />
    </Scene>
  );
}

function Snore() {
  return (
    <Scene from="#1e2444" to="#3a4570">
      <circle cx="100" cy="110" r="40" fill="#ffd0b4" />
      <path d="M72 92q28-24 56 0" fill="#3a2158" />
      <path d="M82 108q8 5 12 0M112 108q8 5 12 0" fill="none" stroke="#241842" strokeWidth="3" />
      <ellipse cx="100" cy="126" rx="8" ry="5" fill="#e09a7a" />
      <path d="M146 70h14l-10 10h14" fill="none" stroke="#d7e3ff" strokeWidth="3" />
      <path d="M150 96c12 4 16 0 22 6" fill="none" stroke="#8ecae6" strokeWidth="3" />
    </Scene>
  );
}

function Hiccup() {
  return (
    <Scene from="#e7fff8" to="#c8f3e4">
      <circle cx="100" cy="108" r="36" fill="#ffd0b4" />
      <Eyes y={100} gap={12} />
      <ellipse cx="100" cy="118" rx="6" ry="8" fill="#241842" />
      <path d="M148 70l10-16M156 78l16-6" stroke="#ef5d3c" strokeWidth="4" strokeLinecap="round" />
      <path d="M70 150q30 16 60 0" fill="none" stroke="#4c8dff" strokeWidth="8" strokeLinecap="round" />
    </Scene>
  );
}

function Fart() {
  return (
    <Scene from="#f3ffe8" to="#d3f5b0">
      <path d="M40 120c10-40 30-28 40-48 8 16 20 20 36 8 8 22 28 24 40 8-4 28-20 48-48 52-30 6-58 0-68-20z" fill="#b6e38a" />
      <circle cx="78" cy="112" r="4" fill="#241842" />
      <circle cx="98" cy="108" r="4" fill="#241842" />
      <path d="M78 124q16 10 28 0" fill="none" stroke="#241842" strokeWidth="3" strokeLinecap="round" />
      <path d="M132 78c16-8 22 4 18 12" fill="none" stroke="#7dba5a" strokeWidth="3" />
    </Scene>
  );
}

function Echo() {
  return (
    <Scene from="#e7f0e8" to="#d5e0d4">
      <path d="M30 160l40-70h16l14 28h18l22-40h16l14 82z" fill="#8d6e63" />
      <path d="M48 90q20 8 10 20" fill="none" stroke="#4c8dff" strokeWidth="4" />
      <path d="M70 78q24 10 12 24" fill="none" stroke="#8ecae6" strokeWidth="3" />
      <text x="64" y="70" fontFamily="Fredoka, sans-serif" fontSize="16" fontWeight="800" fill="#241842">hello</text>
    </Scene>
  );
}

function TriangleArt() {
  return (
    <Scene from="#fff6df" to="#ffe3a8">
      <path d="M100 36l62 112H38z" fill="#ffd166" />
      <Eyes y={112} gap={12} />
      <Smile y={128} />
    </Scene>
  );
}

function Zipper() {
  return (
    <Scene from="#e7f4ff" to="#d0e4f8">
      <path d="M70 30h60l8 140H62z" fill="#4c8dff" />
      <path d="M96 40h8v120h-8z" fill="#d7e3ea" />
      <circle cx="92" cy="70" r="3" fill="#fff" />
      <circle cx="108" cy="78" r="3" fill="#fff" />
      <circle cx="92" cy="90" r="3" fill="#fff" />
      <circle cx="108" cy="98" r="3" fill="#fff" />
      <rect x="88" y="108" width="24" height="16" rx="4" fill="#ffd166" />
    </Scene>
  );
}

function Starfish() {
  return (
    <Scene from="#d7f3ff" to="#ffd0b8">
      <path d="M100 36l14 36 38 8-28 24 8 38-32-20-32 20 8-38-28-24 38-8z" fill="#f4a261" />
      <Eyes y={108} gap={10} />
      <Smile y={122} color="#c47b2b" />
      <path d="M30 160q40-8 140 4" fill="none" stroke="#4cc9f0" strokeWidth="6" />
    </Scene>
  );
}

function Tickle() {
  return (
    <Scene from="#fff0f6" to="#ffd0e4">
      <circle cx="78" cy="110" r="28" fill="#ffd0b4" />
      <path d="M66 108q6 4 10 0M84 108q6 4 10 0" fill="none" stroke="#241842" strokeWidth="3" />
      <path d="M70 120q10 8 18 0" fill="none" stroke="#241842" strokeWidth="3" />
      <circle cx="132" cy="96" r="22" fill="#ffd0b4" />
      <circle cx="124" cy="92" r="2" fill="#241842" />
      <circle cx="136" cy="92" r="2" fill="#241842" />
      <path d="M118 108q8 4 4 8" fill="none" stroke="#ffd0b4" strokeWidth="6" strokeLinecap="round" />
      <path d="M108 70l6 8M120 64l2 10" stroke="#ffd166" strokeWidth="3" strokeLinecap="round" />
    </Scene>
  );
}

function Octopus() {
  return (
    <Scene from="#e8dcff" to="#7b6cf6">
      <path d="M48 150c8 16 18 10 22-2 6 16 18 14 22-2 8 18 20 12 24-4 8 16 18 10 20-4 6 14 16 8 16-6" fill="none" stroke="#ff8fab" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="100" cy="96" rx="48" ry="40" fill="#b388eb" />
      <Eyes y={90} gap={16} />
      <Smile y={104} />
    </Scene>
  );
}

function Gravity() {
  return (
    <Scene from="#e7f6ff" to="#d5ead8">
      <ellipse cx="100" cy="168" rx="70" ry="16" fill="#2f9e44" />
      <circle cx="100" cy="108" r="18" fill="#ffd0b4" />
      <rect x="90" y="124" width="20" height="28" rx="8" fill="#4c8dff" />
      <circle cx="150" cy="48" r="10" fill="#ef476f" />
      <path d="M150 62v18" stroke="#ef5d3c" strokeWidth="3" />
      <path d="M70 70q30 10 60 0" fill="none" stroke="#ff8fab" strokeWidth="4" />
    </Scene>
  );
}

function Mirror() {
  return (
    <Scene from="#e2eafc" to="#b8c0ff">
      <ellipse cx="100" cy="92" rx="48" ry="60" fill="#f8f7ff" stroke="#5a4fcf" strokeWidth="8" />
      <circle cx="100" cy="86" r="16" fill="#ffd6ba" />
      <path d="M88 84h8M104 84h8" stroke="#3a2158" strokeWidth="2" strokeLinecap="round" />
      <path d="M92 96c6 6 12 6 16 0" fill="none" stroke="#ef476f" strokeWidth="2" strokeLinecap="round" />
      <rect x="92" y="150" width="16" height="28" rx="4" fill="#5a4fcf" />
    </Scene>
  );
}

function Chameleon() {
  return (
    <Scene from="#e7f8df" to="#b7e39a">
      <ellipse cx="40" cy="70" rx="22" ry="14" fill="#2f9e44" />
      <path d="M60 120c20-40 50-50 80-30 10 8 16 28 4 36-30 8-70 10-84-6z" fill="#3cb043" />
      <circle cx="132" cy="96" r="6" fill="#fff" />
      <circle cx="116" cy="108" r="5" fill="#fff" />
      <circle cx="133" cy="96" r="2" fill="#241842" />
      <circle cx="115" cy="108" r="2" fill="#241842" />
      <path d="M150 110q20-6 16 8" fill="none" stroke="#241842" strokeWidth="3" />
      <circle cx="70" cy="150" r="4" fill="#6d4c41" />
    </Scene>
  );
}

function Zero() {
  return (
    <Scene from="#fff8ee" to="#ffe4c4">
      <ellipse cx="100" cy="104" rx="46" ry="58" fill="#fff" stroke="#4c8dff" strokeWidth="12" />
      <path d="M132 40l16-8-4 18z" fill="#ef476f" />
      <Eyes y={96} gap={12} />
      <Smile y={118} />
    </Scene>
  );
}

function Scissors() {
  return (
    <Scene from="#f4f6f8" to="#e4e8ee">
      <circle cx="62" cy="150" r="16" fill="none" stroke="#9aa3b2" strokeWidth="8" />
      <circle cx="98" cy="150" r="16" fill="none" stroke="#9aa3b2" strokeWidth="8" />
      <path d="M74 136l70-80" stroke="#cfd6e0" strokeWidth="10" strokeLinecap="round" />
      <path d="M86 136l58-70" stroke="#9aa3b2" strokeWidth="10" strokeLinecap="round" />
      <circle cx="148" cy="48" r="4" fill="#ff8fab" />
    </Scene>
  );
}

function Sneeze() {
  return (
    <Scene from="#fff8ee" to="#ffe4c8">
      <circle cx="86" cy="108" r="40" fill="#ffd0b4" />
      <path d="M70 100q8 6 12 0M98 100q8 6 12 0" fill="none" stroke="#241842" strokeWidth="3" />
      <path d="M118 96h40M124 110h36M130 124h24" stroke="#8ecae6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="150" cy="70" r="4" fill="#c4a574" />
      <circle cx="166" cy="84" r="3" fill="#d7c4a8" />
    </Scene>
  );
}

function Booger() {
  return (
    <Scene from="#fff6e4" to="#ffe0b8">
      <rect x="48" y="70" width="70" height="50" rx="8" fill="#fff" />
      <path d="M48 78q20-16 70 0" fill="#e7f6ff" />
      <circle cx="78" cy="100" r="6" fill="#8dce7a" />
      <circle cx="150" cy="120" r="22" fill="#ffd0b4" />
      <path d="M140 118q6 5 12 0" fill="none" stroke="#241842" strokeWidth="2" />
      <circle cx="144" cy="114" r="2" fill="#241842" />
      <circle cx="156" cy="114" r="2" fill="#241842" />
    </Scene>
  );
}

function Lightning() {
  return (
    <Scene from="#2c3358" to="#14182e">
      <ellipse cx="78" cy="62" rx="36" ry="22" fill="#4d567a" />
      <ellipse cx="112" cy="56" rx="40" ry="24" fill="#6d7696" />
      <path d="M108 78l-28 48h22l-12 42 46-58h-24l14-32z" fill="#fff4c2" />
      <path d="M104 86l-18 34h14l-8 28 30-40h-16l10-22z" fill="#ffe08a" />
    </Scene>
  );
}

function Narwhal() {
  return (
    <Scene from="#d7f3ff" to="#3d7ea6">
      <path d="M28 118c22-28 48-40 78-36 26 4 42 8 62 28-28 22-58 30-96 24-18-2-32-8-44-16z" fill="#f4fbff" />
      <path d="M118 78l46-42" stroke="#efe6cf" strokeWidth="7" strokeLinecap="round" />
      <path d="M124 74l8 10M134 62l8 10M146 50l7 9" stroke="#d7c49a" strokeWidth="2" />
      <circle cx="70" cy="104" r="4" fill="#17324d" />
      <path d="M150 118c10 8 8 20-2 24" fill="#8ecae6" />
    </Scene>
  );
}

function InfinityArt() {
  return (
    <Scene from="#f4f0ff" to="#d9ccff">
      <path d="M48 100c0-22 20-34 32-16 12-18 32-6 32 16s-20 34-32 16c-12 18-32 6-32-16z" fill="none" stroke="#7c6cf0" strokeWidth="12" />
      <circle cx="64" cy="100" r="6" fill="#ffd166" />
    </Scene>
  );
}

function Parallel() {
  return (
    <Scene from="#e7f6ff" to="#d5eadc">
      <path d="M36 70h128" stroke="#4c8dff" strokeWidth="10" strokeLinecap="round" />
      <path d="M36 124h128" stroke="#4c8dff" strokeWidth="10" strokeLinecap="round" />
      <path d="M150 60l14 10-14 10" fill="none" stroke="#4c8dff" strokeWidth="4" />
      <path d="M150 114l14 10-14 10" fill="none" stroke="#4c8dff" strokeWidth="4" />
      <circle cx="70" cy="70" r="4" fill="#fff" />
      <circle cx="70" cy="124" r="4" fill="#fff" />
    </Scene>
  );
}

function StaticArt() {
  return (
    <Scene from="#fff0f6" to="#ffd6e6">
      <circle cx="100" cy="78" r="28" fill="#ffd0b4" />
      <path d="M78 64l-10-16M90 56l-4-18M110 56l6-16M124 66l14-12" stroke="#3a2158" strokeWidth="3" strokeLinecap="round" />
      <Eyes y={78} gap={10} />
      <path d="M54 140q20-20 40-8 10 20 36 8" fill="#7c6cf0" />
      <ellipse cx="150" cy="150" rx="16" ry="22" fill="#ff8fab" />
    </Scene>
  );
}

function Half() {
  return (
    <Scene from="#fff6ea" to="#ffd0b0">
      <path d="M100 40a52 52 0 0 1 0 104z" fill="#ffd166" />
      <path d="M100 40a52 52 0 0 0 0 104z" fill="#fff" stroke="#f4a261" strokeWidth="4" />
      <line x1="100" y1="40" x2="100" y2="144" stroke="#c47b2b" strokeWidth="3" />
      <circle cx="78" cy="92" r="3" fill="#6d4c41" />
    </Scene>
  );
}

function Beehive() {
  return (
    <Scene from="#fff6d8" to="#f4c56a">
      <path d="M100 36c28 8 40 30 40 58 0 28-16 50-40 58-24-8-40-30-40-58 0-28 12-50 40-58z" fill="#e7a84a" />
      <path d="M78 70h44M74 90h52M78 110h44M86 130h28" stroke="#c47b2b" strokeWidth="3" />
      <ellipse cx="148" cy="64" rx="16" ry="10" fill="#ffd166" />
      <circle cx="156" cy="64" r="4" fill="#241842" />
      <path d="M164 60l10-6M164 68l10 6" stroke="#fff" strokeWidth="2" />
    </Scene>
  );
}

function Monogram({ letter }: ArtProps) {
  const glyph = /^[a-z0-9]$/i.test(letter) ? letter.slice(0, 1).toUpperCase() : "?";
  return (
    <Scene from="#ffe8a3" to="#f4a261">
      <circle cx="100" cy="100" r="62" fill="#fff6e8" />
      <circle cx="100" cy="100" r="50" fill="none" stroke="#3a2158" strokeWidth="4" strokeDasharray="6 8" />
      <text x="100" y="118" textAnchor="middle" fontFamily="Baloo 2, Fredoka, sans-serif" fontSize="68" fontWeight="700" fill="#3a2158">
        {glyph}
      </text>
    </Scene>
  );
}

const ARTS: Record<string, (props: ArtProps) => ReactNode> = {
  vaccine: Vaccine,
  giraffe: Giraffe,
  pillow: Pillow,
  toothbrush: Toothbrush,
  rainbow: Rainbow,
  circle: CircleArt,
  yawn: Yawn,
  shadow: Shadow,
  magnet: Magnet,
  seashell: Seashell,
  eraser: Eraser,
  cloud: Cloud,
  snore: Snore,
  hiccup: Hiccup,
  fart: Fart,
  echo: Echo,
  triangle: TriangleArt,
  zipper: Zipper,
  starfish: Starfish,
  tickle: Tickle,
  octopus: Octopus,
  gravity: Gravity,
  mirror: Mirror,
  chameleon: Chameleon,
  zero: Zero,
  scissors: Scissors,
  sneeze: Sneeze,
  booger: Booger,
  lightning: Lightning,
  narwhal: Narwhal,
  infinity: InfinityArt,
  parallel: Parallel,
  static: StaticArt,
  half: Half,
  beehive: Beehive,
  monogram: Monogram,
};

export const ART_IDS = Object.keys(ARTS);

export function Illustration({ artId, letter = "?" }: { artId: string; letter?: string }) {
  const Art = ARTS[artId] ?? Monogram;
  return (
    <svg viewBox="0 0 200 200" className="illustration" aria-hidden="true" focusable="false">
      <Art letter={letter} />
    </svg>
  );
}
