import type { ReactNode } from "react";

interface ArtProps {
  letter: string;
}

function Scene({
  id,
  from,
  to,
  children,
}: {
  id: string;
  from: string;
  to: string;
  children: ReactNode;
}) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="32" fill={`url(#${id}-bg)`} />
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

function Giraffe() {
  return (
    <Scene id="giraffe" from="#ffe29a" to="#f4a261">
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
      <circle cx="112" cy="118" r="4.5" fill="#d9893a" />
      <path d="M150 36c10 4 16 2 18-2" fill="none" stroke="#c47b2b" strokeWidth="2" strokeLinecap="round" />
      <rect x="36" y="126" width="8" height="36" rx="3" fill="#2f9e44" />
      <circle cx="40" cy="118" r="16" fill="#3cb043" />
      <circle cx="28" cy="124" r="10" fill="#67c15a" />
    </Scene>
  );
}

function Narwhal() {
  return (
    <Scene id="narwhal" from="#d7f3ff" to="#3d7ea6">
      <circle cx="46" cy="46" r="6" fill="#fff" opacity="0.7" />
      <circle cx="168" cy="38" r="4" fill="#fff" opacity="0.7" />
      <circle cx="160" cy="150" r="7" fill="#fff" opacity="0.45" />
      <path d="M28 118c22-28 48-40 78-36 26 4 42 8 62 28-28 22-58 30-96 24-18-2-32-8-44-16z" fill="#f4fbff" />
      <path d="M78 96c18-10 40-8 52 6" fill="#9fd4ee" />
      <path d="M132 92c28-6 42 8 48 18" fill="none" stroke="#f7f3e8" strokeWidth="8" strokeLinecap="round" />
      <path d="M118 78l46-42" stroke="#efe6cf" strokeWidth="7" strokeLinecap="round" />
      <path d="M124 74l8 10M134 62l8 10M146 50l7 9" stroke="#d7c49a" strokeWidth="2" />
      <circle cx="70" cy="104" r="4" fill="#17324d" />
      <path d="M58 116c8 8 20 8 30 0" fill="none" stroke="#1d4e89" strokeWidth="3" strokeLinecap="round" />
      <path d="M150 118c10 8 8 20-2 24" fill="#8ecae6" />
    </Scene>
  );
}

function Penguin() {
  return (
    <Scene id="penguin" from="#e7f6ff" to="#b9d6ea">
      <ellipse cx="100" cy="170" rx="54" ry="12" fill="#d5e6f2" />
      <ellipse cx="100" cy="112" rx="42" ry="52" fill="#1d2433" />
      <ellipse cx="100" cy="124" rx="26" ry="34" fill="#fffaf3" />
      <circle cx="100" cy="68" r="26" fill="#1d2433" />
      <ellipse cx="100" cy="78" rx="16" ry="12" fill="#fffaf3" />
      <circle cx="90" cy="66" r="3.2" fill="#241842" />
      <circle cx="110" cy="66" r="3.2" fill="#241842" />
      <path d="M96 76l8 6 8-6" fill="#f4a261" />
      <ellipse cx="62" cy="120" rx="12" ry="22" fill="#1d2433" transform="rotate(-18 62 120)" />
      <ellipse cx="138" cy="120" rx="12" ry="22" fill="#1d2433" transform="rotate(18 138 120)" />
      <ellipse cx="84" cy="162" rx="12" ry="6" fill="#f4a261" />
      <ellipse cx="116" cy="162" rx="12" ry="6" fill="#f4a261" />
    </Scene>
  );
}

function Elephant() {
  return (
    <Scene id="elephant" from="#d7efe4" to="#8ecae6">
      <ellipse cx="108" cy="168" rx="50" ry="12" fill="#b7d3c6" />
      <ellipse cx="78" cy="108" rx="36" ry="30" fill="#8d99ae" />
      <circle cx="112" cy="92" r="34" fill="#adb5c6" />
      <ellipse cx="78" cy="78" rx="16" ry="22" fill="#8d99ae" />
      <ellipse cx="126" cy="70" rx="14" ry="20" fill="#9aa3b5" />
      <path d="M96 112c8 28 6 48-2 62" fill="none" stroke="#8d99ae" strokeWidth="12" strokeLinecap="round" />
      <path d="M94 170c8 6 16 2 18-4" fill="none" stroke="#6c7589" strokeWidth="4" strokeLinecap="round" />
      <circle cx="124" cy="88" r="4" fill="#241842" />
      <circle cx="126" cy="86.6" r="1.4" fill="#fff" />
      <path d="M146 108c16 4 22 16 16 24" fill="#f2a2c0" />
      <rect x="70" y="132" width="10" height="28" rx="4" fill="#8d99ae" />
      <rect x="96" y="136" width="10" height="24" rx="4" fill="#9aa3b5" />
    </Scene>
  );
}

