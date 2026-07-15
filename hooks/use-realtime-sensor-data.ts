"use client";

import * as React from "react";
import {
  onChildAdded,
  query,
  ref,
  orderByKey,
  limitToLast,
} from "firebase/database";

import {
  FIREBASE_PATHS,
  getFirebaseDatabase,
  isFirebaseConfigured,
} from "@/services/firebase";
import { createMockSensorService } from "@/services/mock-sensor-service";
import type {
  ConnectionState,
  DeviceStatus,
  SensorReading,
} from "@/types/sensor";

export interface UseRealtimeSensorDataResult {
  reading: SensorReading | null;
  connection: ConnectionState;
  status: DeviceStatus;
  isMock: boolean;
}

const OFFLINE_AFTER_MS = 8000;

export function useRealtimeSensorData(): UseRealtimeSensorDataResult {
  const [acData, setAcData] = React.useState<any>(null);
  const [indoorData, setIndoorData] = React.useState<any>(null);
  const [kwhData, setKwhData] = React.useState<any>(null);
  const [outdoorData, setOutdoorData] = React.useState<any>(null);
  const [reading, setReading] = React.useState<SensorReading | null>(null);
  const [connection, setConnection] =
    React.useState<ConnectionState>("reconnecting");
  const [isMock, setIsMock] = React.useState<boolean>(false);

  const lastUpdateRef = React.useRef<number>(0);

  React.useEffect(() => {
    let unsubCurrent: (() => void) | null = null;
    let unsubConn: (() => void) | null = null;
    let unsubAc: (() => void) | null = null;
    let unsubIndoor: (() => void) | null = null;
    let unsubKwh: (() => void) | null = null;
    let unsubOutdoor: (() => void) | null = null;

    const watchdog = setInterval(() => {
      if (
        lastUpdateRef.current &&
        Date.now() - lastUpdateRef.current > OFFLINE_AFTER_MS
      ) {
        setConnection("offline");
      }
    }, 2000);

    // Try export file first so local telemetry is used even when
    // NEXT_PUBLIC_FIREBASE_* env vars are present. If import fails,
    // fall through to Firebase (if configured) or finally the mock.
    (async () => {
      try {
        const mod = await import("@/services/export-sensor-service");
        const service = mod.createExportSensorService();
        setIsMock(false);
        unsubCurrent = service.subscribeCurrent((next) => {
          lastUpdateRef.current = Date.now();
          const ts = new Date().toISOString();
          console.groupCollapsed(`Telemetry received (export): ${ts}`);
          console.log(next);
          console.groupEnd();
          setReading(next);
          setConnection("live");
        });
        unsubConn = service.subscribeConnection(setConnection);
        return;
      } catch (err) {
        // no export present — continue to Firebase/mock path
      }

      if (isFirebaseConfigured()) {
        setIsMock(false);
        const db = getFirebaseDatabase();

        const setupSubscription = (path: string, setter: (data: any) => void) => {
          const historyRef = ref(db, `${path}/History`);
          const q = query(historyRef, orderByKey(), limitToLast(1));
          return onChildAdded(q, (snapshot) => {
            if (snapshot.exists()) {
              setter(snapshot.val());
            }
          });
        };

        unsubAc = setupSubscription(FIREBASE_PATHS.ac, setAcData);
        unsubIndoor = setupSubscription(FIREBASE_PATHS.indoor, setIndoorData);
        unsubKwh = setupSubscription(FIREBASE_PATHS.kwh, setKwhData);
        unsubOutdoor = setupSubscription(
          FIREBASE_PATHS.outdoor,
          setOutdoorData
        );
        return;
      }

      // No export and no Firebase -> mock
      setIsMock(true);
      const service = createMockSensorService();
      unsubCurrent = service.subscribeCurrent((next) => {
        lastUpdateRef.current = Date.now();
        const ts = new Date().toISOString();
        console.groupCollapsed(`Telemetry received (mock): ${ts}`);
        console.log(next);
        console.groupEnd();
        setReading(next);
        setConnection("live");
      });
      unsubConn = service.subscribeConnection(setConnection);
    })();

    return () => {
      if (unsubCurrent) unsubCurrent();
      if (unsubConn) unsubConn();
      clearInterval(watchdog);
    };
  }, []);

  React.useEffect(() => {
    if (acData && indoorData && kwhData && outdoorData) {
      const combinedReading: SensorReading = {
        // Map from PascalCase to camelCase.
        indoor_temp: indoorData.Temperature,
        outdoor_temp: outdoorData.Temperature,
        supply_temp: acData.Temperature,
        setpoint: acData.Setpoint ?? acData.SetPoint ?? acData.setpoint,
        humidity: acData.Humidity,
        voltage: kwhData.Tegangan,
        current: kwhData.Arus,
        power: kwhData.Daya,
        energy: kwhData.Energi,
        power_factor: kwhData.PowerFactor,
        status: "healthy", // Default status, can be derived later.
        timestamp: Date.now(),
      };

      const ts = new Date().toISOString();
      console.groupCollapsed(`Telemetry received (firebase): ${ts}`);
      console.log(combinedReading);
      console.groupEnd();
      setReading(combinedReading);
      lastUpdateRef.current = Date.now();
      setConnection("live");
    }
  }, [acData, indoorData, kwhData, outdoorData]);

  const status: DeviceStatus = React.useMemo(() => {
    if (!reading) return "offline";
    if (connection === "offline") return "offline";
    return reading.status ?? "healthy";
  }, [reading, connection]);

  return { reading, connection, status, isMock };
}