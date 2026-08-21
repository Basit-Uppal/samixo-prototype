"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type FormFillData = Record<string, unknown> | null;

type ChatContextValue = {
  formFill: FormFillData;
  setFormFill: (data: FormFillData) => void;
  clearFormFill: () => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [formFill, setFormFillState] = useState<FormFillData>(null);

  const setFormFill = useCallback((data: FormFillData) => {
    setFormFillState(data);
  }, []);

  const clearFormFill = useCallback(() => {
    setFormFillState(null);
  }, []);

  return (
    <ChatContext.Provider value={{ formFill, setFormFill, clearFormFill }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatFormFill() {
  const ctx = useContext(ChatContext);
  return ctx ?? { formFill: null, setFormFill: () => {}, clearFormFill: () => {} };
}
