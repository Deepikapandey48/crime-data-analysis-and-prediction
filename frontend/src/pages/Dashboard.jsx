import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ── Sample crime data ─────────────────────────────────────────
const CRIME_STATS = [
  { label:"Total Cases",    value:"24,831", sub:"All time",       color:"var(--accent)"  },
  { label:"GBV Cases",      value:"6,214",  sub:"Last 12 months", color:"var(--high)"    },
  { label:"Resolved",       value:"18,450", sub:"74.3% rate",     color:"var(--low)"     },
  { label:"Pending Review", value:"1,245",  sub:"Needs action",   color:"var(--mid)"     },
];

const MONTHLY = {
  labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  data:   [1820,1640,1920,1780,2100,1950,2200,2050,1880,2300,2150,1960],
};

const CRIME_TYPES = {
  labels: ["Assault","Theft","GBV/IPV","Harassment","Fraud","Other"],
  data:   [28,22,18,14,10,8],
  colors: ["#c0344a","#d07c12","#9b2335","#2e6da4","#2d6a4f","#9a9790"],
};

const REGION_DATA = [
  ["Province 1", 3820, "medium"],
  ["Province 2", 5210, "high"  ],
  ["Bagmati",    7430, "high"  ],
  ["Gandaki",    2140, "low"   ],
  ["Lumbini",    3650, "medium"],
  ["Karnali",    1420, "low"   ],
  ["Sudurpashchim",1860,"low"  ],
];

function RiskBadge({ level }) {
  const m = { low:["Low","badge-low"], medium:["Medium","badge-mid"], high:["High","badge-high"] };
  const [l,c] = m[level]||m.low;
  return <span className={`badge ${c}`}>{l}</span>;
}

function LineChart({ data, labels }) {
  const ref = useRef(null); const ch = useRef(null);
  useEffect(()=>{
    const go = () => {
      if (ch.current) ch.current.destroy();
      ch.current = new window.Chart(ref.current,{
        type:"line",
        data:{ labels, datasets:[{ label:"Cases", data, borderColor:"#1b3f6b", backgroundColor:"rgba(27,63,107,.08)", fill:true, tension:.4, pointBackgroundColor:"#1b3f6b", pointRadius:3 }]},
        options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:{color:"rgba(0,0,0,.05)"},ticks:{font:{size:10},color:"#9a9790"}}, y:{grid:{color:"rgba(0,0,0,.05)"},ticks:{font:{size:10},color:"#9a9790"}} } }
      });
    };
    if (window.Chart) go();
    else { const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js"; s.onload=go; document.head.appendChild(s); }
    return ()=>{ if(ch.current) ch.current.destroy(); };
  },[]);
  return <div className="chart-wrap"><canvas ref={ref}/></div>;
}

