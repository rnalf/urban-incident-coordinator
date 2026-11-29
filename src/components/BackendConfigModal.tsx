"use client";

import React, { useState } from "react";
import { X, Server, CheckCircle2, AlertCircle, RefreshCw, Terminal } from "lucide-react";
import { resolveBackendUrl } from "@/lib/backendClient";

interface BackendConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  backendUrl: string;
  setBackendUrl: (url: string) => void;
  isBackendConnected: boolean;
  setIsBackendConnected: (connected: boolean) => void;
  useLiveBackend: boolean;
  setUseLiveBackend: (useLive: boolean) => void;
}

export default function BackendConfigModal({
  isOpen,
  onClose,
  backendUrl,
  setBackendUrl,
  setIsBackendConnected,
  useLiveBackend,
  setUseLiveBackend,
}: BackendConfigModalProps) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!isOpen) return null;

  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`${resolveBackendUrl(backendUrl)}/health`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setIsBackendConnected(true);
        setTestResult({ ok: true, msg: "Berhasil terhubung ke FastAPI Backend!" });
      } else {
        setIsBackendConnected(false);
        setTestResult({
          ok: false,
          msg: `Server merespons status ${res.status}. Pastikan endpoint /health aktif.`,
        });
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setIsBackendConnected(false);
      setTestResult({
        ok: false,
        msg: `Gagal tersambung: ${errorMsg}. Pastikan backend Python/FastAPI berjalan di ${backendUrl}.`,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-slate-700 dark:text-slate-300" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Integrasi Backend (FastAPI / LangGraph)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <label className="mb-2 block text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
              Pilihan Sumber Data
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUseLiveBackend(false)}
                className={`rounded-lg border p-2.5 text-left transition-colors ${
                  !useLiveBackend
                    ? "border-blue-600 bg-white shadow-sm dark:border-blue-500 dark:bg-slate-800"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Simulasi SSE Bawaan
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                  Mandiri untuk presentasi offline tanpa perlu backend running.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setUseLiveBackend(true)}
                className={`rounded-lg border p-2.5 text-left transition-colors ${
                  useLiveBackend
                    ? "border-blue-600 bg-white shadow-sm dark:border-blue-500 dark:bg-slate-800"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Hubungkan FastAPI Teman
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                  Streaming SSE live dari backend LangGraph teman Anda.
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Base URL FastAPI Server
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={backendUrl}
                onChange={(e) => setBackendUrl(e.target.value)}
                placeholder="http://localhost:8000"
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={testConnection}
                disabled={testing}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {testing ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Server className="h-3.5 w-3.5" />
                )}
                <span>Tes Ping</span>
              </button>
            </div>
          </div>

          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                testResult.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <span>{testResult.msg}</span>
            </div>
          )}

          <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <Terminal className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
              <span>Panduan untuk Teman Backend (FastAPI Endpoint):</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Teman Anda cukup membuat 2 endpoint di FastAPI:
            </p>
            <ul className="list-disc space-y-0.5 pl-5 font-mono text-[10px] text-slate-600 dark:text-slate-300">
              <li>GET /health &rarr; &#123; &quot;status&quot;: &quot;ok&quot; &#125;</li>
              <li>GET /api/stream?incident_id=... &rarr; Server-Sent Events (SSE)</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-200 p-4 dark:border-slate-800">
          <button
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            Simpan & Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
