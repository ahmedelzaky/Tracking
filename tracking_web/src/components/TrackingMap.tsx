import { useEffect } from "react";
import { Clock3, MapPinned } from "lucide-react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
} from "react-leaflet";

import type { GpsPayload, Point } from "../types/tracking";
import { formatTimestamp } from "../utils/formatters";

const DEFAULT_CENTER: [number, number] = [30.0444, 31.2357];

function FitToLatestPoint({ point }: { point: Point | null }) {
  const map = useMap();

  useEffect(() => {
    if (!point) return;
    map.setView([point.lat, point.lng], 16, { animate: false });
  }, [map, point]);

  return null;
}

type TrackingMapProps = {
  mapPoint: GpsPayload | null;
};

export function TrackingMap({ mapPoint }: TrackingMapProps) {

  return (
    <article className="map-card">
      <div className="card-heading">
        <div>
          <p className="eyebrow">Map</p>
          <h2>
            <MapPinned className="card-icon" aria-hidden="true" />
            Current position
          </h2>
        </div>
        <div className="map-header-controls">
          <p className="timestamp">
            <Clock3 className="card-icon" aria-hidden="true" />
            {formatTimestamp(mapPoint?.time_utc)}
          </p>
        </div>
      </div>
      <div className="map-shell">
        <MapContainer
          center={mapPoint ? [mapPoint.lat, mapPoint.lng] : DEFAULT_CENTER}
          zoom={mapPoint ? 16 : 6}
          scrollWheelZoom
          className="map-view"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitToLatestPoint point={mapPoint} />
          {mapPoint ? (
            <CircleMarker
              center={[mapPoint.lat, mapPoint.lng]}
              radius={10}
              pathOptions={{
                color: "#fff7ed",
                weight: 2,
                fillColor: "#f97316",
                fillOpacity: 0.95,
              }}
            />
          ) : null}
        </MapContainer>
      </div>
    </article>
  );
}
