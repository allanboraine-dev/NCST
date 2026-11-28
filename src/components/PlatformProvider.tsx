"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  NCST_TENANT_ID,
  SEED_AUDIT_LOGS,
  SEED_CALENDAR,
  SEED_GROWTH_WHEELS,
  SEED_KIOSK,
  SEED_SMMES,
  SEED_SYB,
  SEED_TASKS,
  SEED_USAGE_LEDGER,
  SEED_USERS,
} from "@/lib/data/seed-data";
import { enqueueOfflineItem, listOfflineItems, markOfflineItemsSynced } from "@/lib/offline-db";
import { canOverrideRobodtGate } from "@/lib/popia";
import type {
  AuditLogEntry,
  CalendarSession,
  GrowthWheelAssessment,
  GrowthWheelDimension,
  GrowthWheelScores,
  InterventionTask,
  KioskEnquiry,
  OfflineQueueItem,
  RobodtStage,
  SmmeRecord,
  SybDiagnostic,
  UsageLedgerEntry,
  UserProfile,
  UserRole,
} from "@/types/domain";
import { GROWTH_WHEEL_DIMENSIONS } from "@/types/domain";

interface PlatformContextValue {
  currentUser: UserProfile;
  switchRole: (role: UserRole) => void;
  allUsers: UserProfile[];
  smmes: SmmeRecord[];
  visibleSmmes: SmmeRecord[];
  growthWheels: GrowthWheelAssessment[];
  tasks: InterventionTask[];
  sybDiagnostics: SybDiagnostic[];
  kioskEnquiries: KioskEnquiry[];
  calendarSessions: CalendarSession[];
  usageLedger: UsageLedgerEntry[];
  auditLogs: AuditLogEntry[];
  offlineQueue: OfflineQueueItem[];
  isOnline: boolean;
  aiMonthlyCapZar: number;
  aiThrottlePct: number;
  currentAiSpendZar: number;
  addSmme: (input: Omit<SmmeRecord, "id" | "tenant_id" | "created_at" | "popia_consent_at">) => void;
  saveGrowthWheel: (
    smmeId: string,
    scores: GrowthWheelScores,
    notes: string,
    threshold?: number,
    syncedFromOffline?: boolean
  ) => { createdTasksCount: number };
  saveSybDiagnostic: (
    smmeId: string,
    answers: Record<string, number | boolean | string>,
    totalScore: number,
    recommendedTier: SmmeRecord["syb_tier"],
    baselineSummary: string
  ) => void;
  advanceRobodtStage: (
    smmeId: string,
    toStage: RobodtStage,
    isOverride: boolean,
    overrideReason?: string
  ) => { ok: boolean; error?: string };
  updateTaskStatus: (taskId: string, status: InterventionTask["status"]) => void;
  addKioskEnquiry: (
    input: Omit<KioskEnquiry, "id" | "tenant_id" | "created_at" | "status">
  ) => void;
  updateKioskStatus: (id: string, status: KioskEnquiry["status"]) => void;
  addCalendarSession: (
    input: Omit<CalendarSession, "id" | "tenant_id" | "status">
  ) => { ok: boolean; conflict?: string };
  logUsage: (
    entry: Omit<UsageLedgerEntry, "id" | "tenant_id" | "created_at" | "created_by">
  ) => { ok: boolean; throttled?: boolean; reason?: string };
  queueOfflineFieldCapture: (
    type: OfflineQueueItem["type"],
    smmeId: string,
    smmeName: string,
    payload: Record<string, unknown>
  ) => Promise<void>;
  syncOfflineQueue: () => Promise<number>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile>(SEED_USERS[0]);
  const [smmes, setSmmes] = useState<SmmeRecord[]>(SEED_SMMES);
  const [growthWheels, setGrowthWheels] = useState<GrowthWheelAssessment[]>(SEED_GROWTH_WHEELS);
  const [tasks, setTasks] = useState<InterventionTask[]>(SEED_TASKS);
  const [sybDiagnostics, setSybDiagnostics] = useState<SybDiagnostic[]>(SEED_SYB);
  const [kioskEnquiries, setKioskEnquiries] = useState<KioskEnquiry[]>(SEED_KIOSK);
  const [calendarSessions, setCalendarSessions] = useState<CalendarSession[]>(SEED_CALENDAR);
  const [usageLedger, setUsageLedger] = useState<UsageLedgerEntry[]>(SEED_USAGE_LEDGER);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(SEED_AUDIT_LOGS);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const aiMonthlyCapZar = 15000;
  const aiThrottlePct = 85;

  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    listOfflineItems().then(setOfflineQueue).catch(() => undefined);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const switchRole = useCallback((role: UserRole) => {
    const matched = SEED_USERS.find((u) => u.role === role);
    if (matched) {
      setCurrentUser(matched);
      return;
    }
    setCurrentUser({
      id: "22222222-2222-2222-2222-222222222299",
      tenant_id: NCST_TENANT_ID,
      smme_id: role === "smme_staff" ? "33333333-3333-3333-3333-333333333301" : null,
      full_name: role === "smme_staff" ? "Thabo (SMME Staff)" : "NCST User",
      email: `${role}@ncst-demo.org.za`,
      role,
      facility: "Kimberley Hub A",
      active: true,
    });
  }, []);

