import { useId } from "react";

/** A vector counterpart of the assembly, present before WebGL and on mobile. */
export default function AssemblyPoster({ active = -1, compact = false }: { active?: number; compact?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 640 660" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-edge`} x1="180" y1="0" x2="470" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#839AAE" /><stop offset=".3" stopColor="#E1EEF5" /><stop offset=".56" stopColor="#5C718A" /><stop offset="1" stopColor="#C9DCE7" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="200" y1="0" x2="460" y2="200" gradientUnits="userSpaceOnUse">
          <stop stopColor="#244E72" /><stop offset=".48" stopColor="#132B42" /><stop offset="1" stopColor="#0B1829" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#6FB8F2" stopOpacity=".32" /><stop offset="1" stopColor="#6FB8F2" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-blur`}><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <ellipse cx="325" cy="592" rx="200" ry="42" fill="#02060D" opacity=".7" filter={`url(#${id}-blur)`} />
      <ellipse cx="325" cy="370" rx="250" ry="260" fill={`url(#${id}-glow)`} />
      <path d="M325 128V572" stroke="#6FB8F2" strokeWidth="13" opacity=".24" />
      <path d="M325 128V572" stroke="#B8E5FF" strokeWidth="3" opacity=".8" />
      {[5, 4, 3, 2, 1, 0].map((n) => {
        const selected = active === n;
        return (
          <g key={n} transform={`translate(${selected ? 25 : 0} ${n * (compact ? 24 : 69) + (compact ? 200 : 0)})`}>
            <path d="M139 171L306 77Q325 67 344 77L511 171V190L344 285Q325 294 306 285L139 190Z" fill={`url(#${id}-edge)`} />
            <path d="M139 171L306 77Q325 67 344 77L511 171L344 266Q325 276 306 266Z" fill={`url(#${id}-face)`} stroke={selected ? "#CEDB58" : "#6B8AA5"} strokeWidth={selected ? 2 : 1} />
            <ellipse cx="325" cy="169" rx="58" ry="33" fill="#08131F" stroke={selected ? "#CEDB58" : "#527BA0"} strokeWidth="3" />
            <path d="M190 170L256 132M394 207L461 170M236 210L276 187M375 148L414 126" stroke={selected ? "#CEDB58" : "#4D9FFF"} strokeWidth="2" />
            <path d="M164 174L306 255Q325 265 344 255L491 171" stroke={selected ? "#CEDB58" : "#6FB8F2"} strokeWidth="2" opacity=".75" />
            <text x="243" y="128" fill="#C0D8EA" fontFamily="monospace" fontSize="12" transform="rotate(-29 243 128)">{["WEB", "SEO", "ADS", "SOC", "ART", "AI"][n]}</text>
            <circle cx="169" cy="171" r="4" fill="#C8DCE8" /><circle cx="480" cy="171" r="4" fill="#C8DCE8" />
          </g>
        );
      })}
    </svg>
  );
}
