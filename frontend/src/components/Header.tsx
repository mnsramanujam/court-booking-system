import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Header: React.FC = () => {
  const { user, logout, isAuthenticated, isAdmin, isMember } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '48px' }}>🏸</span>
          <h1>Badminton Court Booking</h1>
        </div>
        <nav>
          {!isAuthenticated ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/guest-booking">Book as Guest</Link>
            </>
          ) : (
            <>
              <Link to="/bookings">Book Court</Link>
              {(isMember || isAdmin) && <Link to="/my-bookings">My Bookings</Link>}
              {isAdmin && <Link to="/admin">Admin Dashboard</Link>}
              <span style={{ color: 'white', padding: '8px 16px' }}>
                {user?.username} ({user?.user_type})
              </span>
              <button className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
