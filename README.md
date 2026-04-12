# GPS Tracking System

This repository contains a small end-to-end GPS tracking project:

- `Tracking_esp`: ESP32 firmware that reads GPS data from a UART-connected module and publishes telemetry to MQTT.
- `tracking_web`: React + Vite dashboard that connects to the MQTT broker over WebSockets and visualizes the latest location and telemetry on a map.

## Repository Structure

```text
Tracking/
├─ Tracking_esp/      # PlatformIO firmware for ESP32
├─ tracking_web/      # React dashboard
└─ image.png          # Dashboard screenshot used in this README
```

## System Flow

1. The GPS module sends NMEA data to the ESP32 over `Serial2`.
2. The ESP32 parses GPS fixes with `TinyGPSPlus`.
3. The ESP32 publishes a JSON payload to the MQTT topic `gps/data`.
4. The web dashboard subscribes to the same topic over MQTT WebSockets.
5. The dashboard shows live metrics, raw payload data, and the latest point on a Leaflet map.

## MQTT Payload Format

Example payload published by the ESP32:

```json
{
  "lat": 30.123456,
  "lng": 31.123456,
  "speed_kmph": 42.5,
  "altitude_m": 125.4,
  "hdop": 0.9,
  "satellites": 8,
  "time_utc": "2026/4/12,20:15:10"
}
```

## ESP32 Firmware

Firmware entrypoint: [Tracking_esp/src/main.cpp](Tracking_esp/src/main.cpp)

### What It Does

- Connects the ESP32 to Wi-Fi
- Connects to the MQTT broker using `WiFiClientSecure`
- Reads GPS updates from the module on `Serial2`
- Publishes each valid position fix to `gps/data`
- Reconnects automatically if the MQTT connection drops

### Hardware Configuration

The firmware is currently configured with:

- `RXD2 = 16`
- `TXD2 = 17`
- `GPS_BAUD = 9600`
- `monitor_speed = 115200`

If your wiring is different, update the pin and baud settings in `Tracking_esp/src/main.cpp`.

### PlatformIO Setup

PlatformIO configuration: [Tracking_esp/platformio.ini](Tracking_esp/platformio.ini])

Required libraries:

- `mikalhart/TinyGPSPlus`
- `knolleary/PubSubClient`

Build and upload from the `Tracking_esp` directory:

```bash
pio run
pio run --target upload
pio device monitor
```

Or open the folder directly in VS Code with the PlatformIO extension.

### Firmware Secrets Setup (Before Build)

The firmware now loads Wi-Fi and MQTT credentials from a local file:

- `Tracking_esp/include/secrets.h` (local, ignored by git)
- `Tracking_esp/include/secrets.example.h` (tracked template)

Create your local secrets file by copying the template and filling your real values:

```bash
cd Tracking_esp
copy include\secrets.example.h include\secrets.h
```

Then edit `Tracking_esp/include/secrets.h` with your own values.

### Firmware Notes

- `wifiClient.setInsecure()` disables certificate validation for the MQTT TLS connection.

For a real deployment, move secrets out of source control and use proper certificate verification.

## Web Dashboard

Dashboard entrypoint: [tracking_web/src/App.tsx](tracking_web/src/App.tsx)

![GPS tracking dashboard screenshot](image.png)

### Features

- Manual connect and disconnect controls
- Configurable broker URL, topic, username, and password
- Live connection state feedback
- GPS telemetry cards
- Latest raw MQTT payload viewer
- OpenStreetMap display using Leaflet and React Leaflet

### Tech Stack

- React 19
- TypeScript
- Vite
- MQTT.js
- Leaflet / React Leaflet

### Run the Dashboard

From the `tracking_web` directory:

```bash
pnpm install
pnpm dev
```

Production build:

```bash
pnpm build
pnpm preview
```

Available scripts:

- `pnpm dev`
- `pnpm build`
- `pnpm lint`
- `pnpm preview`

## Dashboard Configuration

The web app supports these Vite environment variables:

- `VITE_MQTT_URL`
- `VITE_MQTT_TOPIC`
- `VITE_MQTT_USERNAME`
- `VITE_MQTT_PASSWORD`

Example:

```env
VITE_MQTT_URL=wss://your-broker-host:8884/mqtt
VITE_MQTT_TOPIC=gps/data
VITE_MQTT_USERNAME=your-username
VITE_MQTT_PASSWORD=your-password
```

If these variables are not set, the app falls back to defaults defined in `tracking_web/src/App.tsx`.

## MQTT Connectivity Notes

- ESP32 MQTT connection uses TLS on port `8883`.
- Browsers should use MQTT over WebSockets, typically on port `8884`.
- A common WebSocket endpoint format is:

```text
wss://your-broker-host:8884/mqtt
```

## Quick Start

1. Flash the ESP32 firmware from `Tracking_esp`.
2. Make sure the device publishes to `gps/data`.
3. Start the web app from `tracking_web` using `pnpm dev`.
4. Open the dashboard in the browser.
5. Connect the dashboard to the broker using the WebSocket endpoint and topic.

## Current Limitations

- Secrets are still manually managed in local files (`Tracking_esp/include/secrets.h`) and `.env`
- Firmware TLS verification is disabled
- The dashboard only shows the latest location, not route history
- There is no persistence layer for historical telemetry

## Suggested Improvements

- Move Wi-Fi and MQTT credentials into untracked environment or build-time config
- Add broker certificate validation on the ESP32
- Store telemetry history and draw the traveled route
- Add alerting for disconnects or invalid payloads
- Add deployment instructions for the dashboard
