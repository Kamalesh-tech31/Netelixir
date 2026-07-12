import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { maintenanceApi, assetsApi } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Table } from '../../components/common/Table';
import { Alert } from '../../components/common/Alert';
import { PlusCircle, Wrench, CheckCircle2, Clock3 } from 'lucide-react';

interface MaintenanceRow {
  id: string;
  asset_id: string;
  asset_name?: string;
  issue: string;
  priority: string;
  status: string;
  resolution_notes?: string;
  created_at: string;
}

export const Maintenance: React.FC = () => {
  const { currentUser, assets } = useApp();
  const [tickets, setTickets] = useState<MaintenanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ assetId: '', issue: '', priority: 'MEDIUM' as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' });

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await maintenanceApi.list();
      setTickets(data as MaintenanceRow[]);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Could not load maintenance tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadTickets(); }, []);

  const handleCreate = async () => {
    try {
      await maintenanceApi.create({ assetId: form.assetId, issue: form.issue, priority: form.priority });
      setForm({ assetId: '', issue: '', priority: 'MEDIUM' });
      await loadTickets();
      alert('Maintenance request submitted.');
    } catch (err: any) {
      alert(err.message || 'Unable to submit maintenance request.');
    }
  };

  const handleStatus = async (id: string, status: 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED') => {
    try {
      await maintenanceApi.updateStatus(id, status);
      await loadTickets();
    } catch (err: any) {
      alert(err.message || 'Unable to update maintenance status.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Maintenance Management</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Track maintenance requests and update work status.</p>
      </div>

      {error && <Alert variant="warning">{error}</Alert>}

      <Card title="Create Maintenance Ticket" subtitle="Log a new issue for an asset.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Asset</label>
            <select className="form-input" value={form.assetId} onChange={(e) => setForm({ ...form, assetId: e.target.value })}>
              <option value="">Select asset</option>
              {assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.name} ({asset.sku})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select className="form-input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' })}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Issue Description</label>
            <textarea className="form-input" value={form.issue} onChange={(e) => setForm({ ...form, issue: e.target.value })} style={{ minHeight: '90px' }} placeholder="Describe the equipment issue" />
          </div>
        </div>
        <div style={{ marginTop: '16px' }}>
          <Button variant="primary" leftIcon={<PlusCircle size={16} />} onClick={handleCreate}>Submit Ticket</Button>
        </div>
      </Card>

      <Card title="Maintenance History" subtitle="Open and completed maintenance requests.">
        <Table
          isLoading={loading}
          columns={[
            { header: 'Asset', accessor: (row: MaintenanceRow) => <span style={{ fontWeight: 600 }}>{row.asset_name || row.asset_id}</span> },
            { header: 'Issue', accessor: 'issue' },
            { header: 'Priority', accessor: 'priority' },
            { header: 'Status', accessor: 'status' },
            { header: 'Actions', accessor: (row: MaintenanceRow) => (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Button variant="secondary" size="sm" onClick={() => handleStatus(row.id, 'ASSIGNED')} leftIcon={<Wrench size={14} />}>Assign</Button>
                <Button variant="secondary" size="sm" onClick={() => handleStatus(row.id, 'IN_PROGRESS')} leftIcon={<Clock3 size={14} />}>In Progress</Button>
                <Button variant="primary" size="sm" onClick={() => handleStatus(row.id, 'RESOLVED')} leftIcon={<CheckCircle2 size={14} />}>Resolve</Button>
              </div>
            ) },
          ]}
          data={tickets}
          emptyMessage="No maintenance requests found."
        />
      </Card>
    </div>
  );
};

export default Maintenance;
