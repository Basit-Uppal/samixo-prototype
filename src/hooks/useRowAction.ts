"use client";

import { useState, useCallback } from "react";

export type ExecuteActionOptions = {
  ids: string[];
  action: string;
  onExecute: (ids: string[]) => Promise<void> | void;
  onSuccess?: (ids: string[]) => void;
  onError?: (error: unknown) => void;
};

export function useRowAction() {
  const [isExecuting, setIsExecuting] = useState(false);
  const [actioningIds, setActioningIds] = useState<Set<string>>(new Set());

  const executeAction = useCallback(async (opts: ExecuteActionOptions) => {
    const { ids, onExecute, onSuccess, onError } = opts;
    setIsExecuting(true);
    setActioningIds((prev) => new Set([...Array.from(prev), ...ids]));
    try {
      await Promise.resolve(onExecute(ids));
      onSuccess?.(ids);
      return true;
    } catch (e) {
      onError?.(e);
      return false;
    } finally {
      setActioningIds((prev) => {
        const next = new Set(Array.from(prev));
        ids.forEach((id) => next.delete(id));
        return next;
      });
      setIsExecuting(false);
    }
  }, []);

  return { executeAction, isExecuting, actioningIds };
}
