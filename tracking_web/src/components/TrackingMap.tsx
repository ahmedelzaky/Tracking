import { useEffect, useRef } from "react";
import { Clock3, LocateFixed, MapPinned } from "lucide-react";
import { CircleMarker, MapContainer, TileLayer, useMap } from "react-leaflet";

import type { Point } from "../types/tracking";
import { formatTimestamp } from "../utils/formatters";
import type { GpsPayload } from "../utils/parsePayload";

const DEFAULT_CENTER: [number, number] = [30.0444, 31.2357];
const MAP_TRANSITION_DURATION_SECONDS = 1.2;

function FitToLatestPoint({ point }: { point: Point | null }) {
  const map = useMap();
  const hasCenteredOnFirstPoint = useRef(false);

  useEffect(() => {
    if (!point || hasCenteredOnFirstPoint.current) return;
    map.flyTo([point.lat, point.lng], 16, {
      animate: true,
      duration: MAP_TRANSITION_DURATION_SECONDS,
      easeLinearity: 0.25,
    });
    hasCenteredOnFirstPoint.current = true;
  }, [map, point]);

  return null;
}

function RecenterControl({ point }: { point: Point | null }) {
  const map = useMap();

  if (!point) return null;

  const handleRecenter = () => {
    map.flyTo([point.lat, point.lng], 16, {
      animate: true,
      duration: MAP_TRANSITION_DURATION_SECONDS,
      easeLinearity: 0.25,
    });
  };

  return (
    <div className="map-recenter-control">
      <button
        type="button"
        className="map-recenter-btn"
        onClick={handleRecenter}
        aria-label="Recenter map to latest location"
        title="Recenter"
      >
        <LocateFixed className="map-recenter-icon" aria-hidden="true" />
      </button>
    </div>
  );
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
          center={DEFAULT_CENTER}
          zoom={6}
          scrollWheelZoom
          className="map-view"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitToLatestPoint point={mapPoint} />
          <RecenterControl point={mapPoint} />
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