  const visibleSmmes = useMemo(() => {
    if (currentUser.role === "smme_owner" || currentUser.role === "smme_staff") {
      return smmes.filter((s) => s.id === currentUser.smme_id);
    }
    return smmes;
  }, [currentUser.role, currentUser.smme_id, smmes]);

  const currentAiSpendZar = useMemo(
    () => usageLedger.reduce((sum, entry) => sum + entry.cost_zar, 0),
    [usageLedger]
  );

  const appendAudit = useCallback(
    (action: string, entityType: string, entityId: string, details: string) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        tenant_id: NCST_TENANT_ID,
        actor_name: currentUser.full_name,
        actor_role: currentUser.role,
        action,
        entity_type: entityType,
        entity_id: entityId,
        details,
        created_at: new Date().toISOString(),
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    [currentUser.full_name, currentUser.role]
  );

  const addSmme = useCallback(
    (input: Omit<SmmeRecord, "id" | "tenant_id" | "created_at" | "popia_consent_at">) => {
      const now = new Date().toISOString();
      const newSmme: SmmeRecord = {
        ...input,
        id: `smme-${Date.now()}`,
        tenant_id: NCST_TENANT_ID,
        popia_consent_at: now,
        created_at: now,
      };
      setSmmes((prev) => [newSmme, ...prev]);
      appendAudit("SMME_REGISTERED", "smme", newSmme.id, `Registered ${newSmme.trading_name} with POPIA consent.`);
    },
    [appendAudit]
  );

  const saveGrowthWheel = useCallback(
    (
      smmeId: string,
      scores: GrowthWheelScores,
      notes: string,
      threshold = 3,
      syncedFromOffline = false
    ) => {
      const existing = growthWheels.filter((g) => g.smme_id === smmeId);
      const nextVersion = existing.reduce((max, g) => Math.max(max, g.version), 0) + 1;
      const total = GROWTH_WHEEL_DIMENSIONS.reduce((sum, dim) => sum + scores[dim], 0);
      const avg = Number((total / GROWTH_WHEEL_DIMENSIONS.length).toFixed(2));

      const assessment: GrowthWheelAssessment = {
        id: `gw-${Date.now()}`,
        tenant_id: NCST_TENANT_ID,
        smme_id: smmeId,
        version: nextVersion,
        assessed_by: currentUser.full_name,
        assessed_at: new Date().toISOString(),
        scores,
        average_score: avg,
        notes,
        synced_from_offline: syncedFromOffline,
      };
      setGrowthWheels((prev) => [assessment, ...prev]);

      const targetSmme = smmes.find((s) => s.id === smmeId);
      const lowDimensions: GrowthWheelDimension[] = GROWTH_WHEEL_DIMENSIONS.filter(
        (dim) => scores[dim] < threshold
      );

      if (lowDimensions.length > 0 && targetSmme) {
        const dueDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
        const newTasks: InterventionTask[] = lowDimensions.map((dim, idx) => ({
          id: `task-${Date.now()}-${idx}`,
          tenant_id: NCST_TENANT_ID,
          smme_id: smmeId,
          smme_name: targetSmme.trading_name,
          assigned_edo_id: targetSmme.assigned_edo_id || currentUser.id,
          assigned_edo_name: targetSmme.assigned_edo_name,
          title: `${dim} intervention required (scored ${scores[dim]}/5, below ${threshold}/5 threshold)`,
          source: "Growth Wheel Auto-Trigger",
          dimension: dim,
          priority: scores[dim] === 1 ? "Critical" : "High",
          status: "Open",
          due_date: dueDate,
          created_at: new Date().toISOString(),
        }));
        setTasks((prev) => [...newTasks, ...prev]);
      }

      appendAudit(
        "GROWTH_WHEEL_SAVED",
        "growth_wheel",
        assessment.id,
        `Saved Growth Wheel v${nextVersion} (avg ${avg}/5). Auto-created ${lowDimensions.length} EDO tasks.`
      );

      return { createdTasksCount: lowDimensions.length };
    },
    [appendAudit, currentUser.full_name, currentUser.id, growthWheels, smmes]
  );

