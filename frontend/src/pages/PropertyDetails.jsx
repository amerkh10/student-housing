import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

// Fix marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({ visitDate: "", message: "" });
  const [bookingStatus, setBookingStatus] = useState("");
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await API.get(`/properties/${id}`);
        setProperty(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    try {
      await API.post("/bookings", {
        propertyId: id,
        visitDate: booking.visitDate,
        message: booking.message,
      });
      setBookingStatus("success");
    } catch (err) {
      setBookingStatus(err.response?.data?.message || "Booking failed");
    }
  };

  if (loading) return <p style={styles.msg}>Loading...</p>;
  if (!property) return <p style={styles.msg}>Property not found.</p>;

  const hasImages = property.images && property.images.length > 0;
  const hasLocation = property.location?.lat && property.location?.lng;

  return (
    <div style={styles.container}>

      {/* Image Gallery */}
      {hasImages ? (
        <div style={styles.gallery}>
          <img src={property.images[activeImg]} alt={property.title} style={styles.mainImg} />
          {property.images.length > 1 && (
            <div style={styles.thumbs}>
              {property.images.map((img, i) => (
                <img key={i} src={img} alt={`view ${i + 1}`}
                  style={{ ...styles.thumb, border: i === activeImg ? "2px solid #e25b25" : "2px solid transparent" }}
                  onClick={() => setActiveImg(i)}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={styles.imgPlaceholder}>🏠</div>
      )}

      <div style={styles.content}>
        {/* Left — Info + Map */}
        <div style={styles.main}>
          <h1 style={styles.title}>{property.title}</h1>
          <p style={styles.city}>📍 {property.city}</p>
          <p style={styles.price}>{property.price} MAD / month</p>
          <p style={styles.description}>{property.description}</p>

          <div style={styles.meta}>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Listed by</span>
              <span style={styles.metaValue}>{property.owner?.name}</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Status</span>
              <span style={{ ...styles.metaValue, color: property.available ? "#16a34a" : "#dc2626" }}>
                {property.available ? "✅ Available" : "❌ Taken"}
              </span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Verified</span>
              <span style={styles.metaValue}>{property.verified ? "✅ Yes" : "❌ No"}</span>
            </div>
          </div>

          {/* Exact Location Map */}
          {hasLocation && (
            <div style={styles.mapSection}>
              <h3 style={styles.mapTitle}>📍 Exact Location</h3>
              <div style={styles.mapWrap}>
                <MapContainer
                  center={[property.location.lat, property.location.lng]}
                  zoom={15}
                  style={styles.map}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap'
                  />
                  <Marker position={[property.location.lat, property.location.lng]} />
                </MapContainer>
              </div>
              <p style={styles.coordsText}>
                🌐 {Number(property.location.lat).toFixed(5)}, {Number(property.location.lng).toFixed(5)}
              </p>
            </div>
          )}
        </div>

        {/* Right — Booking Form */}
        <div style={styles.bookingCard}>
          <h3 style={styles.bookingTitle}>Request a Visit</h3>
          {bookingStatus === "success" ? (
            <div style={styles.success}>
              ✅ Booking request sent! The owner will contact you soon.
            </div>
          ) : (
            <form onSubmit={handleBooking}>
              {bookingStatus && <div style={styles.errorBox}>{bookingStatus}</div>}
              <div style={styles.field}>
                <label style={styles.label}>Preferred Visit Date</label>
                <input type="date" value={booking.visitDate}
                  onChange={(e) => setBooking({ ...booking, visitDate: e.target.value })}
                  style={styles.input} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Message (optional)</label>
                <textarea value={booking.message}
                  onChange={(e) => setBooking({ ...booking, message: e.target.value })}
                  style={{ ...styles.input, height: "80px", resize: "vertical" }}
                  placeholder="Any questions for the owner?" />
              </div>
              <button type="submit" style={styles.btn}>
                {user ? "Send Request" : "Login to Book"}
              </button>
              {!user && (
                <p style={styles.loginHint}>
                  <a href="/login" style={{ color: "#e25b25" }}>Login</a> to book a visit
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: "1100px", margin: "0 auto", padding: "2rem", fontFamily: "'Inter', sans-serif" },
  gallery: { marginBottom: "2rem" },
  mainImg: { width: "100%", height: "400px", objectFit: "cover", borderRadius: "12px" },
  thumbs: { display: "flex", gap: "0.5rem", marginTop: "0.75rem", flexWrap: "wrap" },
  thumb: { width: "80px", height: "60px", objectFit: "cover", borderRadius: "6px", cursor: "pointer" },
  imgPlaceholder: { background: "#f0f0f0", height: "300px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "6rem", borderRadius: "12px", marginBottom: "2rem" },
  content: { display: "grid", gridTemplateColumns: "1fr 350px", gap: "2rem" },
  main: {},
  title: { fontSize: "2rem", color: "#0f172a", margin: "0 0 0.5rem", fontWeight: "800" },
  city: { color: "#64748b", fontSize: "1rem", margin: "0 0 0.5rem" },
  price: { color: "#e25b25", fontSize: "1.5rem", fontWeight: "700", margin: "0 0 1rem" },
  description: { color: "#475569", lineHeight: "1.7", marginBottom: "1.5rem" },
  meta: { display: "flex", flexDirection: "column", gap: "0.75rem", background: "#f8f9fa", padding: "1.25rem", borderRadius: "10px", marginBottom: "1.5rem" },
  metaItem: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  metaLabel: { color: "#64748b", fontSize: "0.875rem" },
  metaValue: { color: "#0f172a", fontSize: "0.875rem", fontWeight: "600" },
  mapSection: { marginTop: "1.5rem" },
  mapTitle: { fontSize: "1rem", fontWeight: "700", color: "#0f172a", marginBottom: "0.75rem" },
  mapWrap: { borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0" },
  map: { height: "280px", width: "100%" },
  coordsText: { color: "#94a3b8", fontSize: "0.8rem", marginTop: "0.5rem", textAlign: "center" },
  bookingCard: { background: "white", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.5rem", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", height: "fit-content", position: "sticky", top: "80px" },
  bookingTitle: { margin: "0 0 1.2rem", color: "#0f172a", fontWeight: "700" },
  field: { marginBottom: "1rem" },
  label: { display: "block", marginBottom: "0.4rem", fontSize: "0.875rem", color: "#374151", fontWeight: "500" },
  input: { width: "100%", padding: "0.7rem", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.95rem", boxSizing: "border-box", fontFamily: "inherit" },
  btn: { width: "100%", padding: "0.85rem", background: "#e25b25", color: "white", border: "none", borderRadius: "8px", fontSize: "1rem", fontWeight: "700", cursor: "pointer" },
  success: { background: "#f0fdf4", color: "#16a34a", padding: "1rem", borderRadius: "8px", textAlign: "center", border: "1px solid #bbf7d0" },
  errorBox: { background: "#fef2f2", color: "#dc2626", padding: "0.75rem", borderRadius: "6px", marginBottom: "1rem", fontSize: "0.875rem" },
  loginHint: { textAlign: "center", marginTop: "0.75rem", color: "#64748b", fontSize: "0.85rem" },
  msg: { textAlign: "center", padding: "3rem", color: "#666" },
};