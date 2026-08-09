import React from "react";

export default function Container({ children, className = "", id, ...props }) {
  return (
    <section
      id={id}
      className={`w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}
