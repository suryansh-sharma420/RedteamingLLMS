import { create } from 'zustand';

interface EvalsFilters {
  passRateMin: number;
  passRateMax: number;
  dateFrom: string;
  dateTo: string;
  types: string[];
}

interface EvalsState {
  selectedIds: string[];
  searchQuery: string;
  currentPage: number;
  rowsPerPage: number;
  visibleColumns: string[];
  filters: EvalsFilters;
  
  lastViewedEvalId: string | null;
  analyticsMode: 'single' | 'all';
  
  toggleSelect: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clearSelection: () => void;
  setSearchQuery: (q: string) => void;
  setPage: (n: number) => void;
  setRowsPerPage: (n: number) => void;
  
  toggleColumn: (colId: string) => void;
  setFilter: <K extends keyof EvalsFilters>(key: K, value: EvalsFilters[K]) => void;
  clearFilters: () => void;
  
  setLastViewedEvalId: (id: string | null) => void;
  setAnalyticsMode: (mode: 'single' | 'all') => void;
}

const initialFilters: EvalsFilters = {
  passRateMin: 0,
  passRateMax: 100,
  dateFrom: '',
  dateTo: '',
  types: ['Red Team'],
};

const initialColumns = ['ID', 'Created', 'Description', 'Pass Rate', '# Tests'];

export const useEvalsStore = create<EvalsState>((set) => ({
  selectedIds: [],
  searchQuery: '',
  currentPage: 1,
  rowsPerPage: 10,
  visibleColumns: initialColumns,
  filters: initialFilters,
  lastViewedEvalId: null,
  analyticsMode: 'all',

  toggleSelect: (id) =>
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((item) => item !== id)
        : [...state.selectedIds, id],
    })),
  selectAll: (ids) => set({ selectedIds: ids }),
  clearSelection: () => set({ selectedIds: [] }),
  setSearchQuery: (q) => set({ searchQuery: q, currentPage: 1 }),
  setPage: (n) => set({ currentPage: n }),
  setRowsPerPage: (n) => set({ rowsPerPage: n, currentPage: 1 }),

  toggleColumn: (colId) =>
    set((state) => ({
      visibleColumns: state.visibleColumns.includes(colId)
        ? state.visibleColumns.filter((c) => c !== colId)
        : [...state.visibleColumns, colId],
    })),
  
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
      currentPage: 1,
    })),
    
  clearFilters: () => set({ filters: initialFilters, currentPage: 1 }),
  
  setLastViewedEvalId: (id) => set({ lastViewedEvalId: id }),
  setAnalyticsMode: (mode) => set({ analyticsMode: mode }),
}));
