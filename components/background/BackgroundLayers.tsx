type Props = {
  showOrbs: boolean;
  showDecor: boolean;
};

export function BackgroundLayers({ showOrbs, showDecor }: Props) {
  return (
    <>
      <div
        className="ambient"
        aria-hidden="true"
        style={{ display: showOrbs ? undefined : "none" }}
      >
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <div className="bg-layer" id="bgLayer" aria-hidden="true" />

      <div
        className="decor"
        aria-hidden="true"
        style={{ display: showDecor ? undefined : "none" }}
      >
        <svg className="illus illus-ring" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="48" stroke="url(#g1)" strokeWidth="1" opacity="0.5" />
          <circle cx="60" cy="60" r="32" stroke="url(#g1)" strokeWidth="1" opacity="0.35" strokeDasharray="4 6" />
          <circle cx="60" cy="12" r="3" fill="rgba(255,255,255,0.5)" />
          <defs>
            <linearGradient id="g1" x1="0" y1="0" x2="120" y2="120">
              <stop stopColor="#fff" stopOpacity="0.6" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.05" />
            </linearGradient>
          </defs>
        </svg>
        <svg className="illus illus-grid" viewBox="0 0 80 80" fill="none">
          <rect x="8" y="8" width="28" height="28" rx="6" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          <rect x="44" y="8" width="28" height="28" rx="6" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <rect x="8" y="44" width="28" height="28" rx="6" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <rect x="44" y="44" width="28" height="28" rx="6" stroke="rgba(255,255,255,0.25)" strokeWidth="1" fill="rgba(255,255,255,0.03)" />
        </svg>
        <svg className="illus illus-spark" viewBox="0 0 40 40" fill="none">
          <path d="M20 2 L22 16 L36 18 L22 20 L20 34 L18 20 L4 18 L18 16 Z" fill="rgba(255,255,255,0.15)" />
        </svg>
        <svg className="illus illus-arc" viewBox="0 0 100 100" fill="none">
          <path d="M10 70 Q50 10 90 70" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" fill="none" />
          <circle cx="10" cy="70" r="2.5" fill="rgba(255,255,255,0.35)" />
          <circle cx="90" cy="70" r="2.5" fill="rgba(255,255,255,0.2)" />
        </svg>
      </div>
    </>
  );
}
