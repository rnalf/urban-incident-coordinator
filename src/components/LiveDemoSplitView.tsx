"use client";

import React from "react";
import CitizenPortal from "./CitizenPortal";
import AgentConsole from "./AgentConsole";
import ExecutiveDashboard from "./ExecutiveDashboard";
import { AgentLog, AgentState, AuthSession, IncidentReport, MultiAgentDecision } from "@/types";
import { Sparkles, ArrowRight } from "lucide-react";

interface LiveDemoSplitViewProps {
  session?: AuthSession;
  incidentsList: IncidentReport[];
  currentIncident: IncidentReport;
  onSelectIncident: (inc: IncidentReport) => void;
  onSubmitReport: (report: IncidentReport) => void;
  onApproveDispatch: (incidentId: string) => void;
  onCompleteIncident: (incidentId: string) => void;
  agentStates: AgentState[];
  logs: AgentLog[];
  isSimulating: boolean;
  onStartSimulation: () => void;
  decision: MultiAgentDecision | null;
  speedMultiplier: number;
  setSpeedMultiplier: (s: number) => void;
}

export default function LiveDemoSplitView({
  session,
  incidentsList,
  currentIncident,
  onSelectIncident,
  onSubmitReport,
  onApproveDispatch,
  onCompleteIncident,
  agentStates,
  logs,
  isSimulating,
  onStartSimulation,
  decision,
  speedMultiplier,
  setSpeedMultiplier,
}: LiveDemoSplitViewProps) {
  const completedCount = agentStates.filter((a) => a.status === "completed").length;

  return (
    <div className="space-y-8">
      {/* Presentation Stage Guide Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Sparkles className="h-3 w-3 text-slate-600 dark:text-slate-300" />
              Skenario Live Demo Juri Hackathon
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Alur End-to-End: Warga Lapor &rarr; Penalaran 4 Agen &rarr; Disposisi Tugas
            </span>
          </div>
          <h2 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            Simulasi Kasus: Jalan Amblas Depan Pasar Menjelang Hujan Badai
          </h2>
        </div>

        {/* Workflow steps indicator */}
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1 font-semibold text-slate-900 dark:text-slate-100">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white dark:bg-blue-600">
              1
            </span>
            <span>Input Warga</span>
          </div>
          <ArrowRight className="h-3 w-3 text-slate-400" />
          <div
            className={`flex items-center gap-1 font-semibold ${
              isSimulating
                ? "animate-pulse text-amber-700 dark:text-amber-400"
                : completedCount > 0
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-slate-400"
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                completedCount > 0
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              2
            </span>
            <span>Penalaran 4 Agen ({completedCount}/4)</span>
          </div>
          <ArrowRight className="h-3 w-3 text-slate-400" />
          <div
            className={`flex items-center gap-1 font-semibold ${
              completedCount === 4
                ? "text-slate-900 dark:text-white"
                : "text-slate-400"
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                completedCount === 4
                  ? "bg-blue-600 text-white dark:bg-blue-600"
                  : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              3
            </span>
            <span>Human-in-the-Loop</span>
          </div>
        </div>
      </div>

      {/* Section 1: Citizen Report */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white dark:bg-blue-600">
            1
          </span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Langkah 1: Laporan Masuk dari Warga (Input Tidak Terstruktur)
          </h3>
        </div>
        <CitizenPortal
          session={session}
          onSubmitReport={onSubmitReport}
          isSubmitting={isSimulating}
        />
      </div>

      {/* Section 2: Agent Orchestration Console */}
      <div className="space-y-3 border-t border-slate-200 pt-2 dark:border-slate-800">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white dark:bg-blue-600">
            2
          </span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Langkah 2: Proses Berpikir Multi-Agen (Live Orchestration Console)
          </h3>
        </div>
        <AgentConsole
          currentIncident={currentIncident}
          agentStates={agentStates}
          logs={logs}
          isSimulating={isSimulating}
          onStartSimulation={onStartSimulation}
          decision={decision}
          onGoToExecutive={() => {
            const el = document.getElementById("executive-section");
            el?.scrollIntoView({ behavior: "smooth" });
          }}
          speedMultiplier={speedMultiplier}
          setSpeedMultiplier={setSpeedMultiplier}
        />
      </div>

      {/* Section 3: Executive Decision & Heatmap */}
      <div id="executive-section" className="space-y-3 border-t border-slate-200 pt-2 dark:border-slate-800">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white dark:bg-blue-600">
            3
          </span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Langkah 3: Kartu Keputusan Cerdas, Peta Insiden, & Human-in-the-Loop
          </h3>
        </div>
        <ExecutiveDashboard
          session={session}
          incidentsList={incidentsList}
          currentIncident={currentIncident}
          decision={decision}
          onSelectIncident={onSelectIncident}
          onApproveDispatch={onApproveDispatch}
          onCompleteIncident={onCompleteIncident}
        />
      </div>
    </div>
  );
}
