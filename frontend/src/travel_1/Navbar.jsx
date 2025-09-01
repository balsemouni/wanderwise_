import React, { useState, useEffect, useRef } from 'react';
import './Navbar.css';
import { 
  FaUser, 
  FaCaretDown, 
  FaHome, 
  FaQuestionCircle, 
  FaMapMarkedAlt,
  FaKey,
  FaUserCog,
  FaSignOutAlt
} from "react-icons/fa";
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const toggleDropdown = (e) => {
    e.preventDefault();
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo or brand name */} 
        <div className="navbar-brand">
        
        </div>
        
        {/* Navigation links */}
        <ul className="nav-links">
          <li>
            <a href="#home" className="nav-link" onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}>
              <span>Home</span>
            </a>
          </li>
          <li>
            <a href="#quiz" className="nav-link" onClick={(e) => {
              e.preventDefault();
              scrollToSection('quiz');
            }}>
              <span>Quiz</span>
            </a>
          </li>
        
          <li>
            <a href="#trending" className="nav-link" onClick={(e) => {
              e.preventDefault();
              scrollToSection('trending');
            }}>
              <span>Destinations</span>
            </a>
          </li>
          
          <li className="profile-link-container" ref={dropdownRef}>
            <div className="profile-dropdown">
              <a href="#profile" className="profile-link" onClick={toggleDropdown}>
                <div className="profile-avatar">
                  <FaUser className="profile-icon" />
                </div>
                <span>Profile</span>
                <FaCaretDown className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`} />
              </a>
              <div className={`dropdown-menu ${isDropdownOpen ? 'open' : ''}`}>
                <a href="/dash" onClick={(e) => {
                    e.preventDefault();
                    navigate('/dash');
                    setIsDropdownOpen(false);
                }}>
                  <FaKey className="dropdown-icon" />
                  <span>Change Password</span>
                </a>
                <a href="/dash" onClick={(e) => {
                  e.preventDefault();
                    navigate('/dash');
                    setIsDropdownOpen(false);
                }}>
                  <FaUserCog className="dropdown-icon" />
                  <span>Manage Profile</span>
                </a>
                <div className="dropdown-divider"></div>
                <a href="#logout" onClick={(e) => {
                  e.preventDefault();
                  // Add logout logic here
                  setIsDropdownOpen(false);
                }}>
                  <FaSignOutAlt className="dropdown-icon" />
                  <span>Logout</span>
                </a>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;