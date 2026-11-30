"use client";

import React, { useMemo, useState } from "react";
import { Building2, Lock, Plus, Search, ShieldCheck, Unlock } from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";
import { canViewUnmaskedPii, maskBankAccount, maskSensitiveId } from "@/lib/popia";
import type { Sector, SmmeRecord } from "@/types/domain";

export default function SmmeCrmPage() {
  const { visibleSmmes, currentUser, addSmme, growthWheels, tasks } = usePlatform();
  const [query, setQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("All");
  const [facilityFilter, setFacilityFilter] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string>(visibleSmmes[0]?.id || "");
  const [showAddForm, setShowAddForm] = useState(false);

  const [newLegalName, setNewLegalName] = useState("");
  const [newTradingName, setNewTradingName] = useState("");
  const [newCipc, setNewCipc] = useState("");
  const [newSector, setNewSector] = useState<Sector>("Manufacturing");
  const [newFacility, setNewFacility] = useState<SmmeRecord["facility"]>("Kimberley Hub A");
  const [newUnitNo, setNewUnitNo] = useState("");
  const [newDistrict, setNewDistrict] = useState("Frances Baard");
  const [newOwner, setNewOwner] = useState("");
  const [newIdNumber, setNewIdNumber] = useState("");
  const [newTaxNo, setNewTaxNo] = useState("");
  const [newVatNo, setNewVatNo] = useState("");
  const [newBbbeeLevel, setNewBbbeeLevel] = useState(1);
  const [newBbbeeExpiry, setNewBbbeeExpiry] = useState("2027-12-31");
  const [newTaxClearanceExpiry, setNewTaxClearanceExpiry] = useState("2027-12-31");
  const [newBankAccount, setNewBankAccount] = useState("");
  const [newMonthlyRevenue, setNewMonthlyRevenue] = useState(0);
  const [newEmployeesCount, setNewEmployeesCount] = useState(1);
  const [newIsPdi, setNewIsPdi] = useState(true);
  const [newIsWomen, setNewIsWomen] = useState(false);
  const [newIsYouth, setNewIsYouth] = useState(false);
  const [newIsDisability, setNewIsDisability] = useState(false);
  const [newAssignedEdo, setNewAssignedEdo] = useState("22222222-2222-2222-2222-222222222203");
  const [newPopiaConsent, setNewPopiaConsent] = useState(false);

  const filtered = useMemo(() => {
    return visibleSmmes.filter((s) => {
      const matchesQ =
        !query ||
        s.trading_name.toLowerCase().includes(query.toLowerCase()) ||
        s.legal_name.toLowerCase().includes(query.toLowerCase()) ||
        s.district.toLowerCase().includes(query.toLowerCase()) ||
        s.cipc_reg_no.toLowerCase().includes(query.toLowerCase());
      const matchesSector = sectorFilter === "All" || s.sector === sectorFilter;
      const matchesFacility = facilityFilter === "All" || s.facility === facilityFilter;
      return matchesQ && matchesSector && matchesFacility;
    });
  }, [facilityFilter, query, sectorFilter, visibleSmmes]);

  const selected = visibleSmmes.find((s) => s.id === selectedId) || filtered[0] || null;
  const unmasked = canViewUnmaskedPii(currentUser.role);

  const edoOptions = [
    { id: "22222222-2222-2222-2222-222222222203", name: "Thandiwe Ndlovu", facility: "Hub A" },
    { id: "22222222-2222-2222-2222-222222222204", name: "Pieter van der Merwe", facility: "Hub B" },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLegalName.trim() || !newTradingName.trim() || !newPopiaConsent) return;
    const edo = edoOptions.find((e) => e.id === newAssignedEdo) || edoOptions[0];
    addSmme({
      legal_name: newLegalName.trim(),
      trading_name: newTradingName.trim(),
      cipc_reg_no: newCipc.trim(),
      tax_no: newTaxNo.trim(),
      vat_no: newVatNo.trim() || null,
      bbbee_level: newBbbeeLevel,
      bbbee_expiry: newBbbeeExpiry,
      tax_clearance_expiry: newTaxClearanceExpiry,
      sector: newSector,
      facility: newFacility,
      unit_no: newUnitNo.trim() || null,
      district: newDistrict.trim() || "Frances Baard",
      assigned_edo_id: edo.id,
      assigned_edo_name: edo.name,
      robodt_stage: "Recruit",
      stage_entered_at: new Date().toISOString(),
      syb_tier: "Pre-Incubation",
      syb_score: 0,
      is_pdi_owned: newIsPdi,
      is_women_owned: newIsWomen,
      is_youth_owned: newIsYouth,
      is_disability_owned: newIsDisability,
      owner_name: newOwner.trim() || "Unnamed Owner",
      owner_id_number: newIdNumber.trim(),
      bank_account_number: newBankAccount.trim(),
      monthly_revenue_zar: newMonthlyRevenue,
      employees_count: newEmployeesCount,
      status: "Active",
    });
    setNewLegalName("");
    setNewTradingName("");
    setNewCipc("");
    setNewOwner("");
    setNewIdNumber("");
    setNewTaxNo("");
    setNewVatNo("");
    setNewBankAccount("");
    setNewUnitNo("");
    setNewMonthlyRevenue(0);
    setNewEmployeesCount(1);
    setNewPopiaConsent(false);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">SMME Master Register &amp; CRM</h1>
          <p className="text-sm text-slate-600">
            Showing {filtered.length} of {visibleSmmes.length} authorized enterprises • POPIA PII{" "}
            {unmasked ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <Unlock className="h-3.5 w-3.5" /> Unmasked ({currentUser.role})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                <Lock className="h-3.5 w-3.5" /> Role-Masked ({currentUser.role})
              </span>
            )}
          </p>
        </div>

        {currentUser.role !== "smme_owner" && currentUser.role !== "smme_staff" && (
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> Register SMME
          </button>
        )}
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border border-emerald-200 p-6 shadow-sm space-y-5"
        >
          {/* Section 1: Enterprise Identity */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-emerald-700" /> Enterprise Identity
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Legal Name *</label>
                <input
                  required
                  placeholder="e.g., Karoo Solar (Pty) Ltd"
                  value={newLegalName}
                  onChange={(e) => setNewLegalName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Trading Name *</label>
                <input
                  required
                  placeholder="e.g., Karoo Solar"
                  value={newTradingName}
                  onChange={(e) => setNewTradingName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">CIPC Reg No. *</label>
                <input
                  required
                  placeholder="e.g., 2024/407378/07"
                  value={newCipc}
                  onChange={(e) => setNewCipc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Sector *</label>
                <select
                  value={newSector}
                  onChange={(e) => setNewSector(e.target.value as Sector)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="ICT">ICT</option>
                  <option value="Renewable Energy">Renewable Energy</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Facility *</label>
                <select
                  value={newFacility}
                  onChange={(e) => setNewFacility(e.target.value as SmmeRecord["facility"])}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="Kimberley Hub A">Kimberley Hub A</option>
                  <option value="Kimberley Hub B">Kimberley Hub B</option>
                  <option value="Rural Field Outreach">Rural Field Outreach</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Unit / Bay No.</label>
                <input
                  placeholder="e.g., Unit A-01, Bay B-04"
                  value={newUnitNo}
                  onChange={(e) => setNewUnitNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">District *</label>
                <select
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="Frances Baard">Frances Baard (Kimberley)</option>
                  <option value="Pixley ka Seme (De Aar)">Pixley ka Seme (De Aar)</option>
                  <option value="Pixley ka Seme (Colesberg)">Pixley ka Seme (Colesberg)</option>
                  <option value="Pixley ka Seme (Prieska)">Pixley ka Seme (Prieska)</option>
                  <option value="ZF Mgcawu (Upington)">ZF Mgcawu (Upington)</option>
                  <option value="ZF Mgcawu (Postmasburg)">ZF Mgcawu (Postmasburg)</option>
                  <option value="John Taolo Gaetsewe (Kuruman)">John Taolo Gaetsewe (Kuruman)</option>
                  <option value="John Taolo Gaetsewe (Kathu)">John Taolo Gaetsewe (Kathu)</option>
                  <option value="Namakwa (Springbok)">Namakwa (Springbok)</option>
                  <option value="Frances Baard (Jan Kempdorp)">Frances Baard (Jan Kempdorp)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned EDO *</label>
                <select
                  value={newAssignedEdo}
                  onChange={(e) => setNewAssignedEdo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  {edoOptions.map((edo) => (
                    <option key={edo.id} value={edo.id}>
                      {edo.name} ({edo.facility})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: POPIA Protected Owner & Banking */}
          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Lock className="h-4 w-4 text-amber-600" /> POPIA Protected — Owner Identity & Banking
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Owner Full Name *</label>
                <input
                  required
                  placeholder="e.g., Nomsa Kgosi"
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">SA ID Number *</label>
                <input
                  required
                  placeholder="e.g., 8405120481082"
                  maxLength={13}
                  value={newIdNumber}
                  onChange={(e) => setNewIdNumber(e.target.value.replace(/\D/g, "").slice(0, 13))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Bank Account Number *</label>
                <input
                  required
                  placeholder="e.g., 62891044312"
                  value={newBankAccount}
                  onChange={(e) => setNewBankAccount(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Tax & B-BBEE Compliance */}
          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700" /> Tax & B-BBEE Compliance
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">SARS Tax Number *</label>
                <input
                  required
                  placeholder="e.g., 9045123881"
                  value={newTaxNo}
                  onChange={(e) => setNewTaxNo(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">VAT Number (if registered)</label>
                <input
                  placeholder="e.g., 4120987651"
                  value={newVatNo}
                  onChange={(e) => setNewVatNo(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tax Clearance Expiry *</label>
                <input
                  required
                  type="date"
                  value={newTaxClearanceExpiry}
                  onChange={(e) => setNewTaxClearanceExpiry(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">B-BBEE Level *</label>
                <select
                  value={newBbbeeLevel}
                  onChange={(e) => setNewBbbeeLevel(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Level {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">B-BBEE Expiry *</label>
                <input
                  required
                  type="date"
                  value={newBbbeeExpiry}
                  onChange={(e) => setNewBbbeeExpiry(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Transformation Demographics & Operational Metrics */}
          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 mb-3">
              Transformation Mandate & Operational Info
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Monthly Revenue (ZAR)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="e.g., 185000"
                  value={newMonthlyRevenue || ""}
                  onChange={(e) => setNewMonthlyRevenue(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Employees / Staff</label>
                <input
                  type="number"
                  min={1}
                  value={newEmployeesCount}
                  onChange={(e) => setNewEmployeesCount(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIsPdi}
                  onChange={(e) => setNewIsPdi(e.target.checked)}
                  className="rounded accent-emerald-700"
                />
                PDI-Owned
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIsWomen}
                  onChange={(e) => setNewIsWomen(e.target.checked)}
                  className="rounded accent-amber-600"
                />
                Women-Owned
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIsYouth}
                  onChange={(e) => setNewIsYouth(e.target.checked)}
                  className="rounded accent-sky-600"
                />
                Youth-Owned
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIsDisability}
                  onChange={(e) => setNewIsDisability(e.target.checked)}
                  className="rounded accent-purple-600"
                />
                Disability-Owned
              </label>
            </div>
          </div>

          {/* Section 5: POPIA Consent & Submit */}
          <div className="pt-3 border-t border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <label className="inline-flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={newPopiaConsent}
                onChange={(e) => setNewPopiaConsent(e.target.checked)}
                className="mt-0.5 rounded accent-emerald-700"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-emerald-800">POPIA Consent:</strong> I confirm that the data subject has
                provided informed consent for the collection, processing, and storage of their personal information
                in accordance with the Protection of Personal Information Act, 2013 (POPIA). A digital consent
                timestamp will be recorded.
              </span>
            </label>
            <button
              type="submit"
              disabled={!newPopiaConsent}
              className="shrink-0 px-5 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              <ShieldCheck className="h-4 w-4" /> Register Enterprise with POPIA Consent
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            placeholder="Search trading name, CIPC, or district..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        >
          <option value="All">All Sectors</option>
          <option value="Manufacturing">Manufacturing</option>
          <option value="ICT">ICT</option>
          <option value="Renewable Energy">Renewable Energy</option>
        </select>
        <select
          value={facilityFilter}
          onChange={(e) => setFacilityFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        >
          <option value="All">All Facilities</option>
          <option value="Kimberley Hub A">Kimberley Hub A</option>
          <option value="Kimberley Hub B">Kimberley Hub B</option>
          <option value="Rural Field Outreach">Rural Field Outreach</option>
        </select>
      </div>

      {/* Master Table + Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Enterprise</th>
                <th className="px-4 py-3">Sector &amp; Facility</th>
                <th className="px-4 py-3">ROBODT</th>
                <th className="px-4 py-3">B-BBEE</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`cursor-pointer hover:bg-slate-50 ${
                    selected?.id === s.id ? "bg-emerald-50/70" : ""
                  }`}
                >
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{s.trading_name}</p>
                    <p className="text-[11px] text-slate-500">
                      {s.cipc_reg_no} • {s.district}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{s.sector}</p>
                    <p className="text-[11px] text-slate-500">
                      {s.facility} {s.unit_no ? `(${s.unit_no})` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-800">
                      {s.robodt_stage}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">Lvl {s.bbbee_level}</p>
                    <p className="text-[10px] text-slate-500">Exp {s.bbbee_expiry}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        s.status === "Active"
                          ? "bg-emerald-100 text-emerald-800"
                          : s.status === "At Risk"
                          ? "bg-red-100 text-red-800"
                          : "bg-sky-100 text-sky-800"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Selected Enterprise Detail */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          {selected ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{selected.legal_name}</h2>
                  <p className="text-xs text-slate-500">
                    EDO: {selected.assigned_edo_name} • SYB Tier: {selected.syb_tier} (
                    {selected.syb_score}/100)
                  </p>
                </div>
                <Building2 className="h-5 w-5 text-emerald-700 shrink-0" />
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {selected.is_pdi_owned && (
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-medium">
                    PDI-Owned
                  </span>
                )}
                {selected.is_women_owned && (
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-medium">
                    Women-Owned
                  </span>
                )}
                {selected.is_youth_owned && (
                  <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-800 font-medium">
                    Youth-Owned
                  </span>
                )}
                {selected.is_disability_owned && (
                  <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-800 font-medium">
                    Disability-Owned
                  </span>
                )}
              </div>

              <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 text-xs space-y-1.5">
                <p className="font-bold text-slate-800 uppercase text-[10px] tracking-wider">
                  POPIA Protected Identity &amp; Banking
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-500">Owner:</span>
                  <span className="font-medium text-slate-900">{selected.owner_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">SA ID Number:</span>
                  <span className="font-mono text-slate-900">
                    {maskSensitiveId(selected.owner_id_number, currentUser.role)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tax / VAT:</span>
                  <span className="font-mono text-slate-900">
                    {maskSensitiveId(selected.tax_no, currentUser.role)}
                    {selected.vat_no ? ` / ${selected.vat_no}` : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Bank Account:</span>
                  <span className="font-mono text-slate-900">
                    {maskBankAccount(selected.bank_account_number, currentUser.role)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">POPIA Consent:</span>
                  <span className="text-emerald-700 font-medium">
                    {selected.popia_consent_at.slice(0, 10)}
                  </span>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <p className="font-bold text-slate-800">Engagement Summary</p>
                <p className="text-slate-600">
                  Growth Wheel Assessments:{" "}
                  <strong>{growthWheels.filter((g) => g.smme_id === selected.id).length}</strong>
                </p>
                <p className="text-slate-600">
                  Active Intervention Tasks:{" "}
                  <strong>
                    {
                      tasks.filter((t) => t.smme_id === selected.id && t.status !== "Completed")
                        .length
                    }
                  </strong>
                </p>
                <p className="text-slate-600">
                  Monthly Turnover:{" "}
                  <strong>R{selected.monthly_revenue_zar.toLocaleString()}</strong> ({selected.employees_count}{" "}
                  staff)
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">Select an SMME to inspect details.</p>
          )}
        </div>
      </div>
    </div>
  );
}
