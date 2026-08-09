import React from "react";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  onClick,
  className = "",
  target,
  rel,
  icon,
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer focus:outline-none";

  const variants = {
    primary:
      "bg-[#0089FF] hover:bg-[#0076E0] text-white shadow-md shadow-[#0089FF]/20 hover:-translate-y-0.5 active:translate-y-0",
    secondary:
      "bg-[#E8F3FF] border border-[#BDE0FF] text-[#0089FF] hover:bg-[#D6E8FF] hover:-translate-y-0.5 active:translate-y-0",
    outline:
      "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900",
    cta:
      "bg-white text-[#0089FF] hover:bg-slate-50 shadow-lg shadow-black/5 hover:-translate-y-0.5 active:translate-y-0 font-bold",
    ghost: "bg-transparent text-slate-600 hover:text-[#0089FF] hover:bg-slate-100/60",
  };

  const sizes = {
    sm: "px-3.5 py-1.5 text-xs rounded-lg",
    md: "px-5 py-2.5 text-sm rounded-xl",
    lg: "px-6 py-3.5 text-base rounded-2xl",
  };

  const combinedClass = `${baseStyles} ${variants[variant] || variants.primary} ${
    sizes[size] || sizes.md
  } ${className}`;

  if (href) {
    return (
      <a href={href} className={combinedClass} target={target} rel={rel} {...props}>
        {icon && <span className="shrink-0">{icon}</span>}
        <span>{children}</span>
      </a>
    );
  }

  return (
    <button onClick={onClick} className={combinedClass} {...props}>
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}
