import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../api/axios";

export default function Home() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    API.get("/properties").then((res) => setCount(res.data.count)).catch(() => {});
  }, []);

  return (
    <div style={styles.page}>

      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.badge}>🇲🇦 Morocco's Student Housing Platform</div>
          <h1 style={styles.heroTitle}>
            Find Your Perfect<br />
            <span style={styles.heroAccent}>Student Home</span>
          </h1>
          <p style={styles.heroSub}>
            Browse verified rooms and apartments near your university.
            Safe, affordable, and easy to book.
          </p>
          <div style={styles.heroButtons}>
            <Link to="/properties" style={styles.btnPrimary}>
              Browse {count > 0 ? `${count} Properties` : "Properties"} →
            </Link>
            <Link to="/map" style={styles.btnOutline}>
              🗺️ View on Map
            </Link>
          </div>
          <div style={styles.heroStats}>
            <div style={styles.stat}>
              <span style={styles.statNum}>{count}+</span>
              <span style={styles.statLabel}>Listings</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.stat}>
              <span style={styles.statNum}>Free</span>
              <span style={styles.statLabel}>To Browse</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.stat}>
              <span style={styles.statNum}>100%</span>
              <span style={styles.statLabel}>Secure</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={styles.features}>
        <h2 style={styles.sectionTitle}>Why StudentHousing?</h2>
        <p style={styles.sectionSub}>Everything you need to find a home near campus</p>
        <div style={styles.featureGrid}>
          {[
            { icon: "🔍", title: "Smart Search", desc: "Filter by city, price range, and distance from your university." },
            { icon: "🗺️", title: "Interactive Map", desc: "See all properties pinned on a real map. Click to view details." },
            { icon: "✅", title: "Verified Listings", desc: "Every property is reviewed before going live on the platform." },
            { icon: "📅", title: "Easy Booking", desc: "Request a visit in seconds. Get a response from the owner directly." },
            { icon: "🔒", title: "Secure & Safe", desc: "JWT authentication and encrypted data keep your account safe." },
            { icon: "🏠", title: "List Your Property", desc: "Owners can list rooms and apartments and manage bookings easily." },
          ].map((f, i) => (
            <div key={i} style={styles.featureCard} className="card-hover">
              <span style={styles.featureIcon}>{f.icon}</span>
              <h3 style={styles.featureTitle}>{f.title}</h3>
              <p style={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={styles.cta}>
        <h2 style={styles.ctaTitle}>Ready to find your home?</h2>
        <p style={styles.ctaSub}>Join students across Morocco finding housing the smart way.</p>
        <div style={styles.ctaButtons}>
          <Link to="/register" style={styles.btnPrimary}>Create Free Account</Link>
          <Link to="/properties" style={styles.btnOutlineLight}>Browse Listings</Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>© 2026 StudentHousing Morocco · Built with ❤️</p>
      </footer>
    </div>
  );
}

const styles = {
  page: { fontFamily: "'Inter', sans-serif" },

  // Hero
  hero: {
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)",
    minHeight: "92vh", display: "flex", alignItems: "center", justifyContent: "center",
    padding: "4rem 2rem", textAlign: "center",
  },
  heroContent: { maxWidth: "700px" },
  badge: {
    display: "inline-block", background: "rgba(226,91,37,0.15)",
    color: "#e25b25", padding: "0.4rem 1rem", borderRadius: "20px",
    fontSize: "0.85rem", fontWeight: "600", marginBottom: "1.5rem",
    border: "1px solid rgba(226,91,37,0.3)",
  },
  heroTitle: { fontSize: "3.5rem", fontWeight: "800", color: "white", lineHeight: "1.15", marginBottom: "1.25rem", letterSpacing: "-1px" },
  heroAccent: { color: "#e25b25" },
  heroSub: { fontSize: "1.15rem", color: "#94a3b8", marginBottom: "2rem", lineHeight: "1.7" },
  heroButtons: { display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "3rem" },
  btnPrimary: {
    background: "#e25b25", color: "white", padding: "0.85rem 2rem",
    borderRadius: "8px", fontWeight: "700", fontSize: "1rem",
    textDecoration: "none", transition: "transform 0.2s",
  },
  btnOutline: {
    background: "rgba(255,255,255,0.08)", color: "white",
    padding: "0.85rem 2rem", borderRadius: "8px", fontWeight: "600",
    fontSize: "1rem", textDecoration: "none",
    border: "1px solid rgba(255,255,255,0.15)",
  },
  heroStats: { display: "flex", justifyContent: "center", alignItems: "center", gap: "2rem" },
  stat: { display: "flex", flexDirection: "column", alignItems: "center" },
  statNum: { color: "white", fontSize: "1.5rem", fontWeight: "700" },
  statLabel: { color: "#64748b", fontSize: "0.8rem", marginTop: "2px" },
  statDivider: { width: "1px", height: "40px", background: "#1e293b" },

  // Features
  features: { padding: "6rem 2rem", background: "#f8f9fa", textAlign: "center" },
  sectionTitle: { fontSize: "2rem", fontWeight: "700", color: "#0f172a", marginBottom: "0.75rem" },
  sectionSub: { color: "#64748b", fontSize: "1rem", marginBottom: "3rem" },
  featureGrid: {
    display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "1.5rem", maxWidth: "1000px", margin: "0 auto",
  },
  featureCard: {
    background: "white", padding: "2rem", borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)", textAlign: "left",
  },
  featureIcon: { fontSize: "2rem", marginBottom: "1rem", display: "block" },
  featureTitle: { fontSize: "1rem", fontWeight: "700", color: "#0f172a", marginBottom: "0.5rem" },
  featureDesc: { fontSize: "0.9rem", color: "#64748b", lineHeight: "1.6" },

  // CTA
  cta: {
    background: "linear-gradient(135deg, #e25b25, #c0440f)",
    padding: "6rem 2rem", textAlign: "center",
  },
  ctaTitle: { fontSize: "2.2rem", fontWeight: "800", color: "white", marginBottom: "1rem" },
  ctaSub: { color: "rgba(255,255,255,0.85)", fontSize: "1.05rem", marginBottom: "2.5rem" },
  ctaButtons: { display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" },
  btnOutlineLight: {
    background: "transparent", color: "white",
    padding: "0.85rem 2rem", borderRadius: "8px", fontWeight: "600",
    fontSize: "1rem", textDecoration: "none",
    border: "2px solid rgba(255,255,255,0.5)",
  },

  // Footer
  footer: {
    background: "#0f172a", color: "#475569",
    padding: "2rem", textAlign: "center", fontSize: "0.85rem",
  },
};