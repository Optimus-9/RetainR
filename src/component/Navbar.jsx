import React from "react";

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="bg-white/30 backdrop-blur-md border-b border-white/40 text-slate-800 shadow-sm sticky top-0 z-50">
      <div className="mycontainer flex justify-between items-center px-4 h-14 py-5">
        <div className="logo font-bold text-slate-800 text-2xl">
          <span className="text-green-600">&lt;</span>
          Retain
          <span className="text-green-600">R/ &gt;</span>
        </div>
        {user && (
          <div className="flex gap-4 justify-center items-center">
            <span className="font-bold text-slate-700 text-lg">
              User: <span className="text-green-600">{user}</span>
            </span>
            <button
              onClick={onLogout}
              className="bg-red-500/80 hover:bg-red-600 text-white font-semibold px-4 py-1.5 rounded-full shadow cursor-pointer transition-all"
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
