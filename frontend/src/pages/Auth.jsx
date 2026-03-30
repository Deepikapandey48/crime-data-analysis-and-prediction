import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API = "http://localhost:5000";

const Logo = () => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
    <rect x="2"  y="2"  width="9" height="9" stroke="white" strokeWidth="1.4"/>
    <rect x="13" y="2"  width="9" height="9" stroke="white" strokeWidth="1.4"/>
    <rect x="2"  y="13" width="9" height="9" stroke="white" strokeWidth="1.4"/>
    <rect x="13" y="13" width="9" height="9" stroke="white" strokeWidth="1.4"/>
  </svg>
);

export function Login() {
  const [form, setForm] = useState({ email:"", password:"" });
  const [err,  setErr]  = useState("");
  const [busy, setBusy] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const set = e => setForm(p=>({...p,[e.target.name]:e.target.value}));

  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const r = await fetch(`${API}/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      const d = await r.json();
      if (!r.ok) { setErr(d.error||"Login failed."); return; }
      localStorage.setItem("token", d.token);
      login(d.user);
      navigate("/dashboard");
    } catch { setErr("Cannot reach server. Make sure Flask is running on port 5000."); }
    finally  { setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-panel">
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:"auto"}}>
          <div style={{width:30,height:30,background:"rgba(255,255,255,.12)",border:"1px solid rgba(255,255,255,.25)",display:"flex",alignItems:"center",justifyContent:"center"}}><Logo/></div>
          <span style={{color:"rgba(255,255,255,.85)",fontSize:14,fontWeight:600}}>SafeMetrics</span>
        </div>
        <div className="auth-panel-body">
          <h2>Crime analysis<br/>for researchers.</h2>
          <p>Access crime data dashboards, visual analytics, and the GBV risk prediction tool — all in one platform.</p>
          <div className="auth-stats">
            <div className="auth-stat"><span className="auth-stat-n">6</span><span className="auth-stat-l">Pages</span></div>
            <div className="auth-stat-div"/>
            <div className="auth-stat"><span className="auth-stat-n">ML</span><span className="auth-stat-l">Powered</span></div>
            <div className="auth-stat-div"/>
            <div className="auth-stat"><span className="auth-stat-n">RF</span><span className="auth-stat-l">Model</span></div>
          </div>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card">
          <h2>Sign in</h2>
          <p>Access the platform</p>
          {err && <div className="error-bar">{err}</div>}
          <form onSubmit={submit}>
            <div className="field"><label>Email</label><input type="email" name="email" value={form.email} onChange={set} placeholder="you@example.com" required autoFocus/></div>
            <div className="field"><label>Password</label><input type="password" name="password" value={form.password} onChange={set} placeholder="••••••••" required/></div>
            <button className="btn-auth" type="submit" disabled={busy}>{busy?"Signing in…":"Sign in →"}</button>
          </form>
          <div className="auth-switch">No account? <a onClick={()=>navigate("/register")}>Register here</a></div>
        </div>
      </div>
    </div>
  );
}

export function Register() {
  const [form, setForm] = useState({name:"",email:"",password:"",confirm:"",role:"researcher",organisation:""});
  const [err,  setErr]  = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();
  const set = e => setForm(p=>({...p,[e.target.name]:e.target.value}));

  async function submit(e) {
    e.preventDefault(); setErr("");
    if (form.password !== form.confirm) { setErr("Passwords do not match."); return; }
    if (form.password.length < 6)       { setErr("Password must be at least 6 characters."); return; }
    setBusy(true);
    try {
      const r = await fetch(`${API}/register`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:form.name,email:form.email,password:form.password,role:form.role,organisation:form.organisation})});
      const d = await r.json();
      if (!r.ok) { setErr(d.error||"Registration failed."); return; }
      localStorage.setItem("token", d.token);
      login(d.user);
      navigate("/dashboard");
    } catch { setErr("Cannot reach server. Make sure Flask is running on port 5000."); }
    finally  { setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-panel">
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:"auto"}}>
          <div style={{width:30,height:30,background:"rgba(255,255,255,.12)",border:"1px solid rgba(255,255,255,.25)",display:"flex",alignItems:"center",justifyContent:"center"}}><Logo/></div>
          <span style={{color:"rgba(255,255,255,.85)",fontSize:14,fontWeight:600}}>SafeMetrics</span>
        </div>
        <div className="auth-panel-body">
          <h2>Join the<br/>platform.</h2>
          <p>Create your account to access crime dashboards, visual analytics, and the GBV risk prediction tool.</p>
          <div className="auth-steps">
            {["Create your account","Explore crime data dashboard","Run GBV risk assessments"].map((t,i)=>(
              <div key={i} className="auth-step">
                <span className="auth-step-n">0{i+1}</span>
                <span className="auth-step-t">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card wide">
          <h2>Create account</h2>
          <p>All fields required unless marked optional</p>
          {err && <div className="error-bar">{err}</div>}
          <form onSubmit={submit}>
            <div className="auth-form-row">
              <div className="field"><label>Full name</label><input type="text" name="name" value={form.name} onChange={set} placeholder="Jane Smith" required/></div>
              <div className="field"><label>Organisation <span className="optional">(optional)</span></label><input type="text" name="organisation" value={form.organisation} onChange={set} placeholder="University / NGO"/></div>
            </div>
            <div className="field"><label>Email</label><input type="email" name="email" value={form.email} onChange={set} placeholder="you@example.com" required/></div>
            <div className="field"><label>Role</label>
              <select name="role" value={form.role} onChange={set}>
                <option value="researcher">Researcher</option>
                <option value="caseworker">Caseworker</option>
                <option value="supervisor">Supervisor</option>
                <option value="student">Student</option>
              </select>
            </div>
            <div className="auth-form-row">
              <div className="field"><label>Password</label><input type="password" name="password" value={form.password} onChange={set} placeholder="Min. 6 characters" required/></div>
              <div className="field"><label>Confirm password</label><input type="password" name="confirm" value={form.confirm} onChange={set} placeholder="Repeat password" required/></div>
            </div>
            <button className="btn-auth" type="submit" disabled={busy}>{busy?"Creating…":"Create account →"}</button>
          </form>
          <div className="auth-switch">Already have an account? <a onClick={()=>navigate("/login")}>Sign in</a></div>
        </div>
      </div>
    </div>
  );
}
