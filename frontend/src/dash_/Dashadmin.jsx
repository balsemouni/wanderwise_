import React, { useState } from 'react';
import { Icon } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import GroupIcon from '@mui/icons-material/Group';
import PublicIcon from '@mui/icons-material/Public';
import TimelineIcon from '@mui/icons-material/Timeline';
import LogoutIcon from '@mui/icons-material/Logout';
import './Dashboard.css';
import AdminPanel from '../admin/AdminPanel';
import TrendingCountries from '../countries/TrendingCountries ';
const Dashadmin = () => {
  const [selectedMenu, setSelectedMenu] = useState('');
  const [visitedCountries, setVisitedCountries] = useState([
    { name: 'France', date: '2023-05-15', notes: 'Paris was amazing!' },
    { name: 'Japan', date: '2022-11-10', notes: 'Loved the culture and food' },
  ]);
  const [newCountry, setNewCountry] = useState({
    name: '',
    date: '',
    notes: ''
  });

  const sidebarItems = [
    { name: 'Users', icon: <GroupIcon /> },
    { name: 'Countries', icon: <PublicIcon /> },
    { name: 'Activities', icon: <TimelineIcon /> },
  ];

  const selectMenu = (menu) => {
    setSelectedMenu(menu);
  };

  const resetToDefaultView = () => {
    setSelectedMenu('');
  };

  const logout = () => {
    console.log('Logging out...');
    // Add your logout logic here
  };

  const handleAddCountry = (e) => {
    e.preventDefault();
    if (newCountry.name && newCountry.date) {
      setVisitedCountries([...visitedCountries, newCountry]);
      setNewCountry({ name: '', date: '', notes: '' });
    }
  };

  const handleCountryChange = (e) => {
    const { name, value } = e.target;
    setNewCountry(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="grid-container">
      {/* Sidebar */}
      <aside id="sidebar">
        <div className="sidebar-profile">
          <div className="profile-info">
            <span className="user-name">Admin Panel</span>
            <span className="user-role">Dashboard</span>
          </div>
        </div>

        <ul className="sidebar-list">
          <li 
            className={`sidebar-list-item ${selectedMenu === '' ? 'active' : ''}`} 
            onClick={resetToDefaultView}
          >
            <Icon component={HomeIcon} />
            <a>Home</a>
          </li>
          
          {sidebarItems.map((item, index) => (
            <li 
              key={index}
              className={`sidebar-list-item ${selectedMenu === item.name ? 'active' : ''}`}
              onClick={() => selectMenu(item.name)}
            >
              <Icon component={item.icon.type} />
              <a>{item.name}</a>
            </li>
          ))}
          
          <li className="sidebar-list-item last" onClick={logout}>
            <Icon component={LogoutIcon} />
            <a>Logout</a>
          </li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="main-container">
       {selectedMenu === 'Users' && (
  <div className="users-management">
    <h2>User Management</h2>

    <div className="users-grid">
      {[
        { id: 1, name: 'John Doe', email: 'john.doe@example.com', role: 'Admin' },
        { id: 2, name: 'Jane Smith', email: 'jane.smith@example.com', role: 'User' },
        { id: 3, name: 'Michael Brown', email: 'michael.brown@example.com', role: 'Moderator' }
      ].map((user) => (
        <div key={user.id} className="user-card">
          <h3>{user.name}</h3>
          <p>{user.email}</p>
          <div className="user-role">
            <label>Role:</label>
            <select defaultValue={user.role}>
              <option value="Admin">Admin</option>
              <option value="Moderator">Moderator</option>
              <option value="User">User</option>
            </select>
          </div>
          <div className="user-actions">
            <button className="btn-edit">✏️ Edit</button>
            <button className="btn-delete">🗑️ Delete</button>
          </div>
        </div>
      ))}
    </div>
  </div>
)}


        {selectedMenu === 'Countries' && (
          <div className="countries-management">
            
          <TrendingCountries></TrendingCountries>            
          </div>
        )}

        {selectedMenu === 'Activities' && (
          <div className="activities-management">
            <h2>Recent Activities</h2>
            <ul className="activity-list">
              <li><strong>2023-10-15:</strong> User <em>John Doe</em> updated his profile</li>
              <li><strong>2023-10-12:</strong> User <em>Jane Smith</em> registered</li>
              <li><strong>2023-10-10:</strong> User <em>Michael Brown</em> visited <em>Germany</em></li>
            </ul>
          </div>
        )}

        {!selectedMenu && (
          // <div className="welcome-section">
            <AdminPanel/>
            // </div>
        )}
      </main>
    </div>
  );
};

export default Dashadmin;
