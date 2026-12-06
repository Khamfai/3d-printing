import { useTranslations } from "next-intl";
import { cn, ORDER_STATUS_CONFIG, isOrderStatus } from "@/lib/utils";

interface BadgeProps {
  status: string;
  className?: string;
}

const FALLBACK_STYLE = { color: "text-gray-700", bgColor: "bg-gray-100" };

export function Badge({ status, className }: BadgeProps) {
  const t = useTranslations("orderStatus");
  const isKnown = isOrderStatus(status);
  const style = isKnown ? ORDER_STATUS_CONFIG[status] : FALLBACK_STYLE;
  const label = isKnown ? t(status) : status;

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        style.color,
        style.bgColor,
        className
      )}
    >
      {label}
    </span>
  );
}
