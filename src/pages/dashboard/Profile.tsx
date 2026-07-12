import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { User } from 'lucide-react';

export const Profile: React.FC = () => {
  const { currentUser } = useApp();

  if (!currentUser) return null;

  const profileItems = [
    { label: 'Full Name', value: `${currentUser.firstName} ${currentUser.lastName}` },
    { label: 'Email Address', value: currentUser.email },
    { label: 'Employee ID', value: 'Not Available' },
    { label: 'Role', value: currentUser.role },
    { label: 'Department', value: currentUser.departmentName || currentUser.department || 'Not Assigned' },
    { label: 'Phone Number', value: currentUser.phone || 'Not Available' },
    { label: 'Organization', value: 'Not Available' },
    { label: 'Account Status', value: currentUser.status },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '900px', margin: '0 auto' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Profile</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Account information collected during registration.</p>
      </div>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(124, 58, 237, 0.15)',
              color: 'var(--primary)',
              display: 'grid',
              placeContent: 'center',
              fontWeight: 800,
              fontSize: '1.6rem',
              border: '2px solid var(--primary-light)',
            }}
          >
            {currentUser.firstName[0]}
          </div>

          <div style={{ flex: 1, minWidth: '220px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{currentUser.firstName} {currentUser.lastName}</h3>
              <Badge variant={currentUser.role === 'Administrator' ? 'danger' : currentUser.role === 'Asset Manager' ? 'warning' : 'primary'}>
                {currentUser.role}
              </Badge>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Employee account profile</p>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'right' }}>
            <span>Status: </span>
            <Badge variant="success">{currentUser.status}</Badge>
          </div>
        </div>
      </Card>

      <Card title="Account Information" subtitle="Registration details associated with your account.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px' }}>
          {profileItems.map((item) => (
            <div key={item.label} style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.label}</p>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '4px' }}>{item.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Profile;
