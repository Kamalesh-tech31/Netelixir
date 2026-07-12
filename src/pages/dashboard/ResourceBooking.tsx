import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { bookingsApi } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Table } from '../../components/common/Table';
import { Alert } from '../../components/common/Alert';
import { CalendarDays, Clock3, PlusCircle, CheckCircle2, XCircle, Trash2 } from 'lucide-react';

interface BookingRow {
  id: string;
  resource_id: string;
  resource_name: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  purpose?: string;
  status: string;
  created_at: string;
}

export const ResourceBooking: React.FC = () => {
  const { currentUser } = useApp();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ resourceId: '', resourceName: '', bookingDate: '', startTime: '09:00', endTime: '10:00', purpose: '' });

  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingsApi.list();
      setBookings((data as BookingRow[]).filter((entry) => entry.user_id === currentUser?.id || currentUser?.role === 'Administrator' || currentUser?.role === 'Asset Manager' || currentUser?.role === 'Department Head'));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadBookings(); }, [currentUser]);

  const myBookings = useMemo(() => bookings.filter((b) => b.user_id === currentUser?.id), [bookings, currentUser]);

  const handleCreateBooking = async () => {
    try {
      await bookingsApi.create({
        resourceId: form.resourceId,
        resourceName: form.resourceName,
        bookingDate: form.bookingDate,
        startTime: form.startTime,
        endTime: form.endTime,
        purpose: form.purpose,
      });
      setForm({ resourceId: '', resourceName: '', bookingDate: '', startTime: '09:00', endTime: '10:00', purpose: '' });
      await loadBookings();
      alert('Booking request submitted.');
    } catch (err: any) {
      alert(err.message || 'Unable to create booking.');
    }
  };

  const handleUpdateStatus = async (id: string, status: 'CONFIRMED' | 'CANCELLED' | 'COMPLETED') => {
    try {
      await bookingsApi.updateStatus(id, status);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || 'Unable to update booking.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Cancel this booking request?')) return;
    try {
      await bookingsApi.delete(id);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || 'Unable to cancel booking.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Resource Booking</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Create booking requests, review statuses, and manage approvals.</p>
      </div>

      {error && <Alert variant="warning">{error}</Alert>}

      <Card title="New Booking Request" subtitle="Reserve a room or resource for your team.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Resource ID</label>
            <input className="form-input" value={form.resourceId} onChange={(e) => setForm({ ...form, resourceId: e.target.value })} placeholder="ROOM-101" />
          </div>
          <div className="form-group">
            <label className="form-label">Resource Name</label>
            <input className="form-input" value={form.resourceName} onChange={(e) => setForm({ ...form, resourceName: e.target.value })} placeholder="Conference Room" />
          </div>
          <div className="form-group">
            <label className="form-label">Booking Date</label>
            <input className="form-input" type="date" value={form.bookingDate} onChange={(e) => setForm({ ...form, bookingDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Time</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input className="form-input" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              <input className="form-input" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
            </div>
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Purpose</label>
            <textarea className="form-input" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="Describe the purpose of this booking" style={{ minHeight: '80px' }} />
          </div>
        </div>
        <div style={{ marginTop: '16px' }}>
          <Button variant="primary" leftIcon={<PlusCircle size={16} />} onClick={handleCreateBooking}>Submit Booking</Button>
        </div>
      </Card>

      <Card title="Booking History" subtitle="Your bookings and current status.">
        <Table
          isLoading={loading}
          columns={[
            { header: 'Resource', accessor: (row: BookingRow) => <span style={{ fontWeight: 600 }}>{row.resource_name}</span> },
            { header: 'Date', accessor: (row: BookingRow) => <span><CalendarDays size={14} style={{ marginRight: '6px' }} />{row.booking_date}</span> },
            { header: 'Time', accessor: (row: BookingRow) => <span><Clock3 size={14} style={{ marginRight: '6px' }} />{row.start_time} - {row.end_time}</span> },
            { header: 'Status', accessor: (row: BookingRow) => <span style={{ color: row.status === 'CONFIRMED' ? 'var(--success)' : row.status === 'CANCELLED' ? 'var(--danger)' : 'var(--warning)' }}>{row.status}</span> },
            { header: 'Actions', accessor: (row: BookingRow) => (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {currentUser?.role !== 'Employee' && (
                  <>
                    <Button variant="secondary" size="sm" onClick={() => handleUpdateStatus(row.id, 'CONFIRMED')} leftIcon={<CheckCircle2 size={14} />}>Approve</Button>
                    <Button variant="ghost" size="sm" onClick={() => handleUpdateStatus(row.id, 'CANCELLED')} leftIcon={<XCircle size={14} />}>Reject</Button>
                  </>
                )}
                {row.user_id === currentUser?.id && (
                  <Button variant="danger" size="sm" onClick={() => handleDelete(row.id)} leftIcon={<Trash2 size={14} />}>Cancel</Button>
                )}
              </div>
            ) },
          ]}
          data={myBookings.length > 0 ? myBookings : bookings}
          emptyMessage="No bookings found."
        />
      </Card>
    </div>
  );
};

export default ResourceBooking;
