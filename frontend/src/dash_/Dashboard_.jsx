import React, { useState } from 'react';
import { Icon } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import HistoryIcon from '@mui/icons-material/History';
import LogoutIcon from '@mui/icons-material/Logout';
import PublicIcon from '@mui/icons-material/Public';
import './Dashboard.css';

const Dashboard = () => {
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
    { name: 'Manage Profile', icon: <PersonIcon /> },
    { name: 'Change Password', icon: <LockIcon /> },
    { name: 'Historique', icon: <HistoryIcon /> },
    { name: 'Visited Countries', icon: <PublicIcon /> }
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
            <span className="user-name">John Doe</span>
            <span className="user-role">Traveler</span>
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
        {selectedMenu === 'Manage Profile' && (
          <div className="profile-management">
            <h2>Manage Profile</h2>
            <div className="profile-form">
              <form>
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" defaultValue="John Doe" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" defaultValue="john.doe@example.com" />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input type="tel" defaultValue="+1234567890" />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea defaultValue="123 Main St, City, Country" />
                </div>
                <button type="submit" className="save-btn">Save Changes</button>
              </form>
            </div>
          </div>
        )}

        {selectedMenu === 'Change Password' && (
          <div className="password-management">
            <h2>Change Password</h2>
            <div className="password-form">
              <form>
                <div className="form-group">
                  <label>Current Password</label>
                  <input type="password" />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input type="password" />
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input type="password" />
                </div>
                <button type="submit" className="save-btn">Update Password</button>
              </form>
            </div>
          </div>
        )}

        {selectedMenu === 'Historique' && (
          <div className="history-management">
            <h2>Historique</h2>
            <div className="history-list">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2023-10-15</td>
                    <td>Password Changed</td>
                    <td>Password updated successfully</td>
                  </tr>
                  <tr>
                    <td>2023-10-10</td>
                    <td>Profile Updated</td>
                    <td>Changed phone number</td>
                  </tr>
                  <tr>
                    <td>2023-10-05</td>
                    <td>Login</td>
                    <td>Logged in from new device</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedMenu === 'Visited Countries' && (
          <div className="countries-management">
            <h2>Visited Countries</h2>
            <div className="add-country-form">
              <h3>Add New Country</h3>
              <form onSubmit={handleAddCountry}>
                <div className="form-group">
                  <label>Country Name</label>
                  <input 
                    type="text" 
                    name="name"
                    value={newCountry.name}
                    onChange={handleCountryChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Date Visited</label>
                  <input 
                    type="date" 
                    name="date"
                    value={newCountry.date}
                    onChange={handleCountryChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea 
                    name="notes"
                    value={newCountry.notes}
                    onChange={handleCountryChange}
                  />
                </div>
                <button type="submit" className="save-btn">Add Country</button>
              </form>
            </div>
            
            <div className="countries-list">
              <h3>Your Travel History</h3>
              <table>
                <thead>
                  <tr>
                    <th>Country</th>
                    <th>Date Visited</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {visitedCountries.map((country, index) => (
                    <tr key={index}>
                      <td>{country.name}</td>
                      <td>{country.date}</td>
                      <td>{country.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!selectedMenu && (
          <div className="welcome-section">
            <h2>Welcome to Your Travel Dashboard</h2>
            <p>Track your travels and manage your account settings.</p>
            
            <div className="travel-summary">
              <h3>Your Travel Summary</h3>
              <div className="stats">
                <div className="stat-card">
                  <h4>Countries Visited</h4>
                  <p className="stat-number">{visitedCountries.length}</p>
                </div>
                <div className="stat-card">
                  <h4>Recent Visit</h4>
                  <p className="stat-number">
                    {visitedCountries.length > 0 
                      ? visitedCountries[visitedCountries.length - 1].name 
                      : 'None yet'}
                  </p>
                </div>
              </div>
              
              <div className="recent-countries">
                <h4>Recently Visited Countries</h4>
                <ul>
                  {visitedCountries.slice(0, 3).map((country, index) => (
                    <li key={index}>
                      <span className="country-name">{country.name}</span>
                      <span className="visit-date">{country.date}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;