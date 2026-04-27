import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/"); setMenuOpen(false); };
  const close = () => setMenuOpen(false);
  const isActive = (p) => location.pathname === p;

  return (
    <>
      <nav style={styles.nav}>
        <Link to="/" style={styles.logo} onClick={close}>
          <span>🏠</span>
          <span style={styles.logoText}>StudentHousing</span>
        </Link>

        {/* Hamburger — mobile only */}
        <button
          className="nav-hamburger"
          style={styles.hamburger}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span style={{ ...styles.bar, transform: menuOpen ? "rotate(45deg) translate(5px,5px)" : "none" }} />
          <span style={{ ...styles.bar, opacity: menuOpen ? 0 : 1 }} />
          <span style={{ ...styles.bar, transform: menuOpen ? "rotate(-45deg) translate(5px,-5px)" : "none" }} />
        </button>

        {/* Desktop links */}
        <div className="nav-links-desktop" style={styles.desktopLinks}>
          <NavLinks user={user} isActive={isActive} handleLogout={handleLogout} close={close} />
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <>
          <div style={styles.mobileMenu}>
            <NavLinks user={user} isActive={isActive} handleLogout={handleLogout} close={close} mobile />
          </div>
          <div style={styles.overlay} onClick={close} />
        </>
      )}
    </>
  );
}

function NavLinks({ user, isActive, handleLogout, close, mobile }) {
  const s = mobile ? mobileStyles : desktopStyles;
  return (
    <div style={s.links}>
      <Link to="/properties" style={{ ...s.link, ...(isActive("/properties") ? s.active : {}) }} onClick={close}>Properties</Link>
      <Link to="/map" style={{ ...s.link, ...(isActive("/map") ? s.active : {}) }} onClick={close}>Map</Link>

      {user ? (
        <>
          <Link to="/dashboard" style={{ ...s.link, ...(isActive("/dashboard") ? s.active : {}) }} onClick={close}>Dashboard</Link>
          {user.role === "owner" && (
            <Link to="/add-property" style={s.addBtn} onClick={close}>+ Add Property</Link>
          )}
          {mobile ? (
            <div style={mobileStyles.userRow}>
              <span style={mobileStyles.avatar}>{user.name[0].toUpperCase()}</span>
              <span style={mobileStyles.userName}>{user.name}</span>
              <button onClick={handleLogout} style={mobileStyles.logoutBtn}>Logout</button>
            </div>
          ) : (
            <div style={desktopStyles.userRow}>
              <span style={desktopStyles.avatar}>{user.name[0].toUpperCase()}</span>
              <span style={desktopStyles.userName}>{user.name.split(" ")[0]}</span>
              <button onClick={handleLogout} style={desktopStyles.logoutBtn}>Logout</button>
            </div>
          )}
        </>
      ) : (
        <>
          <Link to="/login" style={s.link} onClick={close}>Login</Link>
          <Link to="/register" style={s.registerBtn} onClick={close}>Get Started</Link>
        </>
      )}
    </div>
  );
}

const styles = {
  nav: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "0 1.25rem", height: "60px", background: "#0f172a",
    position: "sticky", top: 0, zIndex: 1000,
    boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
  },
  logo: { display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" },
  logoText: { color: "white", fontSize: "1.1rem", fontWeight: "700" },
  hamburger: {
    display: "flex", flexDirection: "column", gap: "5px",
    background: "transparent", border: "none", cursor: "pointer", padding: "6px",
  },
  bar: { display: "block", width: "22px", height: "2px", background: "white", borderRadius: "2px", transition: "all 0.2s" },
  desktopLinks: { display: "flex", alignItems: "center" },
  mobileMenu: {
    position: "fixed", top: "60px", left: 0, right: 0,
    background: "#0f172a", zIndex: 999,
    borderTop: "1px solid #1e293b",
    padding: "1rem 1.25rem 1.5rem",
  },
  overlay: { position: "fixed", inset: 0, zIndex: 998 },
};

const desktopStyles = {
  links: { display: "flex", alignItems: "center", gap: "0.25rem" },
  link: { color: "#94a3b8", textDecoration: "none", fontSize: "0.9rem", fontWeight: "500", padding: "0.4rem 0.75rem", borderRadius: "6px" },
  active: { color: "white", background: "rgba(255,255,255,0.1)" },
  addBtn: { color: "white", textDecoration: "none", fontSize: "0.85rem", fontWeight: "600", padding: "0.4rem 0.9rem", borderRadius: "6px", background: "#e25b25", marginLeft: "0.5rem" },
  userRow: { display: "flex", alignItems: "center", gap: "0.5rem", marginLeft: "0.75rem" },
  avatar: { width: "30px", height: "30px", borderRadius: "50%", background: "#e25b25", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: "700" },
  userName: { color: "#cbd5e1", fontSize: "0.85rem" },
  logoutBtn: { background: "transparent", border: "1px solid #334155", color: "#94a3b8", padding: "0.3rem 0.7rem", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem" },
  registerBtn: { color: "white", textDecoration: "none", fontSize: "0.9rem", fontWeight: "600", padding: "0.4rem 1rem", borderRadius: "6px", background: "#e25b25", marginLeft: "0.5rem" },
};

const mobileStyles = {
  links: { display: "flex", flexDirection: "column", gap: "0.25rem" },
  link: { color: "#94a3b8", textDecoration: "none", fontSize: "1rem", fontWeight: "500", padding: "0.75rem 1rem", borderRadius: "8px", display: "block" },
  active: { color: "white", background: "rgba(255,255,255,0.1)" },
  addBtn: { color: "white", textDecoration: "none", fontSize: "0.95rem", fontWeight: "600", padding: "0.75rem 1rem", borderRadius: "8px", background: "#e25b25", display: "block", marginTop: "0.25rem" },
  userRow: { display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", marginTop: "0.5rem", borderTop: "1px solid #1e293b" },
  avatar: { width: "34px", height: "34px", borderRadius: "50%", background: "#e25b25", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem", fontWeight: "700", flexShrink: 0 },
  userName: { color: "#cbd5e1", fontSize: "0.9rem", flex: 1 },
  logoutBtn: { background: "transparent", border: "1px solid #334155", color: "#94a3b8", padding: "0.4rem 0.75rem", borderRadius: "6px", cursor: "pointer", fontSize: "0.85rem" },
  registerBtn: { color: "white", textDecoration: "none", fontSize: "0.95rem", fontWeight: "600", padding: "0.75rem 1rem", borderRadius: "8px", background: "#e25b25", display: "block", marginTop: "0.25rem" },
};