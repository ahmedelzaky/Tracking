export type ConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";


export type Point = {
  lat: number;
  lng: number;
};
