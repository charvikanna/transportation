// A drawing of Cayuga Lake at sunrise with a bus on the road and a plane above.
// SVG shapes are painted in order, so things further away come first.
export function HeroPicture() {
  return (
    <svg viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"
      className="absolute bottom-0 h-104 w-full lg:h-full">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f8fa8" />
          <stop offset="0.65" stopColor="#f6d9a8" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3cf9c" />
          <stop offset="1" stopColor="#3b8296" />
        </linearGradient>
      </defs>
      <rect width="1440" height="640" fill="url(#sky)" />
      <circle cx="985" cy="318" r="52" fill="#fff3d6" />

      {/* Far hills, then nearer and darker ones */}
      <path d="M0 330 C220 270 380 300 560 322 S900 352 1040 322 S1300 262 1440 300 V640 H0Z" fill="#86aeb0" />
      <path d="M0 372 C200 318 420 340 640 372 S820 392 900 392 H1080 C1200 372 1320 322 1440 336 V640 H0Z" fill="#4f8587" />

      {/* The lake, with sunlight on it */}
      <path d="M560 392 H1110 C1180 440 1300 470 1440 484 V640 H300 C380 520 480 440 560 392Z" fill="url(#water)" />
      <path d="M940 412h92M916 436h140M952 460h78M900 486h150" stroke="#fff3d6" strokeWidth="5" strokeLinecap="round" opacity="0.8" />

      {/* Near shore */}
      <path d="M0 420 C180 392 360 420 520 470 S900 560 1440 512 V640 H0Z" fill="#1f5a55" />
      {[1130, 1172, 1222, 1290, 1336, 1392].map((x, i) => {
        const h = 62 + (i % 3) * 20;
        return (
          <g key={x} transform={`translate(${x} 540)`}>
            <path d={`M0 ${-h} C10 ${-h / 2} 20 -20 24 0 H-24 C-20 -20 -10 ${-h / 2} 0 ${-h}Z`} fill="#174a45" />
            <path d={`M0 ${-h} C-10 ${-h / 2} -20 -20 -24 0 H-8Z`} fill="#2c6e62" />
          </g>
        );
      })}

      {/* Road */}
      <path d="M0 640 V588 C420 540 900 590 1440 552 V640Z" fill="#24383f" />
      <path d="M0 618 C420 572 900 618 1440 586" fill="none" stroke="#f6d9a8" strokeWidth="4" strokeDasharray="34 26" />

      {/* Bus */}
      <g transform="translate(1010 494) rotate(-1)">
        <ellipse cx="112" cy="90" rx="122" ry="7" fill="#14262c" opacity="0.45" />
        <path d="M14 0 H196 Q220 0 224 26 L228 62 V80 H0 V14 Q0 0 14 0Z" fill="#b3261e" />
        <path d="M0 58 H228 V80 H0Z" fill="#841a14" />
        <path d="M10 14 H184 V42 H10Z" fill="#cfe6e8" />
        <path d="M194 14 H208 Q214 16 217 46 H194Z" fill="#e9f5f5" />
        <path d="M44 14v28M80 14v28M116 14v28M152 14v28" stroke="#b3261e" strokeWidth="5" />
        <path d="M14 3 H196" stroke="#e36a5f" strokeWidth="4" strokeLinecap="round" />
        <rect x="219" y="62" width="9" height="8" rx="2" fill="#fff3d6" />
        {[46, 182].map((x) => (
          <g key={x}>
            <circle cx={x} cy="80" r="15" fill="#14262c" />
            <circle cx={x} cy="80" r="6" fill="#9fb4b8" />
          </g>
        ))}
      </g>

      {/* Plane, climbing away */}
      <g transform="translate(1110 128) rotate(-14)">
        <path d="M-250 20 H-20" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        <path d="M58 10 L22 -34 H38 L92 10Z" fill="#c9dadd" />
        <path d="M0 14 Q4 4 24 4 H140 Q168 6 176 17 Q166 27 140 28 H28 Q8 28 0 14Z" fill="#fff" />
        <path d="M6 20 Q14 28 28 28 H140 Q166 27 176 17 Q150 22 100 22Z" fill="#c9dadd" />
        <path d="M2 14 L-14 -20 H4 L30 6Z" fill="#b3261e" />
        <path d="M66 20 L28 62 H46 L104 20Z" fill="#e8f0f1" />
      </g>
    </svg>
  );
}
