import { useState, useEffect } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user.role === "student") {
          const res = await API.get("/bookings/my");
          setBookings(res.data.data);
        } else {
          const [propsRes, bookingsRes] = await Promise.all([
            API.get("/properties"),
            API.get("/bookings/property-bookings"),
          ]);
          setProperties(propsRes.data.data.filter(
            (p) => p.owner._id === user.id
          ));
          setBookings(bookingsRes.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) return <p style={styles.msg}>Loading...</p>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>
        {user.role === "owner" ? "Owner Dashboard" : "My Bookings"}
      </h1>
      <p style={styles.subtitle}>Welcome back, {user.name}</p>

      {/* Owner — My Properties */}
      {user.role === "owner" && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>My Properties ({properties.length})</h2>
          {properties.length === 0 ? (
            <p style={styles.empty}>No properties listed yet.</p>
          ) : (
            <div style={styles.grid}>
              {properties.map((p) => (
                <div key={p._id} style={styles.card}>
                  <h3 style={styles.cardTitle}>{p.title}</h3>
                  <p style={styles.cardInfo}>📍 {p.city}</p>
                  <p style={styles.cardInfo}>💰 {p.price} MAD</p>
                  <p style={styles.cardInfo}>
                    Status: {p.available ? "✅ Available" : "❌ Taken"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bookings */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>
          {user.role === "owner" ? "Booking Requests" : "My Bookings"} ({bookings.length})
        </h2>
        {bookings.length === 0 ? (
          <p style={styles.empty}>No bookings yet.</p>
        ) : (
          <div style={styles.bookingList}>
            {bookings.map((b) => (
              <div key={b._id} style={styles.bookingCard}>
                <div style={styles.bookingInfo}>
                  <h3 style={styles.cardTitle}>{b.property?.title}</h3>
                  <p style={styles.cardInfo}>📍 {b.property?.city}</p>
                  {user.role === "owner" && (
                    <p style={styles.cardInfo}>👤 Student: {b.student?.name} ({b.student?.email})</p>
                  )}
                  <p style={styles.cardInfo}>
                    📅 Visit: {new Date(b.visitDate).toLocaleDateString()}
                  </p>
                  {b.message && (
                    <p style={styles.cardInfo}>💬 {b.message}</p>
                  )}
                </div>
                <div>
                  <span style={{
                    ...styles.badge,
                    background: b.status === "approved" ? "#e8f5e9" :
                      b.status === "rejected" ? "#fee" :
                      b.status === "cancelled" ? "#f5f5f5" : "#fff8e1",
                    color: b.status === "approved" ? "#2e7d32" :
                      b.status === "rejected" ? "#c00" :
                      b.status === "cancelled" ? "#999" : "#f57f17",
                  }}>
                    {b.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: "1100px", margin: "0 auto", padding: "2rem", fontFamily: "sans-serif" },
  title: { fontSize: "2rem", color: "#1a1a2e", margin: "0 0 0.25rem" },
  subtitle: { color: "#888", marginBottom: "2rem" },
  section: { marginBottom: "3rem" },
  sectionTitle: { fontSize: "1.3rem", color: "#1a1a2e", marginBottom: "1rem", borderBottom: "2px solid #f0f0f0", paddingBottom: "0.5rem" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "1rem" },
  card: { background: "white", padding: "1.2rem", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" },
  cardTitle: { fontSize: "1rem", fontWeight: "bold", color: "#1a1a2e", margin: "0 0 0.5rem" },
  cardInfo: { color: "#666", fontSize: "0.9rem", margin: "0.2rem 0" },
  bookingList: { display: "flex", flexDirection: "column", gap: "1rem" },
  bookingCard: { background: "white", padding: "1.2rem", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  bookingInfo: { flex: 1 },
  badge: { padding: "0.4rem 0.8rem", borderRadius: "20px", fontSize: "0.8rem", fontWeight: "bold" },
  empty: { color: "#999", fontStyle: "italic" },
  msg: { textAlign: "center", padding: "3rem", color: "#666" },
};