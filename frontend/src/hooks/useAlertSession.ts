import { useEffect, useState } from "react";
import { ZoneData } from "../data/simulation";
import { getAlertLevel } from "../data/alerting";

export interface SessionRecord {
  zoneId: string;
  firstSeen: number;
  resolvedAt?: number;
}

export function useAlertSession(zones: ZoneData[]) {
  const [session, setSession] = useState<Record<string, SessionRecord>>({});

  useEffect(() => {
    setSession((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const z of zones) {
        const active = getAlertLevel(z.risk_pct) !== "NORMAL";
        const cur = next[z.id];
        if (active) {
          if (!cur) {
            next[z.id] = { zoneId: z.id, firstSeen: Date.now() };
            changed = true;
          } else if (cur.resolvedAt !== undefined) {
            next[z.id] = { zoneId: z.id, firstSeen: Date.now() };
            changed = true;
          }
        } else if (cur && cur.resolvedAt === undefined) {
          next[z.id] = { ...cur, zoneId: z.id, resolvedAt: Date.now() };
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [zones]);

  return session;
}
