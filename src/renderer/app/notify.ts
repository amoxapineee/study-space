import { create } from 'zustand';

interface NotifyState {
  message: string | null;
  notify: (message: string) => void;
  clear: () => void;
}

/** Глобальное сообщение для Snackbar: одна строка заменяет предыдущую. */
export const useNotify = create<NotifyState>((set) => ({
  message: null,
  notify: (message) => set({ message }),
  clear: () => set({ message: null }),
}));

/** Превращает ошибку IPC в текст без служебной обёртки Electron. */
export function errorMessage(error: unknown) {
  return (error instanceof Error ? error.message : String(error)).replace(
    /^Error invoking remote method '.*?': (?:Error: )?/,
    '',
  );
}
