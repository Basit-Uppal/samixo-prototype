"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  UPLOAD_CLIENTS,
  DOCUMENT_TYPE_GROUPS,
  TAX_YEARS,
  REPORTING_PERIODS,
  RECEIVED_FROM,
  TAG_SUGGESTIONS,
  UPLOAD_TEAM_MEMBERS,
  EXISTING_DOC_NAMES_BY_CLIENT,
  MAX_FILE_SIZE_MB,
  MAX_FILES,
  type ClientOption,
  type TeamMemberOption,
} from "@/lib/documentUploadData";
import { MOCK_ENGAGEMENTS } from "@/lib/mockEngagements";

export type UploadContext = "global" | "client" | "engagement";

export interface PrefilledClient {
  id: string;
  name: string;
  entityType: string;
}

export interface PrefilledEngagement {
  id: string;
  name: string;
  taxYear: string;
}

export interface DocumentRecord {
  id: string;
  name: string;
  clientName: string;
  type: string;
  taxYear?: string;
  status: string;
  size?: string;
  uploadedAt?: string;
}

type Stage = 1 | 2 | 3;
type FileStatus = "valid" | "error" | "duplicate";
type UploadStatus = "pending" | "uploading" | "done" | "error";
type Priority = "Normal" | "High" | "Urgent";

interface UploadFile {
  id: string;
  file: File;
  name: string;
  sizeKB: number;
  type: string;
  status: FileStatus;
  errorMessage?: string;
  duplicateConfirm?: boolean;
  uploadProgress: number;
  uploadStatus: UploadStatus;
}

interface SharedMetadata {
  documentType: string;
  namePattern: string;
  autoName: boolean;
  clientId: string;
  clientName: string;
  engagementId: string;
  engagementName: string;
  taxYear: string;
  reportingPeriod: string;
  periodStart: string;
  periodEnd: string;
  autoPeriodDetect: boolean;
  receivedFrom: string;
  assignedReviewerId: string;
  priority: Priority;
  notes: string;
  tags: string[];
  isConfidential: boolean;
}

type FileMetadata = Partial<SharedMetadata> & { hasOverride?: boolean };

const DEFAULT_METADATA: SharedMetadata = {
  documentType: "",
  namePattern: "",
  autoName: true,
  clientId: "",
  clientName: "",
  engagementId: "",
  engagementName: "",
  taxYear: "FY2024",
  reportingPeriod: "",
  periodStart: "",
  periodEnd: "",
  autoPeriodDetect: false,
  receivedFrom: "Client",
  assignedReviewerId: "u1",
  priority: "Normal",
  notes: "",
  tags: [],
  isConfidential: false,
};

const BYTES_PER_MB = 1024 * 1024;

function getFileIconColor(type: string): string {
  if (type.includes("pdf")) return "text-red-600";
  if (type.includes("sheet") || type.includes("xlsx") || type.includes("csv")) return "text-emerald-600";
  if (type.includes("document") || type.includes("docx")) return "text-blue-600";
  if (type.includes("image") || type.includes("jpg") || type.includes("png")) return "text-amber-600";
  return "text-gray-600";
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getEngagementsForClient(clientId: string): { id: string; name: string; taxYear: string }[] {
  return MOCK_ENGAGEMENTS.filter((e) => e.clientId === clientId).map((e) => ({
    id: e.id,
    name: e.name,
    taxYear: e.taxYear,
  }));
}

export interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete?: (uploadedDocs: DocumentRecord[]) => void;
  context: UploadContext;
  prefilledClient?: PrefilledClient;
  prefilledEngagement?: PrefilledEngagement;
}