  const saveSybDiagnostic = useCallback(
    (
      smmeId: string,
      answers: Record<string, number | boolean | string>,
      totalScore: number,
      recommendedTier: SmmeRecord["syb_tier"],
      baselineSummary: string
    ) => {
      const diag: SybDiagnostic = {
        id: `syb-${Date.now()}`,
        tenant_id: NCST_TENANT_ID,
        smme_id: smmeId,
        completed_at: new Date().toISOString(),
        answers,
        total_score: totalScore,
        recommended_tier: recommendedTier,
        baseline_summary: baselineSummary,
      };
      setSybDiagnostics((prev) => [diag, ...prev]);
      setSmmes((prev) =>
        prev.map((s) =>
          s.id === smmeId ? { ...s, syb_score: totalScore, syb_tier: recommendedTier } : s
        )
      );
      appendAudit(
        "SYB_DIAGNOSTIC_COMPLETED",
        "smme",
        smmeId,
        `ILO SYB Diagnostic scored ${totalScore}/100 -> ${recommendedTier}.`
      );
    },
    [appendAudit]
  );

  const advanceRobodtStage = useCallback(
    (smmeId: string, toStage: RobodtStage, isOverride: boolean, overrideReason?: string) => {
      const target = smmes.find((s) => s.id === smmeId);
      if (!target) return { ok: false, error: "SMME not found." };

      if (isOverride && !canOverrideRobodtGate(currentUser.role)) {
        return {
          ok: false,
          error: "Only CEO or Programme Manager roles can authorize a ROBODT stage-gate override.",
        };
      }
      if (isOverride && !overrideReason?.trim()) {
        return { ok: false, error: "An audit reason is required for stage-gate overrides." };
      }

      setSmmes((prev) =>
        prev.map((s) =>
          s.id === smmeId
            ? { ...s, robodt_stage: toStage, stage_entered_at: new Date().toISOString() }
            : s
        )
      );

      const gateTask: InterventionTask = {
        id: `task-gate-${Date.now()}`,
        tenant_id: NCST_TENANT_ID,
        smme_id: smmeId,
        smme_name: target.trading_name,
        assigned_edo_id: target.assigned_edo_id || currentUser.id,
        assigned_edo_name: target.assigned_edo_name,
        title: `Complete ${toStage} stage onboarding & exit evidence pack`,
        source: "ROBODT Stage Gate",
        priority: "Medium",
        status: "Open",
        due_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        created_at: new Date().toISOString(),
      };
      setTasks((prev) => [gateTask, ...prev]);

      appendAudit(
        isOverride ? "ROBODT_STAGE_OVERRIDE" : "ROBODT_STAGE_TRANSITION",
        "smme",
        smmeId,
        `${target.trading_name}: ${target.robodt_stage} -> ${toStage}${
          isOverride ? ` (Override: ${overrideReason})` : ""
        }`
      );

      return { ok: true };
    },
    [appendAudit, currentUser.id, currentUser.role, smmes]
  );

