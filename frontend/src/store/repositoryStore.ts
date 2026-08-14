import { create } from "zustand";

interface RepositoryStore {
  analysis: any | null;

  setAnalysis: (data: any) => void;

  clearAnalysis: () => void;
}

export const useRepositoryStore = create<RepositoryStore>((set) => ({
  analysis: null,

  setAnalysis: (data) =>
    set({
      analysis: data,
    }),

  clearAnalysis: () =>
    set({
      analysis: null,
    }),
}));