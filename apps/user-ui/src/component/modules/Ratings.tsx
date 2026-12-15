import { Star } from "lucide-react";

type Props = {
  rating?: number;
  size?: number;
};

export default function Ratings({ rating = 0, size = 16 }: Props) {
  const normalizedRating = Math.min(5, Math.max(0, rating));

  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${normalizedRating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const fillPercentage = Math.min(100, Math.max(0, (normalizedRating - index) * 100));

        return (
          <span
            key={index}
            className="relative inline-flex shrink-0 text-slate-300"
            style={{ width: size, height: size }}
            aria-hidden="true"
          >
            <Star size={size} strokeWidth={1.5} />
            {fillPercentage > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden text-amber-400"
                style={{ width: `${fillPercentage}%` }}
              >
                <Star
                  size={size}
                  strokeWidth={1.5}
                  fill="currentColor"
                  className="max-w-none"
                />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}