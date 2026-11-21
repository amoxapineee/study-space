import { create } from 'zustand';

interface SelectionState {
  selectedSubjectId: number | null;
  selectedTab: 'works' | 'notes' | 'dummy';
  selectedWorkId: number | null;

  selectSubject: (id: number | null) => void;
  selectTab: (tab: 'works' | 'notes' | 'dummy') => void;
  selectWork: (id: number | null) => void;
  reset: () => void;
}

export const useSelection = create<SelectionState>((set) => ({
  selectedSubjectId: null,
  selectedTab: 'works',
  selectedWorkId: null,

  selectSubject: (id) => set({
    selectedSubjectId: id,
    selectedWorkId: null,
  }),

  selectTab: (tab) => set({
    selectedTab: tab,
    selectedWorkId: null,
  }),

  selectWork: (id) => set({ selectedWorkId: id }),

  reset: () => set({
    selectedSubjectId: null,
    selectedTab: 'works',
    selectedWorkId: null,
  }),
}));
