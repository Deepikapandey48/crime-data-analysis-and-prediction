import { useState } from "react";

export default function Contact() {
  const [form, setForm] = useState({ name:"", email:"", subject:"", message:"" });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = e => setForm(p=>({...p,[e.target.name]:e.target.value}));

  function submit(e) {
    e.preventDefault(); setBusy(true);
    setTimeout(()=>{ setSent(true); setBusy(false); setForm({name:"",email:"",subject:"",message:""}); }, 900);
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <h1>Contact Us</h1>
          <p>Questions about the project or the data? Get in touch.</p>
        </div>
      </div>

      <div className="container">
        <div className="contact-grid">
          {/* Left info */}
          <div className="contact-info">
            <h3>About this project</h3>
            <p>SafeMetrics is a final year academic project focused on crime data analysis and gender-based violence risk prediction using machine learning. This platform is for educational and research purposes only.</p>
            <p>If you have questions about the methodology, dataset, or technical implementation, feel free to reach out using the contact form.</p>

            <div className="contact-items">
              {[
                { icon:"🏫", label:"Institution",  val:"[ Your University Name ]" },
                { icon:"👤", label:"Author",        val:"[ Your Name ]"            },
                { icon:"📧", label:"Email",         val:"your.email@university.edu"},
                { icon:"📍", label:"Location",      val:"Kathmandu, Nepal"         },
                { icon:"📅", label:"Academic Year", val:"2024 / 2025"              },
              ].map(({icon,label,val})=>(
                <div key={label} className="contact-item">
                  <div className="contact-item-icon">{icon}</div>
                  <div>
                    <div className="contact-item-label">{label}</div>
                    <div className="contact-item-val">{val}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Disclaimer */}
            <div style={{marginTop:"1.75rem",padding:"1rem",background:"var(--mid-bg)",border:"1px solid #f0d095",borderLeft:"3px solid var(--mid)"}}>
              <div style={{fontSize:11,fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:"var(--mid)",marginBottom:4}}>Disclaimer</div>
              <p style={{fontSize:12.5,color:"var(--text)",lineHeight:1.6}}>This tool is for academic research only. It is not a substitute for professional social work assessment, legal advice, or crisis intervention. If you or someone you know is in danger, please contact emergency services immediately.</p>
            </div>
          </div>

          {/* Right form */}
          <div>
            <div className="card">
              <div className="card-head"><span className="card-num">01</span><span className="card-title">Send a message</span></div>
              <div className="card-body">
                {sent ? (
                  <div className="success-bar" style={{marginBottom:0}}>
                    ✓ Message sent! We'll get back to you soon.
                  </div>
                ) : (
                  <form onSubmit={submit}>
                    <div className="field"><label>Your name</label><input type="text" name="name" value={form.name} onChange={set} placeholder="Jane Smith" required/></div>
                    <div className="field"><label>Email address</label><input type="email" name="email" value={form.email} onChange={set} placeholder="you@example.com" required/></div>
                    <div className="field"><label>Subject</label>
                      <select name="subject" value={form.subject} onChange={set} required>
                        <option value="">Select a subject…</option>
                        <option value="methodology">Methodology question</option>
                        <option value="dataset">Dataset inquiry</option>
                        <option value="technical">Technical issue</option>
                        <option value="collaboration">Collaboration</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="field"><label>Message</label><textarea name="message" value={form.message} onChange={set} placeholder="Your message…" required/></div>
                    <button className="btn btn-primary" style={{width:"100%",marginTop:".5rem"}} type="submit" disabled={busy}>
                      {busy?"Sending…":"Send message →"}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Emergency box */}
            <div style={{marginTop:"1rem",padding:"1rem",background:"var(--high-bg)",border:"1px solid #f0b4be",borderLeft:"3px solid var(--high)"}}>
              <div style={{fontSize:11,fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:"var(--high)",marginBottom:4}}>Emergency Resources</div>
              <p style={{fontSize:12.5,color:"var(--text)",lineHeight:1.7}}>
                Nepal Police: <strong>100</strong><br/>
                Women's Cell (Nepal Police): <strong>01-4412798</strong><br/>
                WOREC Nepal: <strong>01-4270475</strong><br/>
                Saathi: <strong>01-4247279</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