function Butterfly() {
  return (
    <Scene id="butterfly" from="#ffe5f1" to="#c9b6ff">
      <ellipse cx="70" cy="78" rx="34" ry="26" fill="#ff7aa2" transform="rotate(-18 70 78)" />
      <ellipse cx="130" cy="78" rx="34" ry="26" fill="#ff8fab" transform="rotate(18 130 78)" />
      <ellipse cx="74" cy="124" rx="26" ry="22" fill="#ffd166" transform="rotate(12 74 124)" />
      <ellipse cx="126" cy="124" rx="26" ry="22" fill="#ffd166" transform="rotate(-12 126 124)" />
      <ellipse cx="70" cy="78" rx="14" ry="10" fill="#fff1a8" />
      <ellipse cx="130" cy="78" rx="14" ry="10" fill="#fff1a8" />
      <rect x="94" y="62" width="12" height="78" rx="6" fill="#3a2158" />
      <circle cx="100" cy="58" r="8" fill="#3a2158" />
      <path d="M96 52c-8-16-2-22 2-22M104 52c8-16 2-22-2-22" fill="none" stroke="#3a2158" strokeWidth="2" />
      <circle cx="97" cy="57" r="1.3" fill="#fff" />
      <circle cx="103" cy="57" r="1.3" fill="#fff" />
    </Scene>
  );
}

function Octopus() {
  return (
    <Scene id="octopus" from="#e8dcff" to="#7b6cf6">
      <path d="M48 150c8 16 18 10 22-2 6 16 18 14 22-2 8 18 20 12 24-4 8 16 18 10 20-4 6 14 16 8 16-6" fill="none" stroke="#ff8fab" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="100" cy="96" rx="48" ry="40" fill="#b388eb" />
      <ellipse cx="100" cy="104" rx="28" ry="18" fill="#d7b8ff" />
      <Eyes y={90} gap={16} />
      <Smile y={104} />
      <circle cx="154" cy="48" r="10" fill="#241842" opacity="0.25" />
      <circle cx="168" cy="62" r="6" fill="#241842" opacity="0.2" />
    </Scene>
  );
}

function Owl() {
  return (
    <Scene id="owl" from="#1b2440" to="#3d4d7a">
      <circle cx="36" cy="36" r="2" fill="#fff" />
      <circle cx="160" cy="28" r="1.6" fill="#fff" />
      <ellipse cx="100" cy="118" rx="46" ry="52" fill="#8d6b4a" />
      <ellipse cx="100" cy="128" rx="24" ry="30" fill="#f3e1c5" />
      <path d="M62 86l28 18 10-28z" fill="#6d4c34" />
      <path d="M138 86l-28 18-10-28z" fill="#6d4c34" />
      <circle cx="84" cy="92" r="14" fill="#fff8ee" />
      <circle cx="116" cy="92" r="14" fill="#fff8ee" />
      <circle cx="84" cy="92" r="6" fill="#241842" />
      <circle cx="116" cy="92" r="6" fill="#241842" />
      <circle cx="86" cy="90" r="2" fill="#fff" />
      <circle cx="118" cy="90" r="2" fill="#fff" />
      <path d="M96 104l4 8 4-8z" fill="#f4a261" />
      <path d="M78 150c8 10 36 10 44 0" fill="none" stroke="#6d4c34" strokeWidth="3" />
    </Scene>
  );
}

