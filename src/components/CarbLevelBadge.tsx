import { CarbLevel } from "@/types/food";
import { cn } from "@/lib/utils";

interface CarbLevelBadgeProps {
  level: CarbLevel;
  className?: string;
}

const levelConfig = {
  low: {
    label: "적음",
    className: "bg-carb-low-bg text-carb-low",
  },
  medium: {
    label: "보통",
    className: "bg-carb-medium-bg text-carb-medium",
  },
  high: {
    label: "많음",
    className: "bg-carb-high-bg text-carb-high",
  },
};

export function CarbLevelBadge({ level, className }: CarbLevelBadgeProps) {
  const config = levelConfig[level];

  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
