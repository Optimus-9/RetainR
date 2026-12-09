import { useState } from "react";
import "./App.css";
import Navbar from "./component/Navbar";
import Manager from "./component/Manager";
import Footer from "./component/Footer";
import Auth from "./component/Auth";
function App() {
  const [user,setUser]=useState(()=>localStorage.getItem("user")||"");
  const [token, setToken] = useState(()=>localStorage.getItem("token")||"");
  const handleLoginSuccess=(LoggedInUser,authToken)=>{
    if(!LoggedInUser||!authToken)return;
    localStorage.setItem("user",LoggedInUser);
    localStorage.setItem("token",authToken);
    setUser(LoggedInUser);
    setToken(authToken)
  };
  const handlelogout=()=>{
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser("");
    setToken("");
  }
  if(!user||!token){
    return <Auth onLoginSuccess={handleLoginSuccess}/>
  }
  return (
    <div
      className={`transition-all duration-200 min-h-screen bg-gradient-to-br from-green-400 via-emerald-100 to-teal-400`}
    >
      <Navbar user={user} onLogout={handlelogout}/>
      <div className="min-h-[87vh]">
        <Manager user={user} token={token} onLogout={handlelogout}/>
      </div>
      <Footer />
    </div>
  );
}

export default App;
