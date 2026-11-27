import React from "react";

const Footer = () => {
  return (
    <div className="bg-white/30 backdrop-blur-md border-t border-white/40 text-slate-800 flex flex-col justify-center items-center bottom-0 w-full py-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
      <div>
        <div className="logo font-bold text-slate-800 text-2xl text-center">
          <span className="text-green-600">&lt;</span>
          Retain
          <span className="text-green-600">R/ &gt;</span>
        </div>
        <div className="flex justify-center items-center font-medium mt-1">
          Created with <img className="w-6 m-1" src="/icon/heart.svg" alt="heart" /> by Sushovan
        </div>
      </div>
    </div>
  );
};

export default Footer;