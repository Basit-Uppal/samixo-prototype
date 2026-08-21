"use client";

// Subset of documents for Brightside Logistics (client view) — read-only
const MOCK_CLIENT_DOCUMENTS = [
  { id: "d1", name: "Bank_Statement_Oct_2024.pdf", type: "Bank Statement", uploadedAt: "Oct 28, 2024", status: "Processed" },
  { id: "d2", name: "Q3_Trial_Balance.xlsx", type: "Trial Balance", uploadedAt: "Oct 20, 2024", status: "Ready" },
  { id: "d3", name: "Invoice_1042_Acme.pdf", type: "Invoice", uploadedAt: "Oct 25, 2024", status: "Processed" },
  { id: "d4", name: "Tax_Workpaper_FY2024.pdf", type: "Tax Workpaper", uploadedAt: "Oct 22, 2024", status: "Ready" },
];

export default function PortalDocumentsPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
        My Documents
      </h1>
      <p className="mt-1 text-sm text-muted">
        Documents shared with you by your accountant. View or download only.
      </p>

      <div className="mt-6 rounded-card border border-border bg-surface shadow-card overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-background)] text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Document Name</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Uploaded</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {MOCK_CLIENT_DOCUMENTS.map((doc, idx) => (
              <tr key={doc.id} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{doc.name}</td>
                <td className="px-4 py-3 text-muted">{doc.type}</td>
                <td className="px-4 py-3 text-muted">{doc.uploadedAt}</td>
                <td className="px-4 py-3 text-muted">{doc.status}</td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-flex gap-2">
                    <button type="button" className="text-primary hover:underline text-xs font-medium">View</button>
                    <button type="button" className="text-muted hover:underline text-xs">Download</button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
