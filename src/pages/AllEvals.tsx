import { useState, useMemo } from 'react';
import {
  Columns,
  Filter,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  AlertCircle,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { format, startOfDay, endOfDay } from 'date-fns';
import { useEvals } from '@/hooks/useEvals';
import { useEvalsStore } from '@/store/useEvalsStore';
import AllEvalsTable from '@/components/evals/AllEvalsTable';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const AllEvals = () => {
  const { data: result, isLoading } = useEvals();
  const {
    searchQuery,
    setSearchQuery,
    currentPage,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    visibleColumns,
    toggleColumn,
    filters,
    setFilter,
    clearFilters,
  } = useEvalsStore();

  const [isFilterVisible, setIsFilterVisible] = useState(false);

  const evals = result?.data || [];
  const isMock = result?.isMock || false;

  const columnOptions = ['ID', 'Created', 'Type', 'Description', 'Pass Rate', '# Tests'];

  // Filter and sort logic
  const filteredData = useMemo(() => {
    return evals
      .filter((item) => {
        // 1. Search Query
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
          item.id.toLowerCase().includes(query) ||
          item.config.description?.toLowerCase().includes(query);
        
        if (!matchesSearch) return false;

        // 2. Pass Rate Filter
        const stats = item.results.stats;
        const total = stats.successes + stats.failures + stats.errors;
        const passRate = total > 0 ? (stats.successes / total) * 100 : 0;
        
        if (passRate < filters.passRateMin || passRate > filters.passRateMax) return false;

        // 3. Date Range Filter
        const createdAt = new Date(item.createdAt);
        if (filters.dateFrom) {
          if (createdAt < startOfDay(new Date(filters.dateFrom))) return false;
        }
        if (filters.dateTo) {
          if (createdAt > endOfDay(new Date(filters.dateTo))) return false;
        }

        // 4. Type Filter (Only "Red Team" exists for now)
        if (filters.types.length > 0) {
          if (!filters.types.includes('Red Team')) return false;
        }

        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [evals, searchQuery, filters]);

  // Pagination
  const totalRows = filteredData.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalRows);
  const currentData = filteredData.slice(startIndex, endIndex);

  // Fix 3 - Export Logic
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(filteredData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `evals-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const headers = columnOptions.filter(col => visibleColumns.includes(col));
    const csvRows = [headers.join(',')];

    filteredData.forEach(item => {
      const stats = item.results.stats;
      const total = stats.successes + stats.failures + stats.errors;
      const passRate = total > 0 ? (stats.successes / total) * 100 : 0;

      const rowData: string[] = [];
      if (visibleColumns.includes('ID')) rowData.push(item.id);
      if (visibleColumns.includes('Created')) rowData.push(format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm:ss'));
      if (visibleColumns.includes('Type')) rowData.push('Red Team');
      if (visibleColumns.includes('Description')) rowData.push(item.config.description || '');
      if (visibleColumns.includes('Pass Rate')) rowData.push(`${passRate.toFixed(2)}%`);
      if (visibleColumns.includes('# Tests')) rowData.push(String(item.numTests || total));

      csvRows.push(rowData.map(v => `"${v}"`).join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `evals-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading evaluations...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative pb-10">
      {isMock && (
        <div className="absolute top-0 right-0 z-10">
          <Badge 
            variant="outline" 
            className="bg-orange-500/10 text-orange-500 border-orange-500/20 flex gap-1.5 items-center px-3 py-1 text-xs font-semibold"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            DEV MODE — using mock data
          </Badge>
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Evaluations</h1>
        <p className="text-muted-foreground">
          View and manage your evaluation runs
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          {/* Fix 1 - Columns Toggle */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Columns className="w-4 h-4 mr-2" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 bg-popover border-border">
              <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-border" />
              {columnOptions.map((col) => (
                <DropdownMenuCheckboxItem
                  key={col}
                  checked={visibleColumns.includes(col)}
                  onCheckedChange={() => toggleColumn(col)}
                  className="hover:bg-accent hover:text-accent-foreground"
                >
                  {col}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Fix 2 - Filters Toggle */}
          <Button 
            variant={isFilterVisible ? "secondary" : "outline"} 
            size="sm"
            onClick={() => setIsFilterVisible(!isFilterVisible)}
          >
            <Filter className={cn("w-4 h-4 mr-2", isFilterVisible && "fill-current")} />
            Filters
          </Button>

          {/* Fix 3 - Export Button */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-popover border-border">
              <DropdownMenuItem 
                className="hover:bg-accent hover:text-accent-foreground cursor-pointer"
                onClick={handleExportCSV}
              >
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="hover:bg-accent hover:text-accent-foreground cursor-pointer"
                onClick={handleExportJSON}
              >
                Export as JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search evaluations..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Fix 2 - Filters Panel */}
      {isFilterVisible && (
        <div className="p-4 rounded-lg border border-border bg-card/50 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center">
              <Filter className="w-3.5 h-3.5 mr-2" />
              Filter Evaluations
            </h3>
            <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 text-xs text-muted-foreground hover:text-foreground">
              Clear Filters
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Pass Rate (%)</Label>
              <div className="flex items-center space-x-2">
                <Input 
                  type="number" 
                  placeholder="Min" 
                  className="h-8 text-sm" 
                  value={filters.passRateMin}
                  onChange={(e) => setFilter('passRateMin', Number(e.target.value))}
                />
                <span className="text-muted-foreground">to</span>
                <Input 
                  type="number" 
                  placeholder="Max" 
                  className="h-8 text-sm" 
                  value={filters.passRateMax}
                  onChange={(e) => setFilter('passRateMax', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Date Range</Label>
              <div className="grid grid-cols-2 gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal h-8 text-xs px-2">
                      <CalendarIcon className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {filters.dateFrom ? format(new Date(filters.dateFrom), "MMM d, yyyy") : "From"}
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-border bg-popover" align="center">
                    <Calendar
                      mode="single"
                      selected={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
                      onSelect={(date: Date | undefined) => setFilter('dateFrom', date?.toISOString() || '')}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal h-8 text-xs px-2">
                      <CalendarIcon className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {filters.dateTo ? format(new Date(filters.dateTo), "MMM d, yyyy") : "To"}
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-border bg-popover" align="center">
                    <Calendar
                      mode="single"
                      selected={filters.dateTo ? new Date(filters.dateTo) : undefined}
                      onSelect={(date: Date | undefined) => setFilter('dateTo', date?.toISOString() || '')}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Type</Label>
              <div className="flex items-center space-x-4 pt-1">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="type-redteam" 
                    checked={filters.types.includes('Red Team')}
                    onCheckedChange={(checked) => {
                      const newTypes = checked 
                        ? [...filters.types, 'Red Team']
                        : filters.types.filter(t => t !== 'Red Team');
                      setFilter('types', newTypes);
                    }}
                  />
                  <label htmlFor="type-redteam" className="text-sm font-medium leading-none cursor-pointer">
                    Red Team
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <AllEvalsTable data={currentData} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm text-muted-foreground pt-4 border-t border-border">
        <p>
          Showing {totalRows > 0 ? startIndex + 1 : 0} to {endIndex} of {totalRows} rows
        </p>

        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <span>Rows per page</span>
            <Select
              value={rowsPerPage.toString()}
              onValueChange={(v) => setRowsPerPage(parseInt(v))}
            >
              <SelectTrigger className="w-[70px] h-8">
                <SelectValue placeholder={rowsPerPage.toString()} />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage(1)}
              disabled={currentPage === 1}
            >
              <ChevronsLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="px-2 text-foreground font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage(totalPages)}
              disabled={currentPage === totalPages}
            >
              <ChevronsRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllEvals;
