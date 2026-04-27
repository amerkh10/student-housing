import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const result = await login(form);
    if (result.success) {
      navigate("/properties");
    } else {
      setError(result.message);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.leftContent}>
          <div style={styles.logo}>🏠 StudentHousing</div>
          <h2 style={styles.leftTitle}>Find your perfect student home in Morocco</h2>
          <ul style={styles.features}>
            {["Verified listings", "Easy booking", "Interactive map", "Free to browse"].map((f) => (
              <li key={f} style={styles.feature}>✅ {f}</li>
            ))}
          </ul>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.title}>Welcome back</h2>
          <p style={styles.subtitle}>Login to your account</p>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <input
                type="email" name="email"
                value={form.email} onChange={handleChange}
                style={styles.input} placeholder="you@example.com" required
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input
                type="password" name="password"
                value={form.password} onChange={handleChange}
                style={styles.input} placeholder="••••••" required
              />
            </div>
            <button type="submit" style={styles.btn} disabled={loading}>
              {loading ? "Logging in..." : "Login →"}
            </button>
          </form>

          <p style={styles.footer}>
            Don't have an account?{" "}
            <Link to="/register" style={styles.link}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: "flex", minHeight: "100vh", fontFamily: "'Inter', sans-serif" },
  left: {
    flex: 1, background: "linear-gradient(135deg, #0f172a, #1e293b)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "3rem",
  },
  leftContent: { maxWidth: "380px" },
  logo: { color: "white", fontSize: "1.3rem", fontWeight: "700", marginBottom: "2rem" },
  leftTitle: { color: "white", fontSize: "1.8rem", fontWeight: "700", lineHeight: "1.4", marginBottom: "2rem" },
  features: { listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem" },
  feature: { color: "#94a3b8", fontSize: "0.95rem" },
  right: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: "#f8f9fa" },
  card: { background: "white", padding: "2.5rem", borderRadius: "16px", boxShadow: "0 4px 24px rgba(0,0,0,0.08)", width: "100%", maxWidth: "420px" },
  title: { fontSize: "1.75rem", fontWeight: "700", color: "#0f172a", marginBottom: "0.25rem" },
  subtitle: { color: "#64748b", marginBottom: "1.75rem", fontSize: "0.95rem" },
  error: { background: "#fef2f2", color: "#dc2626", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1.25rem", fontSize: "0.875rem", border: "1px solid #fee2e2" },
  field: { marginBottom: "1.25rem" },
  label: { display: "block", marginBottom: "0.4rem", fontSize: "0.875rem", color: "#374151", fontWeight: "500" },
  input: { width: "100%", padding: "0.75rem 1rem", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.95rem", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" },
  btn: { width: "100%", padding: "0.85rem", background: "#e25b25", color: "white", border: "none", borderRadius: "8px", fontSize: "1rem", fontWeight: "600", cursor: "pointer", marginTop: "0.5rem" },
  footer: { textAlign: "center", marginTop: "1.5rem", color: "#64748b", fontSize: "0.875rem" },
  link: { color: "#e25b25", fontWeight: "600", textDecoration: "none" },
};