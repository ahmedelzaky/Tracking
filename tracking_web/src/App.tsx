import { useEffect, useRef, useState } from "react";
import mqtt, { type MqttClient } from "mqtt";

import "./App.css";
import { ControlPanel } from "./components/ControlPanel";
import { HeroSection } from "./components/HeroSection";
import { SidePanel } from "./components/SidePanel";
import { StatsGrid } from "./components/StatsGrid";
import { TrackingMap } from "./components/TrackingMap";
import type { ConnectionState } from "./types/tracking";
import { parsePayload, type GpsPayload } from "./utils/parsePayload";

const DEFAULT_TOPIC = import.meta.env.VITE_MQTT_TOPIC ?? "gps/data";
const DEFAULT_URL =
  import.meta.env.VITE_MQTT_URL ??
  "wss://d007853ce09c4691a905ff1a48e42db7.s1.eu.hivemq.cloud:8884/mqtt";
const DEFAULT_USERNAME = import.meta.env.VITE_MQTT_USERNAME ?? "";
const DEFAULT_PASSWORD = import.meta.env.VITE_MQTT_PASSWORD ?? "";

function App() {
  const clientRef = useRef<MqttClient | null>(null);
  const [brokerUrl, setBrokerUrl] = useState(DEFAULT_URL);
  const [topic, setTopic] = useState(DEFAULT_TOPIC);
  const [username, setUsername] = useState(DEFAULT_USERNAME);
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [status, setStatus] = useState<ConnectionState>("disconnected");
  const [statusMessage, setStatusMessage] = useState("Disconnected.");
  const [lastPayload, setLastPayload] = useState<string>(
    "No MQTT message received yet.",
  );
  const [lastUpdate, setLastUpdate] = useState<string>("No GPS update yet.");
  const [gpsData, setGpsData] = useState<GpsPayload | null>(null);
  const [mapPoint, setMapPoint] = useState<GpsPayload | null>(null);

  const handleMessage = (message: Buffer) => {
    const raw = message.toString();
    setLastPayload(raw);
    setLastUpdate(new Date().toLocaleString());

    const parsed = parsePayload(raw);
    if (!parsed) {
      setStatusMessage(
        "Connected, but the last payload was not valid GPS JSON.",
      );
      return;
    }

    setGpsData(parsed);
    setMapPoint((current) => {
      if (current && current.lat === parsed.lat && current.lng === parsed.lng) {
        return current;
      }

      return parsed;
    });
    setStatusMessage(`Live on ${topic}`);
  };

  const disconnectClient = () => {
    clientRef.current?.end(true);
    clientRef.current = null;
    setStatus("disconnected");
    setStatusMessage("Disconnected");
  };

  const connectClient = () => {
    if (!brokerUrl.trim() || !topic.trim()) {
      setStatus("error");
      setStatusMessage("Broker URL and topic are required.");
      return;
    }

    clientRef.current?.end(true);
    setStatus("connecting");
    setStatusMessage(`Connecting to ${brokerUrl}`);

    const client = mqtt.connect(brokerUrl, {
      username: username.trim() || undefined,
      password: password.trim() || undefined,
      clientId: `tracking-web-${Math.random().toString(16).slice(2, 10)}`,
      reconnectPeriod: 3000,
      connectTimeout: 10000,
      clean: true,
    });

    clientRef.current = client;

    client.on("connect", () => {
      setStatus("connected");
      setStatusMessage(`Connected to ${topic}`);
      client.subscribe(topic, (error) => {
        if (error) {
          setStatus("error");
          setStatusMessage(`Subscription failed: ${error.message}`);
        }
      });
    });

    client.on("reconnect", () => {
      setStatus("connecting");
      setStatusMessage("Reconnecting to broker...");
    });

    client.on("message", (_incomingTopic, payload) => {
      handleMessage(payload);
    });

    client.on("error", (error) => {
      setStatus("error");
      setStatusMessage(error.message);
    });

    client.on("close", () => {
      setStatus((current) => (current === "error" ? current : "disconnected"));
    });
    console.log("MQTT client initialized:", client.options);
  };

  useEffect(() => {
    return () => {
      clientRef.current?.end(true);
    };
  }, []);

  return (
    <main className="app">
      <HeroSection status={status} statusMessage={statusMessage} />
      <ControlPanel
        brokerUrl={brokerUrl}
        topic={topic}
        username={username}
        password={password}
        status={status}
        setBrokerUrl={setBrokerUrl}
        setTopic={setTopic}
        setUsername={setUsername}
        setPassword={setPassword}
        connectClient={connectClient}
        disconnectClient={disconnectClient}
      />
      <StatsGrid gpsData={gpsData} />

      <section className="content-grid">
        <TrackingMap mapPoint={mapPoint} />
        <SidePanel
          lastUpdate={lastUpdate}
          topic={topic}
          lastPayload={lastPayload}
        />
      </section>
    </main>
  );
}

export default App;
