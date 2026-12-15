
type GIconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
};

export default function GIcon({
  size = 24,
  color = "currentColor",
  strokeWidth = 2,
  className,
}: GIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role="img"
      aria-label="G icon"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M16 8.5A5 5 0 1 0 17 12h-5" />
    </svg>
  );
}
