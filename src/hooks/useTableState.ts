"use client";

import { useEffect, useMemo, useState } from "react";

export type SearchFilterType = "exact" | "fuzzy" | "startsWith";

export type FieldFilterType =
  | "exact"
  | "dateRange"
  | "gte"
  | "lte"
  | "numericRange"
  | "boolean"
  | "multi";

export type DateRangeValue = { from?: string; to?: string };
export type NumericRangeValue = { min?: number; max?: number };

export interface SearchFilterConfig<T> {
  type: "search";
  fields: (keyof T | string)[];
  searchType?: SearchFilterType;
}

export interface FieldFilterConfig<T> {
  field: keyof T | string;
  type: FieldFilterType;
  /**
   * Optional custom predicate when default behaviour is not sufficient.
   * Receives the row and the raw filter value.
   */
  predicate?: (row: T, value: unknown) => boolean;
}

export type FilterConfig<T> = {
  search?: SearchFilterConfig<T>;
  [key: string]: FieldFilterConfig<T> | SearchFilterConfig<T> | undefined;
};

export interface UseTableOptions<T> {
  initialSortKey?: keyof T | string;
  initialSortDir?: "asc" | "desc";
  initialPage?: number;
  initialPageSize?: number;
  /**
   * Optional key used when serialising state into the URL.
   * When omitted, the current pathname is used.
   */
  urlKeyPrefix?: string;
  /** Name of the id field, defaults to "id". */
  idField?: keyof T | "id";
}

export interface TableState<T> {
  // data
  rows: T[];
  allRows: T[];
  totalCount: number;
  filteredCount: number;

  // filters
  filters: Record<string, unknown>;
  setFilter: (key: string, value: unknown) => void;
  clearFilter: (key: string) => void;
  clearAllFilters: () => void;
  activeFilterCount: number;

  // sort
  sortKey: string | null;
  sortDir: "asc" | "desc";
  toggleSort: (key: string) => void;

  // pagination
  page: number;
  pageSize: number;
  totalPages: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  goToNextPage: () => void;
  goToPrevPage: () => void;

  // selection
  selectedIds: Set<string>;
  toggleSelect: (id: string) => void;
  toggleSelectAll: () => void;
  isSelected: (id: string) => boolean;
  isAllSelected: boolean;
  isPartialSelected: boolean;
  clearSelection: () => void;
  selectAllFiltered: () => void;

  // loading
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

function normaliseId(value: unknown): string {
  return String(value ?? "");
}

function parseNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? undefined : n;
}

