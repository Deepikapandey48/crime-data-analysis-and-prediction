import { useState, useEffect, useRef } from "react";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function BarChart({ labels, datasets, horizontal=false }) {
  const ref = useRef(null); const ch = useRef(null);
  useEffect(()=>{
    const go=()=>{
      if(ch.current) ch.current.destroy();
      ch.current = new window.Chart(ref.current,{
        type:"bar",
        data:{ labels, datasets },
        options:{
          indexAxis: horizontal?"y":"x",
          responsive:true, maintainAspectRatio:false,
          plugins:{ legend:{ labels:{ font:{size:11,family:"IBM Plex Sans"},color:"#6a6760",boxWidth:10,padding:10 } } },
          scales:{
            x:{ grid:{color:"rgba(0,0,0,.05)"}, ticks:{font:{size:10},color:"#9a9790"} },
            y:{ grid:{color:"rgba(0,0,0,.05)"}, ticks:{font:{size:10},color:"#9a9790"} }
          }
        }
      });
    };
    if(window.Chart) go();
    else { const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js"; s.onload=go; document.head.appendChild(s); }
    return ()=>{ if(ch.current) ch.current.destroy(); };
  },[labels,datasets]);
  return <div className="chart-wrap"><canvas ref={ref}/></div>;
}

function LineChart({ labels, datasets }) {
  const ref = useRef(null); const ch = useRef(null);
  useEffect(()=>{
    const go=()=>{
      if(ch.current) ch.current.destroy();
      ch.current = new window.Chart(ref.current,{
        type:"line",
        data:{ labels, datasets },
        options:{
          responsive:true, maintainAspectRatio:false,
          plugins:{ legend:{ labels:{ font:{size:11,family:"IBM Plex Sans"},color:"#6a6760",boxWidth:10,padding:10 } } },
          scales:{
            x:{ grid:{color:"rgba(0,0,0,.05)"}, ticks:{font:{size:10},color:"#9a9790"} },
            y:{ grid:{color:"rgba(0,0,0,.05)"}, ticks:{font:{size:10},color:"#9a9790"}} }
        }
      });
    };
    if(window.Chart) go();
    else { const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js"; s.onload=go; document.head.appendChild(s); }
    return ()=>{ if(ch.current) ch.current.destroy(); };
  },[labels,datasets]);
  return <div className="chart-wrap" style={{height:280}}><canvas ref={ref}/></div>;
}

function PieChart({ labels, data, colors }) {
  const ref = useRef(null); const ch = useRef(null);
  useEffect(()=>{
    const go=()=>{
      if(ch.current) ch.current.destroy();
      ch.current = new window.Chart(ref.current,{
        type:"pie",
        data:{ labels, datasets:[{ data, backgroundColor:colors, borderWidth:1, borderColor:"#fff" }] },
        options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:"bottom", labels:{ font:{size:10,family:"IBM Plex Sans"},color:"#6a6760",boxWidth:8,padding:8 } } } }
      });
    };
    if(window.Chart) go();
    else { const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js"; s.onload=go; document.head.appendChild(s); }
    return ()=>{ if(ch.current) ch.current.destroy(); };
  },[]);
  return <div className="chart-wrap"><canvas ref={ref}/></div>;
}

