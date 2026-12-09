import React from "react";

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="bg-white/30 backdrop-blur-md border-b border-white/40 text-slate-800 shadow-sm sticky top-0 z-50">
      <div className="mycontainer flex flex-wrap justify-between items-center gap-2 px-4 min-h-14 h-auto py-3 md:h-14 md:py-5">
        <div className="logo font-bold text-slate-800 text-xl sm:text-2xl whitespace-nowrap shrink-0">
          <span className="text-green-600">&lt;</span>
          Retain
          <span className="text-green-600">R/ &gt;</span>
        </div>
        {user && (
          <div className="flex gap-2 sm:gap-4 justify-center items-center min-w-0">
            <span className="font-bold text-slate-700 text-sm sm:text-lg truncate max-w-[140px] sm:max-w-xs">
              User: <span className="text-green-600">{user}</span>
            </span>
            <button
              onClick={onLogout}
              className="bg-red-500/80 hover:bg-red-600 text-white font-semibold px-3 py-1 sm:px-4 sm:py-1.5 text-sm sm:text-base rounded-full shadow cursor-pointer transition-all shrink-0"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
