
import * as React from "react";

type PaymentLogoProps = {
  width?: number;
  color?: string;
  accentColor?: string;
  className?: string;
};

export default function PaymentLogo({
  width = 150,
  color = "currentColor",
  accentColor = "#F59E0B",
  className,
}: PaymentLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 220 64"
      width={width}
      height={(width * 64) / 220}
      className={className}
      role="img"
      aria-label="GSHOP Payments"
      fill="none"
    >
      {/* Payment card icon */}
      <rect
        x="4"
        y="9"
        width="53"
        height="42"
        rx="9"
        stroke={color}
        strokeWidth="3"
      />

      {/* Card stripe */}
      <path
        d="M5 22H56"
        stroke={accentColor}
        strokeWidth="4"
      />

      {/* Card details */}
      <path
        d="M14 36H29M14 43H23"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Secure checkmark */}
      <circle cx="48" cy="45" r="11" fill={accentColor} />
      <path
        d="M43 45L47 49L53 42"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Wordmark */}
      <text
        x="70"
        y="34"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="25"
        fontWeight="800"
        letterSpacing="-1"
        fill={color}
      >
        GSHOP
      </text>

      <text
        x="71"
        y="49"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="10"
        fontWeight="600"
        letterSpacing="3"
        fill={accentColor}
      >
        PAYMENTS
      </text>
    </svg>
  );
}
