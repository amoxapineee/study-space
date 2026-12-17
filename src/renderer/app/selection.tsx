import { create } from 'zustand';
import { Subject, Work, FileItem, LinkItem } from './types/api';

/** Объект, который может быть показан в правой панели превью. */
type PreviewItem =
  | { kind: 'subject'; subject: Subject }
  | { kind: 'work'; work: Work }
  | { kind: 'file'; file: FileItem }
  | { kind: 'link'; link: LinkItem };

/** Выбранный файл или ссылка внутри содержимого работы. */
type SelectedItem =
  | { kind: 'file'; file: FileItem }
  | { kind: 'link'; link: LinkItem };

interface SelectionState {
  // Идентификаторы нужны колонкам, а в preview хранится сам объект для отрисовки.
  selectedSubjectId: number | null;
  selectedWorkId: number | null;

  selectedItem: SelectedItem | null;
  preview: PreviewItem | null;

  // Счетчик увеличивается после изменений, которые другие панели должны перечитать.
  revision: number;

  selectSubject: (subject: Subject) => void;
  selectWork: (work: Work) => void;
  selectItem: (item: SelectedItem) => void;

  clearItem: () => void;
  clearWork: () => void;
  clearSubject: () => void;
  clearPreview: () => void;

  bump: () => void;
}

/** Глобальное состояние выбора для всех панелей и превью. */
export const useSelection = create<SelectionState>((set) => ({
  selectedSubjectId: null,
  selectedWorkId: null,
  selectedItem: null,
  preview: null,
  revision: 0,

  selectSubject: (subject) =>
    set((state) => {
      // Повторный клик сохраняет открытые колонки, меняя только превью.
      if (state.selectedSubjectId === subject.id) {
        return { preview: { kind: 'subject', subject } };
      }

      return {
        selectedSubjectId: subject.id,
        selectedWorkId: null,
        selectedItem: null,
        preview: { kind: 'subject', subject },
      };
    }),

  selectWork: (work) =>
    set((state) => {
      // Как и у предмета: повторный клик обновляет только правую панель.
      if (state.selectedWorkId === work.id) {
        return { preview: { kind: 'work', work } };
      }

      return {
        selectedWorkId: work.id,
        selectedItem: null,
        preview: { kind: 'work', work },
      };
    }),

  selectItem: (item) =>
    // Файл и ссылка - листья: они не открывают новых колонок.
    set({
      selectedItem: item,
      preview:
        item.kind === 'file'
          ? { kind: 'file', file: item.file }
          : { kind: 'link', link: item.link },
    }),

  clearItem: () =>
    set((state) => ({
      selectedItem: null,
      // Если превью показывало файл или ссылку, его нужно закрыть.
      preview:
        state.preview?.kind === 'file' || state.preview?.kind === 'link'
          ? null
          : state.preview,
    })),

  clearWork: () =>
    set((state) => ({
      selectedWorkId: null,
      selectedItem: null,
      // Превью предмета можно оставить, а превью работы или материала закрыть.
      preview: state.preview?.kind === 'subject' ? state.preview : null,
    })),

  clearSubject: () =>
    set({
      selectedSubjectId: null,
      selectedWorkId: null,
      selectedItem: null,
      preview: null,
    }),

  clearPreview: () => set({ preview: null }),

  // Используется после мутаций, невидимых другим панелям.
  bump: () => set((state) => ({ revision: state.revision + 1 })),
}));
