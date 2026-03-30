import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar       from "./components/Navbar";
import Footer       from "./components/Footer";
import Home         from "./pages/Home";
import { Login, Register } from "./pages/Auth";
import Dashboard    from "./pages/Dashboard";
import Visualisation from "./pages/Visualisation";
import Prediction   from "./pages/Prediction";
import Contact      from "./pages/Contact";
import "./index.css";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div style={{display:"flex",flexDirection:"column",minHeight:"100vh"}}>
          <Navbar />
          <main style={{flex:1}}>
            <Routes>
              <Route path="/"              element={<Home />}         />
              <Route path="/login"         element={<Login />}        />
              <Route path="/register"      element={<Register />}     />
              <Route path="/dashboard"     element={<Dashboard />}    />
              <Route path="/visualization" element={<Visualisation />}/>
              <Route path="/prediction"    element={<Prediction />}   />
              <Route path="/contact"       element={<Contact />}      />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}
