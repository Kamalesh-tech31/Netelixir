import React, { useEffect, useState } from 'react';
import { auditApi } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Table } from '../../components/common/Table';
import { Alert } from '../../components/common/Alert';
import { PlusCircle } from 'lucide-react';

interface AuditCycleRow {
  id: string;
  name: string;
  description?: string;
  start_date: string;
  end_date: string;
  status: string;
  compliance_rate?: number;
  discrepancies_count?: number;
}

export const Audit: React.FC = () => {
  const [cycles, setCycles] = useState<AuditCycleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '', startDate: '', endDate: '' });

  const loadCycles = async () => {
    try {
      setLoading(true);
      const data = await auditApi.list();
      setCycles(data as AuditCycleRow[]);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Unable to load audit cycles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadCycles(); }, []);

  const handleCreate = async () => {
    try {
      await auditApi.create({ name: form.name, description: form.description, startDate: form.startDate, endDate: form.endDate });
      setForm({ name: '', description: '', startDate: '', endDate: '' });
      await loadCycles();
      alert('Audit cycle created.');
    } catch (err: any) {
      alert(err.message || 'Unable to create audit cycle.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Audit Management</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Manage audit cycles and compliance tracking.</p>
      </div>

      {error && <Alert variant="warning">{error}</Alert>}

      <Card title="Create Audit Cycle" subtitle="Schedule a compliance review.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Cycle Name</label>
            <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Quarterly Asset Audit" />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Internal review" />
          </div>
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input className="form-input" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">End Date</label>
            <input className="form-input" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
        </div>
        <div style={{ marginTop: '16px' }}>
          <Button variant="primary" onClick={handleCreate} leftIcon={<PlusCircle size={16} />}>Create Cycle</Button>
        </div>
      </Card>

      <Card title="Audit Cycles" subtitle="Review scheduled and completed inspection cycles.">
        <Table
          isLoading={loading}
          columns={[
            { header: 'Cycle', accessor: 'name' },
            { header: 'Period', accessor: (row: AuditCycleRow) => `${row.start_date} → ${row.end_date}` },
            { header: 'Status', accessor: 'status' },
            { header: 'Compliance', accessor: (row: AuditCycleRow) => `${row.compliance_rate ?? 0}%` },
            { header: 'Discrepancies', accessor: (row: AuditCycleRow) => `${row.discrepancies_count ?? 0}` },
          ]}
          data={cycles}
          emptyMessage="No audit cycles yet."
        />
      </Card>
    </div>
  );
};

export default Audit;
