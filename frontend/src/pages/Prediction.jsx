import { useState, useEffect, useRef } from "react";

const API = "http://localhost:5000";
const LEVELS = { low:"var(--low)", medium:"var(--mid)", high:"var(--high)" };
const LEVEL_BADGE = { low:"badge-low", medium:"badge-mid", high:"badge-high" };
const LEVEL_LABEL = { low:"Low Risk", medium:"Medium Risk", high:"High Risk" };
const TIER_COLOR  = { high:"#c0344a", mid:"#d07c12", low:"#3a8060" };

function token() { return localStorage.getItem("token"); }
function authH()  { return { "Content-Type":"application/json", Authorization:`Bearer ${token()}` }; }

function Toggle({ name, value, onChange, opts }) {
  return (
    <div className="toggle-group">
      {opts.map(([v,l])=>(
        <label key={v} className={value===v?"active":""}>
          <input type="radio" name={name} value={v} checked={value===v} onChange={()=>onChange(name,v)}/>
          {l}
        </label>
      ))}
    </div>
  );
}

function FactorChart({ factors }) {
  const ref = useRef(null); const ch = useRef(null);
  useEffect(()=>{
    if (!factors?.length||!ref.current) return;
    const go=()=>{
      if(ch.current) ch.current.destroy();
      ch.current = new window.Chart(ref.current,{
        type:"bar",
        data:{ labels:factors.map(f=>f.name), datasets:[{ data:factors.map(f=>f.contribution), backgroundColor:factors.map(f=>TIER_COLOR[f.tier]||TIER_COLOR.low), borderWidth:0, barThickness:15 }] },
        options:{ indexAxis:"y", responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{min:0,max:35,grid:{color:"rgba(0,0,0,.05)"},ticks:{font:{size:10},color:"#9a9790",callback:v=>v+"%"}}, y:{grid:{display:false},ticks:{font:{size:11},color:"#6a6760"}} } }
      });
    };
    if(window.Chart) go();
    else { const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js"; s.onload=go; document.head.appendChild(s); }
    return ()=>{ if(ch.current) ch.current.destroy(); };
  },[factors]);
  if (!factors?.length) return <p className="loading-p">No factors found.</p>;
  return (
    <div>
      <div style={{position:"relative",width:"100%",height:factors.length*42+50}}><canvas ref={ref}/></div>
      <div className="factor-list">
        {factors.map(f=>(
          <div key={f.name} className="factor-item" style={{borderLeftColor:TIER_COLOR[f.tier]||TIER_COLOR.low}}>
            <span className="factor-name">{f.name}</span>
            <div className="factor-bar"><div className="factor-fill-inner" style={{width:`${(f.contribution/35*100).toFixed(0)}%`,background:TIER_COLOR[f.tier]||TIER_COLOR.low}}/></div>
            <span className="factor-pct">{f.contribution}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScenarioTester({ formData, baseScore }) {
  const [overrides, setOverrides] = useState({});
  const [deltas,    setDeltas]    = useState({});
  const [msg,       setMsg]       = useState("");
  const fields = [
    {key:"alcohol",   label:"Partner alcohol use"},
    {key:"findep",    label:"Financial dependence"},
    {key:"witviol",   label:"Witnessed violence"},
    {key:"substance", label:"Partner substance use"},
  ];

  async function change(key, val) {
    const next = {...overrides,[key]:val};
    setOverrides(next);
    const modified = {...formData,...next};
    try {
      const r = await fetch(`${API}/predict`,{method:"POST",headers:authH(),body:JSON.stringify(modified)});
      const d = await r.json();
      const delta = d.score - baseScore;
      setDeltas(p=>({...p,[key]:delta}));
      if (Math.abs(delta)>=0.005) {
        const dir = delta<0?"reduces":"increases";
        const lbl = fields.find(f=>f.key===key)?.label||key;
        setMsg(`Changing "${lbl}" to "${val}" ${dir} risk from ${baseScore.toFixed(2)} → ${d.score.toFixed(2)}.`);
      } else setMsg("");
    } catch { setMsg("Could not compute — is Flask running?"); }
  }

  return (
    <div>
      <p style={{fontSize:"12px",color:"var(--muted)",marginBottom:".7rem"}}>Change a factor to see how the risk shifts.</p>
      <div className="sc-controls">
        {fields.map(({key,label})=>{
          const delta=deltas[key];
          const cls  = delta===undefined||Math.abs(delta)<0.005?"delta-n":delta<0?"delta-d":"delta-u";
          const txt  = delta===undefined||Math.abs(delta)<0.005?"—":delta<0?delta.toFixed(2):`+${delta.toFixed(2)}`;
          return (
            <div key={key} className="sc-row">
              <label>{label}</label>
              <select value={overrides[key]??(formData?.[key]??"no")} onChange={e=>change(key,e.target.value)}>
                <option value="no">No</option><option value="yes">Yes</option>
              </select>
              <span className={`sc-delta ${cls}`}>{txt}</span>
            </div>
          );
        })}
      </div>
      {msg && <div className="sc-msg">{msg}</div>}
    </div>
  );
}

export default function Prediction() {
  const [f, setF] = useState({ age:"28",sex:"female",education:"secondary",marital:"married",employed:"yes",rural:"urban",findep:"no",bride:"no",alcohol:"no",substance:"no",witviol:"no" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [saved,   setSaved]   = useState(false);
  const set = (k,v) => setF(p=>({...p,[k]:v}));
  const inp = e => set(e.target.name, e.target.value);

  async function submit() {
    setLoading(true); setError(""); setSaved(false);
    try {
      const r = await fetch(`${API}/predict`,{method:"POST",headers:authH(),body:JSON.stringify(f)});
      if (!r.ok) throw new Error();
      const d = await r.json();
      setResult(d);
      await fetch(`${API}/cases/save`,{method:"POST",headers:authH(),body:JSON.stringify({input_data:f,score:d.score,level:d.level})});
      setSaved(true);
    } catch { setError("Cannot reach server. Make sure Flask is running on port 5000."); }
    finally  { setLoading(false); }
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <h1>GBV Risk Prediction Tool</h1>
          <p>Assess intimate partner violence risk using machine learning — fill in the form and get an instant prediction</p>
        </div>
      </div>

      <div className="container" style={{padding:"1.5rem 2rem"}}>
        {error && <div className="error-bar">{error}</div>}
        {saved && <div className="success-bar" style={{marginBottom:"1rem"}}>✓ Assessment saved to your case history</div>}

        <div className="assess-grid">
          {/* Form */}
          <div className="card">
            <div className="card-head"><span className="card-num">01</span><span className="card-title">Assessment Input</span></div>
            <div className="card-body">
              {/* Demographic */}
              <div className="fsec">
                <div className="section-label">Demographic</div>
                <div className="frow">
                  <div className="field"><label>Age (years)</label><input type="number" name="age" min="15" max="80" value={f.age} onChange={inp}/></div>
                  <div className="field"><label>Sex</label><Toggle name="sex" value={f.sex} onChange={set} opts={[["female","Female"],["male","Male"]]}/></div>
                </div>
                <div className="frow">
                  <div className="field"><label>Education</label>
                    <select name="education" value={f.education} onChange={inp}>
                      <option value="none">No formal education</option>
                      <option value="primary">Primary</option>
                      <option value="secondary">Secondary</option>
                      <option value="higher">Higher / University</option>
                    </select>
                  </div>
                  <div className="field"><label>Marital Status</label>
                    <select name="marital" value={f.marital} onChange={inp}>
                      <option value="married">Married</option>
                      <option value="partnered">Cohabiting</option>
                      <option value="single">Single</option>
                      <option value="divorced">Divorced</option>
                    </select>
                  </div>
                </div>
              </div>
              {/* Socioeconomic */}
              <div className="fsec">
                <div className="section-label">Socioeconomic</div>
                <div className="frow">
                  <div className="field"><label>Employed</label><Toggle name="employed" value={f.employed} onChange={set} opts={[["yes","Yes"],["no","No"]]}/></div>
                  <div className="field"><label>Area</label><Toggle name="rural" value={f.rural} onChange={set} opts={[["urban","Urban"],["rural","Rural"]]}/></div>
                </div>
                <div className="frow">
                  <div className="field"><label>Financial Dependence</label><Toggle name="findep" value={f.findep} onChange={set} opts={[["no","No"],["yes","Yes"]]}/></div>
                  <div className="field"><label>Bride Price</label><Toggle name="bride" value={f.bride} onChange={set} opts={[["no","No"],["yes","Yes"]]}/></div>
                </div>
              </div>
              {/* Risk Factors */}
              <div className="fsec">
                <div className="section-label">Risk Factors</div>
                <div className="frow">
                  <div className="field"><label>Partner Alcohol Use</label><Toggle name="alcohol" value={f.alcohol} onChange={set} opts={[["no","No"],["yes","Yes"]]}/></div>
                  <div className="field"><label>Partner Substance Use</label><Toggle name="substance" value={f.substance} onChange={set} opts={[["no","No"],["yes","Yes"]]}/></div>
                </div>
                <div className="field"><label>Witnessed Violence (Childhood)</label><Toggle name="witviol" value={f.witviol} onChange={set} opts={[["no","No"],["yes","Yes"]]}/></div>
              </div>
              <button className="btn-submit" onClick={submit} disabled={loading}>{loading?"Running…":"Run Assessment →"}</button>
            </div>
          </div>

          {/* Results */}
          <div className="right-col">
            {result ? (
              <>
                <div className="card">
                  <div className="card-head"><span className="card-num">02</span><span className="card-title">Risk Prediction</span></div>
                  <div className="card-body">
                    <div className="result-top">
                      <div>
                        <div className="result-slbl">IPV Risk Score</div>
                        <div className="result-sval" style={{color:LEVELS[result.level]}}>{result.score.toFixed(2)}</div>
                        <div className="result-conf">Confidence: {Math.round(result.confidence*100)}%</div>
                      </div>
                      <span className={`badge ${LEVEL_BADGE[result.level]}`} style={{alignSelf:"start",padding:"5px 12px",fontSize:11}}>
                        {LEVEL_LABEL[result.level]}
                      </span>
                    </div>
                    <div style={{fontSize:11,color:"var(--faint)",fontFamily:"var(--mono)"}}>Risk continuum (0.00 → 1.00)</div>
                    <div className="result-track">
                      <div className="result-fill" style={{width:`${(result.score*100).toFixed(1)}%`,background:LEVELS[result.level]}}/>
                    </div>
                    <div className="bar-ticks"><span>0.00</span><span>Low</span><span>Medium</span><span>High</span><span>1.00</span></div>
                  </div>
                </div>
                <div className="card">
                  <div className="card-head"><span className="card-num">03</span><span className="card-title">Factor Contributions</span></div>
                  <div className="card-body"><FactorChart factors={result.factors}/></div>
                </div>
                <div className="card">
                  <div className="card-head"><span className="card-num">04</span><span className="card-title">Recommendations</span></div>
                  <div className="card-body">
                    <div className="reco-list">
                      {result.recommendations.map((r,i)=>(
                        <div key={i} className="reco-item">
                          <div className="reco-dot" style={{background:{info:"var(--accent-mid)",warning:"var(--mid)",danger:"var(--high)"}[r.severity]||"var(--accent-mid)"}}/>
                          <span>{r.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="card">
                  <div className="card-head"><span className="card-num">05</span><span className="card-title">Scenario Testing</span></div>
                  <div className="card-body"><ScenarioTester formData={f} baseScore={result.score}/></div>
                </div>
              </>
            ) : (
              <div className="card">
                <div className="card-body empty-state" style={{padding:"3rem"}}>
                  <svg width="44" height="44" viewBox="0 0 48 48" fill="none" style={{opacity:.2,marginBottom:".75rem"}}>
                    <rect x="8" y="28" width="8" height="12" fill="#9a9790"/>
                    <rect x="20" y="18" width="8" height="22" fill="#9a9790"/>
                    <rect x="32" y="8" width="8" height="32" fill="#9a9790"/>
                  </svg>
                  <p>{loading?"Running assessment…":"Fill in the form and click Run Assessment."}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
