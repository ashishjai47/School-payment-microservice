import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';

import api from '../api/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

interface StatusResponse {
  collect_id: string;
  status: string;
  payment_message: string;
  payment_time: string;
}

// API function to check the status
const checkTransactionStatus = async (customOrderId: string): Promise<StatusResponse> => {
  const { data } = await api.get(`/transactions/status/${customOrderId}`);
  return data;
};

export default function StatusCheckPage() {
  const [orderId, setOrderId] = useState('');

  const mutation = useMutation<StatusResponse, Error, string>({
    mutationFn: checkTransactionStatus,
  });

  const handleCheckStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderId) {
      mutation.mutate(orderId);
    }
  };

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
          Check Transaction Status
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Enter a Custom Order ID to retrieve its current status from our database.
        </p>
      </header>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Check Status</CardTitle>
          <CardDescription>Enter an ID to look up its details.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCheckStatus} className="flex items-center gap-2">
            <Input
              placeholder="Enter Custom Order ID..."
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
            />
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Checking...' : 'Check'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {mutation.isSuccess && (

        <Card className="max-w-lg mt-6 bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800/50">
          <CardHeader>

            <CardTitle className="text-green-800 dark:text-green-300">Status Found</CardTitle>
          </CardHeader>
          <CardContent>

            <div className="space-y-2 text-sm text-green-700 dark:text-green-300/90">
              <p><strong>Order ID:</strong> {mutation.data.collect_id}</p>
              <p><strong>Status:</strong> <span className="font-semibold">{mutation.data.status}</span></p>
              <p><strong>Message:</strong> {mutation.data.payment_message}</p>
              <p><strong>Time:</strong> {new Date(mutation.data.payment_time).toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
      )}


      {mutation.isError && (

        <Card className="max-w-lg mt-6 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800/50">
          <CardHeader>

            <CardTitle className="text-red-800 dark:text-red-300">Error</CardTitle>
          </CardHeader>
          <CardContent>

            <p className="text-sm text-red-700 dark:text-red-300/90">
              Could not find transaction. Please check the ID and try again.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

