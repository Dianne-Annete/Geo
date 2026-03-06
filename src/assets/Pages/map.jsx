import {
  MapContainer, TileLayer, Marker, Popup,
  LayerGroup, useMap, useMapEvents,
  GeoJSON, Circle
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Map.css";
import L from "leaflet";
import { useEffect, useState, useCallback, useRef } from "react";
import {
  MapPin, ChevronLeft, ChevronRight, ArrowLeft,
  BarChart2, SlidersHorizontal, X,
  AlertTriangle, LocateFixed, Loader2,
  Building2, Flame, Eye, EyeOff, Layers,
  ChevronsUp, ChevronUp, Minus
} from "lucide-react";

// ── Fix broken Leaflet default icons ─────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const JKUAT_CENTER = [-1.0916, 37.0114];
const JKUAT_BOUNDS = [[-1.1018, 37.0026], [-1.0814, 37.0201]];

const STATUS_COLOR = {
  pending:     "#fbbf24",
  assigned:    "#60a5fa",
  in_progress: "#a78bfa",
  resolved:    "#4ade80",
  invalidated: "#f87171",
};
const STATUS_LABEL = {
  pending: "Pending", assigned: "Assigned",
  in_progress: "In Progress", resolved: "Resolved",
  invalidated: "Invalidated",
};
const PRIORITY_COLOR = { high: "#f87171", medium: "#fbbf24", low: "#4ade80" };
const PRIORITY_SIZE  = { high: 36, medium: 30, low: 26 };

const PRIORITY_OPTIONS = [
  {
    value: "high",
    label: "High",
    desc: "Immediate danger or campus disruption",
    icon: ChevronsUp,
    color: "#f87171",
  },
  {
    value: "medium",
    label: "Medium",
    desc: "Needs attention but not urgent",
    icon: ChevronUp,
    color: "#fbbf24",
  },
  {
    value: "low",
    label: "Low",
    desc: "Minor issue, can be scheduled",
    icon: Minus,
    color: "#4ade80",
  },
];

const CATEGORY_OPTIONS = ["all","plumbing","electrical","security","drainage","fire","network","other"];
const STATUS_OPTIONS   = ["all","pending","assigned","in_progress","resolved"];

const LAYER_DEFS = [
  { id: "buildings", label: "Buildings",  icon: Building2,     desc: "Campus building outlines" },
  { id: "reports",   label: "Reports",    icon: MapPin,        desc: "Issue pin markers"        },
  { id: "heatmap",   label: "Heatmap",    icon: Flame,         desc: "Issue density heat layer" },
  { id: "risk",      label: "Risk Zones", icon: AlertTriangle, desc: "Clustered risk circles"   },
];

// ── Point-in-polygon ──────────────────────────────────────────────────────
function pip(lat, lng, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]; const [xj, yj] = ring[j];
    if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi))
      inside = !inside;
  }
  return inside;
}
function detectBuilding(lat, lng, buildings) {
  if (!buildings) return { name: "JKUAT Campus", matched: false };
  for (const f of buildings.features) {
    if (!f.geometry) continue;
    if (pip(lat, lng, f.geometry.coordinates[0]))
      return { name: f.properties.name || f.properties["name:en"] || f.properties.building || "JKUAT Building", matched: true };
  }
  return { name: "", matched: false };
}
function insideCampus(lat, lng) {
  return lat >= JKUAT_BOUNDS[0][0] && lat <= JKUAT_BOUNDS[1][0] &&
         lng >= JKUAT_BOUNDS[0][1] && lng <= JKUAT_BOUNDS[1][1];
}

