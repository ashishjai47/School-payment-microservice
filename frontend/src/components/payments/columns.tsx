import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "../ui/button";
import { ArrowUpDown, FilterIcon, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";

export type Transaction = {
  collect_id: string;
  school_id: string;
  gateway: string;
  order_amount: number;
  status: string;
  custom_order_id: string;
  transaction_amount?: number;
  payment_time?: string;
};

export const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: "collect_id",
    header: "Order ID",
    enableGlobalFilter: true
  },
  {
    accessorKey: "school_name",
    header: "School Name",
    enableGlobalFilter: true
  },
  {
    accessorKey: "school_id",
    header: "School ID",
    enableGlobalFilter: true
  },

  {
    accessorKey: "gateway",
    header: "Gateway",
    enableGlobalFilter: true
  },
  {
    accessorKey: "order_amount",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Order Amount
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("order_amount"));
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "INR"
      }).format(amount);

      return <div className="text-right text-gray-800 dark:text-gray-200">{formatted}</div>;
    },
    enableGlobalFilter: true
  },
  {
    accessorKey: "transaction_amount",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Transaction Amount
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const amount = row.getValue("transaction_amount") as number | undefined;
      if (amount === null || amount === undefined) {

        return <div className="text-right text-gray-500 dark:text-gray-400">N/A</div>;
      }
      const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
      }).format(amount);

      return <div className="text-right font-medium text-gray-900 dark:text-gray-50">{formatted}</div>;
    },
    enableGlobalFilter: true
  },
  {
    accessorKey: "status",
    header: ({ column }) => {

      const statuses: Transaction['status'][] = ["SUCCESS", "PENDING", "FAILED"];
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="-ml-4">
              Status
              <FilterIcon className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={!column.getFilterValue()}
              onCheckedChange={() => column.setFilterValue(undefined)}
            >
              All
            </DropdownMenuCheckboxItem>
            {statuses.map((status) => (
              <DropdownMenuCheckboxItem
                key={status}
                checked={column.getFilterValue() === status}
                onCheckedChange={() => column.setFilterValue(status)}
              >
                {status}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
    cell: ({ row }) => {
      const status = row.getValue("status") as Transaction['status'];


      const statusClasses =
        status === 'SUCCESS' ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300' :
          status === 'PENDING' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300' :
            'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300';

      return <div className={`px-2 py-1 rounded-full text-xs font-medium inline-block text-center min-w-[70px] ${statusClasses}`}>{status}</div>;
    },
    enableGlobalFilter: true
  },
  {
    accessorKey: "payment_time",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Date & Time
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const paymentTime = row.getValue("payment_time") as string | undefined;
      if (!paymentTime) {

        return <div className="text-gray-500 dark:text-gray-400">N/A</div>;
      }
      const date = new Date(paymentTime);
      const formatted = new Intl.DateTimeFormat("en-IN", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(date);

      return <div className="text-gray-800 dark:text-gray-200">{formatted}</div>;
    },
    enableGlobalFilter: true
  },
  {
    accessorKey: "custom_order_id",
    header: "Custom Order ID",
    enableGlobalFilter: true
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const transaction = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant={"ghost"} className="h-8 w-8 p-0">
              <span className="sr-only">Open Menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(transaction.school_id)}>
              Copy School ID
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(transaction.custom_order_id)}>
              Copy Custom Order ID
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
    enableGlobalFilter: true
  },
];

