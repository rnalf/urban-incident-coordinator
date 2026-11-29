"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import confetti from "canvas-confetti";
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  MapPin,
  FileText,
  Users,
  CloudRain,
  ChevronRight,
  Building2,
  AlertTriangle,
} from "lucide-react";
import { AuthSession, IncidentReport, MultiAgentDecision } from "@/types";
import { MOCK_DECISION_FOR_JALAN_AMBLAS } from "@/lib/mockData";
import SPTModal from "./SPTModal";

const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false });

interface ExecutiveDashboardProps {
  session?: AuthSession;
  incidentsList: IncidentReport[];
  currentIncident: IncidentReport;
  decision: MultiAgentDecision | null;
  onSelectIncident?: (incident: IncidentReport) => void;
  onApproveDispatch?: (incidentId: string) => void;
  onCompleteIncident?: (incidentId: string) => void;
}

export default function ExecutiveDashboard({
  session,
  incidentsList,
  currentIncident,
  decision = MOCK_DECISION_FOR_JALAN_AMBLAS,
  onSelectIncident,
  onApproveDispatch,
  onCompleteIncident,
}: ExecutiveDashboardProps) {
  const activeDecision = decision || MOCK_DECISION_FOR_JALAN_AMBLAS;
  const [isSPTModalOpen, setIsSPTModalOpen] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<"reasoning" | "spt" | "citizen-msg">("reasoning");

  const isDispatched =
    currentIncident.status === "DISPATCHED" || currentIncident.status === "SELESAI";

  const handleApproveAndDispatch = () => {
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#0044e4", "#10b981", "#2563eb"],
    });

    if (onApproveDispatch) {
      onApproveDispatch(currentIncident.id);
    }
  };

  const criticalCount = incidentsList.filter(
    (inc) => inc.category === "Bencana" || inc.category === "Infrastruktur"
  ).length;
  const dispatchedCount = incidentsList.filter(
    (inc) => inc.status === "DISPATCHED" || inc.status === "SELESAI"
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Metric KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Laporan Aktif Hari Ini</span>
            <Building2 className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {incidentsList.length}
            </span>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              terdata
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Prioritas Kritis (P1)</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-rose-600 dark:text-rose-400">
              {criticalCount}
            </span>
            <span className="text-xs font-medium text-rose-500 dark:text-rose-400">
              Butuh Tindakan
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Unit Lapangan Aktif</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {dispatchedCount} Tim
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">PUPR & Dishub</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Rata-Rata Respon</span>
            <Clock className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">18 Menit</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">SLA &lt; 45 mnt</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Interactive Map & Incident Feed */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <MapPin className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                  Peta Sebaran Insiden Kota
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Visualisasi sebaran insiden berdasarkan skor urgensi AI & kondisi cuaca
                </p>
              </div>

              <div className="flex items-center gap-2 text-[10px]">
                <span className="flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                  <span className="h-2 w-2 rounded-full bg-rose-500" /> P1 Kritis
                </span>
                <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> P2 Tinggi
                </span>
                <span className="flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400">
                  <span className="h-2 w-2 rounded-full bg-blue-500" /> P3 Sedang
                </span>
              </div>
            </div>

            <LeafletMap
              mode="heatmap"
              center={[currentIncident.location.latitude, currentIncident.location.longitude]}
              zoom={13}
              incidents={incidentsList}
              selectedIncident={currentIncident}
              onSelectIncident={(inc) => {
                if (onSelectIncident) onSelectIncident(inc);
              }}
              height="340px"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h4 className="mb-3 text-xs font-semibold uppercase text-slate-900 dark:text-slate-100">
              Daftar Insiden Terverifikasi
            </h4>
            <div className="space-y-2">
              {incidentsList.map((inc) => {
                const isSelected = inc.id === currentIncident.id;
                const incDone = inc.status === "DISPATCHED" || inc.status === "SELESAI";
                return (
                  <div
                    key={inc.id}
                    onClick={() => onSelectIncident && onSelectIncident(inc)}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${
                      isSelected
                        ? "border-blue-600 bg-slate-50 shadow-sm dark:border-blue-500 dark:bg-slate-800"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                        <img
                          src={inc.photoUrl}
                          alt={inc.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {inc.id}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                            {inc.category}
                          </span>
                        </div>
                        <h5 className="line-clamp-1 text-xs font-bold text-slate-900 dark:text-white">
                          {inc.title}
                        </h5>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          {inc.location.address} &middot; {inc.timestamp}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
                          incDone
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                            : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                        }`}
                      >
                        {incDone ? inc.status : "MENUNGGU OPERATOR"}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Smart Decision Card & Human-in-the-Loop */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    KARTU KEPUTUSAN CERDAS
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Rekomendasi Multi-Agen
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {currentIncident.title}
                </h3>
              </div>

              <div className="flex flex-col items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                <span className="text-base font-bold leading-none">
                  {activeDecision.urgencyScore}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider">
                  {activeDecision.priorityLevel} {activeDecision.severity}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <span className="mb-1 block text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Kewenangan Instansi Pelaksana (RAG)
                </span>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {activeDecision.primaryAgency.name}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                  {activeDecision.primaryAgency.reason}
                </p>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeDecision.supportAgencies.map((sa) => (
                    <span
                      key={sa.code}
                      className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      + {sa.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                    <CloudRain className="h-3 w-3" />
                    Konteks Cuaca
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10px] text-slate-600 dark:text-slate-300">
                    {activeDecision.spatialAndWeatherContext.rainProbability}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-800 dark:text-slate-200">
                    <Building2 className="h-3 w-3" />
                    Fasilitas Vital
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10px] text-slate-600 dark:text-slate-300">
                    {activeDecision.spatialAndWeatherContext.vitalFacilityNearby} (
                    {activeDecision.spatialAndWeatherContext.distanceToFacilityMeters}m)
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Tim Lapangan Dialokasikan
                  </span>
                  <span className="font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                    Jarak: {activeDecision.allocatedTeam.distanceKm} km (ETA:{" "}
                    {activeDecision.allocatedTeam.etaMinutes} mnt)
                  </span>
                </div>
                <div className="mt-1 font-bold text-slate-900 dark:text-white">
                  {activeDecision.allocatedTeam.teamName}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {activeDecision.allocatedTeam.currentLocation} &middot;{" "}
                  {activeDecision.allocatedTeam.personnelCount} Personel Siaga
                </div>
              </div>
            </div>

            {/* Deep Detail Switcher Tabs */}
            <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
              <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs dark:border-slate-800 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setActiveDetailTab("reasoning")}
                  className={`flex-1 rounded-md py-1 text-center font-medium transition-colors ${
                    activeDetailTab === "reasoning"
                      ? "bg-white font-semibold text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Rantai Penalaran
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab("spt")}
                  className={`flex-1 rounded-md py-1 text-center font-medium transition-colors ${
                    activeDetailTab === "spt"
                      ? "bg-white font-semibold text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Draf Dokumen SPT
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab("citizen-msg")}
                  className={`flex-1 rounded-md py-1 text-center font-medium transition-colors ${
                    activeDetailTab === "citizen-msg"
                      ? "bg-white font-semibold text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Pesan Warga
                </button>
              </div>

              {activeDetailTab === "reasoning" && (
                <div className="mt-3 space-y-2 text-[11px]">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                    <span className="mb-1 block font-semibold text-slate-900 dark:text-white">
                      Dasar Hukum & Regulasi (RAG Verified):
                    </span>
                    <ul className="list-disc space-y-1 pl-4 text-slate-600 dark:text-slate-300">
                      {activeDecision.legalBases.map((lb, i) => (
                        <li key={i}>
                          <strong>
                            {lb.regulation} {lb.article}
                          </strong>
                          : {lb.summary}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                    <span className="mb-0.5 block font-semibold text-slate-900 dark:text-white">
                      Hasil Audit Mandiri (Critic Agent):
                    </span>
                    <p className="text-slate-600 dark:text-slate-300">
                      {activeDecision.criticAudit.correctionNote}
                    </p>
                    <span className="mt-1 block font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                      Skor Validitas: {activeDecision.criticAudit.confidenceScore}% (Tanpa Konflik)
                    </span>
                  </div>
                </div>
              )}

              {activeDetailTab === "spt" && (
                <div className="mt-3 space-y-2 text-[11px]">
                  <div className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    <div className="flex justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      <span>No: {activeDecision.draftSPT.sptNumber}</span>
                      <span>SLA: {activeDecision.draftSPT.slaHours} Jam</span>
                    </div>
                    <p className="line-clamp-2 font-medium text-slate-900 dark:text-white">
                      &ldquo;{activeDecision.draftSPT.mission}&rdquo;
                    </p>
                    <div className="pt-1 text-[10px] text-slate-500 dark:text-slate-400">
                      Pejabat: {activeDecision.draftSPT.signatory} (
                      {activeDecision.draftSPT.signatoryPosition})
                    </div>
                  </div>
                  <button
                    onClick={() => setIsSPTModalOpen(true)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
                    Buka Format Cetak Resmi SPT
                  </button>
                </div>
              )}

              {activeDetailTab === "citizen-msg" && (
                <div className="mt-3 space-y-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    <div className="flex items-center justify-between pb-1 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      <span>📱 WhatsApp Notifikasi Otomatis</span>
                      <span>{activeDecision.citizenResponseDraft.recipient}</span>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-[11px] leading-relaxed text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                      {activeDecision.citizenResponseDraft.message}
                      <span className="mt-1 block text-right text-[9px] text-slate-400">
                        19:54 ✓✓
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Human-in-the-Loop Action Bar */}
            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              {currentIncident.status === "SELESAI" ? (
                <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3.5 text-center dark:border-emerald-500/30 dark:bg-emerald-500/15">
                  <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    PENANGANAN SELESAI
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    Insiden ini telah ditandai selesai ditangani.
                  </p>
                </div>
              ) : isDispatched ? (
                <div className="space-y-2">
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-center dark:border-blue-500/30 dark:bg-blue-500/10">
                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-blue-800 dark:text-blue-300">
                      <CheckCircle2 className="h-4 w-4" />
                      TIM LAPANGAN SEDANG BERTUGAS
                    </div>
                    <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-300">
                      Tandai selesai setelah penanganan di lokasi benar-benar tuntas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCompleteIncident?.(currentIncident.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Tandai Selesai</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={handleApproveAndDispatch}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Approve & Dispatch Tim Lapangan</span>
                  </button>
                  <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                    <ShieldAlert className="h-3 w-3 text-slate-400" />
                    <span>Verifikasi Human-in-the-Loop sesuai SOP Kedaruratan Perda 2026</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <SPTModal
        decision={activeDecision}
        isOpen={isSPTModalOpen}
        onClose={() => setIsSPTModalOpen(false)}
      />
    </div>
  );
}
