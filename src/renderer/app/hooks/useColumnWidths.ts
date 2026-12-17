import { useCallback, useEffect, useState } from 'react';

/** Ширины колонок и превью в пикселях. */
interface ColumnWidths {
  subjects: number;
  works: number;
  contents: number;
  preview: number;
}

const STORAGE_KEY = 'study-space.column-widths';

const DEFAULTS: ColumnWidths = {
  subjects: 160,
  works: 230,
  contents: 240,
  preview: 280,
};

const LIMITS: Record<keyof ColumnWidths, [number, number]> = {
  subjects: [140, 320],
  works: [200, 460],
  contents: [220, 900],
  preview: [260, 900],
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Читает сохранённые ширины и обрезает их до допустимых границ. */
function loadWidths(): ColumnWidths {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;

    const parsed = JSON.parse(raw) as Partial<ColumnWidths>;
    return {
      subjects: clamp(parsed.subjects ?? DEFAULTS.subjects, ...LIMITS.subjects),
      works: clamp(parsed.works ?? DEFAULTS.works, ...LIMITS.works),
      contents: clamp(parsed.contents ?? DEFAULTS.contents, ...LIMITS.contents),
      preview: clamp(parsed.preview ?? DEFAULTS.preview, ...LIMITS.preview),
    };
  } catch {
    return DEFAULTS;
  }
}

/** Хранит ширины колонок в localStorage и даёт функцию изменения ширины. */
export function useColumnWidths() {
  const [widths, setWidths] = useState<ColumnWidths>(loadWidths);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(widths));
  }, [widths]);

  const resize = (column: keyof ColumnWidths, delta: number) => {
    setWidths((prev) => {
      const [min, max] = LIMITS[column];
      return {
        ...prev,
        [column]: clamp(prev[column] + delta, min, max),
      };
    });
  };

  return { widths, resize };
}
