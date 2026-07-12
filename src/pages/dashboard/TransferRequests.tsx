import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { requestsApi } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Alert } from '../../components/common/Alert';

interface TransferRequestRow {
  id: string;
  asset_id: string;
  asset_name?: string;
  user_id?: string;
  status: string;
  reason?: string;
  created_at: string;
}

export const TransferRequests: React.FC = () => {
  const { currentUser } = useApp();
  const [requests, setRequests] = useState<TransferRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await requestsApi.listAssetRequests();
      setRequests((data as TransferRequestRow[]).filter((item) => item.user_id === currentUser?.id));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Unable to load transfer requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadRequests(); }, [currentUser]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Transfer Requests</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Track your own asset transfer requests.</p>
      </div>

      {error && <Alert variant="warning">{error}</Alert>}

      <Card title="My Transfer Requests" subtitle="Only your transfer requests are shown.">
        <Table
          isLoading={loading}
          columns={[
            { header: 'Asset', accessor: (row: TransferRequestRow) => row.asset_name || row.asset_id },
            { header: 'Status', accessor: 'status' },
            { header: 'Reason', accessor: (row: TransferRequestRow) => row.reason || '—' },
            { header: 'Created', accessor: 'created_at' },
          ]}
          data={requests}
          emptyMessage="No transfer requests found."
        />
      </Card>
    </div>
  );
};

export default TransferRequests;
