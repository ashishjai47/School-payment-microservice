import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  type ColumnFiltersState,
  type SortingState,
  type PaginationState,
} from '@tanstack/react-table';

import api from '../api/api';
import { columns, type Transaction } from '../components/payments/columns';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { TransactionsTable } from '../components/payments/TransactionsTable';
import { useState } from 'react';

const fetchSchoolTransactions = async (schoolId: string): Promise<Transaction[]> => {
  if (!schoolId) return [];
  const { data } = await api.get(`/transactions/school/${schoolId}`);
  return data || [];
};

export default function SchoolTransactionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const schoolIdFromUrl = searchParams.get('schoolId') || '';
  const [inputValue, setInputValue] = useState(schoolIdFromUrl);

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5, // default 5 rows per page
  });

  const { data: transactions, isLoading, error, isFetching } = useQuery<Transaction[]>({
    queryKey: ['schoolTransactions', schoolIdFromUrl],
    queryFn: () => fetchSchoolTransactions(schoolIdFromUrl),
    enabled: !!schoolIdFromUrl,
  });

  // Update the URL when the user submits the form
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ schoolId: inputValue });
    setPagination({ pageIndex: 0, pageSize: 5 }); // reset pagination when searching
  };

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
          Transactions by School
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Enter a School ID to find all associated transactions.
        </p>
      </header>

      <form onSubmit={handleSearch} className="flex items-center gap-2 mb-8">
        <Input
          placeholder="Enter School ID..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="max-w-sm"
        />
        <Button type="submit" disabled={isFetching || !inputValue}>
          {isFetching ? 'Searching...' : 'Search'}
        </Button>
      </form>

      {error && (
        <div className="rounded-md bg-red-50 dark:bg-red-900/40 p-4">
          <p className="text-sm font-medium text-red-800 dark:text-red-300">
            Error fetching data: {(error as Error).message}
          </p>
        </div>
      )}

      <TransactionsTable
        columns={columns}
        data={transactions || []}
        isLoading={isLoading}
        sorting={sorting}
        setSorting={setSorting}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        pagination={pagination}
        setPagination={setPagination}
        pageCount={
          transactions ? Math.ceil(transactions.length / pagination.pageSize) : 0
        }
      />
    </div>
  );
}
