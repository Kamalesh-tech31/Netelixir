import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { StatusBadge } from '../../components/common/StatusBadge';

export const MyAssets: React.FC = () => {
  const { currentUser, assets } = useApp();

  const myAssets = assets.filter((asset) => asset.assignedTo === currentUser?.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Assets</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Assets currently assigned to you.</p>
      </div>

      <Card title="Assigned Assets" subtitle="Only the assets assigned to your account are shown.">
        <Table
          columns={[
            { header: 'Asset Name', accessor: 'name' },
            { header: 'SKU', accessor: 'sku' },
            { header: 'Category', accessor: 'category' },
            { header: 'Location', accessor: 'location' },
            { header: 'Status', accessor: (row) => <StatusBadge status={row.status} /> },
          ]}
          data={myAssets}
          emptyMessage="No assets are currently assigned to you."
        />
      </Card>
    </div>
  );
};

export default MyAssets;
