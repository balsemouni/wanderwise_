import React, { useState } from "react";

const Dashboard = () => {
  const [selectedMenu, setSelectedMenu] = useState("");
  const [notifications, setNotifications] = useState([
    { message: "Password updated successfully", time: "2h ago" },
    { message: "Profile viewed", time: "1d ago" },
  ]);

  const menuItems = [
    { name: "Manage Profile" },
    { name: "Change Password" },
    { name: "Historique" },
  ];

  const logout = () => {
    console.log("User logged out");
  };

  return (
    <div className="grid-container">
      {/* Main Content */}
      <main className="main-container">
        <div className="menu-buttons">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`menu-btn ${
                selectedMenu === item.name ? "active" : ""
              }`}
              onClick={() => setSelectedMenu(item.name)}
            >
              {item.name}
            </button>
          ))}

          <button className="menu-btn logout" onClick={logout}>
            Logout
          </button>
        </div>

        {selectedMenu === "Manage Profile" && (
          <div>
            <h2>Manage Profile</h2>
            <p>Here you can update your personal information.</p>
            {/* Replace with <ManageProfile /> */}
          </div>
        )}

        {selectedMenu === "Change Password" && (
          <div>
            <h2>Change Password</h2>
            <p>Here you can change your account password.</p>
            {/* Replace with <ChangePassword /> */}
          </div>
        )}

        {selectedMenu === "Historique" && (
          <div>
            <h2>Historique</h2>
            <p>Here you can see your activity history.</p>
            {/* Replace with <Historique /> */}
          </div>
        )}

        {!selectedMenu && (
          <div>
            <h2>Welcome</h2>
            <p>Select a menu to view content</p>
          </div>
        )}
      </main>

      {/* Right Section */}
      <div className="right-section">
        <div className="box">
          <img
            src="Screenshot 2025-02-01 204429.png"
            alt="Profile"
            className="profile-pic"
          />
          <div className="profile-info">
            <span className="user-name">John Doe</span>
            <span className="user-email">john.doe.com</span>
            <span className="user-filiere">Filiere: ING01</span>
          </div>
        </div>

        <div className="notifications">
          <h2>Notifications</h2>
          <div className="notification-list">
            {notifications.map((notification, index) => (
              <div className="notification" key={index}>
                <span className="notification-icon">🔔</span>
                <span className="notification-text">{notification.message}</span>
                <span className="notification-time">{notification.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
