import type { ReactNode } from "react";
import type { RoomSlug } from "../../rooms";

function SvgFrame({ children }: { children: ReactNode }) {
  return (
    <svg
      className="room-scene__svg"
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  );
}

function CoffeeMug({ x, y, sc = 1 }: { x: number; y: number; sc?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${sc})`}>
      <ellipse cx="0" cy="12" rx="20" ry="6" fill="#1a1512" opacity="0.45" />
      <ellipse cx="0" cy="12" rx="18" ry="5" fill="#3a3530" opacity="0.5" />
      <path
        d="M -15 10 L -12 -28 L 14 -28 L 17 10 Z"
        fill="#d4c8b8"
        stroke="#7a6e60"
        strokeWidth="0.8"
      />
      <path
        d="M -11 -26 L -9 -34 L 11 -34 L 9 -26 Z"
        fill="#5c4a38"
        opacity="0.85"
      />
      <path
        d="M 17 -18 Q 28 -20 28 -8 Q 28 4 17 6"
        fill="none"
        stroke="#d4c8b8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M -6 -40 Q -2 -52 2 -42"
        fill="none"
        stroke="#9aa0a8"
        strokeWidth="1.4"
        opacity="0.65"
      />
      <path
        d="M 0 -42 Q 4 -54 8 -44"
        fill="none"
        stroke="#9aa0a8"
        strokeWidth="1.2"
        opacity="0.5"
      />
    </g>
  );
}

function ServerRack({
  x,
  y,
  w,
  h,
  idSuffix,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  idSuffix: string;
}) {
  const gid = `rackmesh-${idSuffix}`;
  return (
    <g>
      <defs>
        <pattern id={gid} width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M 0 4 L 8 4 M 4 0 L 4 8" stroke="#1c222c" strokeWidth="1" />
        </pattern>
      </defs>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="5"
        fill="#12161e"
        stroke="#3d4a5c"
        strokeWidth="2"
      />
      <rect
        x={x + 5}
        y={y + 10}
        width={w - 10}
        height={28}
        rx="2"
        fill="#05080c"
        stroke="#1a3848"
      />
      <text
        x={x + w / 2}
        y={y + 28}
        textAnchor="middle"
        fill="#3ecb9d"
        fontSize="8"
        fontFamily="IBM Plex Mono"
        opacity="0.75"
      >
        NET · PDU
      </text>
      <rect
        x={x + 6}
        y={y + 48}
        width={w - 12}
        height={h - 56}
        rx="3"
        fill="#0a0d12"
        stroke="#252830"
      />
      <rect
        x={x + 10}
        y={y + 54}
        width={w - 20}
        height={h - 68}
        fill={`url(#${gid})`}
        opacity="0.85"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((row) => (
        <line
          key={row}
          x1={x + 12}
          y1={y + 62 + row * ((h - 80) / 7)}
          x2={x + w - 12}
          y2={y + 62 + row * ((h - 80) / 7)}
          stroke="#1e2430"
          strokeWidth="1"
        />
      ))}
      <rect x={x + w - 14} y={y + 55} width="5" height={h - 70} rx="1" fill="#1a2520" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <circle
          key={i}
          cx={x + w - 11.5}
          cy={y + 64 + i * 22}
          r="2.5"
          fill={i % 3 === 0 ? "#3ecb9d" : i % 3 === 1 ? "#f0b429" : "#58c7ff"}
          opacity="0.85"
        />
      ))}
      <rect x={x + 4} y={y + h - 12} width={w - 8} height="8" rx="2" fill="#2a3038" />
    </g>
  );
}

function OfficeChair({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx="0" cy="38" rx="52" ry="14" fill="#1a1e26" />
      <path
        d="M -35 35 Q -38 -15 0 -25 Q 38 -15 35 35 Z"
        fill="#2a303c"
        stroke="#1e2430"
        strokeWidth="2"
      />
      <rect x="-8" y="35" width="16" height="42" rx="3" fill="#252830" />
      <ellipse cx="0" cy="-30" rx="28" ry="8" fill="#333b48" />
    </g>
  );
}

