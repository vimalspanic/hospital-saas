"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { INITIAL_TV_STATE } from "@/lib/mock-data";
import type { TvQueueState, TvWebSocketMessage } from "@/types/hospital";

const WS_BASE = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:18080";
const WS_URL = `${WS_BASE}/api/v1/ws/tv`;

const MOCK_CYCLE: TvWebSocketMessage[] = [
  { type: "NOW_SERVING", token: 6, cabin: "CABIN ROOM 2", doctor: "DR. ANAND" },
  { type: "NOW_SERVING", token: 7, cabin: "CABIN ROOM 3", doctor: "DR. SARAH" },
  { type: "NOW_SERVING", token: 8, cabin: "CABIN ROOM 2", doctor: "DR. ANAND" },
];

export function useTvWebSocket() {
  const [queueState, setQueueState] = useState<TvQueueState>(INITIAL_TV_STATE);
  const [flashTrigger, setFlashTrigger] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const mockIndexRef = useRef(0);

  const applyNowServing = useCallback((message: TvWebSocketMessage) => {
    setQueueState((prev) => {
      // Find and remove the newly served patient from UpNext if they exist there
      const newUpNext = prev.upNext.filter((item) => item.token !== message.token);
      return {
        nowServing: {
          token: message.token,
          cabin: message.cabin,
          doctor: message.doctor,
        },
        upNext: newUpNext,
      };
    });
    setFlashTrigger((n) => n + 1);
  }, []);

  // Fetch initial TV state from the backend DB
  useEffect(() => {
    const loadTVState = async () => {
      try {
        const response = await fetch("/api/tv");
        if (response.ok) {
          const data = await response.json();
          if (data) {
            setQueueState(data);
          }
        }
      } catch (err) {
        console.error("Unable to load initial TV state from DB", err);
      }
    };

    loadTVState();
  }, []);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let mockInterval: ReturnType<typeof setInterval> | null = null;
    let closed = false;

    const startMockCycle = () => {
      if (mockInterval) return;
      mockInterval = setInterval(() => {
        const message = MOCK_CYCLE[mockIndexRef.current % MOCK_CYCLE.length];
        mockIndexRef.current += 1;
        applyNowServing(message);
      }, 15000);
    };

    try {
      let resolvedWsUrl = WS_URL;
      // Dynamically resolve WebSocket host port in the browser if NEXT_PUBLIC_WS_URL is unset
      if (typeof window !== "undefined" && !process.env.NEXT_PUBLIC_WS_URL) {
        resolvedWsUrl = `ws://${window.location.hostname}:18080/api/v1/ws/tv`;
      }

      ws = new WebSocket(resolvedWsUrl);

      ws.onopen = () => {
        if (closed) return;
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as TvWebSocketMessage;
          if (data.type === "NOW_SERVING") {
            applyNowServing(data);

            // Re-sync all UpNext items since database list has changed
            setTimeout(async () => {
              try {
                const res = await fetch("/api/tv");
                if (res.ok) {
                  const latestData = await res.json();
                  if (latestData) {
                    setQueueState(latestData);
                  }
                }
              } catch (e) {
                // Ignore silent update errors
              }
            }, 600);
          }
        } catch {
          // Ignore malformed messages
        }
      };

      ws.onerror = () => {
        setIsConnected(false);
        startMockCycle();
      };

      ws.onclose = () => {
        setIsConnected(false);
        if (!closed) {
          startMockCycle();
        }
      };
    } catch {
      startMockCycle();
    }

    return () => {
      closed = true;
      ws?.close();
      if (mockInterval) clearInterval(mockInterval);
    };
  }, [applyNowServing]);

  return { queueState, flashTrigger, isConnected };
}
