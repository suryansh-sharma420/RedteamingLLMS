import { create } from 'zustand';

interface ReportsFilters {
  asrMin: number;
  asrMax: number;
  dateFrom: string;
  dateTo: string;
  target: string;
}

interface ReportsState {
  searchQuery: string;
  currentPage: number;
  rowsPerPage: number;
  visibleColumns: string[];
  filters: ReportsFilters;
  
  setSearchQuery: (q: string) => void;
  setPage: (n: number) => void;
  setRowsPerPage: (n: number) => void;
  
  toggleColumn: (colId: string) => void;
  setFilter: <K extends keyof ReportsFilters>(key: K, value: ReportsFilters[K]) => void;
  clearFilters: () => void;
}

const initialFilters: ReportsFilters = {
  asrMin: 0,
  asrMax: 100,
  dateFrom: '',
  dateTo: '',
  target: '',
};

const initialColumns = ['Name', 'Target', 'Scanned At', 'Attack Success Rate', '# Tests', 'Eval ID'];

export const useReportsStore = create<ReportsState>((set) => ({
  searchQuery: '',
  currentPage: 1,
  rowsPerPage: 10,
  visibleColumns: initialColumns,
  filters: initialFilters,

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
}));
