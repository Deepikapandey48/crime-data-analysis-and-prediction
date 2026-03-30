import { useNavigate } from "react-router-dom";

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="footer">
      <div>
        <div className="footer-brand">SafeMetrics — Crime Data Analysis & GBV Prediction</div>
        <div>© 2024 Final Year Project. Academic use only.</div>
      </div>
      <div className="footer-links">
        <span className="footer-link" onClick={()=>navigate("/")}>Home</span>
        <span className="footer-link" onClick={()=>navigate("/dashboard")}>Dashboard</span>
        <span className="footer-link" onClick={()=>navigate("/prediction")}>GBV Tool</span>
        <span className="footer-link" onClick={()=>navigate("/contact")}>Contact</span>
      </div>
    </footer>
  );
}
