"use client";

type LogoMarkProps = {
  size?: number;
};

export function LogoMark({ size = 28 }: LogoMarkProps) {
  const dim = size;
  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <radialGradient id="glowC" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00C8AA" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#00C8AA" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Outer glow halo */}
      <circle cx="60" cy="60" r="52" fill="url(#glowC)" />
      {/* Static precision ring */}
      <circle cx="60" cy="60" r="48" stroke="#00C8AA" strokeWidth="0.5" opacity="0.18" />
      {/* Gold inner ring */}
      <circle
        cx="60"
        cy="60"
        r="40"
        stroke="#BFA060"
        strokeWidth="0.5"
        strokeDasharray="1.5 6"
        opacity="0.35"
      />
      {/* X form */}
      <line
        x1="22"
        y1="22"
        x2="98"
        y2="98"
        stroke="#00C8AA"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.9"
      />
      <line
        x1="98"
        y1="22"
        x2="22"
        y2="98"
        stroke="#00C8AA"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Vertical and horizontal axes */}
      <line
        x1="60"
        y1="14"
        x2="60"
        y2="106"
        stroke="#EEF4FA"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.15"
      />
      <line
        x1="14"
        y1="60"
        x2="106"
        y2="60"
        stroke="#BFA060"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.2"
      />
    </svg>
  );
}

