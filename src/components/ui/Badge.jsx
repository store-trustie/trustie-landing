import React from "react";

export default function Badge({
  children,
  icon: Icon,
  variant = "default",
  className = "",
}) {
  const variants = {
    default:
      "bg-white border border-slate-200/80 text-slate-700 shadow-xs",
    primary:
      "bg-[#0089FF]/10 border border-[#0089FF]/30 text-[#0089FF]",
    success:
      "bg-emerald-50 border border-emerald-200 text-emerald-700",
    warning:
      "bg-amber-50 border border-amber-200 text-amber-700",
  };

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl font-medium text-xs sm:text-sm transition-all ${
        variants[variant] || variants.default
      } ${className}`}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0 stroke-[2]" />}
      <span>{children}</span>
    </div>
  );
}
