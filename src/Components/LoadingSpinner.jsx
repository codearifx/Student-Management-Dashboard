import React from "react";

function LoadingSpinner({ message = "Processing..." }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-sm transition-all duration-300">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing ring */}
        <div className="absolute h-16 w-16 animate-ping rounded-full bg-blue-500/20 opacity-75"></div>
        {/* Spinning gradient ring */}
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 shadow-md"></div>
      </div>
      <p className="mt-4 text-sm font-semibold tracking-wider text-slate-800 bg-white/80 px-4 py-1.5 rounded-full shadow-sm">
        {message}
      </p>
    </div>
  );
}

export default LoadingSpinner;
