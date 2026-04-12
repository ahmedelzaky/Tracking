import type { ConnectionState } from "../types/tracking";
import {
  Globe,
  Hash,
  KeyRound,
  LoaderCircle,
  LogIn,
  LogOut,
  User,
} from "lucide-react";

type ControlPanelProps = {
  brokerUrl: string;
  topic: string;
  username: string;
  password: string;
  status: ConnectionState;
  setBrokerUrl: (value: string) => void;
  setTopic: (value: string) => void;
  setUsername: (value: string) => void;
  setPassword: (value: string) => void;
  connectClient: () => void;
  disconnectClient: () => void;
};

export function ControlPanel({
  brokerUrl,
  topic,
  username,
  password,
  status,
  setBrokerUrl,
  setTopic,
  setUsername,
  setPassword,
  connectClient,
  disconnectClient,
}: ControlPanelProps) {
  return (
    <section className="control-panel">
      <div className="field-group">
        <label htmlFor="broker-url">
          <Globe className="label-icon" aria-hidden="true" />
          Broker URL
        </label>
        <input
          id="broker-url"
          value={brokerUrl}
          onChange={(event) => setBrokerUrl(event.target.value)}
          placeholder="wss://broker:8884/mqtt"
        />
      </div>

      <div className="field-group">
        <label htmlFor="topic">
          <Hash className="label-icon" aria-hidden="true" />
          Topic
        </label>
        <input
          id="topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="gps/data"
        />
      </div>

      <div className="field-group">
        <label htmlFor="username">
          <User className="label-icon" aria-hidden="true" />
          Username
        </label>
        <input
          id="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="MQTT username"
        />
      </div>

      <div className="field-group">
        <label htmlFor="password">
          <KeyRound className="label-icon" aria-hidden="true" />
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="MQTT password"
        />
      </div>

      <div className="button-row">
        <button
          className="btn primary"
          type="button"
          onClick={connectClient}
          disabled={status === "connecting" || status === "connected"}
        >
          {status === "connecting" ? (
            <LoaderCircle className="btn-icon spin" aria-hidden="true" />
          ) : (
            <LogIn className="btn-icon" aria-hidden="true" />
          )}
          Connect
        </button>
        <button className="btn" type="button" onClick={disconnectClient}>
          <LogOut className="btn-icon" aria-hidden="true" />
          Disconnect
        </button>
      </div>
    </section>
  );
}
