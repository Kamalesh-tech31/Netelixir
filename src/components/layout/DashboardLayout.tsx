import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building,
  Laptop,
  ArrowLeftRight,
  BarChart3,
  Bell,
  User as UserIcon,
  LogOut,
  Search,
  Trash2,
  Package,
  Repeat2,
  CalendarRange,
  Wrench
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Alert } from '../common/Alert';

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout, notifications, markNotificationRead } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  if (!currentUser) {
    return null;
  }

  // Sidebar Menu configuration with role tags
  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] },
    { label: 'My Assets', path: '/dashboard/my-assets', icon: <Package size={18} />, roles: ['Employee'] },
    { label: 'Transfer Requests', path: '/dashboard/transfer-requests', icon: <Repeat2 size={18} />, roles: ['Employee'] },
    { label: 'Resource Booking', path: '/dashboard/resource-booking', icon: <CalendarRange size={18} />, roles: ['Employee'] },
    { label: 'Maintenance', path: '/dashboard/maintenance', icon: <Wrench size={18} />, roles: ['Employee'] },
    { label: 'Organization Setup', path: '/dashboard/org-setup', icon: <Building size={18} />, roles: ['Administrator'] },
    { label: 'Assets', path: '/dashboard/assets', icon: <Laptop size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head'] },
    { label: 'Department Allocation', path: '/dashboard/allocations', icon: <ArrowLeftRight size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head'] },
    { label: 'Reports', path: '/dashboard/reports', icon: <BarChart3 size={18} />, roles: ['Administrator', 'Asset Manager'] },
    { label: 'Notifications', path: '/dashboard/notifications', icon: <Bell size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] },
    { label: 'Profile', path: '/dashboard/profile', icon: <UserIcon size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] }
  ];

  // Filter menu based on user role
  const filteredMenu = menuItems.filter(item => item.roles.includes(currentUser.role));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDeleteAccount = () => {
    setIsDeleteModalOpen(false);
    // TODO: integrate backend delete-account API here.
    window.alert('Delete account flow is pending backend integration.');
  };

  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--background)', color: 'var(--text-primary)', position: 'relative' }}>
      {/* Grid Overlay background */}
      <div className="grid-pattern" />

      {/* LEFT SIDEBAR */}
      <aside
        style={{
          width: '280px',
          backgroundColor: 'var(--sidebar-bg)',
          borderRight: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 100,
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        {/* Sidebar Logo Header */}
        <div
          style={{
            padding: '24px 32px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
              display: 'grid',
              placeContent: 'center',
              fontWeight: 800,
              fontSize: '1.2rem',
              color: 'white',
              boxShadow: '0 0 15px rgba(124,58,237,0.4)',
            }}
          >
            A
          </div>
          <span style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AssetFlow
          </span>
        </div>

        {/* Sidebar Navigation */}
        <nav style={{ padding: '24px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
          {filteredMenu.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Logged in User Summary */}
        <div
          style={{
            padding: '20px 24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.05)',
                display: 'grid',
                placeContent: 'center',
                fontWeight: 600,
                color: 'var(--primary)',
                border: '1px solid var(--primary-light)',
              }}
            >
              {currentUser.firstName[0]}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <h5 style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser.firstName} {currentUser.lastName}
              </h5>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser.email}
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={handleLogout}
              className="sidebar-link"
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.12)',
                flex: 1,
                minWidth: '110px',
                padding: '8px 12px',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '0.85rem',
                borderRadius: '8px',
              }}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>

            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="sidebar-link"
              style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                flex: 1,
                minWidth: '110px',
                padding: '8px 12px',
                color: '#f87171',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '0.85rem',
                borderRadius: '8px',
              }}
            >
              <Trash2 size={16} />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      </aside>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Account"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteAccount}>Delete Account</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Alert variant="danger">
            This action is permanent and cannot be undone. The account deletion workflow will be connected to the backend later.
          </Alert>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Deleting this account will remove the current workspace profile from the application experience.
          </p>
        </div>
      </Modal>

      {/* RIGHT CONTENT FRAME */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* TOP NAVIGATION BAR */}
        <header
          style={{
            height: '70px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px',
            position: 'sticky',
            top: 0,
            backgroundColor: 'rgba(5, 8, 22, 0.7)',
            backdropFilter: 'blur(12px)',
            zIndex: 99,
          }}
        >
          {/* Top Bar Search */}
          <div style={{ display: 'flex', alignItems: 'center', position: 'relative', width: '260px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Quick search assets..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '8px',
                padding: '8px 12px 8px 36px',
                fontSize: '0.85rem',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            />
          </div>

          {/* Top Bar Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Notification Bell Icon */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: '50%',
                }}
                className="btn-ghost"
              >
                <Bell size={20} />
                {unreadNotifications.length > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '2px',
                      right: '2px',
                      background: 'var(--danger)',
                      color: 'white',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      borderRadius: '50%',
                      width: '16px',
                      height: '16px',
                      display: 'grid',
                      placeContent: 'center',
                      boxShadow: '0 0 5px var(--danger)',
                    }}
                  >
                    {unreadNotifications.length}
                  </span>
                )}
              </button>

              {/* Quick Notifications Overlay Panel */}
              <AnimatePresence>
                {isNotifOpen && (
                  <>
                    <div style={{ position: 'fixed', inset: 0, zIndex: 100 }} onClick={() => setIsNotifOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      className="glass"
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: '40px',
                        width: '320px',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        padding: '16px',
                        zIndex: 101,
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Recent Notifications</span>
                        <Link to="/dashboard/notifications" style={{ fontSize: '0.75rem', color: 'var(--primary)', textDecoration: 'none' }} onClick={() => setIsNotifOpen(false)}>
                          View All
                        </Link>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {notifications.slice(0, 4).map((n) => (
                          <div
                            key={n.id}
                            style={{
                              padding: '8px',
                              borderRadius: '6px',
                              background: n.read ? 'transparent' : 'rgba(255,255,255,0.02)',
                              borderLeft: n.read ? 'none' : '2px solid var(--primary)',
                              cursor: 'pointer',
                            }}
                            onClick={() => {
                              markNotificationRead(n.id);
                              setIsNotifOpen(false);
                              navigate('/dashboard/notifications');
                            }}
                          >
                            <h6 style={{ fontSize: '0.8rem', fontWeight: 600, color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{n.title}</h6>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.message}</p>
                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>{n.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Account avatar and role badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 8px',
                borderRadius: '20px',
                transition: 'var(--transition)',
              }}
              className="btn-ghost"
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'rgba(124, 58, 237, 0.15)',
                  color: 'var(--primary)',
                  display: 'grid',
                  placeContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  border: '1px solid var(--primary-light)',
                }}
              >
                {currentUser.firstName[0]}
              </div>
              <span
                style={{
                  fontSize: '0.7rem',
                  padding: '2px 8px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '20px',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {currentUser.role}
              </span>
            </div>
          </div>
        </header>

        {/* MAIN BODY AREA WITH CONTENT SPACING */}
        <main style={{ flex: 1, padding: '40px', overflowY: 'auto', position: 'relative' }}>
          {children}
        </main>
      </div>
    </div>
  );
};
export default DashboardLayout;
