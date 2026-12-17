import { create } from 'zustand';
import { PALETTES, PaletteId } from './theme';

const STORAGE_KEY = 'study-space.palette';
const DEFAULT_PALETTE: PaletteId = 'nord';

/** Проверяет, что сохранённая строка является известной палитрой. */
function isPaletteId(value: string | null): value is PaletteId {
  return (
    value !== null && Object.prototype.hasOwnProperty.call(PALETTES, value)
  );
}

/** Читает палитру из localStorage и при ошибке возвращает nord. */
function loadPalette(): PaletteId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isPaletteId(stored) ? stored : DEFAULT_PALETTE;
  } catch {
    return DEFAULT_PALETTE;
  }
}

interface SettingsState {
  paletteId: PaletteId;
  setPaletteId: (id: PaletteId) => void;
}

/** Хранит выбранную палитру и сохраняет её между запусками. */
export const useSettings = create<SettingsState>((set) => ({
  paletteId: loadPalette(),

  setPaletteId: (paletteId) => {
    try {
      localStorage.setItem(STORAGE_KEY, paletteId);
    } catch {}
    set({ paletteId });
  },
}));