function Kangaroo() {
  return (
    <Scene id="kangaroo" from="#fff1d6" to="#f4a261">
      <ellipse cx="112" cy="170" rx="48" ry="10" fill="#e7b98a" />
      <path d="M70 150c10-40 20-58 42-62 8 20 8 40-2 70" fill="#c47b4a" />
      <ellipse cx="118" cy="100" rx="32" ry="28" fill="#d9894e" />
      <circle cx="138" cy="70" r="18" fill="#e09a5c" />
      <ellipse cx="150" cy="66" rx="10" ry="14" fill="#f0b27a" />
      <circle cx="144" cy="66" r="2.4" fill="#241842" />
      <path d="M86 118c-20 8-30 28-24 40" fill="none" stroke="#c47b4a" strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="92" cy="124" rx="14" ry="16" fill="#f6d7b0" />
      <circle cx="92" cy="120" r="6" fill="#e7b98a" />
      <path d="M146 112c22 6 30 24 22 36" fill="none" stroke="#b86b3d" strokeWidth="8" strokeLinecap="round" />
    </Scene>
  );
}

function Lightning() {
  return (
    <Scene id="lightning" from="#2c3358" to="#14182e">
      <circle cx="40" cy="30" r="2" fill="#fff" />
      <circle cx="150" cy="24" r="1.5" fill="#fff" />
      <ellipse cx="78" cy="62" rx="36" ry="22" fill="#4d567a" />
      <ellipse cx="112" cy="56" rx="40" ry="24" fill="#6d7696" />
      <ellipse cx="140" cy="68" rx="26" ry="16" fill="#3e4666" />
      <path d="M108 78l-28 48h22l-12 42 46-58h-24l14-32z" fill="#fff4c2" />
      <path d="M104 86l-18 34h14l-8 28 30-40h-16l10-22z" fill="#ffe08a" />
    </Scene>
  );
}

function Rainbow() {
  return (
    <Scene id="rainbow" from="#bde0fe" to="#cde7d2">
      <circle cx="154" cy="46" r="16" fill="#ffe08a" />
      <path d="M36 150a64 64 0 0 1 128 0" fill="none" stroke="#ef476f" strokeWidth="10" />
      <path d="M46 150a54 54 0 0 1 108 0" fill="none" stroke="#ffd166" strokeWidth="10" />
      <path d="M56 150a44 44 0 0 1 88 0" fill="none" stroke="#06d6a0" strokeWidth="10" />
      <path d="M66 150a34 34 0 0 1 68 0" fill="none" stroke="#118ab2" strokeWidth="10" />
      <ellipse cx="46" cy="162" rx="22" ry="10" fill="#fff" />
      <ellipse cx="154" cy="162" rx="24" ry="12" fill="#fff" />
      <rect x="28" y="156" width="70" height="18" fill="#8ecf8a" />
    </Scene>
  );
}

function Snowflake() {
  return (
    <Scene id="snowflake" from="#e0f4ff" to="#8ecae6">
      <circle cx="48" cy="40" r="4" fill="#fff" />
      <circle cx="156" cy="150" r="5" fill="#fff" />
      <g stroke="#1d4e89" strokeWidth="6" strokeLinecap="round">
        <path d="M100 36v128M46 68l108 64M46 132l108-64" />
      </g>
      <g fill="#1d4e89">
        <circle cx="100" cy="36" r="6" />
        <circle cx="100" cy="164" r="6" />
        <circle cx="46" cy="68" r="6" />
        <circle cx="154" cy="132" r="6" />
        <circle cx="46" cy="132" r="6" />
        <circle cx="154" cy="68" r="6" />
        <circle cx="100" cy="100" r="8" fill="#fff" stroke="#1d4e89" strokeWidth="4" />
      </g>
    </Scene>
  );
}

function Volcano() {
  return (
    <Scene id="volcano" from="#ffd6a5" to="#f4845f">
      <path d="M18 168 L78 78h44l60 90z" fill="#6d4c41" />
      <path d="M78 78h44l-10 24H90z" fill="#3e2723" />
      <path d="M92 74c4-20 8-28 8-40 6 10 10 22 8 40" fill="#ff6b35" />
      <path d="M98 70c2-12 6-16 6-24 4 8 6 16 4 24" fill="#ffd166" />
      <circle cx="70" cy="120" r="6" fill="#ffb703" />
      <circle cx="132" cy="132" r="5" fill="#fb8500" />
      <ellipse cx="100" cy="174" rx="70" ry="12" fill="#c4492c" />
    </Scene>
  );
}

