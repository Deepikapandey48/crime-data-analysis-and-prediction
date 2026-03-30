import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const features = [
  { icon:"📊", title:"Crime Data Dashboard",       desc:"Interactive charts and maps showing crime trends across regions, crime types, and time periods." },
  { icon:"🔍", title:"Data Visualization",          desc:"Deep-dive visual analytics — bar charts, pie charts, line trends, and heatmaps of crime patterns." },
  { icon:"🤖", title:"GBV Risk Prediction",         desc:"ML-powered tool that assesses intimate partner violence risk using demographic and behavioural factors." },
  { icon:"📈", title:"Trend Analysis",              desc:"Year-over-year comparisons and monthly breakdowns to identify emerging patterns." },
  { icon:"⚡", title:"Scenario Testing",            desc:"Change individual risk factors and see real-time impact on predicted risk scores." },
  { icon:"📋", title:"Case Management",             desc:"Save and track assessments over time with per-user case history and CSV export." },
];

export default function Home() {
  const navigate  = useNavigate();
  const { user }  = useAuth();

  return (
    <div className="page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-eyebrow">Final Year Project — Academic Research Tool</div>
        <h1>Crime Data Analysis<br/><span>& GBV Risk Prediction</span></h1>
        <p className="hero-sub">A data-driven platform for analysing crime patterns and predicting gender-based violence risk — supporting evidence-based decision making for researchers and field workers.</p>
        <div className="hero-actions">
          <button className="hero-btn-primary" onClick={()=>navigate(user?"/dashboard":"/register")}>
            {user ? "Go to Dashboard →" : "Get Started →"}
          </button>
          <button className="hero-btn-ghost" onClick={()=>navigate("/prediction")}>
            Try GBV Tool
          </button>
        </div>
      </section>

      {/* Stats bar */}
      <div className="home-stats">
        {[["11","Risk factors analysed"],["3","Risk levels (Low/Med/High)"],["RF","Random Forest model"],["100%","Open academic use"]].map(([n,l],i,arr)=>(
          <>
            <div key={n} className="home-stat">
              <span className="home-stat-n">{n}</span>
              <span className="home-stat-l">{l}</span>
            </div>
            {i < arr.length-1 && <div className="home-stat-div"/>}
          </>
        ))}
      </div>

      {/* Features */}
      <div className="features-grid">
        {features.map(f=>(
          <div key={f.title} className="feature-card">
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="home-cta">
        <h2>Start analysing crime data today</h2>
        <p>Create a free account to access all tools — no payment required.</p>
        <div style={{display:"flex",gap:".75rem",justifyContent:"center"}}>
          <button className="hero-btn-primary" onClick={()=>navigate("/register")}>Create account</button>
          <button className="hero-btn-ghost" onClick={()=>navigate("/dashboard")}>View dashboard</button>
        </div>
      </div>
    </div>
  );
}
