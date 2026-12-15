import type { SVGProps } from "react";

export function TitleBorder({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="180"
      height="14"
      viewBox="0 0 180 14"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M2 9C42 3 91 2 139 6.5C153 7.8 166 8.5 178 6"
        stroke="#115061"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
