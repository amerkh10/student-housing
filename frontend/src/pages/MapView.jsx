import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import API from "../api/axios";

// Fix default marker icon broken in Vite/Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function MapView() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await API.get("/properties");
        setProperties(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  if (loading) return <p style={styles.msg}>Loading map...</p>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Property Map</h1>
      <p style={styles.subtitle}>{properties.length} properties found</p>

      <MapContainer
        center={[31.7917, -7.0926]} // Center of Morocco
        zoom={6}
        style={styles.map}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {properties.map((p) =>
          p.location?.lat && p.location?.lng ? (
            <Marker
              key={p._id}
              position={[p.location.lat, p.location.lng]}
            >
              <Popup>
                <div style={styles.popup}>
                  <strong>{p.title}</strong>
                  <p style={styles.popupCity}>📍 {p.city}</p>
                  <p style={styles.popupPrice}>{p.price} MAD / month</p>
                  <button
                    onClick={() => navigate(`/properties/${p._id}`)}
                    style={styles.popupBtn}
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          ) : null
        )}
      </MapContainer>
    </div>
  );
}

const styles = {
  container: { padding: "2rem", maxWidth: "1200px", margin: "0 auto", fontFamily: "sans-serif" },
  title: { fontSize: "2rem", color: "#1a1a2e", margin: "0 0 0.25rem" },
  subtitle: { color: "#888", marginBottom: "1.5rem" },
  map: { height: "600px", width: "100%", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" },
  popup: { minWidth: "150px" },
  popupCity: { color: "#666", fontSize: "0.85rem", margin: "4px 0" },
  popupPrice: { color: "#e25b25", fontWeight: "bold", margin: "4px 0" },
  popupBtn: { background: "#1a1a2e", color: "white", border: "none", padding: "0.4rem 0.8rem", borderRadius: "6px", cursor: "pointer", width: "100%", marginTop: "6px" },
  msg: { textAlign: "center", padding: "3rem", color: "#666" },
};