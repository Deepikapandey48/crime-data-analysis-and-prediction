import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Logo = () => (
  <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
    <rect x="2"  y="2"  width="9" height="9" stroke="white" strokeWidth="1.4"/>
    <rect x="13" y="2"  width="9" height="9" stroke="white" strokeWidth="1.4"/>
    <rect x="2"  y="13" width="9" height="9" stroke="white" strokeWidth="1.4"/>
    <rect x="13" y="13" width="9" height="9" stroke="white" strokeWidth="1.4"/>
  </svg>
);

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();
  const p = location.pathname;

  const links = [
    { to:"/",             label:"Home"           },
    { to:"/dashboard",    label:"Dashboard"      },
    { to:"/visualization",label:"Visualization"  },
    { to:"/prediction",   label:"GBV Prediction" },
    { to:"/contact",      label:"Contact"        },
  ];

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <div className="nav-logo"><Logo /></div>
        SafeMetrics
      </Link>

      <div className="nav-links">
        {links.map(l => (
          <Link key={l.to} to={l.to} className={`nav-link ${p===l.to?"active":""}`}>
            {l.label}
          </Link>
        ))}
      </div>

      <div className="nav-actions">
        {user ? (
          <>
            <div className="nav-user">
              <div className="nav-avatar">{user.name?.charAt(0).toUpperCase()}</div>
              <span style={{color:"rgba(255,255,255,.7)",fontSize:12}}>{user.name}</span>
            </div>
            <button className="nav-btn nav-btn-ghost" onClick={()=>{logout();navigate("/login");}}>Sign out</button>
          </>
        ) : (
          <>
            <button className="nav-btn nav-btn-ghost" onClick={()=>navigate("/login")}>Sign in</button>
            <button className="nav-btn nav-btn-solid" onClick={()=>navigate("/register")}>Register</button>
          </>
        )}
      </div>
    </nav>
  );
}