function DoughnutChart({ data, labels, colors }) {
  const ref = useRef(null); const ch = useRef(null);
  useEffect(()=>{
    const go = () => {
      if (ch.current) ch.current.destroy();
      ch.current = new window.Chart(ref.current,{
        type:"doughnut",
        data:{ labels, datasets:[{ data, backgroundColor:colors, borderWidth:1, borderColor:"#fff" }]},
        options:{ responsive:true, maintainAspectRatio:false, cutout:"65%", plugins:{ legend:{ position:"right", labels:{ font:{size:11,family:"IBM Plex Sans"}, color:"#6a6760", boxWidth:10, padding:10 } } } }
      });
    };
    if (window.Chart) go();
    else { const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js"; s.onload=go; document.head.appendChild(s); }
    return ()=>{ if(ch.current) ch.current.destroy(); };
  },[]);
  return <div className="chart-wrap"><canvas ref={ref}/></div>;
}

function Sidebar({ active, setActive, user, onLogout }) {
  const links = [
    { id:"overview",    icon:"▪", label:"Overview"      },
    { id:"crimes",      icon:"≡", label:"Crime Data"    },
    { id:"regions",     icon:"◎", label:"By Region"     },
    { id:"gbv",         icon:"⚑", label:"GBV Cases"     },
  ];
  return (
    <aside className="sidebar">
      <div className="sb-head">
        <div className="sb-head-lbl">Dashboard</div>
        <div className="sb-head-val">Crime Analytics</div>
      </div>
      <nav className="sb-nav">
        {links.map(l=>(
          <button key={l.id} className={`sb-item ${active===l.id?"active":""}`} onClick={()=>setActive(l.id)}>
            <span className="sb-icon">{l.icon}</span>{l.label}
          </button>
        ))}
        <div className="sb-sep"/>
      </nav>
      <div className="sb-foot">
        <div className="sb-user">
          <div className="sb-avatar">{(user?.name||"U").charAt(0).toUpperCase()}</div>
          <div><span className="sb-name">{user?.name||"Guest"}</span><span className="sb-role">{user?.role||"viewer"}</span></div>
        </div>
        <button className="sb-logout" onClick={onLogout}>Sign out</button>
      </div>
    </aside>
  );
}

function Overview() {
  return (
    <div className="dash-page">
      <div className="page-header">
        <div><h2>Overview</h2><p className="page-sub">National crime statistics summary</p></div>
        <button className="btn btn-outline btn-sm">Export Report</button>
      </div>
      <div className="stat-grid" style={{marginBottom:"1.25rem"}}>
        {CRIME_STATS.map(s=>(
          <div key={s.label} className="stat-card">
            <div className="stat-lbl">{s.label}</div>
            <div className="stat-val" style={{color:s.color}}>{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>
      <div className="dash-grid">
        <div className="card span2">
          <div className="card-head"><span className="card-num">01</span><span className="card-title">Monthly crime trend (2024)</span></div>
          <div className="card-body"><LineChart data={MONTHLY.data} labels={MONTHLY.labels}/></div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-num">02</span><span className="card-title">Crime type breakdown</span></div>
          <div className="card-body"><DoughnutChart data={CRIME_TYPES.data} labels={CRIME_TYPES.labels} colors={CRIME_TYPES.colors}/></div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-num">03</span><span className="card-title">Top regions by cases</span></div>
          <div className="card-body">
            <table className="tbl">
              <thead><tr><th>Region</th><th>Cases</th><th>Level</th></tr></thead>
              <tbody>{REGION_DATA.sort((a,b)=>b[1]-a[1]).slice(0,5).map(([r,c,l])=>(
                <tr key={r}><td>{r}</td><td className="mono">{c.toLocaleString()}</td><td><RiskBadge level={l}/></td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function CrimeData() {
  const [filter, setFilter] = useState("all");
  const rows = [
    ["2024-03","Assault",    "Bagmati",   842,"high"  ],
    ["2024-03","GBV/IPV",    "Province 2",610,"high"  ],
    ["2024-03","Theft",      "Lumbini",   490,"medium"],
    ["2024-02","Harassment", "Bagmati",   380,"medium"],
    ["2024-02","Assault",    "Gandaki",   220,"low"   ],
    ["2024-02","Fraud",      "Province 1",180,"low"   ],
    ["2024-01","GBV/IPV",    "Karnali",   140,"low"   ],
    ["2024-01","Theft",      "Bagmati",   560,"medium"],
  ].filter(r => filter==="all" || r[4]===filter);

  return (
    <div className="dash-page">
      <div className="page-header"><div><h2>Crime Data</h2><p className="page-sub">All recorded cases</p></div></div>
      <div className="filters">
        <div className="ftabs">
          {["all","high","medium","low"].map(f=>(
            <button key={f} className={`ftab ${filter===f?"on":""}`} onClick={()=>setFilter(f)}>
              {f==="all"?"All":f.charAt(0).toUpperCase()+f.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <table className="tbl">
        <thead><tr><th>Period</th><th>Crime Type</th><th>Region</th><th>Cases</th><th>Level</th></tr></thead>
        <tbody>{rows.map(([d,t,r,c,l],i)=>(
          <tr key={i}>
            <td className="mono">{d}</td><td>{t}</td><td>{r}</td>
            <td className="mono">{c.toLocaleString()}</td><td><RiskBadge level={l}/></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function ByRegion() {
  return (
    <div className="dash-page">
      <div className="page-header"><div><h2>By Region</h2><p className="page-sub">Province-level breakdown</p></div></div>
      <div className="stat-grid" style={{marginBottom:"1.25rem",gridTemplateColumns:"repeat(4,1fr)"}}>
        {REGION_DATA.slice(0,4).map(([r,c,l])=>(
          <div key={r} className="stat-card">
            <div className="stat-lbl">{r}</div>
            <div className="stat-val" style={{fontSize:22}}>{c.toLocaleString()}</div>
            <RiskBadge level={l}/>
          </div>
        ))}
      </div>
      <table className="tbl">
        <thead><tr><th>Province</th><th>Total Cases</th><th>GBV Cases</th><th>% GBV</th><th>Risk Level</th></tr></thead>
        <tbody>{REGION_DATA.map(([r,c,l])=>{
          const gbv = Math.round(c*0.22);
          return <tr key={r}><td>{r}</td><td className="mono">{c.toLocaleString()}</td><td className="mono">{gbv.toLocaleString()}</td><td className="mono">{((gbv/c)*100).toFixed(1)}%</td><td><RiskBadge level={l}/></td></tr>;
        })}</tbody>
      </table>
    </div>
  );
}

function GBVCases() {
  return (
    <div className="dash-page">
      <div className="page-header">
        <div><h2>GBV Cases</h2><p className="page-sub">Gender-based violence statistics</p></div>
        <span style={{fontSize:12,color:"var(--accent)",fontFamily:"var(--mono)",background:"var(--accent-lite)",padding:"4px 10px"}}>Use GBV Tool for risk prediction →</span>
      </div>
      <div className="stat-grid" style={{marginBottom:"1.25rem"}}>
        {[["GBV Cases 2024","6,214","var(--high)"],["IPV Cases","4,180","var(--high)"],["Reported","72%","var(--mid)"],["Prosecuted","38%","var(--low)"]].map(([l,v,c])=>(
          <div key={l} className="stat-card"><div className="stat-lbl">{l}</div><div className="stat-val" style={{color:c}}>{v}</div></div>
        ))}
      </div>
      <div className="card">
        <div className="card-head"><span className="card-num">01</span><span className="card-title">GBV monthly trend</span></div>
        <div className="card-body">
          <LineChart data={[420,380,510,460,580,530,610,570,490,640,590,520]} labels={MONTHLY.labels}/>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [active, setActive] = useState("overview");
  const { user, logout }    = useAuth();
  const navigate            = useNavigate();

  function handleLogout() { logout(); navigate("/"); }

  const pages = { overview:<Overview/>, crimes:<CrimeData/>, regions:<ByRegion/>, gbv:<GBVCases/> };

  return (
    <div className="dash-layout">
      <Sidebar active={active} setActive={setActive} user={user} onLogout={handleLogout}/>
      <main className="dash-main">{pages[active]||<Overview/>}</main>
    </div>
  );
}