export function DocumentUploadModal({
  isOpen,
  onClose,
  onUploadComplete,
  context,
  prefilledClient,
  prefilledEngagement,
}: DocumentUploadModalProps) {
  const [stage, setStage] = useState<Stage>(1);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [metadataMode, setMetadataMode] = useState<"shared" | "individual">("shared");
  const [sharedMetadata, setSharedMetadata] = useState<SharedMetadata>(() => ({
    ...DEFAULT_METADATA,
    clientId: prefilledClient?.id ?? "",
    clientName: prefilledClient?.name ?? "",
    engagementId: prefilledEngagement?.id ?? "",
    engagementName: prefilledEngagement?.name ?? "",
    assignedReviewerId: "u1",
  }));
  const [fileMetadata, setFileMetadata] = useState<Record<string, FileMetadata>>({});
  const [extractionSettings, setExtractionSettings] = useState({
    autoExtract: true,
    notify: true,
    confidenceThreshold: 80 as 70 | 75 | 80 | 85 | 90,
  });
  const [activeFileTab, setActiveFileTab] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [overrideExpanded, setOverrideExpanded] = useState(false);
  const [aiNamingExpanded, setAiNamingExpanded] = useState(false);
  const [showUnsavedWarning, setShowUnsavedWarning] = useState(false);
  const [copyToUnfilledConfirm, setCopyToUnfilledConfirm] = useState(false);
  const [modeSwitchNote, setModeSwitchNote] = useState(false);
  const [exiting, setExiting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadId = useId();

  const clientLocked = context === "client" || context === "engagement";
  const engagementLocked = context === "engagement";
  const engagementsForClient = useMemo(
    () => (sharedMetadata.clientId ? getEngagementsForClient(sharedMetadata.clientId) : []),
    [sharedMetadata.clientId]
  );

  const hasFiles = files.length >= 1;
  const hasErrors = files.some((f) => f.status === "error");
  const canProceedStage1 = hasFiles && !hasErrors;
  const totalSizeBytes = files.reduce((s, f) => s + f.file.size, 0);

  const requiredForFile = (meta: FileMetadata | SharedMetadata) =>
    !!(meta.documentType && meta.clientId && meta.taxYear);
  const completedCount = useMemo(() => {
    if (metadataMode === "shared") {
      return files.filter((f) => {
        const hasOverride = fileMetadata[f.id]?.hasOverride;
        if (!hasOverride) return requiredForFile(sharedMetadata);
        return requiredForFile(fileMetadata[f.id] ?? {});
      }).length;
    }
    return files.filter((f) => requiredForFile(fileMetadata[f.id] ?? sharedMetadata)).length;
  }, [metadataMode, files, sharedMetadata, fileMetadata]);

  const allFilesComplete = completedCount === files.length && files.length > 0;

  useEffect(() => {
    if (isOpen && prefilledClient) {
      setSharedMetadata((m) => ({
        ...m,
        clientId: prefilledClient.id,
        clientName: prefilledClient.name,
        engagementId: prefilledEngagement?.id ?? "",
        engagementName: prefilledEngagement?.name ?? "",
      }));
    }
  }, [isOpen, prefilledClient?.id, prefilledClient?.name, prefilledEngagement?.id, prefilledEngagement?.name]);

  const resetModal = useCallback(() => {
    setStage(1);
    setFiles([]);
    setMetadataMode("shared");
    setSharedMetadata({
      ...DEFAULT_METADATA,
      clientId: prefilledClient?.id ?? "",
      clientName: prefilledClient?.name ?? "",
      engagementId: prefilledEngagement?.id ?? "",
      engagementName: prefilledEngagement?.name ?? "",
    });
    setFileMetadata({});
    setActiveFileTab("");
    setOverrideExpanded(false);
    setAiNamingExpanded(false);
    setShowUnsavedWarning(false);
    setCopyToUnfilledConfirm(false);
    setModeSwitchNote(false);
    setExiting(false);
  }, [prefilledClient?.id, prefilledClient?.name, prefilledEngagement?.id, prefilledEngagement?.name]);

  const handleClose = useCallback(() => {
    const hasData = files.length > 0 || sharedMetadata.documentType || sharedMetadata.clientId || sharedMetadata.notes;
    if (hasData && !isUploading && !exiting) {
      setShowUnsavedWarning(true);
      return;
    }
    setShowUnsavedWarning(false);
    setExiting(true);
    setTimeout(() => {
      onClose();
      resetModal();
    }, 150);
  }, [files.length, sharedMetadata, isUploading, exiting, onClose, resetModal]);

  const handleBackdropClick = useCallback(() => {
    const hasData = files.length > 0 || sharedMetadata.documentType || sharedMetadata.clientId || sharedMetadata.notes;
    if (hasData && !isUploading) setShowUnsavedWarning(true);
    else handleClose();
  }, [files.length, sharedMetadata, isUploading, handleClose]);

  const processNewFiles = useCallback((newFiles: File[]) => {
    const existingNames = sharedMetadata.clientId
      ? EXISTING_DOC_NAMES_BY_CLIENT[sharedMetadata.clientId] ?? []
      : [];
    const maxSize = MAX_FILE_SIZE_MB * BYTES_PER_MB;
    const toAdd: UploadFile[] = [];
    for (const file of newFiles) {
      if (toAdd.length + files.length >= MAX_FILES) break;
      const sizeKB = Math.round(file.size / 1024);
      let status: FileStatus = "valid";
      let errorMessage: string | undefined;
      const isDup = existingNames.some((n) => n.toLowerCase() === file.name.toLowerCase());
      if (file.size > maxSize) {
        status = "error";
        errorMessage = `File exceeds ${MAX_FILE_SIZE_MB}MB limit. Please compress or split.`;
      } else if (isDup) {
        status = "duplicate";
      }
      toAdd.push({
        id: `${uploadId}-${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        name: file.name,
        sizeKB,
        type: file.type,
        status,
        errorMessage,
        uploadProgress: 0,
        uploadStatus: "pending",
      });
    }
    setFiles((prev) => [...prev, ...toAdd]);
  }, [files.length, sharedMetadata.clientId, uploadId]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      processNewFiles(Array.from(e.dataTransfer.files));
    },
    [processNewFiles]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const chosen = e.target.files ? Array.from(e.target.files) : [];
      processNewFiles(chosen);
      e.target.value = "";
    },
    [processNewFiles]
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setFileMetadata((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (activeFileTab === id) setActiveFileTab((f) => files.find((x) => x.id !== id)?.id ?? "");
  }, [activeFileTab, files]);

  const confirmDuplicate = useCallback((id: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "valid" as FileStatus, duplicateConfirm: true } : f)));
  }, []);

  const getMetaForFile = useCallback(
    (fileId: string): SharedMetadata => {
      const base = { ...sharedMetadata };
      const over = fileMetadata[fileId];
      if (!over?.hasOverride) return base;
      return {
        ...base,
        ...over,
        clientName: over.clientName ?? base.clientName,
        engagementName: over.engagementName ?? base.engagementName,
      };
    },
    [sharedMetadata, fileMetadata]
  );

  const suggestName = useCallback(
    (file?: UploadFile) => {
      const client = sharedMetadata.clientName || "Client";
      const type = sharedMetadata.documentType || "Document";
      const period = sharedMetadata.periodStart && sharedMetadata.periodEnd
        ? `${sharedMetadata.periodStart} – ${sharedMetadata.periodEnd}`
        : sharedMetadata.taxYear || "Period";
      return `${type} — ${client} — ${period}`;
    },
    [sharedMetadata]
  );

  const handleUpload = useCallback(() => {
    if (!allFilesComplete || isUploading) return;
    setIsUploading(true);
    const total = files.length;
    const delayPerFile = 600;
    const startNextAt = 0.6;

    files.forEach((f, i) => {
      const start = i * delayPerFile * startNextAt;
      const steps = 20;
      let step = 0;
      const t = setInterval(() => {
        step += 1;
        setFiles((prev) =>
          prev.map((x) =>
            x.id === f.id
              ? {
                  ...x,
                  uploadProgress: Math.min(100, (step / steps) * 100),
                  uploadStatus: step >= steps ? "done" : "uploading",
                }
              : x
          )
        );
        if (step >= steps) clearInterval(t);
      }, 50);
    });

    const allDoneTime = total * delayPerFile * startNextAt + 1000;
    setTimeout(() => {
      setFiles((prev) => prev.map((f) => ({ ...f, uploadStatus: "done" as UploadStatus, uploadProgress: 100 })));
    }, allDoneTime - 200);

    setTimeout(() => {
      setIsUploading(false);
      const records: DocumentRecord[] = files.map((f, i) => ({
        id: `new-doc-${Date.now()}-${i}`,
        name: suggestName(f),
        clientName: getMetaForFile(f.id).clientName || "—",
        type: getMetaForFile(f.id).documentType || "Document",
        taxYear: getMetaForFile(f.id).taxYear || "FY2024",
        status: "Processing",
        size: formatSize(f.file.size),
        uploadedAt: new Date().toLocaleString(),
      }));
      setExiting(true);
      setTimeout(() => {
        onClose();
        resetModal();
        onUploadComplete?.(records);
      }, 200);
    }, allDoneTime + 600);
  }, [allFilesComplete, isUploading, files, suggestName, getMetaForFile, onClose, onUploadComplete, resetModal]);

  if (!isOpen) return null;

  const currentAssignee = UPLOAD_TEAM_MEMBERS.find((t) => t.id === sharedMetadata.assignedReviewerId);

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50"
        aria-hidden
        onClick={handleBackdropClick}
      />
      <div
        className={`fixed left-1/2 top-1/2 z-50 flex max-h-[92vh] w-[860px] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-[var(--color-border)] bg-white shadow-xl ${exiting ? "wyzer-modal-exit" : "wyzer-modal-enter"}`}
        role="dialog"
        aria-modal
        aria-labelledby="upload-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress steps */}
        <div className="flex shrink-0 items-center gap-0 border-b border-[var(--color-border)] px-6 py-4">
          {[
            { step: 1 as Stage, label: "Drop Files" },
            { step: 2 as Stage, label: "Document Details" },
            { step: 3 as Stage, label: "Review & Upload" },
          ].map(({ step, label }, i) => {
            const isActive = stage === step;
            const isComplete = stage > step;
            return (
              <div key={step} className="flex flex-1 items-center">
                <button
                  type="button"
                  onClick={() => isComplete && setStage(step)}
                  className={`flex items-center gap-2 ${isComplete ? "cursor-pointer" : "cursor-default"}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                      isComplete
                        ? "bg-[var(--color-success)] text-white"
                        : isActive
                        ? "bg-[var(--color-primary)] text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {isComplete ? "✓" : step}
                  </span>
                  <span
                    className={`text-sm ${
                      isComplete ? "text-[var(--color-muted)]" : isActive ? "font-semibold text-[var(--color-primary)]" : "text-gray-400"
                    }`}
                  >
                    {label}
                  </span>
                </button>
                {i < 2 && (
                  <div
                    className={`mx-2 h-0.5 flex-1 rounded ${
                      stage > step ? "bg-[var(--color-success)]" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {stage === 1 && (
            <>
              <div className="relative shrink-0 px-6 pt-6">
                <h2 id="upload-modal-title" className="font-display text-xl font-semibold text-[var(--color-sidebar)]">
                  Upload Documents
                </h2>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  Upload one or more documents for AI extraction and review.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="absolute right-4 top-4 rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
                <DropZone
                  onDrop={handleDrop}
                  onBrowse={() => fileInputRef.current?.click()}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.xlsx,.csv,.docx"
                  className="hidden"
                  onChange={handleFileInput}
                />

                {files.length > 0 && (
                  <>
                    <div className="space-y-2">
                      {files.map((f) => (
                        <FileRow
                          key={f.id}
                          file={f}
                          clientName={sharedMetadata.clientName}
                          onRemove={() => removeFile(f.id)}
                          onConfirmDuplicate={() => confirmDuplicate(f.id)}
                        />
                      ))}
                    </div>
                    {files.length >= 2 && (
                      <div className="rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-600">
                        {files.length} files selected · {formatSize(totalSizeBytes)} total
                        {hasErrors && <span className="ml-1 text-red-600">· 1 file has errors</span>}
                      </div>
                    )}
                  </>
                )}

                <div className="flex flex-wrap gap-2 text-xs text-[var(--color-muted)]">
                  <span className="rounded bg-gray-100 px-2 py-1">📄 PDF</span>
                  <span className="rounded bg-gray-100 px-2 py-1">🖼 JPG/PNG</span>
                  <span className="rounded bg-gray-100 px-2 py-1">📊 XLSX</span>
                  <span className="rounded bg-gray-100 px-2 py-1">📋 CSV</span>
                  <span className="rounded bg-gray-100 px-2 py-1">📝 DOCX</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between border-t border-[var(--color-border)] px-6 py-4">
                <span className="text-sm text-gray-500">
                  {files.length > 0 ? `${files.length} file(s) selected` : "Add files to continue"}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!canProceedStage1}
                    onClick={() => {
                      setStage(2);
                      if (files.length > 0 && !activeFileTab) setActiveFileTab(files[0].id);
                    }}
                    className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    Next: Add Details →
                  </button>
                </div>
              </div>
            </>
          )}

          {stage === 2 && (
            <Stage2Content
              files={files}
              metadataMode={metadataMode}
              setMetadataMode={setMetadataMode}
              sharedMetadata={sharedMetadata}
              setSharedMetadata={setSharedMetadata}
              fileMetadata={fileMetadata}
              setFileMetadata={setFileMetadata}
              activeFileTab={activeFileTab}
              setActiveFileTab={setActiveFileTab}
              clientLocked={clientLocked}
              engagementLocked={engagementLocked}
              engagementsForClient={engagementsForClient}
              overrideExpanded={overrideExpanded}
              setOverrideExpanded={setOverrideExpanded}
              aiNamingExpanded={aiNamingExpanded}
              setAiNamingExpanded={setAiNamingExpanded}
              suggestName={suggestName}
              modeSwitchNote={modeSwitchNote}
              setModeSwitchNote={setModeSwitchNote}
              copyToUnfilledConfirm={copyToUnfilledConfirm}
              setCopyToUnfilledConfirm={setCopyToUnfilledConfirm}
              completedCount={completedCount}
              allFilesComplete={allFilesComplete}
              UPLOAD_CLIENTS={UPLOAD_CLIENTS}
              currentAssignee={currentAssignee}
              onBack={() => setStage(1)}
              onNext={() => setStage(3)}
              onClose={handleClose}
            />
          )}

          {stage === 3 && (
            <Stage3Content
              files={files}
              metadataMode={metadataMode}
              fileMetadata={fileMetadata}
              getMetaForFile={getMetaForFile}
              sharedMetadata={sharedMetadata}
              extractionSettings={extractionSettings}
              setExtractionSettings={setExtractionSettings}
              currentAssignee={currentAssignee}
              suggestName={suggestName}
              isUploading={isUploading}
              onBack={() => setStage(2)}
              onUpload={handleUpload}
              onClose={handleClose}
              onEditFile={(id) => { setStage(2); setActiveFileTab(id); }}
              uploadClients={UPLOAD_CLIENTS}
            />
          )}
        </div>
      </div>

      {showUnsavedWarning && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30">
          <div className="w-full max-w-sm rounded-lg border border-[var(--color-border)] bg-white p-6 shadow-xl">
            <p className="text-sm font-medium text-gray-900">Unsaved changes</p>
            <p className="mt-1 text-sm text-gray-600">You have files or data entered. Close anyway?</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowUnsavedWarning(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={() => { setShowUnsavedWarning(false); handleClose(); }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function DropZone({
  onDrop,
  onBrowse,
}: {
  onDrop: (e: React.DragEvent) => void;
  onBrowse: () => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onDrop(e);
      }}
      className={`flex h-[200px] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed bg-[#FAFAF8] transition-colors ${
        dragOver ? "border-[var(--color-primary)] bg-[#EFF6FF]" : "border-[var(--color-border)]"
      }`}
    >
      <span
        className={`text-4xl ${dragOver ? "wyzer-upload-bounce" : ""}`}
        style={{ color: "var(--color-primary)" }}
      >
        ↑
      </span>
      <p className={`text-base font-medium ${dragOver ? "text-[var(--color-primary)]" : "text-gray-700"}`}>
        {dragOver ? "Drop to add files" : "Drag & drop files here"}
      </p>
      <p className="text-sm text-[var(--color-muted)]">or</p>
      <button
        type="button"
        onClick={onBrowse}
        className="rounded-lg border-2 border-[var(--color-primary)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--color-primary)] hover:bg-blue-50"
      >
        Browse Files
      </button>
      <p className="mt-1 text-xs text-[var(--color-muted)]">
        PDF, JPG, PNG, XLSX, CSV, DOCX · Max {MAX_FILE_SIZE_MB}MB per file · Up to {MAX_FILES} files
      </p>
    </div>
  );
}

function FileRow({
  file,
  clientName,
  onRemove,
  onConfirmDuplicate,
}: {
  file: UploadFile;
  clientName: string;
  onRemove: () => void;
  onConfirmDuplicate: () => void;
}) {
  const isError = file.status === "error";
  const isDup = file.status === "duplicate";
  return (
    <div
      className={`flex items-center justify-between rounded-lg border px-4 py-3 ${
        isError ? "border-l-4 border-l-red-500 bg-red-50" : "border-[var(--color-border)] bg-white"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className={getFileIconColor(file.type)}>📄</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-gray-900">{file.name}</p>
          {isError && <p className="mt-0.5 text-sm text-red-600">{file.errorMessage}</p>}
          {isDup && !file.duplicateConfirm && (
            <p className="mt-0.5 text-sm text-amber-700">
              A document with this name already exists for {clientName || "this client"}. Upload anyway?{" "}
              <button type="button" onClick={onConfirmDuplicate} className="font-medium text-primary underline">Yes</button>
              {" · "}
              <button type="button" onClick={onRemove} className="font-medium text-primary underline">Remove</button>
            </p>
          )}
          {!isError && !isDup && <p className="mt-0.5 text-sm text-[var(--color-muted)]">No issues detected</p>}
          {!isError && (file.duplicateConfirm || file.status === "valid") && (
            <p className="mt-0.5 text-sm text-emerald-600">✓ Ready</p>
          )}
        </div>
      </div>
      <span className="ml-2 shrink-0 font-mono text-sm text-gray-500">{formatSize(file.file.size)}</span>
      <button
        type="button"
        onClick={onRemove}
        className={`ml-2 rounded p-1.5 ${isError ? "text-red-600 hover:bg-red-100" : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"}`}
        aria-label="Remove"
      >
        ✕
      </button>
    </div>
  );
}

interface Stage2ContentProps {
  files: UploadFile[];
  metadataMode: "shared" | "individual";
  setMetadataMode: (m: "shared" | "individual") => void;
  sharedMetadata: SharedMetadata;
  setSharedMetadata: React.Dispatch<React.SetStateAction<SharedMetadata>>;
  fileMetadata: Record<string, FileMetadata>;
  setFileMetadata: React.Dispatch<React.SetStateAction<Record<string, FileMetadata>>>;
  activeFileTab: string;
  setActiveFileTab: (id: string) => void;
  clientLocked: boolean;
  engagementLocked: boolean;
  engagementsForClient: { id: string; name: string; taxYear: string }[];
  overrideExpanded: boolean;
  setOverrideExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  aiNamingExpanded: boolean;
  setAiNamingExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  suggestName: (f?: UploadFile) => string;
  modeSwitchNote: boolean;
  setModeSwitchNote: React.Dispatch<React.SetStateAction<boolean>>;
  copyToUnfilledConfirm: boolean;
  setCopyToUnfilledConfirm: React.Dispatch<React.SetStateAction<boolean>>;
  completedCount: number;
  allFilesComplete: boolean;
  UPLOAD_CLIENTS: ClientOption[];
  currentAssignee: TeamMemberOption | undefined;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
}

function Stage2Content({
  files,
  metadataMode,
  setMetadataMode,
  sharedMetadata,
  setSharedMetadata,
  fileMetadata,
  setFileMetadata,
  activeFileTab,
  setActiveFileTab,
  clientLocked,
  engagementLocked,
  engagementsForClient,
  overrideExpanded,
  setOverrideExpanded,
  aiNamingExpanded,
  setAiNamingExpanded,
  suggestName,
  modeSwitchNote,
  setModeSwitchNote,
  copyToUnfilledConfirm,
  setCopyToUnfilledConfirm,
  completedCount,
  allFilesComplete,
  UPLOAD_CLIENTS,
  currentAssignee,
  onBack,
  onNext,
  onClose,
}: Stage2ContentProps) {
  const showModeSelector = files.length >= 2;
  const selectedTypeHint = DOCUMENT_TYPE_GROUPS.flatMap((g) => g.options).find(
    (o) => o.value === sharedMetadata.documentType
  )?.extractHint;
  const showPeriodFields = ["Bank Statement", "GL Export", "Trial Balance", "Payroll Report"].includes(
    sharedMetadata.documentType
  );

  return (
    <>
      <div className="shrink-0 px-6 pt-4">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Document Details</h2>
        <p className="mt-0.5 text-sm text-[var(--color-muted)]">Add metadata for extraction and organization.</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
        {showModeSelector && (
          <div className="mb-6">
            <p className="mb-3 text-sm font-medium text-gray-700">How would you like to add details?</p>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => { setMetadataMode("shared"); setModeSwitchNote(true); }}
                className={`rounded-xl border-2 p-4 text-left transition-colors ${
                  metadataMode === "shared"
                    ? "border-[var(--color-primary)] bg-blue-50/80"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex justify-between">
                  <span className="font-medium text-gray-900">📋 Shared Details</span>
                  {metadataMode === "shared" && <span className="text-[var(--color-primary)]">✓</span>}
                </div>
                <p className="mt-1 text-sm text-gray-600">Apply the same metadata to ALL uploaded files.</p>
                <p className="mt-2 text-xs text-[var(--color-muted)]">Best for: batch of same doc type (e.g. 3 months of bank statements)</p>
              </button>
              <button
                type="button"
                onClick={() => { setMetadataMode("individual"); setModeSwitchNote(true); }}
                className={`rounded-xl border-2 p-4 text-left transition-colors ${
                  metadataMode === "individual"
                    ? "border-[var(--color-primary)] bg-blue-50/80"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex justify-between">
                  <span className="font-medium text-gray-900">📄 Per File Details</span>
                  {metadataMode === "individual" && <span className="text-[var(--color-primary)]">✓</span>}
                </div>
                <p className="mt-1 text-sm text-gray-600">Configure metadata separately for each file.</p>
                <p className="mt-2 text-xs text-[var(--color-muted)]">Best for: mixed document types or different clients per file</p>
              </button>
            </div>
            <p className="mt-2 text-xs text-[var(--color-muted)]">You can switch modes at any time. Entered data is preserved when switching.</p>
            {modeSwitchNote && (
              <p className="mt-2 text-sm text-teal-600">Your data has been preserved.</p>
            )}
          </div>
        )}

        {metadataMode === "shared" && (
          <>
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50/50 px-4 py-2 text-sm text-gray-700">
              ℹ These details will be applied to all {files.length} files. You can override individual files in the next step.
            </div>
            <div className="mb-4 flex flex-wrap gap-2">
              {files.map((f) => (
                <span key={f.id} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                  📄 {f.name} ✓
                </span>
              ))}
            </div>
          </>
        )}

        {metadataMode === "individual" && (
          <div className="mb-4 flex gap-1 border-b border-gray-200">
            {files.map((f) => {
              const meta = fileMetadata[f.id];
              const complete = meta?.documentType && meta?.clientId && meta?.taxYear;
              const hasError = (meta?.documentType || meta?.clientId || meta?.taxYear) ? !complete : false;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFileTab(f.id)}
                  className={`relative border-b-2 px-4 py-2 text-sm font-medium ${
                    activeFileTab === f.id
                      ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                      : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
                >
                  📄 {f.name.length > 18 ? f.name.slice(0, 18) + "…" : f.name}
                  {complete && <span className="ml-1 text-emerald-500">✓</span>}
                  {hasError && <span className="ml-1 text-amber-500">⚠</span>}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-4">
          <section>
            <h3 className="text-sm font-semibold text-gray-900">Document Identity</h3>
            <div className="mt-2">
              <label className="block text-xs font-medium text-gray-600">Document Type (required)</label>
              <select
                value={metadataMode === "shared" ? sharedMetadata.documentType : (fileMetadata[activeFileTab]?.documentType ?? sharedMetadata.documentType)}
                onChange={(e) => {
                  const v = e.target.value;
                  if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, documentType: v }));
                  else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], documentType: v } }));
                }}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="">Select type</option>
                {DOCUMENT_TYPE_GROUPS.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.options.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {selectedTypeHint && (
                <p className="mt-1 text-xs text-teal-700">ℹ AI will extract: {selectedTypeHint}</p>
              )}
            </div>
            <div className="mt-3">
              <label className="block text-xs font-medium text-gray-600">Document Name Pattern</label>
              <input
                type="text"
                placeholder="e.g. Bank Statement — {client} — {period}"
                value={metadataMode === "shared" ? sharedMetadata.namePattern : (fileMetadata[activeFileTab]?.namePattern ?? sharedMetadata.namePattern)}
                onChange={(e) => {
                  const v = e.target.value;
                  if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, namePattern: v }));
                  else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], namePattern: v } }));
                }}
                disabled={metadataMode === "shared" ? sharedMetadata.autoName : (fileMetadata[activeFileTab]?.autoName ?? true)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100 disabled:text-gray-500"
              />
              <p className="mt-0.5 text-xs text-gray-500">Use {'{filename}'} as placeholder. Preview: {suggestName(files[0])}</p>
              <label className="mt-2 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={metadataMode === "shared" ? sharedMetadata.autoName : (fileMetadata[activeFileTab]?.autoName ?? true)}
                  onChange={(e) => {
                    const v = e.target.checked;
                    if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, autoName: v }));
                    else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], autoName: v } }));
                  }}
                />
                Auto-name each file using AI
              </label>
            </div>
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setAiNamingExpanded((x) => !x)}
                className="text-sm text-teal-600 hover:underline"
              >
                ✨ WyzerLens naming suggestion {aiNamingExpanded ? "▾" : "▸"}
              </button>
              {aiNamingExpanded && (
                <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="text-sm text-gray-700">
                    ✨ Suggested: &quot;{suggestName()} &quot;
                  </p>
                  <button
                    type="button"
                    className="mt-2 rounded border border-teal-600 px-2 py-1 text-xs text-teal-700 hover:bg-teal-50"
                  >
                    Use This Name
                  </button>
                </div>
              )}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-gray-900">Client & Engagement</h3>
            <div className="mt-2">
              <label className="block text-xs font-medium text-gray-600">Client (required)</label>
              <select
                value={metadataMode === "shared" ? sharedMetadata.clientId : (fileMetadata[activeFileTab]?.clientId ?? sharedMetadata.clientId)}
                onChange={(e) => {
                  const opt = UPLOAD_CLIENTS.find((c) => c.id === e.target.value);
                  if (metadataMode === "shared")
                    setSharedMetadata((m) => ({ ...m, clientId: e.target.value, clientName: opt?.name ?? "", engagementId: "", engagementName: "" }));
                  else
                    setFileMetadata((prev) => ({
                      ...prev,
                      [activeFileTab]: { ...prev[activeFileTab], clientId: e.target.value, clientName: opt?.name ?? "", engagementId: "", engagementName: "" },
                    }));
                }}
                disabled={clientLocked}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100"
              >
                <option value="">Select client</option>
                {UPLOAD_CLIENTS.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} [{c.entityType}]</option>
                ))}
              </select>
            </div>
            <div className="mt-3">
              <label className="block text-xs font-medium text-gray-600">Engagement (optional)</label>
              <select
                value={metadataMode === "shared" ? sharedMetadata.engagementId : (fileMetadata[activeFileTab]?.engagementId ?? sharedMetadata.engagementId)}
                onChange={(e) => {
                  const opt = engagementsForClient.find((x) => x.id === e.target.value);
                  if (metadataMode === "shared")
                    setSharedMetadata((m) => ({ ...m, engagementId: e.target.value, engagementName: opt?.name ?? "" }));
                  else
                    setFileMetadata((prev) => ({
                      ...prev,
                      [activeFileTab]: { ...prev[activeFileTab], engagementId: e.target.value, engagementName: opt?.name ?? "" },
                    }));
                }}
                disabled={engagementLocked || !(metadataMode === "shared" ? sharedMetadata.clientId : (fileMetadata[activeFileTab]?.clientId ?? sharedMetadata.clientId))}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100"
              >
                <option value="">Select engagement</option>
                {engagementsForClient.map((e) => (
                  <option key={e.id} value={e.id}>{e.name} — {e.taxYear}</option>
                ))}
              </select>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-gray-900">Period & Classification</h3>
            <div className="mt-2 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600">Tax / Fiscal Year (required)</label>
                <select
                  value={metadataMode === "shared" ? sharedMetadata.taxYear : (fileMetadata[activeFileTab]?.taxYear ?? sharedMetadata.taxYear)}
                  onChange={(e) => {
                    if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, taxYear: e.target.value }));
                    else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], taxYear: e.target.value } }));
                  }}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  {TAX_YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Reporting Period</label>
                <select
                  value={metadataMode === "shared" ? sharedMetadata.reportingPeriod : (fileMetadata[activeFileTab]?.reportingPeriod ?? sharedMetadata.reportingPeriod)}
                  onChange={(e) => {
                    if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, reportingPeriod: e.target.value }));
                    else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], reportingPeriod: e.target.value } }));
                  }}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="">—</option>
                  {REPORTING_PERIODS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
            {showPeriodFields && (
              <div className="mt-3">
                <label className="block text-xs font-medium text-gray-600">Document Period (optional)</label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    placeholder="From: MM/DD/YYYY"
                    value={metadataMode === "shared" ? sharedMetadata.periodStart : (fileMetadata[activeFileTab]?.periodStart ?? sharedMetadata.periodStart)}
                    onChange={(e) => {
                      if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, periodStart: e.target.value }));
                      else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], periodStart: e.target.value } }));
                    }}
                    disabled={metadataMode === "shared" ? sharedMetadata.autoPeriodDetect : (fileMetadata[activeFileTab]?.autoPeriodDetect ?? false)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100"
                  />
                  <input
                    type="text"
                    placeholder="To: MM/DD/YYYY"
                    value={metadataMode === "shared" ? sharedMetadata.periodEnd : (fileMetadata[activeFileTab]?.periodEnd ?? sharedMetadata.periodEnd)}
                    onChange={(e) => {
                      if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, periodEnd: e.target.value }));
                      else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], periodEnd: e.target.value } }));
                    }}
                    disabled={metadataMode === "shared" ? sharedMetadata.autoPeriodDetect : (fileMetadata[activeFileTab]?.autoPeriodDetect ?? false)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100"
                  />
                </div>
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={metadataMode === "shared" ? sharedMetadata.autoPeriodDetect : (fileMetadata[activeFileTab]?.autoPeriodDetect ?? false)}
                    onChange={(e) => {
                      const v = e.target.checked;
                      if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, autoPeriodDetect: v }));
                      else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], autoPeriodDetect: v } }));
                    }}
                  />
                  Each file covers a different period (AI will auto-detect per file)
                </label>
                {(metadataMode === "shared" ? sharedMetadata.autoPeriodDetect : (fileMetadata[activeFileTab]?.autoPeriodDetect ?? false)) && (
                  <p className="mt-1 text-xs text-teal-600">✨ WyzerLens will detect the period for each file.</p>
                )}
              </div>
            )}
          </section>

          <section>
            <h3 className="text-sm font-semibold text-gray-900">Source & Ownership</h3>
            <div className="mt-2 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600">Received From</label>
                <select
                  value={metadataMode === "shared" ? sharedMetadata.receivedFrom : (fileMetadata[activeFileTab]?.receivedFrom ?? sharedMetadata.receivedFrom)}
                  onChange={(e) => {
                    if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, receivedFrom: e.target.value }));
                    else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], receivedFrom: e.target.value } }));
                  }}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  {RECEIVED_FROM.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Assign Reviewer</label>
                <select
                  value={metadataMode === "shared" ? sharedMetadata.assignedReviewerId : (fileMetadata[activeFileTab]?.assignedReviewerId ?? sharedMetadata.assignedReviewerId)}
                  onChange={(e) => {
                    if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, assignedReviewerId: e.target.value }));
                    else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], assignedReviewerId: e.target.value } }));
                  }}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  {UPLOAD_TEAM_MEMBERS.map((t) => (
                    <option key={t.id} value={t.id}>[{t.initials}] {t.name} — {t.role}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-3">
              <label className="block text-xs font-medium text-gray-600">Priority</label>
              <div className="mt-1 flex gap-2">
                {(["Normal", "High", "Urgent"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, priority: p }));
                      else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], priority: p } }));
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-sm ${
                      (metadataMode === "shared" ? sharedMetadata.priority : (fileMetadata[activeFileTab]?.priority ?? sharedMetadata.priority)) === p
                        ? "border-[var(--color-primary)] bg-blue-50 text-[var(--color-primary)]"
                        : "border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-gray-900">Notes & Tags</h3>
            <div className="mt-2">
              <label className="block text-xs font-medium text-gray-600">Notes</label>
              <textarea
                placeholder="e.g. Q4 batch from client portal..."
                value={metadataMode === "shared" ? sharedMetadata.notes : (fileMetadata[activeFileTab]?.notes ?? sharedMetadata.notes)}
                onChange={(e) => {
                  if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, notes: e.target.value.slice(0, 500) }));
                  else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], notes: e.target.value.slice(0, 500) } }));
                }}
                rows={3}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              <p className="mt-0.5 text-xs text-gray-500">500 char max</p>
            </div>
            <div className="mt-3">
              <label className="block text-xs font-medium text-gray-600">Tags</label>
              <div className="mt-1 flex flex-wrap gap-1">
                {TAG_SUGGESTIONS.slice(0, 6).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className="rounded-full border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-50"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={metadataMode === "shared" ? sharedMetadata.isConfidential : (fileMetadata[activeFileTab]?.isConfidential ?? sharedMetadata.isConfidential)}
                  onChange={(e) => {
                    const v = e.target.checked;
                    if (metadataMode === "shared") setSharedMetadata((m) => ({ ...m, isConfidential: v }));
                    else setFileMetadata((prev) => ({ ...prev, [activeFileTab]: { ...prev[activeFileTab], isConfidential: v } }));
                  }}
                />
                Confidential
              </label>
              {(metadataMode === "shared" ? sharedMetadata.isConfidential : (fileMetadata[activeFileTab]?.isConfidential ?? sharedMetadata.isConfidential)) && (
                <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">⚠ Confidential</span>
              )}
            </div>
          </section>

          {metadataMode === "shared" && files.length > 0 && (
            <div className="border-t border-gray-200 pt-4">
              <button
                type="button"
                onClick={() => setOverrideExpanded((x) => !x)}
                className="flex w-full items-center justify-between text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Override details for specific files {overrideExpanded ? "▾" : "▸"}
              </button>
              {overrideExpanded && (
                <div className="mt-3 space-y-3">
                  {files.map((f) => (
                    <div key={f.id} className="rounded-lg border border-gray-200 p-3">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={!!fileMetadata[f.id]?.hasOverride}
                          onChange={(e) =>
                            setFileMetadata((prev) => ({
                              ...prev,
                              [f.id]: { ...prev[f.id], hasOverride: e.target.checked },
                            }))
                          }
                        />
                        Override shared details for {f.name}
                      </label>
                      {fileMetadata[f.id]?.hasOverride && (
                        <p className="mt-2 text-xs text-gray-500">These settings override shared details for this file only.</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {metadataMode === "individual" && files.length > 1 && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCopyToUnfilledConfirm(true)}
                className="rounded-lg border border-teal-600 px-3 py-1.5 text-sm font-medium text-teal-700 hover:bg-teal-50"
              >
                Copy to Unfilled Files →
              </button>
              {copyToUnfilledConfirm && (
                <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="text-sm text-gray-700">Copy current file settings to {files.length - 1} other files? This will overwrite any data in those files.</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => setCopyToUnfilledConfirm(false)} className="rounded border px-2 py-1 text-sm">Cancel</button>
                    <button
                      type="button"
                      onClick={() => {
                        const current = fileMetadata[activeFileTab] ?? sharedMetadata;
                        const next: Record<string, FileMetadata> = {};
                        files.forEach((f) => {
                          next[f.id] = { ...current, hasOverride: true };
                        });
                        setFileMetadata((prev) => ({ ...prev, ...next }));
                        setCopyToUnfilledConfirm(false);
                      }}
                      className="rounded bg-teal-600 px-2 py-1 text-sm text-white"
                    >
                      Yes, Copy
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {metadataMode === "individual" && (
          <p className="mt-4 text-sm text-gray-600">{completedCount} of {files.length} files completed</p>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-[var(--color-border)] px-6 py-4">
        <button type="button" onClick={onBack} className="text-sm font-medium text-gray-600 hover:text-gray-900">
          ← Back to Files
        </button>
        <span className="text-sm text-gray-500">{completedCount} of {files.length} files ready</span>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Cancel
          </button>
          <button
            type="button"
            disabled={!allFilesComplete}
            onClick={onNext}
            className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            Next: Review →
          </button>
        </div>
      </div>
    </>
  );
}

interface Stage3ContentProps {
  files: UploadFile[];
  metadataMode: "shared" | "individual";
  fileMetadata: Record<string, FileMetadata>;
  getMetaForFile: (id: string) => SharedMetadata;
  sharedMetadata: SharedMetadata;
  extractionSettings: { autoExtract: boolean; notify: boolean; confidenceThreshold: 70 | 75 | 80 | 85 | 90 };
  setExtractionSettings: React.Dispatch<React.SetStateAction<{ autoExtract: boolean; notify: boolean; confidenceThreshold: 70 | 75 | 80 | 85 | 90 }>>;
  currentAssignee: TeamMemberOption | undefined;
  suggestName: (f?: UploadFile) => string;
  isUploading: boolean;
  uploadClients: ClientOption[];
  onBack: () => void;
  onUpload: () => void;
  onClose: () => void;
  onEditFile: (fileId: string) => void;
}

function Stage3Content({
  files,
  metadataMode,
  fileMetadata,
  getMetaForFile,
  sharedMetadata,
  extractionSettings,
  setExtractionSettings,
  currentAssignee,
  suggestName,
  isUploading,
  uploadClients,
  onBack,
  onUpload,
  onClose,
  onEditFile,
}: Stage3ContentProps) {
  const totalSize = files.reduce((s, f) => s + f.file.size, 0);
  const overrideCount = files.filter((f) => fileMetadata[f.id]?.hasOverride).length;
  const modeLabel =
    metadataMode === "shared"
      ? overrideCount > 0
        ? `Shared + ${overrideCount} override · ${files.length} files`
        : `Shared metadata applied · ${files.length} files`
      : `Individual metadata · ${files.length} files`;

  return (
    <>
      <div className="shrink-0 px-6 pt-6">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Review before uploading</h2>
        <p className="mt-0.5 text-sm text-[var(--color-muted)]">Check all details before WyzerLens begins extraction.</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {metadataMode === "shared" ? "📋" : "📄"} {modeLabel}
          </span>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
        <div className="space-y-4">
          {files.map((f) => {
            const meta = getMetaForFile(f.id);
            const hasOverride = fileMetadata[f.id]?.hasOverride;
            return (
              <div key={f.id} className="rounded-lg border border-[var(--color-border)] bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">📄 {suggestName(f)}</p>
                    <p className="mt-0.5 text-sm text-[var(--color-muted)]">{f.name} · {formatSize(f.file.size)}</p>
                  </div>
                  <button type="button" onClick={() => onEditFile(f.id)} className="text-sm text-[var(--color-primary)] hover:underline">
                    ✎ Edit
                  </button>
                </div>
                {isUploading && (
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-300"
                      style={{ width: `${f.uploadProgress}%` }}
                    />
                  </div>
                )}
                {f.uploadStatus === "done" && <p className="mt-2 text-sm text-emerald-600">✓ Uploaded</p>}
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <dt className="text-gray-500">Document Type</dt>
                  <dd>{meta.documentType || "—"}</dd>
                  <dt className="text-gray-500">Client</dt>
                  <dd>{meta.clientName || "—"} {meta.clientId && (() => { const c = uploadClients.find((x) => x.id === meta.clientId); return c ? ` [${c.entityType}]` : ""; })()}</dd>
                  <dt className="text-gray-500">Engagement</dt>
                  <dd>{meta.engagementName || "—"}</dd>
                  <dt className="text-gray-500">Tax Year</dt>
                  <dd>{meta.taxYear || "—"}</dd>
                  <dt className="text-gray-500">Period</dt>
                  <dd>{meta.periodStart && meta.periodEnd ? `${meta.periodStart} – ${meta.periodEnd}` : "—"}</dd>
                  <dt className="text-gray-500">Received From</dt>
                  <dd>{meta.receivedFrom || "—"}</dd>
                  <dt className="text-gray-500">Assign To</dt>
                  <dd>{currentAssignee ? `[${currentAssignee.initials}] ${currentAssignee.name}` : "—"}</dd>
                  <dt className="text-gray-500">Priority</dt>
                  <dd>{meta.priority || "—"}</dd>
                  <dt className="text-gray-500">Notes</dt>
                  <dd className="col-span-1 truncate">{meta.notes || "—"}</dd>
                  <dt className="text-gray-500">Confidential</dt>
                  <dd>{meta.isConfidential ? "Yes" : "No"}</dd>
                </dl>
                {hasOverride && (
                  <p className="mt-2 text-xs text-blue-600">🔵 1 field overridden: Document Period</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50/80 p-4">
          <h3 className="text-sm font-semibold text-gray-900">⚡ Extraction Settings</h3>
          <div className="mt-3 space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="extract-mode"
                checked={extractionSettings.autoExtract}
                onChange={() => setExtractionSettings((s) => ({ ...s, autoExtract: true }))}
              />
              Extract automatically after upload (recommended)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="extract-mode"
                checked={!extractionSettings.autoExtract}
                onChange={() => setExtractionSettings((s) => ({ ...s, autoExtract: false }))}
              />
              Upload only — trigger extraction manually
            </label>
          </div>
          <div className="mt-3 space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={extractionSettings.notify}
                onChange={(e) => setExtractionSettings((s) => ({ ...s, notify: e.target.checked }))}
              />
              Notify me when each extraction completes
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" defaultChecked />
              Flag rows below confidence threshold
            </label>
          </div>
          <div className="mt-3">
            <label className="block text-xs font-medium text-gray-600">Confidence threshold</label>
            <select
              value={extractionSettings.confidenceThreshold}
              onChange={(e) => setExtractionSettings((s) => ({ ...s, confidenceThreshold: Number(e.target.value) as 70 | 75 | 80 | 85 | 90 }))}
              className="mt-1 rounded border border-gray-300 px-2 py-1 text-sm"
            >
              {[70, 75, 80, 85, 90].map((n) => (
                <option key={n} value={n}>{n}%</option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-4 text-sm text-gray-600">
          {files.length} files · {formatSize(totalSize)} total · {extractionSettings.autoExtract ? "Auto-extraction ON" : "Manual extraction"} · Assigned to {currentAssignee?.name ?? "—"}
        </p>
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-[var(--color-border)] px-6 py-4">
        <button type="button" onClick={onBack} className="text-sm font-medium text-gray-600 hover:text-gray-900">
          ← Back to Details
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Cancel
          </button>
          <button
            type="button"
            disabled={isUploading}
            onClick={onUpload}
            className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {isUploading ? "Uploading " + files.length + " files..." : `Upload ${files.length} File${files.length !== 1 ? "s" : ""} & Extract →`}
          </button>
        </div>
      </div>
    </>
  );
}
