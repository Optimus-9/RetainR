import React from "react";

const Navbar = () => {
  return (
    <nav className="bg-white/30 backdrop-blur-md border-b border-white/40 text-slate-800 shadow-sm sticky top-0 z-50">
      <div className="mycontainer flex justify-between items-center px-4 h-14 py-5">
        <div className="logo font-bold text-slate-800 text-2xl">
          <span className="text-green-600">&lt;</span>
          Retain
          <span className="text-green-600">R/ &gt;</span>
        </div>
        <button className="text-slate-800 bg-white/40 backdrop-blur-sm flex justify-between items-center my-5 rounded-full border border-white/50 shadow-lg hover:bg-white/60 transition-all">
          <img className="w-10 p-1" src="/icon/github.svg" alt="github logo" />
          <span className="font-bold px-2">Github</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;