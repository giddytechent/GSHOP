
import * as React from "react";

type GShopLogoProps = {
  width?: number;
  className?: string;
  color?: string;
};

export default function Logo({
  width = 160,
  className,
  color = "currentColor",
}: GShopLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 220 56"
      width={width}
      height={(width * 56) / 220}
      className={className}
      role="img"
      aria-label="GSHOP"
      fill="none"
    >
      {/* Starburst-inspired mark */}
      <g transform="translate(28 28)" fill={color}>
        <path d="
          M 0 -25
          C 3 -11, 5 -5, 25 0
          C 5 5, 3 11, 0 25
          C -3 11, -5 5, -25 0
          C -5 -5, -3 -11, 0 -25 Z
        " />
        <path d="
          M 17 -17
          C 12 -8, 8 -4, 0 0
          C 8 4, 12 8, 17 17
          C 13 8, 9 4, 0 0
          C 9 -4, 13 -8, 17 -17 Z
        " />
      </g>

      {/* Wordmark */}
      <text
        x="62"
        y="38"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="31"
        fontWeight="800"
        letterSpacing="-1.4"
        fill={color}
      >
        GSHOP
      </text>
    </svg>
  );
}
