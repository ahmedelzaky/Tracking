export type ConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

export type GpsPayload = {
  lat: number;
  lng: number;
  speed_kmph?: number;
  altitude_m?: number;
  hdop?: number;
  satellites?: number;
  time_utc?: string;
};

export type Point = {
  lat: number;
  lng: number;
};