export function SceneBackgroundArt({ slug }: { slug: RoomSlug }) {
  switch (slug) {
    case "noc":
      return (
        <SvgFrame>
          <defs>
            <linearGradient id="nocSkyWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#243447" />
              <stop offset="55%" stopColor="#151d2a" />
              <stop offset="100%" stopColor="#0f141c" />
            </linearGradient>
            <linearGradient id="nocFloor" x1="0" y1="0" x2="0.35" y2="1">
              <stop offset="0%" stopColor="#1a2230" />
              <stop offset="100%" stopColor="#07090e" />
            </linearGradient>
            <linearGradient id="nocDesk" x1="0" y1="0" x2="1" y2="0.2">
              <stop offset="0%" stopColor="#5c4a38" />
              <stop offset="100%" stopColor="#2e2418" />
            </linearGradient>
          </defs>
          <rect width="1000" height="600" fill="#05070c" />
          <rect x="0" y="0" width="1000" height="390" fill="url(#nocSkyWall)" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect
              key={i}
              x={25 + i * 138}
              y="68"
              width="118"
              height="200"
              rx="3"
              fill="#101620"
              stroke="#1c2634"
              opacity="0.9"
            />
          ))}
          <rect x="0" y="372" width="1000" height="10" fill="#0c1018" />
          <path d="M 0 382 L 1000 382 L 1000 600 L 0 600 Z" fill="url(#nocFloor)" />
          <path
            d="M 0 382 L 500 448 L 1000 382"
            fill="none"
            stroke="#2a3544"
            strokeWidth="1.5"
            opacity="0.4"
          />
          {/* Video wall recess — aligns ~5–63% × 9–71% */}
          <rect x="48" y="52" width="584" height="376" rx="8" fill="#020408" stroke="#5a7088" strokeWidth="5" />
          <rect x="58" y="62" width="564" height="356" rx="4" fill="#010305" stroke="#1a2836" />
          {[
            [62, 66],
            [614, 66],
            [62, 414],
            [614, 414],
          ].map(([bx, by], i) => (
            <circle key={i} cx={bx} cy={by} r="4" fill="#3a4555" stroke="#6a7a8a" strokeWidth="1" />
          ))}
          <rect x="180" y="10" width="640" height="16" rx="4" fill="#4a5c70" opacity="0.28" />
          {/* Side credenza */}
          <rect x="8" y="200" width="72" height="165" rx="3" fill="#161c26" stroke="#2a3544" />
          <CoffeeMug x={44} y={318} sc={0.85} />
          {/* Operator desk */}
          <path
            d="M 658 318 L 982 292 L 995 368 L 672 398 Z"
            fill="url(#nocDesk)"
            stroke="#2a2018"
            strokeWidth="1.5"
          />
          <rect x="720" y="248" width="118" height="6" rx="2" fill="#3a4a58" />
          <rect x="738" y="188" width="92" height="58" rx="3" fill="#0a0e14" stroke="#3a4d60" strokeWidth="2" />
          <rect x="746" y="196" width="76" height="42" fill="#050810" opacity="0.95" />
          <rect x="858" y="182" width="100" height="62" rx="3" fill="#0a0e14" stroke="#3a4d60" strokeWidth="2" />
          <rect x="868" y="192" width="80" height="48" fill="#051018" opacity="0.95" />
          <rect x="760" y="298" width="140" height="10" rx="2" fill="#2c241c" opacity="0.9" />
          <rect x="800" y="302" width="38" height="22" rx="3" fill="#1a1e26" stroke="#3a4558" />
          <CoffeeMug x={692} y={312} sc={0.95} />
          <OfficeChair x={880} y={395} />
        </SvgFrame>
      );

    case "server-room":
      return (
        <SvgFrame>
          <defs>
            <linearGradient id="srvCeil" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1a2434" />
              <stop offset="100%" stopColor="#0c1018" />
            </linearGradient>
            <linearGradient id="srvFloor" x1="0" y1="0" x2="0.25" y2="1">
              <stop offset="0%" stopColor="#141820" />
              <stop offset="100%" stopColor="#06080c" />
            </linearGradient>
          </defs>
          <rect width="1000" height="600" fill="#030508" />
          <rect x="0" y="0" width="1000" height="345" fill="url(#srvCeil)" />
          <rect x="260" y="0" width="480" height="48" fill="#58c7ff" opacity="0.1" />
          <path d="M 0 345 L 1000 345 L 1000 600 L 0 600 Z" fill="url(#srvFloor)" />
          <rect x="0" y="335" width="1000" height="4" fill="#f0b429" opacity="0.35" />
          {[0, 1, 2, 3, 4].map((i) => (
            <ServerRack key={i} x={95 + i * 158} y={58} w={118} h={288} idSuffix={`a-${i}`} />
          ))}
          <path
            d="M 30 40 L 970 40"
            stroke="#2c3544"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <line
              key={i}
              x1={80 + i * 110}
              y1="380"
              x2={40 + i * 105}
              y2="590"
              stroke="#151a20"
              strokeWidth="1"
              opacity="0.7"
            />
          ))}
          {/* DC rolling stool + coffee */}
          <ellipse cx="260" cy="520" rx="44" ry="12" fill="#1e222a" />
          <rect x="242" y="455" width="36" height="58" rx="4" fill="#2a303c" />
          <ellipse cx="260" cy="448" rx="40" ry="10" fill="#3a4450" />
          <CoffeeMug x={310} y={475} sc={0.9} />
          {/* Floor paper hint */}
          <path
            d="M 380 495 L 450 488 L 458 520 L 388 528 Z"
            fill="#e8e4dc"
            stroke="#b8b0a0"
            opacity="0.35"
          />
        </SvgFrame>
      );

    case "dev-office":
      return (
        <SvgFrame>
          <defs>
            <linearGradient id="devWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2a3848" />
              <stop offset="100%" stopColor="#161d28" />
            </linearGradient>
            <linearGradient id="devFloor" x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0%" stopColor="#2c2418" />
              <stop offset="100%" stopColor="#120e0a" />
            </linearGradient>
          </defs>
          <rect width="1000" height="600" fill="#0b0e14" />
          <rect x="0" y="0" width="1000" height="372" fill="url(#devWall)" />
          <path d="M 0 372 L 1000 372 L 1000 600 L 0 600 Z" fill="url(#devFloor)" />
          {/* Window daylight */}
          <rect x="32" y="42" width="198" height="248" rx="4" fill="#0d1620" stroke="#4a6078" strokeWidth="3" />
          <rect x="42" y="52" width="178" height="228" fill="#1a3a52" opacity="0.4" />
          {[0, 1, 2].map((i) => (
            <line
              key={i}
              x1={90 + i * 40}
              y1="52"
              x2={90 + i * 40}
              y2="280"
              stroke="#2a4050"
              strokeWidth="2"
              opacity="0.5"
            />
          ))}
          <line x1="42" y1="160" x2="220" y2="160" stroke="#2a4050" strokeWidth="2" opacity="0.5" />
          {/* Whiteboard */}
          <rect x="308" y="48" width="438" height="248" rx="6" fill="#f2efe6" opacity="0.12" stroke="#9aa8b8" strokeWidth="3" />
          <rect x="318" y="292" width="418" height="8" rx="2" fill="#4a4036" opacity="0.6" />
          <text x="330" y="92" fill="#7a8a98" fontSize="13" fontFamily="IBM Plex Sans">
            Hotfix train · error budget
          </text>
          {/* Desks */}
          <path d="M 48 400 L 410 360 L 432 440 L 72 488 Z" fill="#3d2f22" stroke="#2a2218" />
          <path d="M 470 382 L 930 348 L 958 432 L 492 472 Z" fill="#3d2f22" stroke="#2a2218" />
          <rect x="120" y="308" width="78" height="48" rx="3" fill="#0e1218" stroke="#455060" strokeWidth="2" />
          <rect x="600" y="296" width="98" height="56" rx="3" fill="#0e1218" stroke="#455060" strokeWidth="2" />
          <rect x="720" y="288" width="98" height="58" rx="3" fill="#0e1218" stroke="#455060" strokeWidth="2" />
          <rect x="200" y="398" width="28" height="38" rx="3" fill="#2a241c" />
          <CoffeeMug x={165} y={408} sc={1} />
          <CoffeeMug x={640} y={400} sc={0.95} />
          <OfficeChair x={340} y={455} />
          <ellipse cx="960" cy="430" rx="40" ry="14" fill="#1a3028" opacity="0.9" />
          <path d="M 945 430 Q 948 360 958 320 Q 968 360 975 430" fill="#2d5038" />
          {/* Filing cabinet */}
          <rect x="888" y="180" width="95" height="195" rx="3" fill="#252830" stroke="#3a4558" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="896" y={192 + i * 42} width="79" height="32" rx="2" fill="#1a1e26" stroke="#2a3544" />
          ))}
        </SvgFrame>
      );

    case "oncall":
      return (
        <SvgFrame>
          <rect width="1000" height="600" fill="#080b10" />
          <rect x="0" y="0" width="1000" height="392" fill="#1a2230" />
          <path d="M 0 392 L 1000 392 L 1000 600 L 0 600 Z" fill="#0a0d12" />
          <path
            d="M 108 72 L 108 382 L 492 382 L 492 92 Z"
            fill="none"
            stroke="#3a4558"
            strokeWidth="12"
            strokeLinejoin="round"
          />
          <path
            d="M 508 88 L 508 382 L 938 382"
            fill="none"
            stroke="#3a4558"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 188 332 L 848 312 L 872 408 L 212 438 Z"
            fill="#3a3228"
            stroke="#2a2418"
          />
          <path d="M 412 268 L 632 252 L 654 332 L 432 352 Z" fill="#242830" stroke="#3a4558" />
          <path d="M 438 260 L 608 248 L 624 312 L 448 324 Z" fill="#0c1018" stroke="#455868" />
          <CoffeeMug x={520} y={345} sc={0.9} />
          <ellipse cx="380" cy="370" rx="36" ry="10" fill="#5c4838" opacity="0.35" />
          <rect x="688" y="298" width="26" height="44" rx="4" fill="#2a3038" stroke="#586878" />
          <rect x="732" y="286" width="52" height="68" rx="3" fill="#344a68" stroke="#4a6080" />
          <rect x="742" y="278" width="52" height="68" rx="3" fill="#3a5080" stroke="#4a6080" />
          <path
            d="M 318 242 Q 360 188 448 198 Q 528 205 558 278"
            fill="none"
            stroke="#4a5668"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <circle cx="278" cy="368" r="14" fill="#f05d5e" opacity="0.28">
            <animate
              attributeName="opacity"
              values="0.15;0.38;0.15"
              dur="2.2s"
              repeatCount="indefinite"
            />
          </circle>
          <rect x="248" y="330" width="62" height="4" rx="2" fill="#4a5668" opacity="0.4" />
        </SvgFrame>
      );

    case "bridge":
      return (
        <SvgFrame>
          <defs>
            <linearGradient id="brWall" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#222c3c" />
              <stop offset="100%" stopColor="#121820" />
            </linearGradient>
          </defs>
          <rect width="1000" height="600" fill="#06080c" />
          <rect x="0" y="0" width="1000" height="328" fill="url(#brWall)" />
          <path d="M 0 328 L 1000 328 L 1000 600 L 0 600 Z" fill="#0b0e14" />
          <ellipse cx="500" cy="428" rx="392" ry="122" fill="#2c2418" stroke="#1a1810" strokeWidth="3" />
          <ellipse cx="500" cy="408" rx="348" ry="98" fill="#382e22" stroke="#2a2218" strokeWidth="2" />
          {[30, 105, 185, 265, 720, 795, 875, 950].map((cx, i) => (
            <ellipse key={i} cx={cx} cy={i < 4 ? 388 : 478} rx="32" ry="14" fill="#1e2228" />
          ))}
          {[30, 105, 185, 265, 720, 795, 875, 950].map((cx, i) => (
            <rect
              key={`b-${i}`}
              x={cx - 18}
              y={i < 4 ? 350 : 438}
              width="36"
              height="48"
              rx="5"
              fill="#2a3038"
            />
          ))}
          <rect x="348" y="36" width="304" height="162" rx="5" fill="#030508" stroke="#5a7890" strokeWidth="4" />
          <rect x="360" y="48" width="280" height="138" fill="#061018" />
          <text x="420" y="118" fill="#3ecb9d" fontSize="13" fontFamily="IBM Plex Mono" opacity="0.65">
            CSAT ▼ · BRIDGE LIVE
          </text>
          <circle cx="916" cy="96" r="34" fill="#1a222e" stroke="#4a5868" strokeWidth="3" />
          <line x1="916" y1="96" x2="916" y2="68" stroke="#c8d0d8" strokeWidth="3" strokeLinecap="round" />
          <line x1="916" y1="96" x2="938" y2="108" stroke="#c8d0d8" strokeWidth="2" strokeLinecap="round" />
          {/* Coffee at table */}
          <CoffeeMug x={450} y={415} sc={0.85} />
          <CoffeeMug x={560} y={412} sc={0.82} />
          <rect x="410" y="210" width="70" height="90" rx="2" fill="#1e2430" stroke="#3a4558" opacity="0.5" />
        </SvgFrame>
      );

    case "reliability-lab":
      return (
        <SvgFrame>
          <rect width="1000" height="600" fill="#070a10" />
          <rect x="0" y="0" width="1000" height="385" fill="#161e2a" />
          <path d="M 0 385 L 1000 385 L 1000 600 L 0 600 Z" fill="#06080c" />
          <rect x="22" y="52" width="218" height="318" rx="5" fill="#1e1810" stroke="#4a3828" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x="32" y={68 + i * 48} width="198" height="38" rx="2" fill="#2a2018" opacity="0.9" />
          ))}
          <rect x="268" y="62" width="128" height="178" rx="3" fill="#eef1f4" opacity="0.08" stroke="#6a7a90" />
          <rect x="418" y="58" width="128" height="188" rx="3" fill="#e8ebf0" opacity="0.07" stroke="#6a7a90" />
          <rect x="568" y="64" width="128" height="176" rx="3" fill="#e2e6ec" opacity="0.07" stroke="#6a7a90" />
          <path d="M 508 338 L 968 298 L 988 408 L 528 452 Z" fill="#3d3228" stroke="#2a2018" />
          <rect x="628" y="238" width="128" height="92" rx="4" fill="#080c10" stroke="#2a8068" strokeWidth="2" />
          <rect x="638" y="248" width="108" height="70" fill="#040810" />
          <text x="648" y="288" fill="#3ecb9d" fontSize="10" fontFamily="IBM Plex Mono" opacity="0.75">
            $ kubectl ...
          </text>
          <rect x="768" y="230" width="118" height="84" rx="4" fill="#080c10" stroke="#486080" strokeWidth="2" />
          <CoffeeMug x={720} y={385} sc={1} />
          <OfficeChair x={880} y={420} />
          <path d="M 898 108 L 938 108 L 948 208 L 888 208 Z" fill="#3a3840" opacity="0.85" />
          <ellipse cx="918" cy="218" rx="48" ry="12" fill="#f0b429" opacity="0.06" />
        </SvgFrame>
      );

    default:
      return (
        <SvgFrame>
          <rect width="1000" height="600" fill="#111" />
        </SvgFrame>
      );
  }
}
