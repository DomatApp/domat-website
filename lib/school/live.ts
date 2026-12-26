"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, messageOf, sessionCall } from "./api";
import type { LiveState } from "./types";

const STOPPED: Record<string, string> = {
  replaced: "Ten quiz jest otwarty w innym oknie. Tutaj został zatrzymany.",
  closed: "Tego pokoju już nie ma. Quiz mógł się skończyć.",
};

/** Połączenie z quizem na żywo. Po zerwaniu wraca samo z nowym biletem, a punkty zostają na serwerze. */
export function useLive(code: string) {
  const [state, setState] = useState<LiveState | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const socket = useRef<WebSocket | null>(null);

  useEffect(() => {
    let active = true;
    let finished = false;
    let failures = 0;
    let retry: ReturnType<typeof setTimeout> | undefined;

    const stop = (message: string) => {
      active = false;
      setError(message);
    };
    const again = () => {
      if (!active || finished) return;
      retry = setTimeout(connect, Math.min(8000, 500 * 2 ** failures++));
    };
    const connect = async () => {
      let entry: { ticket: string; url: string };
      try {
        entry = await sessionCall("live", { code });
      } catch (failure) {
        if (!active) return;
        // Brak sieci albo restart serwera mija sam; zły kod czy cudza klasa nie.
        if (failure instanceof ApiError && failure.status !== 0 && failure.status < 500) stop(messageOf(failure));
        else again();
        return;
      }
      if (!active) return;

      const live = new WebSocket(entry.url);
      socket.current = live;
      live.onopen = () => live.send(JSON.stringify({ type: "join", ticket: entry.ticket }));
      live.onmessage = ({ data }) => {
        if (!active || socket.current !== live) return;
        const message = JSON.parse(data) as LiveState | { type: "error"; reason: string };
        if (message.type === "error") {
          // „unauthorized” to zużyty lub przeterminowany bilet: następne połączenie weźmie nowy.
          if (STOPPED[message.reason]) stop(STOPPED[message.reason]);
          return;
        }
        failures = 0;
        finished = message.phase === "finished";
        setConnected(true);
        setState(message);
      };
      live.onclose = () => {
        if (socket.current !== live) return;
        setConnected(false);
        again();
      };
    };
    void connect();

    return () => {
      active = false;
      clearTimeout(retry);
      const live = socket.current;
      socket.current = null;
      live?.close();
    };
  }, [code, turn]);

  const send = useCallback((message: object) => {
    if (socket.current?.readyState !== WebSocket.OPEN) return false;
    socket.current.send(JSON.stringify(message));
    return true;
  }, []);

  const restart = useCallback(() => {
    setError(null);
    setTurn((value) => value + 1);
  }, []);

  return { state, connected, error, send, restart };
}
