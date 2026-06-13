import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet'
import L from 'leaflet'
import { getScoreLabel } from '../data/mockProperties'
import { fmt } from '../utils/format'
import useAppStore from '../store/useAppStore'

// Fix leaflet default icon issue with Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function createDealMarker(score, isSelected) {
  const { color } = getScoreLabel(score)
  const size = isSelected ? 44 : 36
  const html = `
    <div style="
      width:${size}px;height:${size}px;border-radius:50%;
      background:${color}22;border:2px solid ${color};
      display:flex;align-items:center;justify-content:center;
      font-size:${isSelected ? 14 : 11}px;font-weight:800;color:${color};
      box-shadow: 0 0 ${isSelected ? 16 : 8}px ${color}66;
      transition: all 0.2s;
      position:relative;
    ">
      ${score}
      ${isSelected ? `<div style="
        position:absolute;inset:-8px;border-radius:50%;
        border:2px solid ${color};opacity:0.4;
        animation:ping 1s ease-out infinite;
      "></div>` : ''}
    </div>
    <style>@keyframes ping{0%{transform:scale(1);opacity:0.4}100%{transform:scale(1.8);opacity:0}}</style>
  `
  return L.divIcon({ html, className: '', iconSize: [size, size], iconAnchor: [size / 2, size / 2] })
}

function MapController() {
  const map = useMap()
  const { mapCenter, mapZoom } = useAppStore()
  useEffect(() => { map.setView(mapCenter, mapZoom, { animate: true }) }, [mapCenter, mapZoom])
  return null
}

export default function MapView({ properties, onPropertyClick }) {
  const { selectedPropertyId } = useAppStore()

  return (
    <MapContainer
      center={[39.5, -98.35]}
      zoom={4}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
    >
      <ZoomControl position="bottomright" />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        maxZoom={19}
      />
      <MapController />

      {properties.map(p => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={createDealMarker(p.dealScore, selectedPropertyId === p.id)}
          eventHandlers={{ click: () => onPropertyClick(p) }}
        >
          <Popup className="dark-popup">
            <div style={{ background: '#111827', border: '1px solid #1e2d45', borderRadius: 8, padding: 10, minWidth: 180 }}>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: 13, marginBottom: 4 }}>{p.address}</div>
              <div style={{ color: '#94a3b8', fontSize: 11, marginBottom: 8 }}>{p.city}, {p.state}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, color: '#fff', fontSize: 16 }}>{fmt.compact(p.price)}</span>
                <span style={{ fontSize: 11, color: '#10b981' }}>ARV {fmt.compact(p.arv)}</span>
              </div>
              <button
                onClick={() => onPropertyClick(p)}
                style={{
                  marginTop: 8, width: '100%', background: '#3b82f6', color: '#fff',
                  border: 'none', borderRadius: 6, padding: '5px 0', fontSize: 11,
                  fontWeight: 700, cursor: 'pointer',
                }}
              >
                View Details
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
