import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const result = await register(form);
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
          <h2 style={styles.leftTitle}>Join thousands of students finding homes near campus</h2>
          <ul style={styles.features}>
            {[
              "Browse verified listings for free",
              "Book visits directly with owners",
              "See properties on an interactive map",
              "List your property and get bookings",
            ].map((f) => (
              <li key={f} style={styles.feature}>✅ {f}</li>
            ))}
          </ul>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.title}>Create account</h2>
          <p style={styles.subtitle}>Start finding your perfect home today</p>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text" name="name"
                value={form.name} onChange={handleChange}
                style={styles.input} placeholder="Your full name" required
              />
            </div>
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
                style={styles.input} placeholder="Min 6 characters" required
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>I am a</label>
              <div style={styles.roleRow}>
                {["student", "owner"].map((r) => (
                  <div
                    key={r}
                    onClick={() => setForm({ ...form, role: r })}
                    style={{
                      ...styles.roleCard,
                      ...(form.role === r ? styles.roleCardActive : {}),
                    }}
                  >
                    <span style={styles.roleIcon}>{r === "student" ? "🎓" : "🏠"}</span>
                    <span style={styles.roleLabel}>{r === "student" ? "Student" : "Owner"}</span>
                    <span style={styles.roleDesc}>{r === "student" ? "Looking for housing" : "Listing my property"}</span>
                  </div>
                ))}
              </div>
            </div>
            <button type="submit" style={styles.btn} disabled={loading}>
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          <p style={styles.footer}>
            Already have an account?{" "}
            <Link to="/login" style={styles.link}>Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: "flex", minHeight: "100vh", fontFamily: "'Inter', sans-serif" },
  left: { flex: 1, background: "linear-gradient(135deg, #0f172a, #1e293b)", display: "flex", alignItems: "center", justifyContent: "center", padding: "3rem" },
  leftContent: { maxWidth: "380px" },
  logo: { color: "white", fontSize: "1.3rem", fontWeight: "700", marginBottom: "2rem" },
  leftTitle: { color: "white", fontSize: "1.8rem", fontWeight: "700", lineHeight: "1.4", marginBottom: "2rem" },
  features: { listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem" },
  feature: { color: "#94a3b8", fontSize: "0.95rem" },
  right: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: "#f8f9fa", overflowY: "auto" },
  card: { background: "white", padding: "2.5rem", borderRadius: "16px", boxShadow: "0 4px 24px rgba(0,0,0,0.08)", width: "100%", maxWidth: "440px" },
  title: { fontSize: "1.75rem", fontWeight: "700", color: "#0f172a", marginBottom: "0.25rem" },
  subtitle: { color: "#64748b", marginBottom: "1.75rem", fontSize: "0.95rem" },
  error: { background: "#fef2f2", color: "#dc2626", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1.25rem", fontSize: "0.875rem", border: "1px solid #fee2e2" },
  field: { marginBottom: "1.25rem" },
  label: { display: "block", marginBottom: "0.4rem", fontSize: "0.875rem", color: "#374151", fontWeight: "500" },
  input: { width: "100%", padding: "0.75rem 1rem", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.95rem", outline: "none", boxSizing: "border-box" },
  roleRow: { display: "flex", gap: "0.75rem" },
  roleCard: { flex: 1, border: "2px solid #e2e8f0", borderRadius: "10px", padding: "1rem", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.25rem", transition: "border-color 0.2s" },
  roleCardActive: { border: "2px solid #e25b25", background: "#fff7f4" },
  roleIcon: { fontSize: "1.5rem" },
  roleLabel: { fontWeight: "600", fontSize: "0.9rem", color: "#0f172a" },
  roleDesc: { fontSize: "0.75rem", color: "#64748b", textAlign: "center" },
  btn: { width: "100%", padding: "0.85rem", background: "#e25b25", color: "white", border: "none", borderRadius: "8px", fontSize: "1rem", fontWeight: "600", cursor: "pointer", marginTop: "0.5rem" },
  footer: { textAlign: "center", marginTop: "1.5rem", color: "#64748b", fontSize: "0.875rem" },
  link: { color: "#e25b25", fontWeight: "600", textDecoration: "none" },
};