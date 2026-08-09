import React from "react";
import Badge from "./Badge";

export default function PageHeader({
  badge,
  badgeIcon,
  title,
  subtitle,
  children,
  className = "",
}) {
  return (
    <div className={`w-full py-10 sm:py-16 text-center max-w-4xl mx-auto px-4 ${className}`}>
      {badge && (
        <div className="mb-4 flex justify-center">
          <Badge icon={badgeIcon} variant="primary">
            {badge}
          </Badge>
        </div>
      )}
      {title && (
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#0F172A] leading-tight">
          {title}
        </h1>
      )}
      {subtitle && (
        <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {subtitle}
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
