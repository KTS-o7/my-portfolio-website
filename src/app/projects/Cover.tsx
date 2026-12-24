import styles from "./projects.module.css";

const ink = "var(--pj-dark)";
const paper = "var(--pj-paper)";
const palette = [
  ["#ffc5a0", "#fa622b"],
  ["#b3d9ce", "#30a78c"],
  ["#cad1f6", "#8880eb"],
  ["#f8d8a1", "#ff9242"],
  ["#abcfe6", "#499adc"],
  ["#f8bcb2", "#ef786b"],
  ["#d7db9e", "#aebd39"],
];

function Sheet() {
  return (
    <>
      <rect x="-58" y="-74" width="116" height="148" rx="4" fill={ink} />
      <rect x="-63" y="-80" width="116" height="148" rx="4" fill={paper} />
      {[-32, -18, -4, 10, 24].map((y, i) => (
        <rect key={y} x="-46" y={y} width={i % 2 ? 65 : 82} height="2" fill={ink} />
      ))}
    </>
  );
}

function Illustration({ index }: { index: number }) {
  const [tint, color] = palette[index];
  const hatch = `url(#pj-hatch-${index})`;

  switch (index) {
    case 0:
      return (
        <>
          <path d="M58 121L151 68H255L345 121 200 195Z M200 25V114L71 177M200 114L329 177" />
          {["200 34", "78 98", "322 98", "200 155", "200 95"].map((position, i) => (
            <g key={position} transform={`translate(${position}) scale(${i === 4 ? 1.55 : 1})`}>
              <path d="M-29 0v32L0 48l29-16V0" fill={paper} />
              <path d="M0 16v32l29-16V0Z" fill={hatch} />
              <path d="M-29 0L0-16 29 0 0 16Z" fill={i === 4 ? color : paper} />
            </g>
          ))}
          <circle cx="177" cy="144" r="5" fill={ink} />
        </>
      );
    case 1:
      return (
        <>
          {[132, 91, 50].map((y) => (
            <g key={y} transform={`translate(177 ${y})`}>
              <path d="M-82 0v42a82 23 0 0 0 164 0V0Z" fill={paper} />
              <path d="M-82 0v42q0 12 36 20V19Z" fill={hatch} />
              <ellipse rx="82" ry="23" fill={tint} />
              <circle cx="-28" cy="42" r="4" fill={ink} />
              <circle cx="-13" cy="43" r="4" fill={color} />
            </g>
          ))}
          <g transform="translate(267 151)">
            <path d="M-32 0v-42a32 32 0 0 1 64 0V0H18v-42a18 18 0 0 0-36 0V0Z" fill={paper} />
            <rect x="-46" y="-16" width="98" height="72" rx="9" fill={ink} />
            <rect x="-51" y="-22" width="98" height="72" rx="9" fill={color} />
            <circle cx="-2" cy="8" r="10" fill={ink} />
            <rect x="-6" y="9" width="8" height="22" fill={ink} />
          </g>
        </>
      );
    case 2:
      return (
        <>
          <g transform="translate(170 119) rotate(-16)"><Sheet /></g>
          <g transform="translate(215 116) rotate(9)">
            <Sheet />
            <rect x="-46" y="-63" width="35" height="13" fill={color} />
          </g>
          <g transform="translate(263 155) rotate(-12)">
            <circle cx="4" cy="6" r="47" fill={ink} />
            <circle r="47" fill={color} />
            <circle r="38" fill={paper} />
            <path d="M-25 0l9-9 12 12 20-24 10 9L-4 22Z" fill={ink} />
          </g>
        </>
      );
    case 3:
      return ["translate(161 106) rotate(-14)", "translate(236 120) rotate(10)"].map((transform) => (
        <g key={transform} transform={transform}>
          <rect x="-79" y="-57" width="164" height="124" fill={ink} />
          <rect x="-84" y="-63" width="164" height="124" fill={paper} />
          <rect x="-73" y="-52" width="142" height="90" fill={tint} />
          <circle cx="27" cy="-26" r="15" fill={color} />
          <path d="M-73 21l41-50 53 67h-94Z" fill={hatch} />
          <path d="M-40 38L8-8 30 12 47-5 69 17V38Z" fill={color} />
        </g>
      ));
    case 4:
      return (
        <>
          <path d="M200 32V80H95V142H200V191M200 80H305V142H200V80" />
          {[95, 200, 305].map((x) => (
            <g key={x} transform={`translate(${x} 114)`}>
              <rect x="-29" y="-17" width="58" height="36" rx="5" fill={ink} />
              <rect x="-33" y="-22" width="58" height="36" rx="5" fill={x === 200 ? color : paper} />
              <path d="M-17-10l-6 6 6 6M9-10l6 6-6 6M-1-13L-7 5" />
            </g>
          ))}
          <circle cx="200" cy="32" r="13" fill={ink} />
          <circle cx="200" cy="191" r="14" fill={color} />
          <path d="M170 65l30-20 30 20-30 20Z" fill={paper} />
        </>
      );
    case 5:
      return (
        <>
          {[1, -1].map((side) => (
            <g key={side} transform={`translate(200 113) scale(${side} 1)`}>
              <path d="M10-20Q14-83 52-47Q87-10 88 48Q88 74 55 57L20 43Q6 38 10-20Z" fill={color} />
              <path d="M0-80V-30L54 20M29-2L38-28M46 12L34 33M54 20L72 14" />
              <path d="M62 30l-16 16M65 26l-16 16M68 22l-16 16M71 18l-16 16M74 14l-16 16M77 10l-16 16" />
            </g>
          ))}
          <path d="M109 35H83V61M291 35H317V61M109 190H83V164M291 190H317V164" />
        </>
      );
    case 6:
      return (
        <>
          <g transform="translate(160 116) rotate(-10)">
            <Sheet />
            <path d="M-46 49q15-42 12 0l19-14-6 14 20-7" />
          </g>
          <g transform="translate(243 143)">
            <rect x="-85" y="-54" width="106" height="77" rx="4" fill={color} />
            <path d="M21-30H60L85 3V23H21Z" fill={paper} />
            <path d="M34-21H55L70 0H34Z" fill={hatch} />
            {[-54, 52].map((x) => (
              <g key={x} transform={`translate(${x} 25)`}>
                <circle r="18" fill={ink} />
                <circle r="8" fill={paper} />
              </g>
            ))}
          </g>
        </>
      );
  }
}

export default function Cover({ index }: { index: number }) {
  return (
    <svg className={styles.art} viewBox="0 0 400 226" aria-hidden="true">
      <defs>
        <pattern id={`pj-hatch-${index}`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill={paper} />
          <path d="M-1 1L1-1M0 6L6 0M5 7L7 5" stroke={ink} strokeWidth="2" />
        </pattern>
        <pattern id={`pj-grid-${index}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="400" height="226" fill={palette[index][0]} />
      <rect width="400" height="226" fill={`url(#pj-grid-${index})`} opacity=".24" />
      <circle cx="200" cy="113" r="93" fill={paper} opacity=".42" />
      <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" fill="none">
        <Illustration index={index} />
      </g>
    </svg>
  );
}
