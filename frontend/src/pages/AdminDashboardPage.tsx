import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { User, Court, Booking, CourtOccupancy } from '../types';
import { CourtCard } from '../components/CourtCard';
import { BookingCard } from '../components/BookingCard';
import { useNavigate } from 'react-router-dom';

export const AdminDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'courts' | 'bookings'>('overview');
  const [users, setUsers] = useState<User[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [occupancy, setOccupancy] = useState<CourtOccupancy | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // New member form
  const [showNewMemberForm, setShowNewMemberForm] = useState(false);
  const [newMember, setNewMember] = useState({
    username: '',
    password: '',
    mobile: '',
    email: '',
    monthly_fee: 1000,
    membership_duration_months: 12
  });

  // New court form
  const [showNewCourtForm, setShowNewCourtForm] = useState(false);
  const [newCourtName, setNewCourtName] = useState('');

  const { isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      navigate('/login');
      return;
    }
    loadOverviewData();
  }, [isAuthenticated, isAdmin, navigate]);

  const loadOverviewData = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const [occupancyData, usersData, courtsData] = await Promise.all([
        apiService.getCourtOccupancy(today),
        apiService.getAllUsers(),
        apiService.getAllCourts()
      ]);
      setOccupancy(occupancyData);
      setUsers(usersData);
      setCourts(courtsData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAllUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadCourts = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAllCourts();
      setCourts(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load courts');
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const data = await apiService.getAllBookings({ date: today });
      setBookings(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.createMember(newMember);
      setShowNewMemberForm(false);
      setNewMember({
        username: '',
        password: '',
        mobile: '',
        email: '',
        monthly_fee: 1000,
        membership_duration_months: 12
      });
      await loadUsers();
      alert('Member created successfully!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create member');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourt = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.createCourt(newCourtName);
      setShowNewCourtForm(false);
      setNewCourtName('');
      await loadCourts();
      alert('Court created successfully!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create court');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCourtAvailability = async (court: Court) => {
    const reason = !court.is_available ? '' : prompt('Restriction reason (optional):') || 'Maintenance';
    try {
      await apiService.updateCourtAvailability(court.court_id, !court.is_available, reason);
      await loadCourts();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update court');
    }
  };

  const handleDeleteCourt = async (courtId: number) => {
    if (!confirm('Are you sure you want to delete this court?')) return;
    try {
      await apiService.deleteCourt(courtId);
      await loadCourts();
      alert('Court deleted successfully!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete court');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Admin Dashboard</h2>
        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
          <button
            className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setActiveTab('users'); loadUsers(); }}
          >
            Users
          </button>
          <button
            className={`btn ${activeTab === 'courts' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setActiveTab('courts'); loadCourts(); }}
          >
            Courts
          </button>
          <button
            className={`btn ${activeTab === 'bookings' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setActiveTab('bookings'); loadBookings(); }}
          >
            Bookings
          </button>
        </div>
      </div>

      {loading && <div className="loading">Loading...</div>}
      {error && <div className="card"><div className="error">{error}</div></div>}

      {activeTab === 'overview' && occupancy && (
        <div className="grid grid-3">
          <div className="card">
            <h3 style={{ fontSize: '16px', color: '#7f8c8d' }}>Total Courts</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#2c3e50' }}>{occupancy.total_courts}</p>
          </div>
          <div className="card">
            <h3 style={{ fontSize: '16px', color: '#7f8c8d' }}>Bookings Today</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#e74c3c' }}>{occupancy.total_bookings}</p>
            <p style={{ fontSize: '12px', color: '#95a5a6', marginTop: '4px' }}>Total bookings made</p>
          </div>
          <div className="card">
            <h3 style={{ fontSize: '16px', color: '#7f8c8d' }}>Available Courts</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#27ae60' }}>{occupancy.available_courts}</p>
            <p style={{ fontSize: '12px', color: '#95a5a6', marginTop: '4px' }}>Courts with no bookings</p>
          </div>
          <div className="card">
            <h3 style={{ fontSize: '16px', color: '#7f8c8d' }}>Court Occupancy</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db' }}>{occupancy.occupancy_percentage}%</p>
            <div style={{
              width: '100%',
              height: '12px',
              backgroundColor: '#ecf0f1',
              borderRadius: '6px',
              overflow: 'hidden',
              marginTop: '12px'
            }}>
              <div style={{
                width: `${occupancy.occupancy_percentage}%`,
                height: '100%',
                backgroundColor: occupancy.occupancy_percentage > 75 ? '#e74c3c' : occupancy.occupancy_percentage > 50 ? '#f39c12' : '#27ae60',
                transition: 'width 0.3s ease'
              }} />
            </div>
            <p style={{ fontSize: '12px', color: '#95a5a6', marginTop: '8px' }}>
              {occupancy.booked_courts} of {occupancy.total_courts} courts have bookings
            </p>
          </div>
          <div className="card">
            <h3 style={{ fontSize: '16px', color: '#7f8c8d' }}>Total Users</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#2c3e50' }}>{users.length}</p>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <>
          <div className="card">
            <button className="btn btn-success" onClick={() => setShowNewMemberForm(!showNewMemberForm)}>
              {showNewMemberForm ? 'Cancel' : 'Add New Member'}
            </button>
          </div>

          {showNewMemberForm && (
            <div className="card">
              <h3>Create New Member</h3>
              <form onSubmit={handleCreateMember}>
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={newMember.username}
                    onChange={(e) => setNewMember({ ...newMember, username: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    value={newMember.password}
                    onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Mobile</label>
                  <input
                    type="tel"
                    value={newMember.mobile}
                    onChange={(e) => setNewMember({ ...newMember, mobile: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email (optional)</label>
                  <input
                    type="email"
                    value={newMember.email}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Monthly Fee</label>
                  <input
                    type="number"
                    value={newMember.monthly_fee}
                    onChange={(e) => setNewMember({ ...newMember, monthly_fee: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Duration (months)</label>
                  <input
                    type="number"
                    value={newMember.membership_duration_months}
                    onChange={(e) => setNewMember({ ...newMember, membership_duration_months: parseInt(e.target.value) })}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Member'}
                </button>
              </form>
            </div>
          )}

          <div className="card">
            <h3>All Users ({users.length})</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #ddd' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Username</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Mobile</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.user_id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px' }}>{user.username}</td>
                      <td style={{ padding: '12px' }}>{user.mobile}</td>
                      <td style={{ padding: '12px' }}>{user.user_type}</td>
                      <td style={{ padding: '12px' }}>{user.email || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'courts' && (
        <>
          <div className="card">
            <button className="btn btn-success" onClick={() => setShowNewCourtForm(!showNewCourtForm)}>
              {showNewCourtForm ? 'Cancel' : 'Add New Court'}
            </button>
          </div>

          {showNewCourtForm && (
            <div className="card">
              <h3>Create New Court</h3>
              <form onSubmit={handleCreateCourt}>
                <div className="form-group">
                  <label>Court Name</label>
                  <input
                    type="text"
                    value={newCourtName}
                    onChange={(e) => setNewCourtName(e.target.value)}
                    placeholder="e.g., Court 9"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Court'}
                </button>
              </form>
            </div>
          )}

          <div className="grid grid-2">
            {courts.map((court) => (
              <CourtCard
                key={court.court_id}
                court={court}
                onEdit={handleToggleCourtAvailability}
                onDelete={handleDeleteCourt}
                showActions={true}
              />
            ))}
          </div>
        </>
      )}

      {activeTab === 'bookings' && (
        <div className="grid grid-2">
          {bookings.length === 0 ? (
            <div className="card">
              <p style={{ textAlign: 'center', color: '#7f8c8d' }}>No bookings for today</p>
            </div>
          ) : (
            bookings.map((booking) => (
              <BookingCard key={booking.booking_id} booking={booking} showActions={false} />
            ))
          )}
        </div>
      )}
    </div>
  );
};
