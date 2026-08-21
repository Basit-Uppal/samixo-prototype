"use client";

import { useState } from "react";
import { MOCK_PRL_LOANS, type PRLLoan } from "@/mock/mockTaxData";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function getStatusClass(s: string): string {
  switch (s) {
    case "Current": return "bg-green-100 text-green-800";
    case "Interest Overdue": return "bg-red-100 text-red-800";
    case "Mature": return "bg-gray-100 text-gray-700";
    default: return "bg-gray-100 text-gray-700";
  }
}

const MOCK_FAMILY_MEMBERS = ["Robert Hartwell", "Hartwell Family Trust", "Hartwell Holdings Inc.", "Hartwell 2024 Trust"];

export default function PrescribedRateLoansPage() {
  const { show: showToast } = useToast();
  const [loans, setLoans] = useState<PRLLoan[]>(() => deepClone(MOCK_PRL_LOANS));
  const [viewLoan, setViewLoan] = useState<PRLLoan | null>(null);
  const [paymentLoan, setPaymentLoan] = useState<PRLLoan | null>(null);
  const [paymentDate, setPaymentDate] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [newPRLOpen, setNewPRLOpen] = useState(false);

  const overdueLoan = loans.find((l) => l.status === "Interest Overdue");

  const handleRecordPayment = () => {
    if (!paymentLoan || !paymentDate || !paymentAmount) return;
    const amt = Number(paymentAmount) || 0;
    if (amt <= 0) return;
    setLoans((prev) =>
      prev.map((l) =>
        l.id === paymentLoan.id
          ? { ...l, status: "Current" as const, interestPaidYTD: l.interestPaidYTD + amt, attributionRisk: false }
          : l
      )
    );
    showToast("success", "Interest payment recorded.");
    setPaymentLoan(null);
    setPaymentDate("");
    setPaymentAmount("");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Prescribed Rate Loans</h1>
          <p className="mt-1 text-sm text-muted">CRA-compliant income splitting loans between family members</p>
        </div>
        <button type="button" onClick={() => setNewPRLOpen(true)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">+ New PRL</button>
      </div>

      {overdueLoan && (
        <div className="mt-6 rounded-card border border-[var(--color-danger)] bg-red-50 p-4 shadow-card">
          <p className="font-medium text-[var(--color-danger)]">
            ⚠ Attribution Risk: PRL #{overdueLoan.id.replace("prl_", "")} interest was not paid by January 30. Immediate action required to prevent income attribution to lender.
          </p>
          <button type="button" onClick={() => setViewLoan(overdueLoan)} className="mt-2 rounded border border-[var(--color-danger)] bg-white px-3 py-1 text-sm font-medium text-[var(--color-danger)]">View Loan →</button>
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-background)] text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Lender</th>
              <th className="px-4 py-3 font-medium">Borrower</th>
              <th className="px-4 py-3 text-right font-medium">Principal</th>
              <th className="px-4 py-3 font-medium">Rate</th>
              <th className="px-4 py-3 font-medium">Loan Date</th>
              <th className="px-4 py-3 text-right font-medium">Annual Interest</th>
              <th className="px-4 py-3 font-medium">Last Paid</th>
              <th className="px-4 py-3 font-medium">Next Due</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loans.map((loan) => (
              <tr key={loan.id} className="bg-surface">
                <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{loan.lender}</td>
                <td className="px-4 py-3 text-muted">{loan.borrower}</td>
                <td className="px-4 py-3 text-right font-mono">{formatCAD(loan.principal)}</td>
                <td className="px-4 py-3 font-mono">{loan.prescribedRate}%</td>
                <td className="px-4 py-3 text-muted">{loan.loanDate}</td>
                <td className="px-4 py-3 text-right font-mono">{formatCAD(loan.nextInterestAmount)}</td>
                <td className="px-4 py-3 text-muted">{loan.interestPaidYTD > 0 ? formatCAD(loan.interestPaidYTD) + " YTD" : "—"}</td>
                <td className="px-4 py-3 text-muted">{loan.nextInterestDue}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${getStatusClass(loan.status)}`}>{loan.status}</span></td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => setViewLoan(loan)} className="text-primary hover:underline">View</button>
                  <button type="button" onClick={() => { setPaymentLoan(loan); setPaymentDate(new Date().toISOString().slice(0, 10)); setPaymentAmount(String(loan.nextInterestAmount)); }} className="ml-2 text-primary hover:underline">Record Payment</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SlideOverPanel open={!!viewLoan} onClose={() => setViewLoan(null)} title="Loan Details" width="narrow">
        {viewLoan && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background p-3 text-sm">
              <p><span className="text-muted">Lender:</span> {viewLoan.lender}</p>
              <p><span className="text-muted">Borrower:</span> {viewLoan.borrower}</p>
              <p><span className="text-muted">Principal:</span> {formatCAD(viewLoan.principal)}</p>
              <p><span className="text-muted">Rate:</span> {viewLoan.prescribedRate}%</p>
              <p><span className="text-muted">Loan Date:</span> {viewLoan.loanDate}</p>
              <p><span className="text-muted">Next Interest Due:</span> {viewLoan.nextInterestDue} — {formatCAD(viewLoan.nextInterestAmount)}</p>
              {viewLoan.attributionRisk && <p className="font-medium text-[var(--color-danger)]">⚠ Attribution risk if interest not paid by due date.</p>}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted">Payment history</h3>
              <p className="mt-1 text-sm text-muted">YTD interest paid: {formatCAD(viewLoan.interestPaidYTD)}</p>
            </div>
            <button type="button" onClick={() => { setPaymentLoan(viewLoan); setViewLoan(null); }} className="rounded border border-primary bg-primary/10 px-4 py-2 text-sm font-medium text-primary">Record Interest Payment</button>
          </div>
        )}
      </SlideOverPanel>

      <SlideOverPanel open={!!paymentLoan} onClose={() => setPaymentLoan(null)} title="Record Interest Payment" width="narrow">
        {paymentLoan && (
          <div className="space-y-4">
            <p className="text-sm text-muted">Loan: {paymentLoan.lender} → {paymentLoan.borrower}</p>
            <div>
              <label className="block text-xs font-medium text-muted">Payment Date</label>
              <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">Amount</label>
              <input type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" />
            </div>
            <div className="flex gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => setPaymentLoan(null)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
              <button type="button" onClick={handleRecordPayment} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Save Payment</button>
            </div>
          </div>
        )}
      </SlideOverPanel>

      <SlideOverPanel open={newPRLOpen} onClose={() => setNewPRLOpen(false)} title="New Prescribed Rate Loan" width="narrow">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted">Lender</label>
            <select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">
              {MOCK_FAMILY_MEMBERS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Borrower</label>
            <select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">
              {MOCK_FAMILY_MEMBERS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Principal Amount</label>
            <input type="number" className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" placeholder="0" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">CRA Prescribed Rate</label>
            <input type="text" defaultValue="2.0% — current CRA rate" className="mt-1 w-full rounded-input border border-border bg-muted/20 px-3 py-2 text-sm" readOnly />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Loan Date</label>
            <input type="date" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Interest Payment Frequency</label>
            <select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">
              <option>Annual (required by Jan 30)</option>
            </select>
          </div>
          <div className="flex gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setNewPRLOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setNewPRLOpen(false); showToast("success", "Loan record created."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Create Loan Record</button>
          </div>
        </div>
      </SlideOverPanel>
    </div>
  );
}