function Moon() {
  return (
    <Scene id="moon" from="#1b1746" to="#3a2d6b">
      <circle cx="40" cy="36" r="1.6" fill="#fff" />
      <circle cx="160" cy="50" r="2" fill="#fff" />
      <circle cx="150" cy="150" r="1.4" fill="#fff" />
      <circle cx="108" cy="104" r="48" fill="#ffe8a3" />
      <circle cx="128" cy="90" r="40" fill="#1b1746" />
      <circle cx="92" cy="90" r="6" fill="#f4d35e" />
      <circle cx="112" cy="120" r="8" fill="#f0c14d" />
      <circle cx="86" cy="124" r="4" fill="#e0b44a" />
    </Scene>
  );
}

function Tornado() {
  return (
    <Scene id="tornado" from="#d7e3fc" to="#8d99ae">
      <ellipse cx="100" cy="48" rx="58" ry="18" fill="#6c757d" />
      <ellipse cx="100" cy="48" rx="36" ry="10" fill="#dee2e6" />
      <path d="M62 58c40 10 48 18 28 30-28 8-40 20-16 32 22 10 34 22 10 36" fill="none" stroke="#f8f9fa" strokeWidth="16" strokeLinecap="round" />
      <path d="M78 66c28 6 30 12 14 20" fill="none" stroke="#adb5bd" strokeWidth="4" />
      <path d="M70 112h18M118 96h14M96 150h10" stroke="#495057" strokeWidth="3" strokeLinecap="round" />
    </Scene>
  );
}

function Seed() {
  return (
    <Scene id="seed" from="#e9f5db" to="#95d5b2">
      <rect x="92" y="70" width="8" height="46" rx="4" fill="#2d6a4f" />
      <ellipse cx="86" cy="78" rx="16" ry="8" fill="#52b788" transform="rotate(-30 86 78)" />
      <ellipse cx="112" cy="86" rx="16" ry="8" fill="#40916c" transform="rotate(28 112 86)" />
      <ellipse cx="100" cy="132" rx="18" ry="26" fill="#bc6c25" />
      <path d="M100 112c8 10 8 24 0 36" fill="none" stroke="#8a4b12" strokeWidth="2" />
      <ellipse cx="100" cy="176" rx="50" ry="10" fill="#74c69d" />
    </Scene>
  );
}

function Sun() {
  return (
    <Scene id="sun" from="#fff3bf" to="#ffd166">
      <g stroke="#f4a261" strokeWidth="8" strokeLinecap="round">
        <path d="M100 22v22M100 156v22M28 100h22M150 100h22M46 46l16 16M138 138l16 16M154 46l-16 16M62 138l-16 16" />
      </g>
      <circle cx="100" cy="100" r="36" fill="#ffb703" />
      <Eyes y={94} gap={12} />
      <Smile y={108} />
    </Scene>
  );
}

function Rocket() {
  return (
    <Scene id="rocket" from="#d7e3fc" to="#4895ef">
      <circle cx="40" cy="36" r="2" fill="#fff" />
      <circle cx="160" cy="60" r="1.5" fill="#fff" />
      <path d="M100 28c22 18 28 48 28 78H72c0-30 6-60 28-78z" fill="#f8f9fa" />
      <circle cx="100" cy="78" r="12" fill="#4cc9f0" />
      <circle cx="100" cy="78" r="6" fill="#caf0f8" />
      <path d="M72 106l-18 28h22zM128 106l18 28h-22z" fill="#ef476f" />
      <path d="M88 148c4 18 8 24 12 28 4-4 8-10 12-28" fill="#ffd166" />
      <path d="M94 154c2 10 4 14 6 16 2-2 4-6 6-16" fill="#ff8fab" />
    </Scene>
  );
}

