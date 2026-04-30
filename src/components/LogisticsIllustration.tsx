export default function LogisticsIllustration() {
  return (
    <svg viewBox="0 0 600 600" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"   stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#1e40af" />
        </linearGradient>
        <linearGradient id="warehouseGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#3b82f6" opacity="0.18" />
        </pattern>
      </defs>

      <rect width="600" height="600" fill="url(#bgGrad)" />
      <rect width="600" height="600" fill="url(#dots)" />

      {/* Map / route lines */}
      <path d="M40 460 Q 180 360 280 420 T 560 320" stroke="#93c5fd" strokeWidth="2.5" strokeDasharray="6 6" opacity="0.7" fill="none" />
      <path d="M60 200 Q 220 240 360 180 T 580 220" stroke="#bfdbfe" strokeWidth="2" strokeDasharray="4 5" opacity="0.55" fill="none" />
      <path d="M120 540 Q 280 480 420 520 T 580 480" stroke="#bfdbfe" strokeWidth="2" strokeDasharray="4 5" opacity="0.5" fill="none" />

      {/* Delivery point pins */}
      {[
        { x: 90,  y: 220 }, { x: 220, y: 240 }, { x: 360, y: 180 }, { x: 480, y: 220 },
        { x: 60,  y: 460 }, { x: 200, y: 410 }, { x: 320, y: 430 }, { x: 460, y: 360 }, { x: 540, y: 320 },
        { x: 140, y: 530 }, { x: 300, y: 500 }, { x: 440, y: 510 }, { x: 540, y: 480 },
      ].map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="10" fill="#bfdbfe" opacity="0.35" />
          <circle cx={p.x} cy={p.y} r="5"  fill="#93c5fd" />
          <circle cx={p.x} cy={p.y} r="2.5" fill="#ffffff" />
        </g>
      ))}

      {/* Warehouse */}
      <g transform="translate(70 280)">
        <polygon points="0,40 70,0 140,40 140,140 0,140" fill="url(#warehouseGrad)" stroke="#1e3a8a" strokeWidth="1.5" />
        <rect x="20" y="60"  width="30" height="35" fill="#1e3a8a" rx="2" />
        <rect x="90" y="60"  width="30" height="35" fill="#1e3a8a" rx="2" />
        <rect x="55" y="100" width="30" height="40" fill="#bfdbfe" rx="2" />
        <line x1="0"   y1="40" x2="70"  y2="0"  stroke="#1e3a8a" strokeWidth="2" />
        <line x1="140" y1="40" x2="70"  y2="0"  stroke="#1e3a8a" strokeWidth="2" />
      </g>

      {/* Big delivery truck */}
      <g transform="translate(280 350)">
        {/* trailer */}
        <rect x="0" y="0" width="160" height="80" rx="6" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
        <rect x="10" y="12" width="140" height="56" fill="#dbeafe" rx="3" />
        {/* stripes */}
        <rect x="14" y="20" width="132" height="4" fill="#3b82f6" opacity="0.7" />
        <rect x="14" y="32" width="132" height="4" fill="#60a5fa" opacity="0.6" />
        <rect x="14" y="44" width="100" height="4" fill="#93c5fd" opacity="0.5" />
        {/* cab */}
        <path d="M160 16 L 200 16 L 220 40 L 220 80 L 160 80 Z" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2" />
        <rect x="170" y="22" width="38" height="22" rx="3" fill="#bfdbfe" />
        {/* wheels */}
        <circle cx="35"  cy="92" r="13" fill="#1e293b" />
        <circle cx="35"  cy="92" r="5"  fill="#94a3b8" />
        <circle cx="115" cy="92" r="13" fill="#1e293b" />
        <circle cx="115" cy="92" r="5"  fill="#94a3b8" />
        <circle cx="195" cy="92" r="13" fill="#1e293b" />
        <circle cx="195" cy="92" r="5"  fill="#94a3b8" />
      </g>

      {/* Small delivery scooter */}
      <g transform="translate(440 480)">
        <rect x="0" y="0" width="38" height="22" rx="4" fill="#fff" stroke="#1d4ed8" strokeWidth="2" />
        <rect x="3" y="3" width="32" height="16" rx="2" fill="#dbeafe" />
        <rect x="35" y="6" width="14" height="6" rx="1" fill="#1d4ed8" />
        <circle cx="6"  cy="28" r="6" fill="#1e293b" />
        <circle cx="40" cy="28" r="6" fill="#1e293b" />
      </g>

      {/* Compass */}
      <g transform="translate(490 80)" opacity="0.85">
        <circle r="32" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
        <polygon points="0,-22 6,0 0,22 -6,0" fill="#dc2626" />
        <polygon points="0,-22 6,0 0,0" fill="#1e3a8a" />
        <text x="0" y="-26" textAnchor="middle" fontSize="9" fill="#1e3a8a" fontWeight="700">N</text>
      </g>

      {/* Floating package */}
      <g transform="translate(180 110)">
        <rect x="0" y="0" width="44" height="44" rx="3" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
        <rect x="0" y="0" width="44" height="6" fill="#dbeafe" />
        <line x1="22" y1="0"  x2="22" y2="44" stroke="#3b82f6" strokeWidth="2" />
        <line x1="0"  y1="22" x2="44" y2="22" stroke="#3b82f6" strokeWidth="2" />
      </g>
    </svg>
  );
}