function parseDate(value: unknown): Date | null {
  if (!value) return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function useTableState<T extends Record<string, unknown>>(
  data: T[],
  filterConfig: FilterConfig<T> = {},
  options: UseTableOptions<T> = {}
): TableState<T> {
  const idField = (options.idField ?? "id") as keyof T;

  // ----- filters initial state from URL -----
  const [filters, setFilters] = useState<Record<string, unknown>>(() => {
    if (typeof window === "undefined") return {};
    const params = new URLSearchParams(window.location.search);
    const initial: Record<string, unknown> = {};

    // search
    if (filterConfig.search) {
      const v = params.get("f_search");
      if (v) initial.search = v;
    }

    Object.keys(filterConfig)
      .filter((k) => k !== "search")
      .forEach((key) => {
        const cfg = filterConfig[key] as FieldFilterConfig<T>;
        if (!cfg) return;
        const paramKey = `f_${key}`;
        const raw = params.get(paramKey);
        if (!raw) return;
        if (cfg.type === "dateRange") {
          const [from, to] = raw.split(",");
          initial[key] = { from: from || undefined, to: to || undefined };
        } else if (cfg.type === "numericRange") {
          const [min, max] = raw.split(",");
          initial[key] = {
            min: parseNumber(min),
            max: parseNumber(max),
          } as NumericRangeValue;
        } else if (cfg.type === "multi") {
          initial[key] = raw.split(",").filter(Boolean);
        } else if (cfg.type === "boolean") {
          initial[key] = raw === "true";
        } else {
          initial[key] = raw;
        }
      });

    return initial;
  });

  const [sortKey, setSortKey] = useState<string | null>(() => {
    if (typeof window === "undefined") return options.initialSortKey ? String(options.initialSortKey) : null;
    const params = new URLSearchParams(window.location.search);
    return params.get("sort") ?? (options.initialSortKey ? String(options.initialSortKey) : null);
  });

  const [sortDir, setSortDir] = useState<"asc" | "desc">(() => {
    if (typeof window === "undefined") return options.initialSortDir ?? "asc";
    const params = new URLSearchParams(window.location.search);
    const dir = params.get("dir");
    return dir === "desc" ? "desc" : options.initialSortDir ?? "asc";
  });

  const [page, setPageState] = useState<number>(() => {
    if (typeof window === "undefined") return options.initialPage ?? 1;
    const p = Number(new URLSearchParams(window.location.search).get("page") || 1);
    return Number.isNaN(p) || p < 1 ? 1 : p;
  });

  const [pageSize, setPageSizeState] = useState<number>(() => {
    if (typeof window === "undefined") return options.initialPageSize ?? 10;
    const s = Number(new URLSearchParams(window.location.search).get("pageSize") || options.initialPageSize || 10);
    return [10, 25, 50, 100].includes(s) ? s : 10;
  });

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  // ----- helpers for filters -----
  const defaultFilters: Record<string, unknown> = useMemo(() => {
    const base: Record<string, unknown> = {};
    if (filterConfig.search) base.search = "";
    Object.keys(filterConfig)
      .filter((k) => k !== "search")
      .forEach((key) => {
        const cfg = filterConfig[key] as FieldFilterConfig<T>;
        if (!cfg) return;
        if (cfg.type === "dateRange") base[key] = { from: undefined, to: undefined } as DateRangeValue;
        else if (cfg.type === "numericRange") base[key] = { min: undefined, max: undefined } as NumericRangeValue;
        else if (cfg.type === "multi") base[key] = [] as string[];
        else if (cfg.type === "boolean") base[key] = false;
        else base[key] = "";
      });
    return base;
  }, [filterConfig]);

  const setFilter = (key: string, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
    setPageState(1);
  };

  const clearFilter = (key: string) => {
    setFilters((prev) => {
      const next = { ...prev };
      next[key] = defaultFilters[key];
      return next;
    });
    setPageState(1);
  };

  const clearAllFilters = () => {
    setFilters(defaultFilters);
    setPageState(1);
  };

  const isDefaultValue = (key: string, value: unknown): boolean => {
    const def = defaultFilters[key];
    if (def === undefined) return value === undefined;
    if (typeof def === "object" && def !== null) {
      if (Array.isArray(def)) return Array.isArray(value) && value.length === 0;
      const v = value as Record<string, unknown>;
      return !v || Object.values(v).every((x) => x === undefined || x === "");
    }
    return def === value || (!def && !value);
  };

  const activeFilterCount = useMemo(() => {
    return Object.keys(filters).filter((key) => !isDefaultValue(key, filters[key])).length;
  }, [filters, defaultFilters]);

  // ----- apply filters, sort, paginate -----
  const allRows = data;

  const filtered = useMemo(() => {
    let result = [...allRows];

    const searchCfg = filterConfig.search as SearchFilterConfig<T> | undefined;
    const searchValue = (filters.search as string) ?? "";
    if (searchCfg && searchValue && searchValue.trim()) {
      const q = searchValue.toLowerCase().trim();
      const words = q.split(/\s+/);
      result = result.filter((row) => {
        const values = searchCfg.fields.map((field) => String(row[field as keyof T] ?? "").toLowerCase());
        if (searchCfg.searchType === "startsWith") {
          return values.some((v) => v.startsWith(q));
        }
        if (searchCfg.searchType === "fuzzy") {
          return words.every((word) => values.some((v) => v.includes(word)));
        }
        // default: exact includes
        return values.some((v) => v.includes(q));
      });
    }

    Object.keys(filterConfig)
      .filter((key) => key !== "search")
      .forEach((key) => {
        const cfg = filterConfig[key] as FieldFilterConfig<T>;
        if (!cfg) return;
        const value = filters[key];
        if (value === undefined || isDefaultValue(key, value)) return;

        if (cfg.predicate) {
          result = result.filter((row) => cfg.predicate!(row, value));
          return;
        }

        result = result.filter((row) => {
          const fieldValue = row[cfg.field as keyof T];
          switch (cfg.type) {
            case "exact": {
              if (value === "" || value == null) return true;
              if (typeof fieldValue === "string") {
                return fieldValue.toLowerCase() === String(value).toLowerCase();
              }
              return fieldValue === value;
            }
            case "dateRange": {
              const { from, to } = (value || {}) as DateRangeValue;
              const d = parseDate(fieldValue);
              if (!d) return false;
              const fromD = parseDate(from);
              const toD = parseDate(to);
              if (fromD && d < fromD) return false;
              if (toD && d > toD) return false;
              return true;
            }
            case "gte": {
              const num = parseNumber(fieldValue);
              const min = parseNumber(value);
              if (min === undefined || num === undefined) return false;
              return num >= min;
            }
            case "lte": {
              const num = parseNumber(fieldValue);
              const max = parseNumber(value);
              if (max === undefined || num === undefined) return false;
              return num <= max;
            }
            case "numericRange": {
              const num = parseNumber(fieldValue);
              const { min, max } = (value || {}) as NumericRangeValue;
              if (num === undefined) return false;
              if (min !== undefined && num < min) return false;
              if (max !== undefined && num > max) return false;
              return true;
            }
            case "boolean": {
              const boolVal = Boolean(fieldValue);
              return boolVal === Boolean(value);
            }
            case "multi": {
              const arr = Array.isArray(value) ? value : String(value).split(",");
              if (!arr.length) return true;
              return arr.includes(String(fieldValue));
            }
            default:
              return true;
          }
        });
      });

    return result;
  }, [allRows, filterConfig, filters, defaultFilters]);

  const filteredCount = filtered.length;

  const sortedData = useMemo(() => {
    if (!sortKey) return filtered;
    const key = sortKey;
    const dir = sortDir;
    return [...filtered].sort((a, b) => {
      const av = a[key as keyof T];
      const bv = b[key as keyof T];
      if (av == null && bv == null) return 0;
      if (av == null) return dir === "asc" ? 1 : -1;
      if (bv == null) return dir === "asc" ? -1 : 1;

      const numA = parseNumber(av);
      const numB = parseNumber(bv);
      if (numA !== undefined && numB !== undefined) {
        return dir === "asc" ? numA - numB : numB - numA;
      }

      const da = parseDate(av);
      const db = parseDate(bv);
      if (da && db) {
        return dir === "asc" ? da.getTime() - db.getTime() : db.getTime() - da.getTime();
      }

      const cmp = String(av).toLowerCase().localeCompare(String(bv).toLowerCase(), undefined, {
        numeric: true,
      });
      return dir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const rows = sortedData.slice(startIndex, startIndex + pageSize);

  const setPage = (p: number) => {
    const next = Math.min(Math.max(1, p), totalPages);
    setPageState(next);
  };

  const setPageSize = (size: number) => {
    const allowed = [10, 25, 50, 100].includes(size) ? size : 10;
    setPageSizeState(allowed);
    setPageState(1);
  };

  const goToNextPage = () => setPage(currentPage + 1);
  const goToPrevPage = () => setPage(currentPage - 1);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      // cycle asc -> desc -> none
      if (sortDir === "asc") setSortDir("desc");
      else {
        setSortKey(null);
        setSortDir("asc");
      }
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPageState(1);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    const visibleIds = rows.map((r) => normaliseId(r[idField]));
    setSelectedIds((prev) => {
      const allSelected = visibleIds.every((id) => prev.has(id));
      if (allSelected) return new Set(Array.from(prev).filter((id) => !visibleIds.includes(id)));
      const next = new Set(prev);
      visibleIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const isSelected = (id: string) => selectedIds.has(id);
  const isAllSelected = rows.length > 0 && rows.every((r) => selectedIds.has(normaliseId(r[idField])));
  const isPartialSelected = selectedIds.size > 0 && !isAllSelected;
  const clearSelection = () => setSelectedIds(new Set());
  const selectAllFiltered = () =>
    setSelectedIds(new Set(sortedData.map((r) => normaliseId(r[idField]))));

  // ----- URL sync -----
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const params = url.searchParams;

    if (filters.search && String(filters.search).trim()) params.set("f_search", String(filters.search).trim());
    else params.delete("f_search");

    Object.keys(filterConfig)
      .filter((k) => k !== "search")
      .forEach((key) => {
        const value = filters[key];
        const cfg = filterConfig[key] as FieldFilterConfig<T>;
        if (!cfg) return;
        const paramKey = `f_${key}`;
        if (value === undefined || isDefaultValue(key, value)) {
          params.delete(paramKey);
          return;
        }
        if (cfg.type === "dateRange") {
          const v = value as DateRangeValue;
          const from = v.from ?? "";
          const to = v.to ?? "";
          params.set(paramKey, `${from},${to}`);
        } else if (cfg.type === "numericRange") {
          const v = value as NumericRangeValue;
          params.set(paramKey, `${v.min ?? ""},${v.max ?? ""}`);
        } else if (cfg.type === "multi") {
          const arr = Array.isArray(value) ? value : String(value).split(",");
          params.set(paramKey, arr.join(","));
        } else if (cfg.type === "boolean") {
          params.set(paramKey, String(Boolean(value)));
        } else {
          params.set(paramKey, String(value));
        }
      });

    if (sortKey) params.set("sort", sortKey);
    else params.delete("sort");

    params.set("dir", sortDir);
    params.set("page", String(currentPage));
    params.set("pageSize", String(pageSize));

    const newUrl = `${url.pathname}?${params.toString()}`;
    window.history.replaceState({}, "", newUrl);
  }, [filters, filterConfig, sortKey, sortDir, currentPage, pageSize]);

  return {
    rows,
    allRows,
    totalCount: allRows.length,
    filteredCount,

    filters,
    setFilter,
    clearFilter,
    clearAllFilters,
    activeFilterCount,

    sortKey,
    sortDir,
    toggleSort,

    page: currentPage,
    pageSize,
    totalPages,
    setPage,
    setPageSize,
    goToNextPage,
    goToPrevPage,

    selectedIds,
    toggleSelect,
    toggleSelectAll,
    isSelected,
    isAllSelected,
    isPartialSelected,
    clearSelection,
    selectAllFiltered,

    isLoading,
    setLoading: setIsLoading,
  };
}