  const updateTaskStatus = useCallback((taskId: string, status: InterventionTask["status"]) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
  }, []);

  const addKioskEnquiry = useCallback(
    (input: Omit<KioskEnquiry, "id" | "tenant_id" | "created_at" | "status">) => {
      const entry: KioskEnquiry = {
        ...input,
        id: `kiosk-${Date.now()}`,
        tenant_id: NCST_TENANT_ID,
        status: "Waiting",
        created_at: new Date().toISOString(),
      };
      setKioskEnquiries((prev) => [entry, ...prev]);
      appendAudit(
        "KIOSK_ENQUIRY_LOGGED",
        "kiosk_enquiry",
        entry.id,
        `${entry.channel} enquiry from ${entry.visitor_name} (${entry.enterprise_name}) routed to ${entry.routed_edo_name}.`
      );
    },
    [appendAudit]
  );

  const updateKioskStatus = useCallback((id: string, status: KioskEnquiry["status"]) => {
    setKioskEnquiries((prev) => prev.map((k) => (k.id === id ? { ...k, status } : k)));
  }, []);

  const addCalendarSession = useCallback(
    (input: Omit<CalendarSession, "id" | "tenant_id" | "status">) => {
      const startMs = new Date(input.start_time).getTime();
      const endMs = new Date(input.end_time).getTime();
      const conflict = calendarSessions.find((s) => {
        if (s.edo_name !== input.edo_name || s.status === "Cancelled") return false;
        const sStart = new Date(s.start_time).getTime();
        const sEnd = new Date(s.end_time).getTime();
        return startMs < sEnd && endMs > sStart;
      });
      if (conflict) {
        return {
          ok: false,
          conflict: `Schedule conflict for ${input.edo_name}: overlaps with "${conflict.title}".`,
        };
      }
      const session: CalendarSession = {
        ...input,
        id: `cal-${Date.now()}`,
        tenant_id: NCST_TENANT_ID,
        status: "Scheduled",
      };
      setCalendarSessions((prev) => [session, ...prev]);
      return { ok: true };
    },
    [calendarSessions]
  );

  const logUsage = useCallback(
    (entry: Omit<UsageLedgerEntry, "id" | "tenant_id" | "created_at" | "created_by">) => {
      const projected = currentAiSpendZar + entry.cost_zar;
      if (projected > aiMonthlyCapZar) {
        return {
          ok: false,
          throttled: true,
          reason: `Monthly AI & Messaging cap (R${aiMonthlyCapZar.toLocaleString()}) reached.`,
        };
      }
      const record: UsageLedgerEntry = {
        ...entry,
        id: `use-${Date.now()}`,
        tenant_id: NCST_TENANT_ID,
        created_by: currentUser.full_name,
        created_at: new Date().toISOString(),
      };
      setUsageLedger((prev) => [record, ...prev]);
      const pct = (projected / aiMonthlyCapZar) * 100;
      return { ok: true, throttled: pct >= aiThrottlePct };
    },
    [aiMonthlyCapZar, aiThrottlePct, currentAiSpendZar, currentUser.full_name]
  );

  const queueOfflineFieldCapture = useCallback(
    async (
      type: OfflineQueueItem["type"],
      smmeId: string,
      smmeName: string,
      payload: Record<string, unknown>
    ) => {
      const item: OfflineQueueItem = {
        id: `off-${Date.now()}`,
        type,
        smme_id: smmeId,
        smme_name: smmeName,
        payload,
        captured_at: new Date().toISOString(),
        synced: false,
      };
      await enqueueOfflineItem(item);
      setOfflineQueue((prev) => [item, ...prev]);
    },
    []
  );

  const syncOfflineQueue = useCallback(async () => {
    const pending = offlineQueue.filter((item) => !item.synced);
    if (pending.length === 0) return 0;

    for (const item of pending) {
      if (item.type === "growth_wheel" && item.payload.scores) {
        saveGrowthWheel(
          item.smme_id,
          item.payload.scores as GrowthWheelScores,
          String(item.payload.notes || "Captured offline in field"),
          3,
          true
        );
      } else {
        appendAudit(
          "FIELD_NOTE_SYNCED",
          "smme",
          item.smme_id,
          `Offline field note synced for ${item.smme_name}: ${String(item.payload.note || "")}`
        );
      }
    }
    const ids = pending.map((p) => p.id);
    await markOfflineItemsSynced(ids);
    setOfflineQueue((prev) =>
      prev.map((item) => (ids.includes(item.id) ? { ...item, synced: true } : item))
    );
    return pending.length;
  }, [appendAudit, offlineQueue, saveGrowthWheel]);

  const value: PlatformContextValue = {
    currentUser,
    switchRole,
    allUsers: SEED_USERS,
    smmes,
    visibleSmmes,
    growthWheels,
    tasks,
    sybDiagnostics,
    kioskEnquiries,
    calendarSessions,
    usageLedger,
    auditLogs,
    offlineQueue,
    isOnline,
    aiMonthlyCapZar,
    aiThrottlePct,
    currentAiSpendZar,
    addSmme,
    saveGrowthWheel,
    saveSybDiagnostic,
    advanceRobodtStage,
    updateTaskStatus,
    addKioskEnquiry,
    updateKioskStatus,
    addCalendarSession,
    logUsage,
    queueOfflineFieldCapture,
    syncOfflineQueue,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error("usePlatform must be used within PlatformProvider");
  return ctx;
}
