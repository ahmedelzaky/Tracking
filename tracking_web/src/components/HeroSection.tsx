import type { ConnectionState } from "../types/tracking";
import { Satellite } from "lucide-react";

type HeroSectionProps = {
  status: ConnectionState;
  statusMessage: string;
};

export function HeroSection({ status, statusMessage }: HeroSectionProps) {
  return (
    <section className="hero-card">
      <div>
        <p className="eyebrow">ESP32 GPS Tracking</p>
        <h1>
          <Satellite className="heading-icon" aria-hidden="true" />
          Live tracker dashboard
        </h1>
        <p className="hero-copy">
          Subscribes to the ESP32 MQTT feed, shows the latest telemetry, and
          keeps the current position visible on the map.
        </p>
      </div>
      <div className={`status-pill ${status}`}>
        <span className="status-dot" />
        <span>{statusMessage}</span>
      </div>
    </section>
  );
}
