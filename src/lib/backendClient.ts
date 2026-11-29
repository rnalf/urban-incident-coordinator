import { AgentLog, AgentState, IncidentReport, MultiAgentDecision } from "@/types";

/**
 * Jembatan ke repo backend `urban-back` (Express + LangGraph).
 * Kontrak endpoint:
 *   GET  /health
 *   POST /api/incidents  -> { incident: { id } }
 *   GET  /api/stream?incident_id=<id>  -> SSE (text/event-stream)
 */

const DEFAULT_BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export function resolveBackendUrl(override?: string): string {
  return (override || DEFAULT_BACKEND_URL).replace(/\/+$/, "");
}

/**
 * Backend menyimpan incident dengan UUID sendiri, jadi laporan dari frontend
 * harus dikirim dulu. UUID inilah yang dipakai untuk membuka SSE.
 */
export async function createBackendIncident(
  report: IncidentReport,
  backendUrl?: string
): Promise<string> {
  const response = await fetch(`${resolveBackendUrl(backendUrl)}/api/incidents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      description: report.rawText,
      location: report.location.address,
      latitude: report.location.latitude,
      longitude: report.location.longitude,
      imageUrl: report.photoUrl,
    }),
  });

  if (!response.ok) {
    throw new Error(`POST /api/incidents gagal (status ${response.status})`);
  }

  const payload = (await response.json()) as { incident?: { id?: string } };
  if (!payload.incident?.id) {
    throw new Error("Backend tidak mengembalikan incident.id");
  }
  return payload.incident.id;
}

type RawLog = Omit<AgentLog, "timestamp"> & { timestamp?: string };
type RawState = Omit<AgentState, "status" | "logs"> & {
  status?: string;
  logs?: RawLog[];
};
type RawDecision = Omit<
  MultiAgentDecision,
  "spatialAndWeatherContext" | "citizenResponseDraft"
> & {
  spatialAndWeatherContext?: Record<string, unknown>;
  citizenResponseDraft?: Record<string, unknown>;
};

function toDisplayTime(timestamp?: string): string {
  if (!timestamp) {
    return new Date().toLocaleTimeString("id-ID", { hour12: false });
  }
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return timestamp;
  return parsed.toLocaleTimeString("id-ID", { hour12: false });
}

function normalizeLog(raw: RawLog): AgentLog {
  return { ...raw, timestamp: toDisplayTime(raw.timestamp) } as AgentLog;
}

const VALID_STATUSES: AgentState["status"][] = [
  "idle",
  "running",
  "completed",
  "flagged",
];

function normalizeState(raw: RawState): AgentState {
  const status = VALID_STATUSES.includes(raw.status as AgentState["status"])
    ? (raw.status as AgentState["status"])
    : "idle"; // backend mengirim "pending" untuk state awal

  return {
    ...raw,
    status,
    logs: (raw.logs || []).map(normalizeLog),
  } as AgentState;
}

function normalizeDecision(raw: RawDecision): MultiAgentDecision {
  const weather = raw.spatialAndWeatherContext || {};
  const citizen = raw.citizenResponseDraft || {};
  const channel =
    citizen.channel === "WhatsApp" || citizen.channel === "SMS"
      ? citizen.channel
      : "Aplikasi Lapor";

  return {
    ...(raw as unknown as MultiAgentDecision),
    spatialAndWeatherContext: {
      ...(weather as MultiAgentDecision["spatialAndWeatherContext"]),
      rainProbability: String(weather.rainProbability ?? "-"),
      // Backend mengirim null bila jarak fasilitas tidak tersedia.
      distanceToFacilityMeters: Number.isFinite(weather.distanceToFacilityMeters)
        ? (weather.distanceToFacilityMeters as number)
        : 0,
    },
    citizenResponseDraft: {
      ...(citizen as MultiAgentDecision["citizenResponseDraft"]),
      channel,
    },
  };
}

export type BackendIncidentStatus =
  | "queued"
  | "processing"
  | "awaiting_approval"
  | "approved"
  | "dispatched"
  | "in_progress"
  | "resolved"
  | "flagged"
  | "rejected"
  | "failed";

/**
 * Branch `crud`: mencatat persetujuan operator di backend.
 * Transisi yang dipakai frontend: awaiting_approval -> approved -> dispatched.
 */
export async function updateIncidentStatus(
  backendIncidentId: string,
  status: BackendIncidentStatus,
  note: string,
  changedBy: string,
  backendUrl?: string
): Promise<void> {
  const response = await fetch(
    `${resolveBackendUrl(backendUrl)}/api/incidents/${encodeURIComponent(
      backendIncidentId
    )}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, note, changedBy }),
    }
  );

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(
      payload?.error || `PATCH status gagal (status ${response.status})`
    );
  }
}

export interface StreamCallbacks {
  onLog: (log: AgentLog) => void;
  onStates: (states: AgentState[]) => void;
  onDecision: (decision: MultiAgentDecision) => void;
  onError: (message: string) => void;
}

/**
 * Membuka SSE dan memetakan event backend ke tipe frontend.
 * Mengembalikan fungsi cleanup (menutup EventSource).
 */
export function subscribeToIncidentStream(
  backendIncidentId: string,
  backendUrl: string | undefined,
  callbacks: StreamCallbacks
): () => void {
  const source = new EventSource(
    `${resolveBackendUrl(backendUrl)}/api/stream?incident_id=${encodeURIComponent(
      backendIncidentId
    )}`
  );

  source.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data) as {
        type?: string;
        log?: RawLog;
        states?: RawState[];
        decision?: RawDecision;
        error?: string;
      };

      switch (data.type) {
        case "log":
          if (data.log) callbacks.onLog(normalizeLog(data.log));
          break;
        case "state_update":
          if (data.states) callbacks.onStates(data.states.map(normalizeState));
          break;
        case "decision_ready":
          if (data.decision) callbacks.onDecision(normalizeDecision(data.decision));
          source.close();
          break;
        case "error":
          callbacks.onError(data.error || "Pipeline backend gagal");
          source.close();
          break;
        // "agent_progress" diabaikan: frontend sudah punya visualisasi sendiri.
      }
    } catch (err) {
      console.error("Gagal memparse event SSE:", err);
    }
  };

  source.onerror = () => {
    source.close();
    callbacks.onError("Koneksi SSE terputus");
  };

  return () => source.close();
}
