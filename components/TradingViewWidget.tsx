"use client";

import { useEffect, useId, useRef } from "react";

declare global {
  interface Window {
    TradingView?: {
      widget: new (config: Record<string, unknown>) => unknown;
    };
  }
}

const TV_SCRIPT_SRC = "https://s3.tradingview.com/tv.js";
let tvScriptPromise: Promise<void> | null = null;

// tv.js + `new TradingView.widget(...)` — not the "embed-widget-advanced-chart.js"
// auto-mounting snippet. That one reads document.currentScript to find its own
// container, which breaks on the second mount in an SPA (confirmed live: it
// throws "Cannot read properties of null (reading 'querySelector')" the moment
// a second chart is opened, after script/DOM reuse desyncs the currentScript
// binding). Loading tv.js once and constructing a widget imperatively per
// mount is the pattern actually built for repeated remounts.
function loadTradingViewScript(): Promise<void> {
  if (typeof window !== "undefined" && window.TradingView) {
    return Promise.resolve();
  }
  if (!tvScriptPromise) {
    tvScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = TV_SCRIPT_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load TradingView script"));
      document.head.appendChild(script);
    });
  }
  return tvScriptPromise;
}

export function TradingViewWidget({ symbol }: { symbol: string }) {
  const containerId = `tv-widget-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;

    loadTradingViewScript().then(() => {
      if (cancelled || !container || !window.TradingView) return;

      container.innerHTML = "";
      // allow_symbol_change stays false per the project's hard rules — never
      // let a viewer swap to a symbol we haven't fetched/validated ourselves.
      new window.TradingView.widget({
        autosize: true,
        symbol,
        interval: "D",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        allow_symbol_change: false,
        support_host: "https://www.tradingview.com",
        container_id: containerId,
      });
    });

    return () => {
      cancelled = true;
      if (container) container.innerHTML = "";
    };
  }, [symbol, containerId]);

  return (
    <div className="flex h-full w-full flex-col gap-1">
      <div id={containerId} ref={containerRef} className="min-h-0 flex-1" />
      {/* Required attribution — must stay present on every chart embed. */}
      <div className="shrink-0 text-[10px] text-zinc-500">
        <a
          href="https://www.tradingview.com/"
          rel="noopener nofollow"
          target="_blank"
          className="text-amber-500 hover:text-amber-400"
        >
          Track all markets on TradingView
        </a>
      </div>
    </div>
  );
}