function Magnet() {
  return (
    <Scene id="magnet" from="#fff0f3" to="#ffc2d4">
      <path d="M58 48h28v62a28 28 0 0 0 56 0V48h28v66a52 52 0 0 1-104 0V48z" fill="#ef476f" />
      <path d="M58 48h28v24H58z" fill="#d90429" />
      <path d="M142 48h28v24h-28z" fill="#edf2f4" />
      <text x="72" y="66" textAnchor="middle" fontSize="16" fontFamily="Nunito, sans-serif" fill="#fff" fontWeight="700">N</text>
      <text x="156" y="66" textAnchor="middle" fontSize="16" fontFamily="Nunito, sans-serif" fill="#d90429" fontWeight="700">S</text>
      <path d="M40 70c-10 0-14 16 0 16M188 118c10 0 12 14 0 14" fill="none" stroke="#ef476f" strokeWidth="3" />
    </Scene>
  );
}

function Shadow() {
  return (
    <Scene id="shadow" from="#fff3bf" to="#fae0b5">
      <circle cx="150" cy="42" r="16" fill="#ffd166" />
      <circle cx="78" cy="118" r="18" fill="#f4a261" />
      <rect x="70" y="136" width="16" height="28" rx="8" fill="#f4a261" />
      <ellipse cx="122" cy="168" rx="36" ry="8" fill="#6d597a" opacity="0.45" />
      <ellipse cx="124" cy="132" rx="22" ry="28" fill="#3a2158" opacity="0.55" />
      <rect x="116" y="156" width="16" height="16" fill="#3a2158" opacity="0.55" />
    </Scene>
  );
}

function Planet() {
  return (
    <Scene id="planet" from="#1b1746" to="#3d348b">
      <circle cx="36" cy="40" r="1.5" fill="#fff" />
      <circle cx="170" cy="36" r="2" fill="#fff" />
      <ellipse cx="100" cy="104" rx="70" ry="18" fill="none" stroke="#ffd166" strokeWidth="8" transform="rotate(-18 100 104)" />
      <circle cx="100" cy="104" r="40" fill="#4cc9f0" />
      <ellipse cx="86" cy="92" rx="12" ry="8" fill="#80ed99" />
      <ellipse cx="112" cy="116" rx="16" ry="10" fill="#4895ef" />
      <ellipse cx="100" cy="104" rx="70" ry="18" fill="none" stroke="#ffe8a3" strokeWidth="3" transform="rotate(-18 100 104)" />
    </Scene>
  );
}

function Robot() {
  return (
    <Scene id="robot" from="#e0fbfc" to="#98c1d9">
      <rect x="78" y="28" width="8" height="16" rx="3" fill="#3d5a80" />
      <circle cx="82" cy="24" r="6" fill="#ee6c4d" />
      <rect x="58" y="44" width="84" height="64" rx="16" fill="#98c1d9" stroke="#3d5a80" strokeWidth="4" />
      <rect x="74" y="62" width="18" height="14" rx="4" fill="#caf0f8" />
      <rect x="108" y="62" width="18" height="14" rx="4" fill="#caf0f8" />
      <circle cx="83" cy="69" r="3" fill="#3d5a80" />
      <circle cx="117" cy="69" r="3" fill="#3d5a80" />
      <rect x="86" y="86" width="28" height="6" rx="3" fill="#3d5a80" />
      <rect x="78" y="112" width="44" height="40" rx="12" fill="#3d5a80" />
      <rect x="40" y="78" width="16" height="36" rx="8" fill="#ee6c4d" />
      <rect x="144" y="78" width="16" height="36" rx="8" fill="#ee6c4d" />
      <rect x="70" y="152" width="16" height="22" rx="6" fill="#293241" />
      <rect x="114" y="152" width="16" height="22" rx="6" fill="#293241" />
    </Scene>
  );
}

function Atom() {
  return (
    <Scene id="atom" from="#edf2fb" to="#d7e3fc">
      <g fill="none" stroke="#7209b7" strokeWidth="3">
        <ellipse cx="100" cy="100" rx="70" ry="26" />
        <ellipse cx="100" cy="100" rx="70" ry="26" transform="rotate(60 100 100)" />
        <ellipse cx="100" cy="100" rx="70" ry="26" transform="rotate(120 100 100)" />
      </g>
      <circle cx="100" cy="100" r="12" fill="#f72585" />
      <circle cx="168" cy="100" r="6" fill="#4cc9f0" />
      <circle cx="66" cy="70" r="5" fill="#ffd166" />
      <circle cx="118" cy="150" r="5" fill="#80ed99" />
    </Scene>
  );
}

