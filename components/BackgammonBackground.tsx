export function BackgammonBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden z-0">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800" />

      {/* Animated geometric shapes */}
      <div className="absolute inset-0">
        {/* Triangular points */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={`triangle-${i}`}
            className="absolute opacity-15 animate-pulse"
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + (i % 3) * 20}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: "4s",
            }}
          >
            <div className="w-0 h-0 border-l-[20px] border-r-[20px] border-b-[35px] border-l-transparent border-r-transparent border-b-white/25" />
          </div>
        ))}

        {/* Checker pieces */}
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={`checker-${i}`}
            className="absolute w-8 h-8 rounded-full bg-white/15 animate-float"
            style={{
              left: `${15 + i * 15}%`,
              top: `${30 + (i % 2) * 25}%`,
              animationDelay: `${i * 0.8}s`,
              animationDuration: "6s",
            }}
          />
        ))}
      </div>
    </div>
  )
}
