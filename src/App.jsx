import { useState } from "react";
import "./App.css";
import Navbar from "./component/Navbar";
import Manager from "./component/Manager";
import Footer from "./component/Footer";

function App() {
  

  return (
    <div
      className={`transition-all duration-200 min-h-screen bg-gradient-to-br from-green-400 via-emerald-100 to-teal-400`}
    >
      <Navbar />
      <div className="min-h-[87vh]">
        <Manager/>
      </div>
      <Footer />
    </div>
  );
}

export default App;