function Toothbrush() {
  return (
    <Scene id="toothbrush" from="#e0fbfc" to="#90e0ef">
      <rect x="36" y="92" width="108" height="18" rx="9" fill="#48cae4" transform="rotate(-28 90 100)" />
      <rect x="118" y="58" width="34" height="22" rx="6" fill="#caf0f8" transform="rotate(-28 130 70)" />
      <g stroke="#0077b6" strokeWidth="2" strokeLinecap="round">
        <path d="M122 62l6 12M130 58l6 12M138 54l6 12M146 50l6 12" transform="rotate(-8 134 64)" />
      </g>
      <circle cx="48" cy="150" r="10" fill="#fff" opacity="0.8" />
      <path d="M70 156c10 8 20 8 30 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </Scene>
  );
}

function Umbrella() {
  return (
    <Scene id="umbrella" from="#caf0f8" to="#90e0ef">
      <path d="M36 104a64 64 0 0 1 128 0" fill="#ef476f" />
      <path d="M36 104c14-16 22-16 32 0 12-18 24-18 32 0 12-18 22-16 32 0 12-16 22-16 32 0" fill="#ffd166" />
      <path d="M100 44v96" stroke="#3a2158" strokeWidth="5" strokeLinecap="round" />
      <path d="M100 140c18 0 22 16 8 18" fill="none" stroke="#3a2158" strokeWidth="5" strokeLinecap="round" />
      <circle cx="46" cy="150" r="4" fill="#48cae4" />
      <circle cx="70" cy="164" r="5" fill="#48cae4" />
      <circle cx="150" cy="158" r="4" fill="#0096c7" />
    </Scene>
  );
}

function Clock() {
  return (
    <Scene id="clock" from="#fff7e8" to="#f4d35e">
      <circle cx="100" cy="104" r="62" fill="#fffaf3" stroke="#3a2158" strokeWidth="8" />
      <circle cx="100" cy="104" r="4" fill="#ef476f" />
      <path d="M100 104 V66" stroke="#3a2158" strokeWidth="6" strokeLinecap="round" />
      <path d="M100 104 L128 116" stroke="#ef476f" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="54" r="3" fill="#3a2158" />
      <circle cx="100" cy="154" r="3" fill="#3a2158" />
      <circle cx="50" cy="104" r="3" fill="#3a2158" />
      <circle cx="150" cy="104" r="3" fill="#3a2158" />
    </Scene>
  );
}

function Mirror() {
  return (
    <Scene id="mirror" from="#e2eafc" to="#b8c0ff">
      <ellipse cx="100" cy="92" rx="48" ry="60" fill="#f8f7ff" stroke="#5a4fcf" strokeWidth="8" />
      <ellipse cx="84" cy="74" rx="14" ry="22" fill="#fff" opacity="0.7" />
      <circle cx="100" cy="86" r="16" fill="#ffd6ba" />
      <path d="M88 84h8M104 84h8" stroke="#3a2158" strokeWidth="2" strokeLinecap="round" />
      <path d="M92 96c6 6 12 6 16 0" fill="none" stroke="#ef476f" strokeWidth="2" strokeLinecap="round" />
      <rect x="92" y="150" width="16" height="28" rx="4" fill="#5a4fcf" />
    </Scene>
  );
}

function Key() {
  return (
    <Scene id="key" from="#fff3bf" to="#f4a261">
      <circle cx="72" cy="86" r="28" fill="none" stroke="#f6bd60" strokeWidth="12" />
      <circle cx="72" cy="86" r="10" fill="#7f5539" />
      <rect x="96" y="78" width="78" height="14" rx="6" fill="#f6bd60" />
      <rect x="146" y="92" width="10" height="22" rx="2" fill="#f6bd60" />
      <rect x="162" y="92" width="10" height="16" rx="2" fill="#f6bd60" />
    </Scene>
  );
}

