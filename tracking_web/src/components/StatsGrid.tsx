import {
  Gauge,
  Locate,
  Mountain,
  Radar,
  SatelliteDish,
  Waypoints,
} from "lucide-react";
import { formatCoordinate, formatMetric } from "../utils/formatters";
import type { GpsPayload } from "../utils/parsePayload";

type StatsGridProps = {
  gpsData: GpsPayload | null;
};

export function StatsGrid({ gpsData }: StatsGridProps) {
  return (
    <section className="stats-grid">
      <article className="card">
        <h2>
          <Locate className="card-icon" aria-hidden="true" />
          Latitude
        </h2>
        <p className="metric">{formatCoordinate(gpsData?.lat)}</p>
      </article>
      <article className="card">
        <h2>
          <Waypoints className="card-icon" aria-hidden="true" />
          Longitude
        </h2>
        <p className="metric">{formatCoordinate(gpsData?.lng)}</p>
      </article>
      <article className="card">
        <h2>
          <Gauge className="card-icon" aria-hidden="true" />
          Speed
        </h2>
        <p className="metric">{formatMetric(gpsData?.speed_kmph)} km/h</p>
      </article>
      <article className="card">
        <h2>
          <Mountain className="card-icon" aria-hidden="true" />
          Altitude
        </h2>
        <p className="metric">{formatMetric(gpsData?.altitude_m)} m</p>
      </article>
      <article className="card">
        <h2>
          <SatelliteDish className="card-icon" aria-hidden="true" />
          Satellites
        </h2>
        <p className="metric">{formatMetric(gpsData?.satellites, 0)}</p>
      </article>
      <article className="card">
        <h2>
          <Radar className="card-icon" aria-hidden="true" />
          HDOP
        </h2>
        <p className="metric">{formatMetric(gpsData?.hdop)}</p>
      </article>
    </section>
  );
}
