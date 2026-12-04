import React from "react";

interface MangoLogoProps {
  size?: number;
  showText?: boolean;
  subtitle?: string;
  variant?: "light" | "dark";
}

export function MangoLogo({
  size = 28,
  showText = true,
  subtitle = "",
  variant = "light",
}: MangoLogoProps) {
  const isDark = variant === "dark";
  const textColor = isDark ? "text-[#F3F1E9]" : "text-[#141210]";
  const mutedColor = isDark ? "text-[#F3F1E9]/60" : "text-[#6B655C]";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Minimalist flat geometric mango silhouette */}
        <path
          d="M18.5 4.5C24.2 4.5 27.5 8.8 26.9 15.2C26.2 22.3 20.1 27.5 13.4 27.5C8.4 27.5 5 24.4 5 19.7C5 16.1 7.6 13.7 10.1 10.9C12.4 8.3 13.7 4.5 18.5 4.5Z"
          fill="#F4B30C"
        />
        <path
          d="M17.2 4.8C17.2 2.9 19.8 1.7 22.8 2.3C22.4 4.2 20.1 5.4 17.2 4.8Z"
          fill={isDark ? "#F3F1E9" : "#141210"}
        />
      </svg>

      {showText && (
        <div className="leading-none">
          <span
            className={`font-display text-2xl font-bold uppercase tracking-[0.06em] ${textColor}`}
          >
            MANGOS
          </span>
          {subtitle && (
            <p
              className={`mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${mutedColor}`}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