function Balloon() {
  return (
    <Scene id="balloon" from="#fff0f6" to="#ffafcc">
      <ellipse cx="100" cy="86" rx="42" ry="52" fill="#ef476f" />
      <ellipse cx="84" cy="68" rx="12" ry="18" fill="#fff" opacity="0.35" />
      <path d="M100 136l-6 10h12z" fill="#ef476f" />
      <path d="M100 146c8 10-6 16 2 28" fill="none" stroke="#3a2158" strokeWidth="2" />
      <ellipse cx="150" cy="120" rx="22" ry="28" fill="#ffd166" />
      <path d="M150 146l-4 8h8z" fill="#ffd166" />
    </Scene>
  );
}

function Pillow() {
  return (
    <Scene id="pillow" from="#e8f7ff" to="#bde0fe">
      <rect x="28" y="78" width="144" height="28" rx="8" fill="#8d6e63" />
      <path d="M36 96c20-28 108-28 128 0" fill="#ffe8d6" />
      <rect x="40" y="96" width="120" height="58" rx="26" fill="#fff" stroke="#f4a261" strokeWidth="4" />
      <path d="M62 118c16 10 24 10 36-2M108 122c12 8 22 6 32-6" fill="none" stroke="#ffcad4" strokeWidth="3" strokeLinecap="round" />
    </Scene>
  );
}

function Vaccine() {
  return (
    <Scene id="vaccine" from="#e7fbf6" to="#8ecae6">
      <rect x="78" y="36" width="44" height="96" rx="16" fill="#f8f9fa" stroke="#0f8f86" strokeWidth="4" />
      <rect x="86" y="48" width="28" height="58" rx="8" fill="#caf0f8" />
      <rect x="92" y="78" width="16" height="22" rx="4" fill="#48cae4" />
      <rect x="90" y="22" width="20" height="18" rx="6" fill="#0f8f86" />
      <path d="M100 132v18" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <path d="M100 146v10" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
      <path d="M132 58c10 2 16 10 14 18-8-2-14-8-14-18z" fill="#ff8fab" />
      <circle cx="48" cy="78" r="16" fill="#ffd166" />
      <path d="M48 70v16M40 78h16" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </Scene>
  );
}

function Candle() {
  return (
    <Scene id="candle" from="#2b2d42" to="#4a4063">
      <rect x="84" y="78" width="32" height="86" rx="6" fill="#f8f1e3" />
      <path d="M88 96h24M88 112h24" stroke="#f4d7b5" strokeWidth="3" />
      <path d="M100 78c8-16 2-28-2-36 12 8 18 24 6 36z" fill="#ffd166" />
      <path d="M100 74c4-8 1-14-1-18 6 4 8 12 3 18z" fill="#fff3bf" />
      <ellipse cx="100" cy="166" rx="40" ry="8" fill="#22223b" />
    </Scene>
  );
}

function Monogram({ letter }: ArtProps) {
  const glyph = /^[a-z0-9]$/i.test(letter) ? letter.slice(0, 1).toUpperCase() : "?";
  return (
    <Scene id="monogram" from="#ffe8a3" to="#f4a261">
      <circle cx="100" cy="100" r="62" fill="#fff6e8" />
      <circle cx="100" cy="100" r="50" fill="none" stroke="#3a2158" strokeWidth="4" strokeDasharray="6 8" />
      <text
        x="100"
        y="118"
        textAnchor="middle"
        fontFamily="Fraunces, Georgia, serif"
        fontSize="68"
        fontWeight="700"
        fill="#3a2158"
      >
        {glyph}
      </text>
    </Scene>
  );
}

const ARTS: Record<string, (props: ArtProps) => ReactNode> = {
  giraffe: Giraffe,
  narwhal: Narwhal,
  penguin: Penguin,
  elephant: Elephant,
  butterfly: Butterfly,
  octopus: Octopus,
  owl: Owl,
  kangaroo: Kangaroo,
  lightning: Lightning,
  rainbow: Rainbow,
  snowflake: Snowflake,
  volcano: Volcano,
  moon: Moon,
  tornado: Tornado,
  seed: Seed,
  sun: Sun,
  rocket: Rocket,
  magnet: Magnet,
  shadow: Shadow,
  planet: Planet,
  robot: Robot,
  atom: Atom,
  toothbrush: Toothbrush,
  umbrella: Umbrella,
  clock: Clock,
  mirror: Mirror,
  key: Key,
  balloon: Balloon,
  pillow: Pillow,
  candle: Candle,
  vaccine: Vaccine,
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