export default function Visualization() {
  const [year, setYear]   = useState("2024");
  const [region, setRegion] = useState("all");

  const yearMultiplier = year==="2023"?0.87:year==="2022"?0.74:1;

  const trendData = {
    labels: MONTHS,
    datasets:[
      { label:"Total Crimes", data:MONTHS.map((_,i)=>Math.round((1600+i*60+Math.sin(i)*120)*yearMultiplier)), borderColor:"#1b3f6b", backgroundColor:"rgba(27,63,107,.08)", fill:true, tension:.4, pointRadius:3 },
      { label:"GBV Cases",    data:MONTHS.map((_,i)=>Math.round((380+i*18+Math.sin(i)*40)*yearMultiplier)),  borderColor:"#9b2335", backgroundColor:"rgba(155,35,53,.06)",   fill:true, tension:.4, pointRadius:3 },
    ]
  };

  const crimeByType = {
    labels:["Assault","Theft","GBV/IPV","Harassment","Fraud","Other"],
    datasets:[{ label:"Cases", data:[4820,3910,3140,2450,1720,1380].map(v=>Math.round(v*yearMultiplier)), backgroundColor:["#c0344a","#d07c12","#9b2335","#2e6da4","#2d6a4f","#9a9790"], borderWidth:0 }]
  };

  const regionData = {
    labels:["Province 1","Province 2","Bagmati","Gandaki","Lumbini","Karnali","Sudurpashchim"],
    datasets:[
      { label:"Total",    data:[3820,5210,7430,2140,3650,1420,1860].map(v=>Math.round(v*yearMultiplier)), backgroundColor:"rgba(27,63,107,.7)",  borderWidth:0 },
      { label:"GBV",      data:[840, 1145,1635, 470, 803, 312, 409].map(v=>Math.round(v*yearMultiplier)), backgroundColor:"rgba(155,35,53,.7)",  borderWidth:0 },
    ]
  };

  const genderData = {
    labels:["Female victims","Male victims","Not recorded"],
    data:[72,24,4],
    colors:["#9b2335","#1b3f6b","#9a9790"]
  };

  const ageData = {
    labels:["15-20","21-30","31-40","41-50","51+"],
    datasets:[{ label:"Victims", data:[12,38,28,14,8], backgroundColor:"#2e6da4", borderWidth:0 }]
  };

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <h1>Data Visualization</h1>
          <p>Interactive charts and analytics — filter by year and region</p>
        </div>
      </div>

      <div className="container" style={{padding:"1.5rem 2rem"}}>
        {/* Filters */}
        <div className="viz-controls">
          <span style={{fontSize:12,fontWeight:600,color:"var(--muted)"}}>Filter:</span>
          <div className="ftabs">
            {["2022","2023","2024"].map(y=>(
              <button key={y} className={`ftab ${year===y?"on":""}`} onClick={()=>setYear(y)}>{y}</button>
            ))}
          </div>
          <div className="ftabs">
            {["all","Bagmati","Province 2","Lumbini"].map(r=>(
              <button key={r} className={`ftab ${region===r?"on":""}`} onClick={()=>setRegion(r)}>
                {r==="all"?"All Regions":r}
              </button>
            ))}
          </div>
          <span style={{fontSize:11.5,color:"var(--faint)",fontFamily:"var(--mono)"}}>Showing data for {year}</span>
        </div>

        {/* Charts grid */}
        <div className="viz-grid">
          <div className="card" style={{gridColumn:"span 2"}}>
            <div className="card-head"><span className="card-num">01</span><span className="card-title">Crime & GBV trend — {year}</span></div>
            <div className="card-body"><LineChart labels={trendData.labels} datasets={trendData.datasets}/></div>
          </div>

          <div className="card">
            <div className="card-head"><span className="card-num">02</span><span className="card-title">Cases by crime type</span></div>
            <div className="card-body"><BarChart labels={crimeByType.labels} datasets={crimeByType.datasets}/></div>
          </div>

          <div className="card">
            <div className="card-head"><span className="card-num">03</span><span className="card-title">Victim gender breakdown</span></div>
            <div className="card-body"><PieChart labels={genderData.labels} data={genderData.data} colors={genderData.colors}/></div>
          </div>

          <div className="card" style={{gridColumn:"span 2"}}>
            <div className="card-head"><span className="card-num">04</span><span className="card-title">Total crimes vs GBV by region</span></div>
            <div className="card-body"><BarChart labels={regionData.labels} datasets={regionData.datasets}/></div>
          </div>

          <div className="card">
            <div className="card-head"><span className="card-num">05</span><span className="card-title">Victim age distribution</span></div>
            <div className="card-body"><BarChart labels={ageData.labels} datasets={ageData.datasets}/></div>
          </div>

          <div className="card">
            <div className="card-head"><span className="card-num">06</span><span className="card-title">Key metrics — {year}</span></div>
            <div className="card-body">
              {[["Total crimes recorded", Math.round(17430*yearMultiplier).toLocaleString()],
                ["GBV / IPV cases",        Math.round(3830*yearMultiplier).toLocaleString()],
                ["Resolved cases",         Math.round(12940*yearMultiplier).toLocaleString()],
                ["Prosecution rate",       "38%"],
                ["Female victims (GBV)",   "72%"],
                ["Most affected region",   "Bagmati"]
              ].map(([l,v])=>(
                <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid var(--border)",fontSize:12.5}}>
                  <span style={{color:"var(--muted)"}}>{l}</span>
                  <span style={{fontFamily:"var(--mono)",fontWeight:600}}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
