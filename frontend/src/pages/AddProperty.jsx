import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import API from "../api/axios";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const MOROCCO_CITIES = [
  "Agadir", "Al Hoceima", "Asilah", "Azrou", "Béni Mellal", "Berkane",
  "Berrechid", "Casablanca", "Chefchaouen", "Dakhla", "El Jadida",
  "El Kelaa des Sraghna", "Errachidia", "Essaouira", "Fès", "Fnideq",
  "Guelmim", "Ifrane", "Kénitra", "Khémisset", "Khouribga", "Laâyoune",
  "Larache", "Marrakech", "Meknès", "Mohammedia", "Nador", "Ouarzazate",
  "Oujda", "Rabat", "Safi", "Salé", "Settat", "Sidi Kacem", "Sidi Slimane",
  "Tanger", "Tan-Tan", "Taroudant", "Taza", "Tétouan", "Tiznit", "Zagora",
];

const CITY_COORDS = {
  "Agadir": { lat: 30.4278, lng: -9.5981 },
  "Al Hoceima": { lat: 35.2517, lng: -3.9372 },
  "Asilah": { lat: 35.4653, lng: -6.0348 },
  "Azrou": { lat: 33.4344, lng: -5.2214 },
  "Béni Mellal": { lat: 32.3373, lng: -6.3498 },
  "Berkane": { lat: 34.9203, lng: -2.3198 },
  "Berrechid": { lat: 33.2658, lng: -7.5878 },
  "Casablanca": { lat: 33.5731, lng: -7.5898 },
  "Chefchaouen": { lat: 35.1688, lng: -5.2636 },
  "Dakhla": { lat: 23.6847, lng: -15.9572 },
  "El Jadida": { lat: 33.2549, lng: -8.5078 },
  "El Kelaa des Sraghna": { lat: 32.0564, lng: -7.4063 },
  "Errachidia": { lat: 31.9314, lng: -4.4247 },
  "Essaouira": { lat: 31.5085, lng: -9.7595 },
  "Fès": { lat: 34.0181, lng: -5.0078 },
  "Fnideq": { lat: 35.8483, lng: -5.3592 },
  "Guelmim": { lat: 28.9870, lng: -10.0574 },
  "Ifrane": { lat: 33.5228, lng: -5.1073 },
  "Kénitra": { lat: 34.2610, lng: -6.5802 },
  "Khémisset": { lat: 33.8242, lng: -6.0658 },
  "Khouribga": { lat: 32.8811, lng: -6.9063 },
  "Laâyoune": { lat: 27.1536, lng: -13.2033 },
  "Larache": { lat: 35.1932, lng: -6.1567 },
  "Marrakech": { lat: 31.6295, lng: -7.9811 },
  "Meknès": { lat: 33.8935, lng: -5.5473 },
  "Mohammedia": { lat: 33.6861, lng: -7.3836 },
  "Nador": { lat: 35.1740, lng: -2.9287 },
  "Ouarzazate": { lat: 30.9189, lng: -6.8934 },
  "Oujda": { lat: 34.6814, lng: -1.9086 },
  "Rabat": { lat: 34.0209, lng: -6.8416 },
  "Safi": { lat: 32.2994, lng: -9.2372 },
  "Salé": { lat: 34.0531, lng: -6.7985 },
  "Settat": { lat: 33.0017, lng: -7.6194 },
  "Sidi Kacem": { lat: 34.2233, lng: -5.7114 },
  "Sidi Slimane": { lat: 34.2608, lng: -5.9247 },
  "Tanger": { lat: 35.7595, lng: -5.8340 },
  "Tan-Tan": { lat: 28.4378, lng: -11.1031 },
  "Taroudant": { lat: 30.4703, lng: -8.8778 },
  "Taza": { lat: 34.2133, lng: -3.9977 },
  "Tétouan": { lat: 35.5785, lng: -5.3684 },
  "Tiznit": { lat: 29.6974, lng: -9.7316 },
  "Zagora": { lat: 30.3322, lng: -5.8376 },
};

// Click on map to place pin
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Fly to location when center changes
function MapFlyTo({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, 15, { duration: 1.2 });
  }, [center]);
  return null;
}

