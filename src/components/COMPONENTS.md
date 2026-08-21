# Reusable Components

Used across all app screens. Import from `@/components` or `@/components/<Name>`.

---

## 1. `<Sidebar />`
Role-aware, collapsible left nav with nav items + user chip.
- Uses `useRole()` for nav items; CLIENT_VIEWER sees white-labeled "Portal" (no SAMIXO branding).
- Collapsible (240px ↔ 64px). User chip shows Emily/James by role.

## 2. `<TopBar />`
Sticky header: **breadcrumb** + **role switcher** + **notification bell** + **user avatar**.
- Props: `breadcrumbs?: string[]`, `title?: string`.
- Role switcher hidden for CLIENT_VIEWER (client portal).
- Avatar shows E/J by role.

## 3. `<AIAssistantCard />`
Reusable greeting + input bar (Orchestrator selector, voice) + quick pills.
- Props: `greeting`, `placeholder?`, `pills?`, `context?` (label above greeting).

## 4. `<DataTable />`
Sortable, paginated table with checkbox bulk selection.
- Props: `columns`, `data`, `keyField`, `statusKey?`, `pageSize?`, `onView?`.
- Filtering: pass pre-filtered `data` from parent (filter UI is page-level).
- Export: `Column<T>`, `DataTable`.

## 5. `<StatusBadge />`
Color-coded pill: Active, Inactive, Processing, Needs Review, Approved, etc.
- Prop: `status: StatusVariant | string`.
- Export: `StatusVariant`.

## 6. `<SlideOverPanel />`
Right-side drawer for add/edit forms.
- Props: `open`, `onClose`, `title`, `children`.

## 7. `<Modal />`
Center modal for confirmations and uploads.
- Props: `open`, `onClose`, `title`, `children`, `size?: "default" | "lg"`.

## 8. `<Toast />` / `ToastProvider` + `useToast()`
Bottom-right notifications (success / error / warning / info). Auto-dismiss 3s.
- Wrap app in `ToastProvider`. Use `const { show } = useToast(); show("success", "Done");`.

## 9. `<SkeletonLoader />`
Shimmer placeholder for loading states.
- Props: `variant?: "card" | "table" | "text" | "avatar"`, `className?`.

## 10. `<ConfidenceBar />`
Horizontal bar for extraction confidence; green (≥80%), amber (≥50%), red (&lt;50%).
- Props: `value` (0–100), `className?`.

## 11. `<AgentStatusCard />`
Card for agent run: name, client, status badge, confidence bar, HITL flag, View/Why.
- Props: `agentType`, `clientName`, `status`, `confidencePercent`, `hitlRequired?`, `onView?`, `onWhy?`.

## 12. `<RoleSwitcher />`
Prototype-only dropdown: "Viewing as: FIRM_OWNER ▾". All 4 roles; on switch, sidebar and role-gated content re-render.
- Rendered in TopBar; hidden when role is CLIENT_VIEWER.
