import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";

const MOROCCO_CITIES = [
  "Agadir", "Al Hoceima", "Asilah", "Azrou", "Béni Mellal", "Berkane",
  "Berrechid", "Casablanca", "Chefchaouen", "Dakhla", "El Jadida",
  "El Kelaa des Sraghna", "Errachidia", "Essaouira", "Fès", "Fnideq",
  "Guelmim", "Ifrane", "Kénitra", "Khémisset", "Khouribga", "Laâyoune",
  "Larache", "Marrakech", "Meknès", "Mohammedia", "Nador", "Ouarzazate",
  "Oujda", "Rabat", "Safi", "Salé", "Settat", "Sidi Kacem", "Sidi Slimane",
  "Tanger", "Tan-Tan", "Taroudant", "Taza", "Tétouan", "Tiznit", "Zagora",
];

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ city: "", minPrice: "", maxPrice: "" });
  const [cityInput, setCityInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const cityRef = useRef(null);

  const fetchProperties = async (cityOverride) => {
    setLoading(true);
    try {
      const params = {};
      const city = cityOverride !== undefined ? cityOverride : filters.city;
      if (city) params.city = city;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      const res = await API.get("/properties", { params });
      setProperties(res.data.data);
    } catch (err) {
      setError("Failed to load properties");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProperties(); }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (cityRef.current && !cityRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleCityInput = (e) => {
    const val = e.target.value;
    setCityInput(val);
    setSuggestions(
      val.length === 0 ? MOROCCO_CITIES :
      MOROCCO_CITIES.filter((c) => c.toLowerCase().startsWith(val.toLowerCase()))
    );
    setShowSuggestions(true);
  };

  const handleCitySelect = (city) => {
    setCityInput(city);
    setFilters({ ...filters, city });
    setShowSuggestions(false);
    fetchProperties(city);
  };

  const handleFilter = (e) => {
    e.preventDefault();
    setFilters({ ...filters, city: cityInput });
    fetchProperties(cityInput);
  };

  const handleClear = () => {
    setCityInput("");
    setFilters({ city: "", minPrice: "", maxPrice: "" });
    fetchProperties("");
  };

  return (
    <div style={styles.page}>

      {/* Header */}
      <div style={styles.header} className="properties-header">
        <h1 style={styles.title}>Available Properties</h1>
        <p style={styles.subtitle}>{properties.length} listings found</p>
      </div>

      {/* Filter Bar */}
      <div style={styles.filterWrap}>
        <form onSubmit={handleFilter} style={styles.filterBar} className="filter-bar">

          {/* City */}
          <div style={styles.filterField} className="filter-field" ref={cityRef}>
            <span style={styles.filterIcon}>📍</span>
            <input
              placeholder="Search city..."
              value={cityInput}
              onChange={handleCityInput}
              onFocus={() => {
                setSuggestions(cityInput.length === 0 ? MOROCCO_CITIES :
                  MOROCCO_CITIES.filter((c) => c.toLowerCase().startsWith(cityInput.toLowerCase())));
                setShowSuggestions(true);
              }}
              style={styles.filterInput}
              autoComplete="off"
            />
            {cityInput && (
              <span onClick={() => { setCityInput(""); setSuggestions(MOROCCO_CITIES); setShowSuggestions(true); }} style={styles.clearX}>✕</span>
            )}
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
            {showSuggestions && suggestions.length === 0 && cityInput && (
              <div style={styles.dropdown}>
                <div style={styles.noResult}>No cities found for "{cityInput}"</div>
              </div>
            )}
          </div>

          {/* Min Price */}
          <div style={styles.filterField} className="filter-field">
            <span style={styles.filterIcon}>💰</span>
            <input placeholder="Min Price" type="number" value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              style={styles.filterInput} />
          </div>

          {/* Max Price */}
          <div style={styles.filterField} className="filter-field">
            <span style={styles.filterIcon}>💰</span>
            <input placeholder="Max Price" type="number" value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              style={styles.filterInput} />
          </div>

          <button type="submit" style={styles.filterBtn}>Search</button>
          {(cityInput || filters.minPrice || filters.maxPrice) && (
            <button type="button" style={styles.clearBtn} onClick={handleClear}>Clear</button>
          )}
        </form>
      </div>

      {/* Results */}
      <div style={styles.container}>
        {loading && <div style={styles.center}><p style={styles.msg}>Loading...</p></div>}
        {error && <p style={styles.error}>{error}</p>}
        {!loading && properties.length === 0 && (
          <div style={styles.center}>
            <span style={{ fontSize: "3rem" }}>🏚️</span>
            <p style={styles.msg}>No properties found.</p>
          </div>
        )}

        <div style={styles.grid} className="properties-grid">
          {properties.map((p) => (
            <div key={p._id} style={styles.card} className="card-hover">
              <div style={styles.imgWrap}>
                {p.images && p.images.length > 0 ? (
                  <img src={p.images[0]} alt={p.title} style={styles.img} />
                ) : (
                  <div style={styles.imgPlaceholder}>🏠</div>
                )}
                <div style={styles.priceBadge}>{p.price} MAD/mo</div>
              </div>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{p.title}</h3>
                <p style={styles.cardCity}>📍 {p.city}</p>
                <div style={styles.cardFooter}>
                  <span style={styles.cardOwner}>by {p.owner?.name}</span>
                  <Link to={`/properties/${p._id}`} style={styles.cardBtn}>View →</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { fontFamily: "'Inter', sans-serif", minHeight: "100vh", background: "#f8f9fa" },
  header: { background: "linear-gradient(135deg, #0f172a, #1e293b)", padding: "3rem 2rem", textAlign: "center" },
  title: { fontSize: "2.2rem", fontWeight: "800", color: "white", marginBottom: "0.5rem" },
  subtitle: { color: "#64748b", fontSize: "1rem" },
  filterWrap: { background: "white", borderBottom: "1px solid #e2e8f0", padding: "1rem 1.25rem" },
  filterBar: { display: "flex", gap: "0.75rem", maxWidth: "900px", margin: "0 auto", flexWrap: "wrap", alignItems: "center" },
  filterField: { display: "flex", alignItems: "center", background: "#f8f9fa", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "0 0.75rem", flex: 1, minWidth: "140px", position: "relative" },
  filterIcon: { fontSize: "0.9rem", marginRight: "0.4rem" },
  filterInput: { border: "none", background: "transparent", padding: "0.6rem 0", fontSize: "0.9rem", outline: "none", width: "100%" },
  clearX: { cursor: "pointer", color: "#94a3b8", fontSize: "0.8rem", padding: "0 4px" },
  filterBtn: { background: "#e25b25", color: "white", border: "none", padding: "0.65rem 1.5rem", borderRadius: "8px", fontWeight: "600", cursor: "pointer", fontSize: "0.9rem", whiteSpace: "nowrap" },
  clearBtn: { background: "transparent", color: "#64748b", border: "1px solid #e2e8f0", padding: "0.65rem 1rem", borderRadius: "8px", cursor: "pointer", fontSize: "0.9rem" },
  dropdown: { position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "white", border: "1px solid #e2e8f0", borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 999, maxHeight: "240px", overflowY: "auto" },
  dropdownItem: { padding: "0.65rem 1rem", fontSize: "0.9rem", color: "#1e293b", cursor: "pointer", background: "white" },
  noResult: { padding: "0.75rem 1rem", fontSize: "0.875rem", color: "#94a3b8", textAlign: "center" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "1.5rem 1rem" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" },
  card: { background: "white", borderRadius: "12px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  imgWrap: { position: "relative" },
  img: { width: "100%", height: "200px", objectFit: "cover", display: "block" },
  imgPlaceholder: { background: "#f1f5f9", height: "200px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3.5rem" },
  priceBadge: { position: "absolute", bottom: "10px", left: "10px", background: "rgba(15,23,42,0.85)", color: "white", padding: "0.3rem 0.75rem", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "600" },
  cardBody: { padding: "1.25rem" },
  cardTitle: { fontSize: "1rem", fontWeight: "700", color: "#0f172a", marginBottom: "0.4rem", lineHeight: "1.4" },
  cardCity: { color: "#64748b", fontSize: "0.875rem", marginBottom: "1rem" },
  cardFooter: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  cardOwner: { color: "#94a3b8", fontSize: "0.8rem" },
  cardBtn: { background: "#0f172a", color: "white", padding: "0.4rem 1rem", borderRadius: "6px", fontSize: "0.85rem", fontWeight: "600", textDecoration: "none" },
  center: { textAlign: "center", padding: "4rem 0" },
  msg: { color: "#64748b", fontSize: "1rem" },
  error: { textAlign: "center", color: "#ef4444", padding: "2rem" },
};