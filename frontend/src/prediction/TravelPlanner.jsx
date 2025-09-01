import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FaPlane, FaHiking, FaHotel, FaSearch, FaUser, FaCalendarAlt, FaCalendarCheck, FaPlaneDeparture, FaPlaneArrival, FaBuilding, FaMapMarkerAlt, FaClock, FaLandmark, FaStar, FaRegStar, FaChevronLeft, FaChevronRight, FaFilter } from 'react-icons/fa';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const TravelPlanner = () => {
  const { country } = useParams(); // Get country from URL parameter
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [origin, setOrigin] = useState('TUNISIA'); // Default origin
  const [destination, setDestination] = useState('');
  const [travelers, setTravelers] = useState('1 Traveler');
  const [activeTab, setActiveTab] = useState('Flights');
  const [loading, setLoading] = useState(false);
  const [flights, setFlights] = useState([]);
  const [error, setError] = useState('');
  
  // Activities state
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activitiesError, setActivitiesError] = useState('');
  const [selectedCategories, setSelectedCategories] = useState({
    'Tours': false,
    'Activities': false,
    'Attractions': false,
    'Cultural': false,
    'Adventure': false,
    'Food': false
  });

  // Set destination from URL parameter when component mounts
  useEffect(() => {
    if (country) {
      // Convert URL parameter to proper case (e.g., "argentina" → "Argentina")
      const formattedCountry = country.charAt(0).toUpperCase() + country.slice(1);
      setDestination(formattedCountry);
    }
  }, [country]);

  // Function to format date as "5 September 2025"
  const formatDateForAPI = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'long' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  useEffect(() => {
    // Set default dates on component mount
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const formatDate = (date) => {
      return date.toISOString().split('T')[0];
    };
    
    setDepartureDate(formatDate(today));
    setReturnDate(formatDate(tomorrow));
  }, []);

  // Function to fetch activities based on destination
  const fetchActivities = async (destinationName) => {
    setActivitiesLoading(true);
    setActivitiesError('');
    
    try {
      const activitiesResponse = await fetch(`http://localhost:5001/scrape_activities?country=${encodeURIComponent(destinationName)}`);
      
      if (!activitiesResponse.ok) throw new Error('Failed to fetch activities');
      
      const activitiesData = await activitiesResponse.json();
      setActivities(activitiesData.activities || []);
    } catch (err) {
      setActivitiesError(err.message);
      console.error('Error fetching activities:', err);
    } finally {
      setActivitiesLoading(false);
    }
  };

  // Effect to fetch activities when destination changes
  useEffect(() => {
    if (destination) {
      fetchActivities(destination);
    }
  }, [destination]);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (activeTab !== 'Flights') {
      // For now, only implement flight search
      return;
    }
    
    if (!origin || !destination) {
      setError('Please enter both origin and destination');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Parse travelers count (get the number from "1 Traveler" string)
      const travelersCount = parseInt(travelers.split(' ')[0]);
      
      // Format dates for API
      const formattedDepartDate = formatDateForAPI(departureDate);
      const formattedReturnDate = formatDateForAPI(returnDate);
      
      console.log('Sending dates:', formattedDepartDate, formattedReturnDate);
      
      const searchParams = {
        origin,
        destination,
        depart_date: formattedDepartDate,
        return_date: formattedReturnDate,
        adults: travelersCount,
        seniors: 0,
        children: 0
      };
      
      const response = await fetch('http://localhost:5002/api/flights/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(searchParams)
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch flight data');
      }
      
      const data = await response.json();
      console.log('Flight data received:', data);
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      // Check if we have flights in the response
      if (data.flights && Array.isArray(data.flights)) {
        setFlights(data.flights);
      } else if (Array.isArray(data) && data.length > 0 && data[0].flights) {
        // Handle case where response is an array with flights inside
        setFlights(data[0].flights);
      } else {
        setFlights([]);
      }
    } catch (err) {
      setError(err.message || 'An error occurred while searching for flights');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredActivities = activities.filter(activity => {
    if (Object.values(selectedCategories).every(val => !val)) {
      return true;
    }
    
    return Object.entries(selectedCategories)
      .filter(([_, selected]) => selected)
      .some(([category, _]) => 
        activity.title.toLowerCase().includes(category.toLowerCase()) ||
        (activity.description && activity.description.toLowerCase().includes(category.toLowerCase()))
      );
  });

  const renderFlightCards = () => {
    if (loading) {
      return (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Searching for flights...</p>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="error-message">
          <i className="fas fa-exclamation-triangle"></i>
          <p>{error}</p>
        </div>
      );
    }
    
    if (flights.length === 0) {
      return (
        <div className="no-results">
          <i className="fas fa-search"></i>
          <p>Search for flights to see results</p>
        </div>
      );
    }
    
    return (
      <div className="results-grid">
        {flights.map((flight, index) => (
          <div key={index} className="result-card">
            <div className="card-content">
              <h3 className="card-title">
                {flight}
                <span className="airport-code">{flight.departure_airport || 'N/A'}</span>
                <i className="fas fa-long-arrow-alt-right flight-arrow"></i>
                <span className="airport-code">{flight.arrival_airport || 'N/A'}</span>
              </h3>
              <div className="flight-details">
                <div className="detail-row">
                  <FaBuilding />
                  <span>{flight.airline || 'Unknown Airline'}</span>
                </div>
                <div className="detail-row">
                  <FaMapMarkerAlt />
                  <span>{flight.stops || 'Stops info not available'}</span>
                </div>
                <div className="detail-row">
                  <FaPlaneDeparture />
                  <span>Depart: {flight.departure_time || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <FaPlaneArrival />
                  <span>Arrive: {flight.arrival_time || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <FaClock />
                  <span>Duration: {flight.duration || 'N/A'}</span>
                </div>
              </div>
              <div className="price-section">
                <p className="card-price">{flight.price || 'Price not available'}</p>
                <button className="card-btn">Select Flight</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderActivityCards = () => {
    if (activitiesLoading) {
      return (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading activities...</p>
        </div>
      );
    }
    
    if (activitiesError) {
      return (
        <div className="error-message">
          <i className="fas fa-exclamation-triangle"></i>
          <p>{activitiesError}</p>
        </div>
      );
    }
    
    if (filteredActivities.length === 0) {
      return (
        <div className="no-results">
          <i className="fas fa-search"></i>
          <p>No activities found for this destination.</p>
        </div>
      );
    }
    
    return (
      <div className="activities-container">
        <div className="activities-grid">
          {filteredActivities.map((activity, index) => (
            <div key={index} className="activity-card">
              <div className="activity-image-container">
                <img
                  src={activity.image_url || 'default-activity.jpg'}
                  alt={activity.title}
                  onError={(e) => {
                    e.target.src = 'default-activity.jpg';
                  }}
                />
                <div className="activity-icon"><FaLandmark /></div>
              </div>
              <div className="activity-info">
                <h3>{activity.title}</h3>
                <p>{activity.duration || 'Duration not specified'}</p>
                <div className="activity-rating">
                  {activity.rating !== "N/A" && (
                    <>
                      <FaStar /> {activity.rating} ({activity.reviews || 0} reviews)
                    </>
                  )}
                </div>
                <p className="activity-price">
                  {activity.price !== "N/A" ? activity.price : 'Price not available'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="travel-planner">
      <div className="header">
        <h1><FaPlane /> Travel Planner - {destination}</h1>
        <p>Discover your next adventure in {destination} - flights, activities, and hotels all in one place</p>
      </div>
      
      <div className="search-section">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-field">
              <FaPlaneDeparture className="input-icon" />
              <input 
                className="form-control" 
                type="text" 
                placeholder="Leaving from (e.g. TUN)..." 
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                required
              />
            </div>
            
            <div className="form-field">
              <FaPlaneArrival className="input-icon" />
              <input 
                className="form-control" 
                type="text" 
                placeholder="Going to (e.g. CDG)..." 
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
              />
            </div>
            
            <div className="form-field">
              <FaCalendarAlt className="input-icon" />
              <input 
                className="form-control" 
                type="date" 
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                required 
              />
            </div>
            
            <div className="form-field">
              <FaCalendarCheck className="input-icon" />
              <input 
                className="form-control" 
                type="date" 
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                required 
              />
            </div>
            
            <div className="form-field">
              <FaUser className="input-icon" />
              <select 
                className="form-control"
                value={travelers}
                onChange={(e) => setTravelers(e.target.value)}
              >
                <option>1 Traveler</option>
                <option>2 Travelers</option>
                <option>3 Travelers</option>
                <option>4 Travelers</option>
                <option>Group</option>
              </select>
            </div>
            
            <button className="submit-btn" type="submit" disabled={loading}>
              <FaSearch /> {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      </div>
      
      <div className="results-container">
        <div className="tabs">
          <div 
            className={`tab ${activeTab === 'Flights' ? 'active' : ''}`}
            onClick={() => handleTabClick('Flights')}
          >
            <FaPlane /> Flights
          </div>
          <div 
            className={`tab ${activeTab === 'Activities' ? 'active' : ''}`}
            onClick={() => handleTabClick('Activities')}
          >
            <FaHiking /> Activities
          </div>
          <div 
            className={`tab ${activeTab === 'Hotels' ? 'active' : ''}`}
            onClick={() => handleTabClick('Hotels')}
          >
            <FaHotel /> Hotels
          </div>
        </div>
        
        {activeTab === 'Flights' && (
          <>
            <div className="section-title">
              <FaPlane /> Recommended Flights to {destination}
            </div>
            {renderFlightCards()}
          </>
        )}
        
        {activeTab === 'Activities' && (
          <div className="activities-layout">
            <div className="activities-sidebar">
              <div className="sidebar-header">
                <FaFilter /> Filter Activities
              </div>
              <div className="category-list">
                {Object.keys(selectedCategories).map(category => (
                  <label key={category} className="category-item">
                    <input
                      type="checkbox"
                      checked={selectedCategories[category]}
                      onChange={() => handleCategoryChange(category)}
                    />
                    <span>{category}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="activities-main">
              <div className="section-title">
                <FaHiking /> Popular Activities in {destination}
              </div>
              {renderActivityCards()}
            </div>
          </div>
        )}
        
        {activeTab === 'Hotels' && (
          <>
            <div className="section-title">
              <FaHotel /> Featured Hotels in {destination}
            </div>
            
            <div className="results-grid">
              <div className="result-card">
                <div className="card-img">
                  <FaHotel />
                </div>
                <div className="card-content">
                  <h3 className="card-title">Luxury Palace Hotel</h3>
                  <p className="card-details">5-star • City center • Free breakfast</p>
                  <p className="card-details">Rating: 4.9/5 (2,134 reviews)</p>
                  <p className="card-price">€245/night</p>
                  <button className="card-btn">Book Hotel</button>
                </div>
              </div>
              
              <div className="result-card">
                <div className="card-img">
                  <FaHotel />
                </div>
                <div className="card-content">
                  <h3 className="card-title">Riverside Boutique Hotel</h3>
                  <p className="card-details">4-star • River view • Spa</p>
                  <p className="card-details">Rating: 4.7/5 (1,087 reviews)</p>
                  <p className="card-price">€179/night</p>
                  <button className="card-btn">Book Hotel</button>
                </div>
              </div>
              
              <div className="result-card">
                <div className="card-img">
                  <FaHotel />
                </div>
                <div className="card-content">
                  <h3 className="card-title">Urban Loft Apartments</h3>
                  <p className="card-details">Apartment • Full kitchen • Washer/Dryer</p>
                  <p className="card-details">Rating: 4.6/5 (843 reviews)</p>
                  <p className="card-price">€129/night</p>
                  <button className="card-btn">Book Hotel</button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        :root {
          --primary: #728b90;
          --secondary: #a4b5b8;
          --accent: #ff6b6b;
          --light: #f8f9fa;
          --dark: #666;
          --grey: #444;
          --light-grey: #e9ecef;
        }
        
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        .travel-planner {
          font-family: 'Poppins', sans-serif;
          background: #f5f7fa;
          color: #333;
          line-height: 1.6;
          min-height: 100vh;
          padding-bottom: 50px;
        }
        
        .header {
          background: linear-gradient(to right, var(--primary), var(--secondary));
          color: white;
          padding: 25px 20px;
          text-align: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        .header h1 {
          font-weight: 700;
          font-size: 32px;
          margin: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        
        .header p {
          opacity: 0.9;
          margin-top: 8px;
          font-weight: 400;
        }
        
        .search-section {
          background: white;
          padding: 30px;
          margin: 30px auto;
          max-width: 1200px;
          border-radius: 12px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
        }
        
        .form-row {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
        }
        
        .form-field {
          flex: 1;
          position: relative;
          min-width: 180px;
        }
        
        .form-control {
          width: 100%;
          padding: 16px 15px 16px 45px;
          border: 1 solid #ddd;
          border-radius: 8px;
          font-size: 15px;
          font-family: 'Poppins', sans-serif;
          transition: all 0.3s;
          height: 50px;
        }
        
        .form-control:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(58, 110, 165, 0.2);
        }
        
        .input-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          color: #777;
          font-size: 16px;
        }
        
        .submit-btn {
          background: linear-gradient(to right, var(--primary), var(--secondary));
          color: white;
          border: none;
          padding: 16px 25px;
          borderRadius: 8px;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 15px rgba(58, 110, 165, 0.3);
          height: 50px;
          white-space: nowrap;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 7px 20px rgba(58, 110, 165, 0.4);
        }
        
        .results-container {
          max-width: 1200px;
          margin: 0 auto 50px;
          padding: 0 20px;
        }
        
        .section-title {
          font-size: 24px;
          font-weight: 600;
          margin: 40px 0 20px;
          color: var(--dark);
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .results-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 25px;
        }
        
        .result-card {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
          transition: transform 0.3s, box-shadow 0.3s;
        }
        
        .result-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        }
        
        .card-img {
          height: 120px;
          width: 100%;
          background: linear-gradient(to right, var(--primary), var(--secondary));
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 32px;
        }
        
        .card-content {
          padding: 20px;
        }
        
        .card-title {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 15px;
          color: var(--dark);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        
        .airport-code {
          font-size: 20px;
          font-weight: 700;
          color: var(--primary);
        }
        
        .flight-arrow {
          color: var(--grey);
        }
        
        .flight-details {
          margin-bottom: 15px;
        }
        
        .detail-row {
          display: flex;
          align-items: center;
          margin-bottom: 8px;
          font-size: 14px;
          gap: 10px;
        }
        
        .card-details {
          color: var(--grey);
          font-size: 14px;
          margin-bottom: 15px;
          line-height: 1.5;
        }
        
        .price-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid var(--light-grey);
        }
        
        .card-price {
          font-weight: 700;
          font-size: 22px;
          color: var(--primary);
        }
        
        .card-btn {
          background: var(--primary);
          color: white;
          border: none;
          padding: 10px 15px;
          borderRadius: 6px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.3s;
        }
        
        .card-btn:hover {
          background: var(--secondary);
        }
        
        .tabs {
          display: flex;
          background: white;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 25px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }
        
        .tab {
          flex: 1;
          padding: 15px;
          text-align: center;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.3s;
          border-bottom: 3px solid transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .tab.active {
          border-bottom: 3px solid var(--primary);
          color: var(--primary);
        }
        
        .tab:hover:not(.active) {
          background: var(--light-grey);
        }
        
        .loading, .error-message, .no-results {
          text-align: center;
          padding: 40px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
        }
        
        .loading i, .error-message i, .no-results i {
          font-size: 48px;
          margin-bottom: 20px;
          color: var(--primary);
        }
        
        .error-message i {
          color: var(--accent);
        }
        
        .loading p, .error-message p, .no-results p {
          font-size: 18px;
          color: var(--grey);
        }
        
        /* Activities layout */
        .activities-layout {
          display: flex;
          gap: 25px;
          margin-top: 20px;
        }
        
        .activities-sidebar {
          flex: 0 0 250px;
          background: white;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          height: fit-content;
        }
        
        .sidebar-header {
          font-weight: 600;
          margin-bottom: 15px;
          font-size: 18px;
          color: var(--dark);
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .category-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .category-item {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          padding: 8px 12px;
          border-radius: 6px;
          transition: background 0.3s;
        }
        
        .category-item:hover {
          background: var(--light-grey);
        }
        
        .category-item input {
          margin: 0;
        }
        
        .activities-main {
          flex: 1;
        }
        
        .activities-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        
        .activity-card {
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 3px 10px rgba(0,0,0,0.1);
          transition: transform 0.3s;
          cursor: pointer;
          height: 100%;
        }
        
        .activity-card:hover {
          transform: translateY(-5px);
        }
        
        .activity-image-container {
          position: relative;
          height: 160px;
          overflow: hidden;
        }
        
        .activity-image-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }
        
        .activity-card:hover .activity-image-container img {
          transform: scale(1.05);
        }
        
        .activity-icon {
          position: absolute;
          top: 10px;
          right: 10px;
          background: var(--primary);
          color: white;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .activity-info {
          padding: 15px;
        }
        
        .activity-info h3 {
          margin: 0 0 10px;
          font-size: 16px;
          color: var(--dark);
          line-height: 1.3;
        }
        
        .activity-info p {
          margin: 5px 0;
          font-size: 14px;
          color: var(--grey);
        }
        
        .activity-rating {
          display: flex;
          align-items: center;
          gap: 5px;
          margin: 8px 0;
          font-size: 14px;
          color: var(--dark);
        }
        
        .activity-price {
          font-weight: bold;
          color: var(--primary) !important;
          margin-top: 10px !important;
          font-size: 16px !important;
        }
        
        /* Responsive design */
        @media (max-width: 992px) {
          .form-row {
            flex-wrap: wrap;
          }
          
          .form-field {
            flex: 1 0 calc(50% - 15px);
            margin-bottom: 15px;
          }
          
          .submit-btn {
            flex: 1 0 100%;
          }
          
          .activities-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        
        @media (max-width: 768px) {
          .results-grid {
            grid-template-columns: 1fr;
          }
          
          .search-section {
            padding: 20px;
            margin: 20px;
          }
          
          .header h1 {
            font-size: 28px;
          }
          
          .header p {
            font-size: 14px;
            padding: 0 10px;
            line-height: 1.4;
          }
          
          .price-section {
            flex-direction: column;
            gap: 15px;
          }
          
          .card-btn {
            width: 100%;
          }
          
          .activities-layout {
            flex-direction: column;
          }
          
          .activities-sidebar {
            flex: 0 0 auto;
            width: 100%;
          }
          
          .category-list {
            flex-direction: row;
            flex-wrap: wrap;
          }
          
          .category-item {
            padding: 5px 10px;
            font-size: 14px;
          }
        }
        
        @media (max-width: 576px) {
          .form-field {
            flex: 1 0 100%;
          }
          
          .tabs {
            flex-direction: column;
          }
          
          .tab {
            padding: 12px;
          }
          
          .activities-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Add external font and icon dependencies */}
      <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
    </div>
  );
};

export default TravelPlanner;