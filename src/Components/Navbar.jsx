import React from "react";

function Navbar({ studentCount }) {
  return (
    <nav className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-md px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
      <div className="flex items-center gap-3">
        <div className="bg-white/10 p-2.5 rounded-xl backdrop-blur-sm border border-white/15">
          <span className="text-2xl leading-none">🎓</span>
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">StudentPortal</h1>
          <p className="text-xs text-blue-200/80">Admin Management System</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {studentCount !== undefined && (
          <div className="bg-white/10 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-sm text-sm font-semibold flex items-center gap-2 transition-all duration-300 hover:bg-white/15">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Active Students: <span className="text-emerald-300 font-bold">{studentCount}</span>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;