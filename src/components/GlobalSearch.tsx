"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRole } from "@/context/RoleContext";
import { useSearch } from "@/context/SearchContext";
import { MOCK_ENTITIES_REGISTRY } from "@/mock/mockEntities";
import { MOCK_VENDORS } from "@/mock/mockVendors";
import { MOCK_VAULT_DOCUMENTS } from "@/mock/mockGovernance";
import { MOCK_ALTERNATIVES } from "@/mock/mockInvestments";
import { MOCK_TAX_LOTS } from "@/mock/mockTaxData";
import { MOCK_INTERCOMPANY_TRANSACTIONS } from "@/mock/mockIntercompany";
import { mockFamilyMembers, mockMemberTaxSummary } from "@/mock/mockHouseholdBooks";

const MAX_PER_GROUP = 3;

function matchQuery(text: string, q: string): boolean {
  if (!q.trim()) return true;
  const lower = text.toLowerCase();
  const terms = q.toLowerCase().trim().split(/\s+/);
  return terms.every((t) => lower.includes(t));
}

export function GlobalSearch() {
  const { role } = useRole();
  const { searchOpen, openSearch, closeSearch } = useSearch();
  const [query, setQuery] = useState("");
  const isFamily = role === "FAMILY_OFFICE_OWNER";

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (searchOpen) closeSearch();
        else openSearch();
      }
      if (e.key === "Escape") closeSearch();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, openSearch, closeSearch]);

  const results = useMemo(() => {
    if (!isFamily) return null;
    const q = query.trim();
    const entities = MOCK_ENTITIES_REGISTRY.filter((e) => matchQuery(e.name + " " + e.type, q)).slice(0, MAX_PER_GROUP);
    const vendors = MOCK_VENDORS.filter((v) => matchQuery(v.name + " " + v.category, q)).slice(0, MAX_PER_GROUP);
    const docs = MOCK_VAULT_DOCUMENTS.filter((d) => matchQuery(d.name + " " + (d.aiTags?.join(" ") ?? ""), q)).slice(0, MAX_PER_GROUP);
    const alts = MOCK_ALTERNATIVES.filter((a) => matchQuery(a.name + " " + a.manager, q)).slice(0, MAX_PER_GROUP);
    const lots = MOCK_TAX_LOTS.filter((l) => matchQuery(l.security + " " + (l.ticker ?? ""), q)).slice(0, MAX_PER_GROUP);
    const ic = MOCK_INTERCOMPANY_TRANSACTIONS.filter((t) => {
      const desc = t.notes ?? t.type ?? "";
      const from = t.lender?.entityName ?? t.from?.entityName ?? "";
      const to = t.borrower?.entityName ?? t.to?.entityName ?? "";
      return matchQuery(desc + " " + from + " " + to, q);
    }).slice(0, MAX_PER_GROUP);
    const members = mockFamilyMembers.filter((m) => matchQuery(m.name + " " + m.role + " " + m.shortName, q)).slice(0, MAX_PER_GROUP);
    return { entities, vendors, docs, alts, lots, ic, members };
  }, [isFamily, query]);

  if (!searchOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40" aria-hidden onClick={closeSearch} />
      <div className="fixed left-1/2 top-[15%] z-50 w-full max-w-xl -translate-x-1/2 rounded-lg border border-border bg-surface shadow-xl" role="dialog" aria-label="Search">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="text-muted">🔍</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isFamily ? "Search family members, entities, vendors, documents..." : "Search..."}
            className="flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none"
            autoFocus
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted">Esc</kbd>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {isFamily && results && (
            <>
              {results.members.length > 0 && (
                <div className="py-1">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase text-muted">Family Members</p>
                  {results.members.map((m) => {
                    const tax = mockMemberTaxSummary.find((t) => t.memberId === m.id);
                    const ytd = tax?.ytdIncome.totalGross ?? 0;
                    const stat = ytd > 0 ? `$${ytd.toLocaleString("en-CA", { maximumFractionDigits: 0 })} YTD income` : m.role;
                    return (
                      <Link key={m.id} href={`/family/members/${m.id}`} onClick={closeSearch} className="flex items-center gap-2 rounded px-2 py-2 hover:bg-[var(--color-background)]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white" style={{ backgroundColor: m.avatarColor }}>{m.initials}</span>
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-medium">{m.name}</span>
                          <span className="ml-1 text-xs text-muted">· {m.role}</span>
                          {ytd > 0 && <span className="ml-1 text-xs text-muted">· {stat}</span>}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
              {results.entities.length > 0 && (
                <div className="py-1">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase text-muted">Entities</p>
                  {results.entities.map((e) => (
                    <Link key={e.id} href="/family/entities" onClick={closeSearch} className="flex items-center gap-2 rounded px-2 py-2 hover:bg-[var(--color-background)]">
                      <span className="text-lg">🏢</span>
                      <span className="text-sm font-medium">{e.name}</span>
                      <span className="text-xs text-muted">{e.type}</span>
                    </Link>
                  ))}
                </div>
              )}
              {results.vendors.length > 0 && (
                <div className="py-1">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase text-muted">Vendors</p>
                  {results.vendors.map((v) => (
                    <Link key={v.id} href="/family/vendors" onClick={closeSearch} className="flex items-center gap-2 rounded px-2 py-2 hover:bg-[var(--color-background)]">
                      <span className="text-lg">📋</span>
                      <span className="text-sm font-medium">{v.name}</span>
                      <span className="text-xs text-muted">{v.category}</span>
                    </Link>
                  ))}
                </div>
              )}
              {results.docs.length > 0 && (
                <div className="py-1">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase text-muted">Documents</p>
                  {results.docs.map((d) => (
                    <Link key={d.id} href="/family/vault" onClick={closeSearch} className="flex items-center gap-2 rounded px-2 py-2 hover:bg-[var(--color-background)]">
                      <span className="text-lg">📄</span>
                      <span className="text-sm font-medium truncate">{d.name}</span>
                    </Link>
                  ))}
                </div>
              )}
              {results.alts.length > 0 && (
                <div className="py-1">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase text-muted">Investments</p>
                  {results.alts.map((a) => (
                    <Link key={a.id} href="/family/alternatives" onClick={closeSearch} className="flex items-center gap-2 rounded px-2 py-2 hover:bg-[var(--color-background)]">
                      <span className="text-lg">📊</span>
                      <span className="text-sm font-medium">{a.name}</span>
                      <span className="text-xs text-muted">{a.manager}</span>
                    </Link>
                  ))}
                </div>
              )}
              {results.lots.length > 0 && (
                <div className="py-1">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase text-muted">Tax Lots</p>
                  {results.lots.map((l) => (
                    <Link key={l.id} href="/family/tax-lots" onClick={closeSearch} className="flex items-center gap-2 rounded px-2 py-2 hover:bg-[var(--color-background)]">
                      <span className="text-lg">📈</span>
                      <span className="text-sm font-medium">{l.security}</span>
                      <span className="text-xs font-mono text-muted">{l.ticker}</span>
                    </Link>
                  ))}
                </div>
              )}
              {results.ic.length > 0 && (
                <div className="py-1">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase text-muted">Intercompany</p>
                  {results.ic.map((t) => (
                    <Link key={t.id} href="/family/intercompany" onClick={closeSearch} className="flex items-center gap-2 rounded px-2 py-2 hover:bg-[var(--color-background)]">
                      <span className="text-lg">↔</span>
                      <span className="text-sm font-medium">{t.type}</span>
                      <span className="text-xs text-muted">{(t.lender ?? t.from)?.entityName} → {(t.borrower ?? t.to)?.entityName}</span>
                    </Link>
                  ))}
                </div>
              )}
              {!query.trim() && (
                <p className="px-3 py-4 text-center text-sm text-muted">Type to search entities, vendors, documents, investments, tax lots.</p>
              )}
              {query.trim() && results.entities.length === 0 && results.vendors.length === 0 && results.docs.length === 0 && results.alts.length === 0 && results.lots.length === 0 && results.ic.length === 0 && results.members.length === 0 && (
                <p className="px-3 py-4 text-center text-sm text-muted">No results for &quot;{query}&quot;</p>
              )}
            </>
          )}
          {!isFamily && (
            <p className="px-3 py-4 text-center text-sm text-muted">Search is available for Family Office. Switch role to use.</p>
          )}
        </div>
      </div>
    </>
  );
}