export default function AddProperty() {
  const navigate = useNavigate();
  const cityRef = useRef(null);
  const [form, setForm] = useState({ title: "", description: "", price: "", city: "", lat: "", lng: "" });
  const [cityInput, setCityInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mapCenter, setMapCenter] = useState([31.7917, -7.0926]);
  const [flyTo, setFlyTo] = useState(null);
  const [markerPos, setMarkerPos] = useState(null);
  const [address, setAddress] = useState("");
  const [addressLoading, setAddressLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  useEffect(() => {
    const handleClick = (e) => {
      if (cityRef.current && !cityRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const setLocation = (lat, lng) => {
    setMarkerPos([lat, lng]);
    setFlyTo([lat, lng]);
    setForm((prev) => ({ ...prev, lat: lat.toFixed(6), lng: lng.toFixed(6) }));
  };

  // GPS — use my location
  const handleGPS = () => {
    if (!navigator.geolocation) return setError("GPS not supported in your browser");
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(pos.coords.latitude, pos.coords.longitude);
        setGpsLoading(false);
      },
      () => {
        setError("Could not get your location. Please allow GPS access.");
        setGpsLoading(false);
      }
    );
  };

  // Search address using Nominatim (free OpenStreetMap geocoding)
  const handleAddressSearch = async (e) => {
    e.preventDefault();
    if (!address.trim()) return;
    setAddressLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address + " Maroc")}&format=json&limit=1`
      );
      const data = await res.json();
      if (data.length > 0) {
        const { lat, lon } = data[0];
        setLocation(parseFloat(lat), parseFloat(lon));
      } else {
        setError("Address not found. Try a different search.");
      }
    } catch {
      setError("Search failed. Check your connection.");
    } finally {
      setAddressLoading(false);
    }
  };

  const handleCityInput = (e) => {
    const val = e.target.value;
    setCityInput(val);
    setForm({ ...form, city: val, lat: "", lng: "" });
    setSuggestions(val.length === 0 ? MOROCCO_CITIES :
      MOROCCO_CITIES.filter((c) => c.toLowerCase().startsWith(val.toLowerCase())));
    setShowSuggestions(true);
    setMarkerPos(null);
  };

  const handleCitySelect = (city) => {
    setCityInput(city);
    const coords = CITY_COORDS[city] || { lat: 31.7917, lng: -7.0926 };
    setForm({ ...form, city, lat: coords.lat, lng: coords.lng });
    setLocation(coords.lat, coords.lng);
    setShowSuggestions(false);
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.city) return setError("Please select a city");
    if (!form.lat || !form.lng) return setError("Please set the exact location on the map");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("city", form.city);
      formData.append("location[lat]", form.lat);
      formData.append("location[lng]", form.lng);
      images.forEach((img) => formData.append("images", img));
      await API.post("/properties", formData, { headers: { "Content-Type": "multipart/form-data" } });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create property");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>List Your Property</h1>
          <p style={styles.subtitle}>Fill in the details to publish your listing</p>
        </div>

        <div style={styles.card}>
          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit}>

            {/* Title */}
            <div style={styles.field}>
              <label style={styles.label}>Property Title</label>
              <input name="title" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                style={styles.input} placeholder="e.g. Cozy room near university" required />
            </div>

            {/* Description */}
            <div style={styles.field}>
              <label style={styles.label}>Description</label>
              <textarea name="description" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                style={{ ...styles.input, height: "100px", resize: "vertical" }}
                placeholder="Describe your property..." required />
            </div>

            {/* Price + City */}
            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>Price (MAD/month)</label>
                <input name="price" type="number" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  style={styles.input} placeholder="1500" required />
              </div>
              <div style={styles.field} ref={cityRef}>
                <label style={styles.label}>City</label>
                <div style={{ position: "relative" }}>
                  <input value={cityInput} onChange={handleCityInput}
                    onFocus={() => { setSuggestions(cityInput.length === 0 ? MOROCCO_CITIES :
                      MOROCCO_CITIES.filter((c) => c.toLowerCase().startsWith(cityInput.toLowerCase())));
                      setShowSuggestions(true); }}
                    style={styles.input} placeholder="Select a city..." autoComplete="off" required />
                  {showSuggestions && suggestions.length > 0 && (
                    <div style={styles.dropdown}>
                      {suggestions.map((city) => (
                        <div key={city} style={styles.dropdownItem}
                          onMouseDown={() => handleCitySelect(city)}
                          onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"}
                          onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                        >📍 {city}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Location Section */}
            <div style={styles.field}>
              <label style={styles.label}>Exact Location</label>

              {/* GPS + Address search */}
              <div style={styles.locationTools}>
                <button type="button" onClick={handleGPS} style={styles.gpsBtn} disabled={gpsLoading}>
                  {gpsLoading ? "⏳ Getting location..." : "📍 Use My Location"}
                </button>

                <form onSubmit={handleAddressSearch} style={styles.addressForm}>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Search address or place..."
                    style={styles.addressInput}
                  />
                  <button type="submit" style={styles.addressBtn} disabled={addressLoading}>
                    {addressLoading ? "..." : "🔍"}
                  </button>
                </form>
              </div>

              {/* Status */}
              <div style={markerPos ? styles.hintSuccess : styles.hintInfo}>
                {markerPos
                  ? `✅ Location set: ${Number(form.lat).toFixed(4)}, ${Number(form.lng).toFixed(4)} — drag the pin or click to adjust`
                  : "👆 Use GPS, search an address, or click on the map to set location"}
              </div>

              {/* Map */}
              <div style={styles.mapWrap}>
                <MapContainer
                  center={mapCenter}
                  zoom={6}
                  style={styles.map}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap'
                  />
                  <MapClickHandler onLocationSelect={setLocation} />
                  {flyTo && <MapFlyTo center={flyTo} />}
                  {markerPos && (
                    <Marker
                      position={markerPos}
                      draggable={true}
                      eventHandlers={{
                        dragend(e) {
                          const { lat, lng } = e.target.getLatLng();
                          setLocation(lat, lng);
                        },
                      }}
                    />
                  )}
                </MapContainer>
              </div>
            </div>

            {/* Images */}
            <div style={styles.field}>
              <label style={styles.label}>Photos (up to 5)</label>
              <div style={styles.uploadBox}>
                <input type="file" multiple accept="image/*"
                  onChange={handleImages} style={{ display: "none" }} id="imgUpload" />
                <label htmlFor="imgUpload" style={styles.uploadLabel}>
                  <span style={{ fontSize: "2rem" }}>📸</span>
                  <span>Click to upload photos</span>
                  <span style={{ fontSize: "0.78rem", color: "#94a3b8" }}>JPG, PNG, WEBP — max 5MB each</span>
                </label>
              </div>
            </div>

            {previews.length > 0 && (
              <div style={styles.previews}>
                {previews.map((src, i) => (
                  <img key={i} src={src} alt="preview" style={styles.preview} />
                ))}
              </div>
            )}

            <button type="submit" style={styles.btn} disabled={loading}>
              {loading ? "Publishing..." : "🚀 Publish Property"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { background: "#f8f9fa", minHeight: "100vh", fontFamily: "'Inter', sans-serif" },
  container: { maxWidth: "750px", margin: "0 auto", padding: "2.5rem 1.5rem" },
  header: { textAlign: "center", marginBottom: "2rem" },
  title: { fontSize: "2rem", fontWeight: "800", color: "#0f172a", marginBottom: "0.5rem" },
  subtitle: { color: "#64748b", fontSize: "0.95rem" },
  card: { background: "white", borderRadius: "16px", padding: "2.5rem", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" },
  error: { background: "#fef2f2", color: "#dc2626", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1.5rem", fontSize: "0.875rem", border: "1px solid #fee2e2" },
  field: { marginBottom: "1.4rem", flex: 1 },
  row: { display: "flex", gap: "1.25rem" },
  label: { display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", color: "#374151", fontWeight: "600" },
  input: { width: "100%", padding: "0.75rem 1rem", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.95rem", outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  dropdown: { position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: "white", border: "1px solid #e2e8f0", borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 999, maxHeight: "220px", overflowY: "auto" },
  dropdownItem: { padding: "0.65rem 1rem", fontSize: "0.9rem", color: "#1e293b", cursor: "pointer", background: "white" },

  locationTools: { display: "flex", gap: "0.75rem", marginBottom: "0.75rem", flexWrap: "wrap" },
  gpsBtn: { background: "#0f172a", color: "white", border: "none", padding: "0.6rem 1rem", borderRadius: "8px", cursor: "pointer", fontSize: "0.875rem", fontWeight: "600", whiteSpace: "nowrap" },
  addressForm: { display: "flex", flex: 1, minWidth: "200px", gap: "0.5rem" },
  addressInput: { flex: 1, padding: "0.6rem 1rem", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.875rem", outline: "none" },
  addressBtn: { background: "#e25b25", color: "white", border: "none", padding: "0.6rem 1rem", borderRadius: "8px", cursor: "pointer", fontSize: "0.9rem", fontWeight: "600" },

  hintInfo: { background: "#f0f9ff", color: "#0369a1", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "0.75rem", border: "1px solid #bae6fd" },
  hintSuccess: { background: "#f0fdf4", color: "#16a34a", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "0.75rem", border: "1px solid #bbf7d0" },

  mapWrap: { borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0" },
  map: { height: "380px", width: "100%" },

  uploadBox: { border: "2px dashed #e2e8f0", borderRadius: "10px", overflow: "hidden" },
  uploadLabel: { display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem", padding: "2rem", cursor: "pointer", color: "#64748b", fontSize: "0.9rem" },
  previews: { display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.5rem" },
  preview: { width: "100px", height: "80px", objectFit: "cover", borderRadius: "8px", border: "1px solid #e2e8f0" },
  btn: { width: "100%", padding: "0.9rem", background: "#e25b25", color: "white", border: "none", borderRadius: "10px", fontSize: "1rem", fontWeight: "700", cursor: "pointer", marginTop: "0.5rem" },
};