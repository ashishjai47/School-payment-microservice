import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  type ColumnFiltersState,
  type SortingState,
  type PaginationState,
} from '@tanstack/react-table';
import { columns, type Transaction } from '../components/payments/columns';
import api from '../api/api';
import { TransactionsTable } from '../components/payments/TransactionsTable';

interface ApiResponse {
  data: Transaction[];
  pageCount: number;
}

const fetchTransactions = async (
  pagination: PaginationState,
  sorting: SortingState,
  filters: ColumnFiltersState
): Promise<ApiResponse> => {
  const params = new URLSearchParams();

  // Add pagination parameters
  params.append('page', (pagination.pageIndex + 1).toString());
  params.append('limit', pagination.pageSize.toString());

  // Add sorting parameters
  if (sorting.length > 0) {
    params.append('sort', sorting[0].id);
    params.append('order', sorting[0].desc ? 'desc' : 'asc');
  }

  // Add filtering parameters
  filters.forEach(filter => {
    if (filter.value) {
      params.append(filter.id, filter.value as string);
    }
  });

  const { data } = await api.get(`/transactions?${params.toString()}`);
  return data || { data: [], pageCount: 0 };
};

export default function TransactionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize all state by reading from the URL's query parameters first
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: (Number(searchParams.get('page')) || 1) - 1 || 0,
    pageSize: Number(searchParams.get('limit')) || 5, // Default to 5 items per page
  });

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(() => {
    const status = searchParams.get('status');
    return status ? [{ id: 'status', value: status }] : [];
  });

  const [sorting, setSorting] = useState<SortingState>(() => {
    const sort = searchParams.get('sort');
    const order = searchParams.get('order');
    return sort && order ? [{ id: sort, desc: order === 'desc' }] : [];
  });

  // A single useEffect hook to update the URL whenever any state changes
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('page', (pagination.pageIndex + 1).toString());
    params.set('limit', pagination.pageSize.toString());

    const statusFilter = columnFilters.find(f => f.id === 'status');
    if (statusFilter) {
      params.set('status', statusFilter.value as string);
    }

    if (sorting.length > 0) {
      params.set('sort', sorting[0].id);
      params.set('order', sorting[0].desc ? 'desc' : 'asc');
    }

    setSearchParams(params, { replace: true });
  }, [columnFilters, sorting, pagination, setSearchParams]);

  // useQuery now re-fetches whenever its dynamic queryKey changes
  const {
    data: apiResponse,
    isLoading,
    error,
  } = useQuery<ApiResponse>({
    queryKey: ['transactions', pagination, sorting, columnFilters],
    queryFn: () => fetchTransactions(pagination, sorting, columnFilters),
  });

  const transactions = apiResponse?.data ?? [];
  const pageCount = apiResponse?.pageCount ?? 0;

  return (
    <div className="container mx-auto py-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
          Transactions Overview
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          A list of all recent transactions.
        </p>
      </header>

      <TransactionsTable
        columns={columns}
        data={transactions}
        isLoading={isLoading}
        pageCount={pageCount}
        sorting={sorting}
        setSorting={setSorting}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        pagination={pagination}
        setPagination={setPagination}
      />


      {error && (
        <div className="mt-4 rounded-md bg-red-50 dark:bg-red-900/40 p-4">
          <p className="text-sm font-medium text-red-800 dark:text-red-300">
            Error fetching data: {error.message}
          </p>
        </div>
      )}
    </div>
  );
}

