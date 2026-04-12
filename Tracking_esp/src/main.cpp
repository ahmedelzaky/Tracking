#include <Arduino.h>
#include <WiFi.h>
#include <TinyGPS++.h>
#include <PubSubClient.h>
#include <WiFiClientSecure.h>

#if __has_include("secrets.h")
#include "secrets.h"
#else
#error "Missing include/secrets.h. Copy include/secrets.example.h and set your credentials."
#endif


#define RXD2 16
#define TXD2 17

#define GPS_BAUD 9600

TinyGPSPlus gps;
WiFiClientSecure wifiClient;
PubSubClient mqtt(wifiClient);

HardwareSerial gpsSerial(2);

void mqtt_callback(char* topic, byte* payload, unsigned int length) {
  ESP_LOGI("MQTT", "Message arrived on topic: %s. Message: %.*s", topic, length, payload);
}

void ensure_mqtt_connection() {
  while (!mqtt.connected()) {
    ESP_LOGI("MQTT", "Attempting MQTT connection...");
    if (mqtt.connect("ESP32Client", MQTT_USER, MQTT_PASSWORD)) {
      ESP_LOGI("MQTT", "Connected to MQTT server");
      return;
    }

    ESP_LOGE("MQTT", "Failed to connect to MQTT server, rc=%d. Retrying in 5 seconds...", mqtt.state());
    delay(5000);
  }
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(SSID, PASSWORD);

  ESP_LOGI("WiFi", "Connecting to WiFi...");
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.print(".");
  }
  ESP_LOGI("WiFi", "Connected to WiFi. IP address: %s", WiFi.localIP().toString().c_str());

  ESP_LOGI("MQTT", "Connecting to MQTT server: %s", MQTT_SERVER);
  wifiClient.setInsecure(); // Disable SSL certificate verification 

  mqtt.setServer(MQTT_SERVER, MQTT_PORT);
  mqtt.setCallback(mqtt_callback);
  ensure_mqtt_connection();



  gpsSerial.begin(GPS_BAUD, SERIAL_8N1, RXD2, TXD2);
  ESP_LOGI("GPS", "GPS Serial started at %d baud", GPS_BAUD);
}

void loop() {
  if (!mqtt.connected()) {
    ensure_mqtt_connection();
  }
  mqtt.loop();

  // This sketch displays information every time a new sentence is correctly encoded.
  unsigned long start = millis();

  while (millis() - start < 1000) {
    while (gpsSerial.available() > 0) {
      gps.encode(gpsSerial.read());
    }
    if (gps.location.isUpdated()) {
      Serial.print("LAT: ");
      Serial.println(gps.location.lat(), 6);
      Serial.print("LONG: ");
      Serial.println(gps.location.lng(), 6);
      Serial.print("SPEED (km/h) = ");
      Serial.println(gps.speed.kmph());
      Serial.print("ALT (min)= ");
      Serial.println(gps.altitude.meters());
      Serial.print("HDOP = ");
      Serial.println(gps.hdop.value() / 100.0);
      Serial.print("Satellites = ");
      Serial.println(gps.satellites.value());
      Serial.print("Time in UTC: ");
      Serial.println(String(gps.date.year()) + "/" + String(gps.date.month()) + "/" + String(gps.date.day()) + "," + String(gps.time.hour()) + ":" + String(gps.time.minute()) + ":" + String(gps.time.second()));
      Serial.println("");

      // Publish GPS data to MQTT topic
      String payload = String("{\"lat\":") + String(gps.location.lat(), 6) +
        String(", \"lng\":") + String(gps.location.lng(), 6) +
        String(", \"speed_kmph\":") + String(gps.speed.kmph()) +
        String(", \"altitude_m\":") + String(gps.altitude.meters()) +
        String(", \"hdop\":") + String(gps.hdop.value() / 100.0) +
        String(", \"satellites\":") + String(gps.satellites.value()) +
        String(", \"time_utc\":\"") + String(gps.date.year()) + "/" + String(gps.date.month()) + "/" + String(gps.date.day()) + "," + String(gps.time.hour()) + ":" + String(gps.time.minute()) + ":" + String(gps.time.second()) +
        String("\"}");
      mqtt.publish("gps/data", payload.c_str());
    }
  }
}
