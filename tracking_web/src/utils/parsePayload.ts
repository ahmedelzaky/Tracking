import { z } from "zod";

const gpsPayloadSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  speed_kmph: z.number().optional(),
  altitude_m: z.number().optional(),
  hdop: z.number().optional(),
  satellites: z.number().int().nonnegative().optional(),
  time_utc: z.string().optional(),
});

export type GpsPayload = z.infer<typeof gpsPayloadSchema>;

export function parsePayload(raw: string): GpsPayload | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const validation = gpsPayloadSchema.safeParse(parsed);
    if (!validation.success) {
      return null;
    }

    return validation.data;
  } catch {
    return null;
  }
}
