import React, { useState } from 'react';
import { FiUser, FiEdit, FiSettings, FiBell, FiMail, FiLock, FiHelpCircle, FiLogOut } from 'react-icons/fi';

const ProfileDashboard = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [profileData, setProfileData] = useState({
    name: 'John Doe',
    description: 'UX Designer & Frontend Developer',
    type: 'Premium User'
  });
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="profile-avatar">
            <FiUser size={24} />
          </div>
          <h2>Profile Manager</h2>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <FiUser className="nav-icon" />
            <span>Profile</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            <FiBell className="nav-icon" />
            <span>Notifications</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => setActiveTab('messages')}
          >
            <FiMail className="nav-icon" />
            <span>Messages</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <FiLock className="nav-icon" />
            <span>Security</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <FiSettings className="nav-icon" />
            <span>Settings</span>
          </button>
        </nav>
        
        <div className="sidebar-footer">
          <button className="help-btn">
            <FiHelpCircle className="nav-icon" />
            <span>Help Center</span>
          </button>
          <button className="logout-btn">
            <FiLogOut className="nav-icon" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="content-header">
          <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          <div className="header-actions">
            <button className="notification-bell">
              <FiBell size={20} />
              <span className="badge">3</span>
            </button>
          </div>
        </header>

        <div className="content-area">
          {activeTab === 'profile' && (
            <div className="profile-card">
              <div className="profile-header">
                <h2>Profile Information</h2>
                <button 
                  className="edit-btn"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <FiEdit size={18} />
                  {isEditing ? 'Cancel' : 'Edit'}
                </button>
              </div>
              
              <div className="profile-details">
                <div className="detail-row">
                  <label>Name</label>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    />
                  ) : (
                    <p>{profileData.name}</p>
                  )}
                </div>
                
                <div className="detail-row">
                  <label>Description</label>
                  {isEditing ? (
                    <textarea
                      value={profileData.description}
                      onChange={(e) => setProfileData({...profileData, description: e.target.value})}
                    />
                  ) : (
                    <p>{profileData.description}</p>
                  )}
                </div>
                
                <div className="detail-row">
                  <label>Type</label>
                  {isEditing ? (
                    <select
                      value={profileData.type}
                      onChange={(e) => setProfileData({...profileData, type: e.target.value})}
                    >
                      <option value="Free User">Free User</option>
                      <option value="Premium User">Premium User</option>
                      <option value="Pro User">Pro User</option>
                    </select>
                  ) : (
                    <p className={`user-type ${profileData.type.toLowerCase().replace(' ', '-')}`}>
                      {profileData.type}
                    </p>
                  )}
                </div>
                
                {isEditing && (
                  <div className="action-buttons">
                    <button 
                      className="save-btn"
                      onClick={() => setIsEditing(false)}
                    >
                      Save Changes
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'notifications' && (
            <div className="notifications-card">
              <h2>Notification Settings</h2>
              <p>Manage your notification preferences here.</p>
            </div>
          )}
          
          {activeTab === 'messages' && (
            <div className="messages-card">
              <h2>Messages</h2>
              <p>Your messages will appear here.</p>
            </div>
          )}
          
          {activeTab === 'security' && (
            <div className="security-card">
              <h2>Security Settings</h2>
              <p>Update your password and security preferences.</p>
            </div>
          )}
          
          {activeTab === 'settings' && (
            <div className="settings-card">
              <h2>Account Settings</h2>
              <p>Configure your account preferences.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};


// Inject styles
const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);

export default ProfileDashboard;