// ── SVG map-pin icon ──────────────────────────────────────────────────────
function makePinIcon(color, size = 30, pulse = false) {
  const w = size, h = Math.round(size * 1.4);
  const pulseHtml = pulse
    ? `<div class="mv-pin-pulse" style="width:${w*2}px;height:${w*2}px;margin-top:-${Math.round(h*0.22)}px;border-color:${color}55;background:${color}18;"></div>`
    : "";
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:${w}px;height:${h}px;display:flex;align-items:flex-start;justify-content:center;">
      ${pulseHtml}
      <svg width="${w}" height="${h}" viewBox="0 0 30 42" fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style="position:relative;z-index:1;filter:drop-shadow(0 3px 8px ${color}99);">
        <path d="M15 0C6.72 0 0 6.72 0 15c0 10.5 15 27 15 27S30 25.5 30 15C30 6.72 23.28 0 15 0z" fill="${color}"/>
        <circle cx="15" cy="15" r="7.5" fill="rgba(255,255,255,0.9)"/>
        <circle cx="15" cy="15" r="4.5" fill="${color}"/>
      </svg>
    </div>`,
    iconSize:    [w, h],
    iconAnchor:  [w / 2, h],
    popupAnchor: [0, -h - 4],
  });
}

// ── Heatmap layer ─────────────────────────────────────────────────────────
function HeatLayer({ reports, visible }) {
  const map = useMap();
  const ref = useRef(null);
  useEffect(() => {
    if (!visible || !reports.length) {
      if (ref.current) { map.removeLayer(ref.current); ref.current = null; }
      return;
    }
    import("leaflet.heat").then(() => {
      if (ref.current) map.removeLayer(ref.current);
      ref.current = L.heatLayer(reports.map(r => [r.latitude, r.longitude, 0.7]), { radius: 30, blur: 20, maxZoom: 19 });
      ref.current.addTo(map);
    }).catch(console.error);
    return () => { if (ref.current) { map.removeLayer(ref.current); ref.current = null; } };
  }, [reports, map, visible]);
  return null;
}

// ── Risk Zones ────────────────────────────────────────────────────────────
function RiskZonesLayer({ reports }) {
  function cluster(pts, radiusM) {
    const used = new Set(), groups = [];
    pts.forEach((p, i) => {
      if (used.has(i)) return;
      const group = [p]; used.add(i);
      pts.forEach((q, j) => {
        if (used.has(j)) return;
        const dlat = (p.latitude  - q.latitude)  * 111000;
        const dlng = (p.longitude - q.longitude) * 111000 * Math.cos(p.latitude * Math.PI / 180);
        if (Math.sqrt(dlat*dlat + dlng*dlng) < radiusM) { group.push(q); used.add(j); }
      });
      groups.push(group);
    });
    return groups;
  }
  const high = cluster(reports.filter(r => r.priority === "high"),   80);
  const med  = cluster(reports.filter(r => r.priority === "medium"), 60);
  return (
    <>
      {high.map((grp, i) => {
        const lat = grp.reduce((s,r) => s+r.latitude,  0)/grp.length;
        const lng = grp.reduce((s,r) => s+r.longitude, 0)/grp.length;
        return (
          <Circle key={`h-${i}`} center={[lat,lng]} radius={grp.length>=3?90:grp.length===2?65:45}
            pathOptions={{ color:"#f87171", weight:1.5, fillColor:"#f87171", fillOpacity:0.1, dashArray:"5 4" }}>
            <Popup><div className="mv-popup">
              <div className="mv-popup-title" style={{color:"#f87171"}}>High Risk Zone</div>
              <div className="mv-popup-row">{grp.length} high-priority issue{grp.length>1?"s":""} clustered here</div>
              <div className="mv-popup-row" style={{marginTop:4,fontSize:"0.7rem",color:"#6060a0"}}>Immediate action required</div>
            </div></Popup>
          </Circle>
        );
      })}
      {med.map((grp, i) => {
        const lat = grp.reduce((s,r) => s+r.latitude,  0)/grp.length;
        const lng = grp.reduce((s,r) => s+r.longitude, 0)/grp.length;
        return (
          <Circle key={`m-${i}`} center={[lat,lng]} radius={grp.length>=3?70:grp.length===2?50:35}
            pathOptions={{ color:"#fbbf24", weight:1, fillColor:"#fbbf24", fillOpacity:0.08, dashArray:"4 4" }}>
            <Popup><div className="mv-popup">
              <div className="mv-popup-title" style={{color:"#fbbf24"}}>Moderate Zone</div>
              <div className="mv-popup-row">{grp.length} medium-priority issue{grp.length>1?"s":""} here</div>
            </div></Popup>
          </Circle>
        );
      })}
    </>
  );
}

function ClickHandler({ onMapClick }) {
  useMapEvents({ click(e) { if (insideCampus(e.latlng.lat, e.latlng.lng)) onMapClick(e.latlng); } });
  return null;
}
function BoundsFitter() {
  const map = useMap();
  useEffect(() => { map.fitBounds(JKUAT_BOUNDS, { padding:[24,24] }); }, [map]);
  return null;
}

const bldgStyle      = () => ({ color:"#a855f7", fillColor:"#a855f7", fillOpacity:0.08,  weight:1.5 });
const bldgHoverStyle = () => ({ color:"#c084fc", fillColor:"#a855f7", fillOpacity:0.18, weight:2   });

// ── Custom Layers Panel ───────────────────────────────────────────────────
function LayersPanel({ visibleLayers, onToggle }) {
  const [open, setOpen] = useState(false);
  const activeCount = Object.values(visibleLayers).filter(Boolean).length;
  return (
    <div className={`mv-layers-panel ${open ? "mv-layers-panel--open" : ""}`}>
      <button className="mv-layers-trigger" onClick={() => setOpen(o => !o)}>
        <Layers size={16} strokeWidth={1.8} />
        <span>Layers</span>
        <span className="mv-layers-badge">{activeCount}</span>
      </button>
      {open && (
        <div className="mv-layers-dropdown">
          <div className="mv-layers-dhead">
            <span>Map Layers</span>
            <button className="mv-layers-dclose" onClick={() => setOpen(false)}><X size={14}/></button>
          </div>
          <div className="mv-layers-list">
            {LAYER_DEFS.map(def => {
              const Icon = def.icon;
              const on   = visibleLayers[def.id];
              return (
                <div key={def.id} className={`mv-layer-row ${on ? "mv-layer-row--on" : ""}`} onClick={() => onToggle(def.id)}>
                  <div className={`mv-layer-iconbox ${on ? "mv-layer-iconbox--on" : ""}`}>
                    <Icon size={13} strokeWidth={1.8} />
                  </div>
                  <div className="mv-layer-text">
                    <span className="mv-layer-name">{def.label}</span>
                    <span className="mv-layer-desc">{def.desc}</span>
                  </div>
                  <div className={`mv-layer-eye ${on ? "mv-layer-eye--on" : ""}`}>
                    {on ? <Eye size={13}/> : <EyeOff size={13}/>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────
export default function MapView() {
  const [reports,        setReports]        = useState([]);
  const [buildings,      setBuildings]      = useState(null);
  const [statusFilter,   setStatusFilter]   = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [colorMode,      setColorMode]      = useState("status");
  const [clickPos,       setClickPos]       = useState(null);
  const [clickBuilding,  setClickBuilding]  = useState({ name:"", matched:false });
  const [showForm,       setShowForm]       = useState(false);
  const [panelOpen,      setPanelOpen]      = useState(true);
  const [loading,        setLoading]        = useState(true);
  const [mapReady,       setMapReady]       = useState(false);
  const [visibleLayers,  setVisibleLayers]  = useState({ buildings:true, reports:true, heatmap:false, risk:false });

  useEffect(() => {
    fetch("/buildings.geojson")
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setBuildings)
      .catch(() => console.warn("buildings.geojson not found — buildings layer disabled."));
  }, []);

  const fetchReports = useCallback(async () => {
    try {
      const token = localStorage.getItem("access");
      if (!token) { setLoading(false); return; }
      const res = await fetch("http://127.0.0.1:8000/api/reports/", { headers:{ Authorization:`Bearer ${token}` } });
      if (res.ok) setReports(await res.json());
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchReports(); const id = setInterval(fetchReports, 30000); return () => clearInterval(id); }, [fetchReports]);
  useEffect(() => { const t = setTimeout(() => setMapReady(true), 50); return () => clearTimeout(t); }, []);

  const handleMapClick = latlng => {
    setClickPos(latlng);
    setClickBuilding(detectBuilding(latlng.lat, latlng.lng, buildings));
    setShowForm(true);
  };
  const toggleLayer = id => setVisibleLayers(prev => ({ ...prev, [id]: !prev[id] }));

  const filtered = reports.filter(r =>
    (statusFilter   === "all" || r.status   === statusFilter) &&
    (categoryFilter === "all" || r.category === categoryFilter)
  );

  const total = reports.length;
  const byPrio = { high:0, medium:0, low:0 };
  const byBldg = {};
  reports.forEach(r => {
    if (r.priority) byPrio[r.priority] = (byPrio[r.priority]||0)+1;
    const b = detectBuilding(r.latitude, r.longitude, buildings).name;
    if (b) byBldg[b] = (byBldg[b]||0)+1;
  });
  const mostAffected = Object.entries(byBldg).sort((a,b)=>b[1]-a[1])[0]?.[0] || "—";
  const resolved     = reports.filter(r => r.status === "resolved").length;
  const resRate      = total ? Math.round((resolved/total)*100) : 0;

  // Pixel-perfect match of makePinIcon — same path, same radii, same drop-shadow
  const PinSVG = ({ color, w = 14, h = 20 }) => (
    <svg width={w} height={h} viewBox="0 0 30 42" fill="none"
      style={{ flexShrink: 0, filter: `drop-shadow(0 2px 4px ${color}88)` }}>
      <path d="M15 0C6.72 0 0 6.72 0 15c0 10.5 15 27 15 27S30 25.5 30 15C30 6.72 23.28 0 15 0z" fill={color}/>
      <circle cx="15" cy="15" r="7.5" fill="rgba(255,255,255,0.9)"/>
      <circle cx="15" cy="15" r="4.5" fill={color}/>
    </svg>
  );

  return (
    <div className="mv-root">
      <div className="mv-topbar">
        <div className="mv-topbar-left">
          <span className="mv-logo"><MapPin size={16} strokeWidth={2.5}/></span>
          <span className="mv-title">GeoCampus <span>Live Map</span></span>
          <div className="mv-live-dot"/>
          <span className="mv-live-label">Live</span>
        </div>
        <button className="mv-back-btn" onClick={() => window.history.back()}>
          <ArrowLeft size={14}/> Back
        </button>
      </div>

      <div className="mv-body">
        <aside className={`mv-panel ${panelOpen ? "" : "mv-panel--closed"}`}>
          <button className="mv-panel-toggle" onClick={() => setPanelOpen(p => !p)}>
            {panelOpen ? <ChevronLeft size={13}/> : <ChevronRight size={13}/>}
          </button>

          {panelOpen && (<>
            <div className="mv-panel-section">
              <div className="mv-panel-label"><BarChart2 size={11}/> Live Statistics</div>
              <div className="mv-stat-grid">
                <div className="mv-stat"><div className="mv-stat-val">{total}</div><div className="mv-stat-lbl">Total</div></div>
                <div className="mv-stat"><div className="mv-stat-val" style={{color:"#f87171"}}>{byPrio.high||0}</div><div className="mv-stat-lbl">High</div></div>
                <div className="mv-stat"><div className="mv-stat-val" style={{color:"#fbbf24"}}>{byPrio.medium||0}</div><div className="mv-stat-lbl">Med</div></div>
                <div className="mv-stat"><div className="mv-stat-val" style={{color:"#4ade80"}}>{byPrio.low||0}</div><div className="mv-stat-lbl">Low</div></div>
              </div>
              <div className="mv-stat-row"><span className="mv-stat-lbl">Most affected</span><span className="mv-stat-highlight">{mostAffected}</span></div>
              <div className="mv-stat-row"><span className="mv-stat-lbl">Resolution rate</span><span className="mv-stat-highlight" style={{color:"#4ade80"}}>{resRate}%</span></div>
            </div>

            <div className="mv-panel-section">
              <div className="mv-panel-label"><SlidersHorizontal size={11}/> Filters</div>
              <label className="mv-filter-label">Status</label>
              <select className="mv-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s==="all"?"All Statuses":s.replace("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
              </select>
              <label className="mv-filter-label">Category</label>
              <select className="mv-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c==="all"?"All Categories":c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
              </select>
              <label className="mv-filter-label">Colour pins by</label>
              <div className="mv-toggle-row">
                <button className={`mv-toggle-btn ${colorMode==="status"?"active":""}`}   onClick={()=>setColorMode("status")}>Status</button>
                <button className={`mv-toggle-btn ${colorMode==="priority"?"active":""}`} onClick={()=>setColorMode("priority")}>Priority</button>
              </div>
            </div>

            <div className="mv-panel-section">
              <div className="mv-panel-label"><MapPin size={11}/> Pin Legend</div>
              {colorMode === "status"
                ? Object.entries(STATUS_COLOR).map(([k, c]) => (
                    <div key={k} className="mv-legend-row">
                      <PinSVG color={c} w={14} h={20}/>
                      <span>{STATUS_LABEL[k]}</span>
                    </div>
                  ))
                : [
                    { key: "high",   w: 18, h: 25 },
                    { key: "medium", w: 14, h: 20 },
                    { key: "low",    w: 11, h: 15 },
                  ].map(({ key, w, h }) => (
                    <div key={key} className="mv-legend-row mv-legend-row--priority">
                      {/* fixed-width cell so all labels align */}
                      <div style={{ width: 20, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                        <PinSVG color={PRIORITY_COLOR[key]} w={w} h={h}/>
                      </div>
                      <span style={{ textTransform: "capitalize" }}>
                        {key} priority
                        {key === "high" && <span className="mv-legend-pulse-note"> · pulses</span>}
                      </span>
                    </div>
                  ))
              }
              <div className="mv-legend-divider"/>
              <div className="mv-panel-sublabel">Risk Zones</div>
              {[
                ["#f87171", "High — immediate action"],
                ["#fbbf24", "Moderate — monitor"],
                ["#4ade80", "Stable area"],
              ].map(([c, l]) => (
                <div key={l} className="mv-legend-row">
                  <div style={{ width:12, height:12, borderRadius:3, border:`2px dashed ${c}`, flexShrink:0 }}/>
                  <span>{l}</span>
                </div>
              ))}
            </div>

            <div className="mv-panel-section mv-report-list-wrap">
              <div className="mv-panel-label"><MapPin size={11}/> Reports ({filtered.length})</div>
              {loading && <div className="mv-loading">Loading…</div>}
              {!loading && filtered.length===0 && <div className="mv-loading">No reports match filters.</div>}
              <div className="mv-report-list">
                {filtered.map(r => {
                  const color = colorMode==="status" ? STATUS_COLOR[r.status]||"#6060a0" : PRIORITY_COLOR[r.priority]||"#6060a0";
                  return (
                    <div key={r.id} className="mv-report-row">
                      <PinSVG color={color} w={9} h={13}/>
                      <div className="mv-report-info">
                        <div className="mv-report-title">{r.title}</div>
                        <div className="mv-report-meta">{r.category} · {r.status?.replace("_"," ")}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>)}
        </aside>

        <div className="mv-map-wrap">
          {mapReady && (<>
            <MapContainer
              center={JKUAT_CENTER} zoom={16}
              style={{ height:"100%", width:"100%" }}
              maxBounds={JKUAT_BOUNDS} maxBoundsViscosity={1.0}
              minZoom={15} maxZoom={22} preferCanvas={false}
            >
              <BoundsFitter/>
              <ClickHandler onMapClick={handleMapClick}/>
              <TileLayer
                attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={22} maxNativeZoom={19}
              />

              {visibleLayers.buildings && buildings && (
                <LayerGroup>
                  <GeoJSON
                    key="bldg"
                    data={buildings}
                    style={bldgStyle}
                    onEachFeature={(feature, layer) => {
                      const name  = feature.properties.name
                        || feature.properties["name:en"]
                        || feature.properties.building
                        || "Unnamed Building";
                      const count = byBldg[name] || 0;
                      layer.bindTooltip(name, {
                        permanent: false, sticky: true,
                        direction: "top", className: "mv-bldg-tooltip", offset: [0, -4],
                      });
                      layer.on("mouseover", () => layer.setStyle(bldgHoverStyle()));
                      layer.on("mouseout",  () => layer.setStyle(bldgStyle()));
                      layer.on("click", e => {
                        L.DomEvent.stopPropagation(e);
                        setClickPos(e.latlng);
                        setClickBuilding({ name, matched: true });
                        setShowForm(true);
                      });
                      layer.bindPopup(
                        `<div class="mv-popup">
                          <div class="mv-popup-title">${name}</div>
                          ${feature.properties["building:levels"]
                            ? `<div class="mv-popup-row">Floors: <b>${feature.properties["building:levels"]}</b></div>`:""}
                          <div class="mv-popup-row">Active reports: <b style="color:#a855f7">${count}</b></div>
                          <div class="mv-popup-cta">Click to report an issue here</div>
                        </div>`
                      );
                    }}
                  />
                </LayerGroup>
              )}

              {visibleLayers.reports && (
                <LayerGroup>
                  {filtered.map(r => {
                    const color = colorMode==="status"
                      ? STATUS_COLOR[r.status]     || "#6060a0"
                      : PRIORITY_COLOR[r.priority] || "#6060a0";
                    const size  = colorMode==="priority" ? (PRIORITY_SIZE[r.priority]||28) : 28;
                    const pulse = colorMode==="priority" && r.priority==="high";
                    return (
                      <Marker key={r.id} position={[r.latitude, r.longitude]} icon={makePinIcon(color, size, pulse)}>
                        <Popup>
                          <div className="mv-popup">
                            <div className="mv-popup-title">{r.title}</div>
                            <div className="mv-popup-row">{r.building || detectBuilding(r.latitude, r.longitude, buildings).name}</div>
                            {r.floor && <div className="mv-popup-row">Floor: {r.floor}</div>}
                            {r.room  && <div className="mv-popup-row">Room: {r.room}</div>}
                            <div className="mv-popup-row" style={{textTransform:"capitalize"}}>{r.category}</div>
                            <div className="mv-popup-badges">
                              <span className="mv-popup-badge"
                                style={{color:STATUS_COLOR[r.status],background:`${STATUS_COLOR[r.status]}15`,border:`1px solid ${STATUS_COLOR[r.status]}35`}}>
                                {STATUS_LABEL[r.status]||r.status}
                              </span>
                              <span className="mv-popup-badge"
                                style={{color:PRIORITY_COLOR[r.priority],background:`${PRIORITY_COLOR[r.priority]}15`,border:`1px solid ${PRIORITY_COLOR[r.priority]}35`,textTransform:"capitalize"}}>
                                {r.priority} priority
                              </span>
                            </div>
                            {r.description && <div className="mv-popup-desc">{r.description.slice(0,120)}{r.description.length>120?"…":""}</div>}
                            {r.image && <img src={r.image} alt="" className="mv-popup-img"/>}
                            {r.created_at && <div className="mv-popup-date">{new Date(r.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</div>}
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
                </LayerGroup>
              )}

              <HeatLayer reports={filtered} visible={visibleLayers.heatmap}/>

              {visibleLayers.risk && (
                <LayerGroup><RiskZonesLayer reports={reports}/></LayerGroup>
              )}
            </MapContainer>

            <LayersPanel visibleLayers={visibleLayers} onToggle={toggleLayer}/>
          </>)}

          <div className="mv-hint">
            {buildings ? "Click a building or anywhere on campus to report an issue" : "Click anywhere on campus to report an issue"}
          </div>
        </div>
      </div>

      {showForm && clickPos && (
        <ReportFormModal
          lat={clickPos.lat} lng={clickPos.lng} building={clickBuilding}
          onClose={() => { setShowForm(false); setClickPos(null); }}
          onSubmitted={() => { setShowForm(false); setClickPos(null); fetchReports(); }}
        />
      )}
    </div>
  );
}

// ── Report Form Modal ─────────────────────────────────────────────────────
function ReportFormModal({ lat, lng, building, onClose, onSubmitted }) {
  const [title,       setTitle]       = useState("");
  const [description, setDescription] = useState("");
  const [category,    setCategory]    = useState("");
  const [priority,    setPriority]    = useState("medium");   // ← new
  const [floor,       setFloor]       = useState("");
  const [room,        setRoom]        = useState("");
  const [image,       setImage]       = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");

  const submit = async () => {
    if (!title.trim())       return setError("Title is required.");
    if (!description.trim()) return setError("Description is required.");
    if (!category)           return setError("Please select a category.");
    const token = localStorage.getItem("access");
    if (!token) return setError("You must be logged in.");
    setLoading(true); setError("");
    try {
      const fd = new FormData();
      fd.append("title",       title);
      fd.append("description", description);
      fd.append("category",    category);
      fd.append("priority",    priority);          // ← sent to backend
      fd.append("latitude",    lat);
      fd.append("longitude",   lng);
      fd.append("building",    building.name);
      if (floor) fd.append("floor", floor);
      if (room)  fd.append("room",  room);
      if (image) fd.append("image", image);
      const res = await fetch("http://127.0.0.1:8000/api/reports/", {
        method:"POST", headers:{ Authorization:`Bearer ${token}` }, body:fd,
      });
      if (res.status===401) { localStorage.clear(); window.location.href="/login"; return; }
      if (!res.ok) { const d = await res.json(); return setError(d.detail||"Submission failed."); }
      onSubmitted();
    } catch { setError("Network error. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <div className="mv-overlay" onClick={onClose}>
      <div className="mv-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="mv-modal-head">
          <div className="mv-modal-title-row">
            <div className="mv-modal-icon"><MapPin size={15} strokeWidth={2.5}/></div>
            <h2 className="mv-modal-title">Report an Issue</h2>
          </div>
          <button className="mv-modal-close" onClick={onClose}><X size={17}/></button>
        </div>

        {/* Location strip */}
        <div className="mv-modal-loc">
          <span>{building.name || "JKUAT Campus"}</span>
          <span className="mv-modal-coords"><LocateFixed size={11}/>{lat.toFixed(5)}, {lng.toFixed(5)}</span>
        </div>

        {error && <div className="mv-modal-error"><AlertTriangle size={13}/>{error}</div>}

        <div className="mv-modal-body">

          {/* Title */}
          <div className="mv-field">
            <label className="mv-label">Title *</label>
            <input className="mv-input" type="text" placeholder="e.g. Broken pipe near toilets"
              value={title} onChange={e=>setTitle(e.target.value)}/>
          </div>

          {/* Category */}
          <div className="mv-field">
            <label className="mv-label">Category *</label>
            <select className="mv-input" value={category} onChange={e=>setCategory(e.target.value)}>
              <option value="">Select category</option>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="security">Security</option>
              <option value="drainage">Drainage</option>
              <option value="fire">Fire</option>
              <option value="network">Network</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* ── Priority picker ── */}
          <div className="mv-field">
            <label className="mv-label">Priority *</label>
            <div className="mv-priority-row">
              {PRIORITY_OPTIONS.map(opt => {
                const Icon    = opt.icon;
                const active  = priority === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`mv-priority-btn ${active ? "mv-priority-btn--on" : ""}`}
                    style={active ? {
                      borderColor: opt.color,
                      background:  `${opt.color}14`,
                      color:        opt.color,
                    } : {}}
                    onClick={() => setPriority(opt.value)}
                  >
                    <span className="mv-priority-icon"
                      style={active ? { background: `${opt.color}20`, color: opt.color } : {}}>
                      <Icon size={13} strokeWidth={2.2}/>
                    </span>
                    <span className="mv-priority-label">{opt.label}</span>
                    <span className="mv-priority-desc">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Floor / Room (only for matched buildings) */}
          {building.matched && (
            <div className="mv-field-row">
              <div className="mv-field">
                <label className="mv-label">Floor</label>
                <input className="mv-input" type="text" placeholder="e.g. Ground, 1st"
                  value={floor} onChange={e=>setFloor(e.target.value)}/>
              </div>
              <div className="mv-field">
                <label className="mv-label">Room / Area</label>
                <input className="mv-input" type="text" placeholder="e.g. Room 101"
                  value={room} onChange={e=>setRoom(e.target.value)}/>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="mv-field">
            <label className="mv-label">Description *</label>
            <textarea className="mv-input mv-textarea"
              placeholder="Describe the issue clearly…"
              value={description} onChange={e=>setDescription(e.target.value)}/>
          </div>

          {/* Image */}
          <div className="mv-field">
            <label className="mv-label">Image (optional)</label>
            <input className="mv-input" type="file" accept="image/*"
              onChange={e=>setImage(e.target.files[0])}/>
          </div>

        </div>

        {/* Footer */}
        <div className="mv-modal-foot">
          <button className="mv-cancel-btn" onClick={onClose}>Cancel</button>
          <button className="mv-submit-btn" onClick={submit} disabled={loading}>
            {loading
              ? <><Loader2 size={14} className="mv-spin"/> Submitting…</>
              : "Submit Report"}
          </button>
        </div>
      </div>
    </div>
  );
}