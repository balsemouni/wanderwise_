// import React, { useState } from 'react';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import { FaSearch, FaCalendarAlt, FaUser, FaBed, FaUserFriends, FaChild } from 'react-icons/fa';
// import './TourismBooking.css';
// import { parseISO } from 'date-fns';


// const TourismBooking = () => {
//   const [destination, setDestination] = useState('');
//   const [startDate, setStartDate] = useState(new Date());
//   const [endDate, setEndDate] = useState(new Date());
//   const [showGuestPicker, setShowGuestPicker] = useState(false);
//   const [roomCount, setRoomCount] = useState(1);
//   const [adultCount, setAdultCount] = useState(2);
//   const [childCount, setChildCount] = useState(0);

//   const formatDate = (date) => {
//     return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
//   };

//   const handleDateChange = (dates) => {
//     const [start, end] = dates;
//     setStartDate(start);
//     setEndDate(end || start);
//   };

//   const increment = (type) => {
//     switch(type) {
//       case 'room':
//         setRoomCount(prev => prev + 1);
//         break;
//       case 'adult':
//         setAdultCount(prev => prev + 1);
//         break;
//       case 'child':
//         setChildCount(prev => prev + 1);
//         break;
//       default:
//         break;
//     }
//   };

//   const decrement = (type) => {
//     switch(type) {
//       case 'room':
//         if (roomCount > 1) setRoomCount(prev => prev - 1);
//         break;
//       case 'adult':
//         if (adultCount > 1) setAdultCount(prev => prev - 1);
//         break;
//       case 'child':
//         if (childCount > 0) setChildCount(prev => prev - 1);
//         break;
//       default:
//         break;
//     }
//   };

//   return (
//     <div className="tourism-booking-container">
//       <div className="search-box">
//         <div className="search-field">
//           <FaSearch className="search-icon" />
//           <input
//             type="text"
//             placeholder="Where are you going?"
//             value={destination}
//             onChange={(e) => setDestination(e.target.value)}
//           />
//         </div>

//         <div className="date-field">
//           <FaCalendarAlt className="date-icon" />
//           <DatePicker
//             selectsRange
//             startDate={startDate}
//             endDate={endDate}
//             onChange={handleDateChange}
//             minDate={new Date()}
//             customInput={
//               <div className="date-input">
//                 <div>
//                   <div className="date-label">Check-in</div>
//                   <div className="date-value">{formatDate(startDate)}</div>
//                 </div>
//                 <div>
//                   <div className="date-label">Check-out</div>
//                   <div className="date-value">{endDate ? formatDate(endDate) : 'Select'}</div>
//                 </div>
//               </div>
//             }
//           />
//         </div>

//         <div 
//           className="guest-field" 
//           onClick={() => setShowGuestPicker(!showGuestPicker)}
//         >
//           <FaUser className="guest-icon" />
//           <div className="guest-info">
//             <div className="guest-label">Guests</div>
//             <div className="guest-value">
//               {`${roomCount} ${roomCount > 1 ? 'Rooms' : 'Room'}, ${adultCount + childCount} Guests`}
//             </div>
//           </div>
//         </div>

//         {showGuestPicker && (
//           <div className="guest-picker-dropdown">
//             <div className="guest-option">
//               <div className="guest-type">
//                 <FaBed className="option-icon" />
//                 <span>Rooms</span>
//               </div>
//               <div className="guest-counter">
//                 <button onClick={() => decrement('room')}>-</button>
//                 <span>{roomCount}</span>
//                 <button onClick={() => increment('room')}>+</button>
//               </div>
//             </div>
//             <div className="guest-option">
//               <div className="guest-type">
//                 <FaUserFriends className="option-icon" />
//                 <span>Adults</span>
//               </div>
//               <div className="guest-counter">
//                 <button onClick={() => decrement('adult')}>-</button>
//                 <span>{adultCount}</span>
//                 <button onClick={() => increment('adult')}>+</button>
//               </div>
//             </div>
//             <div className="guest-option">
//               <div className="guest-type">
//                 <FaChild className="option-icon" />
//                 <span>Children</span>
//               </div>
//               <div className="guest-counter">
//                 <button onClick={() => decrement('child')}>-</button>
//                 <span>{childCount}</span>
//                 <button onClick={() => increment('child')}>+</button>
//               </div>
//             </div>
//             <button 
//               className="done-button"
//               onClick={() => setShowGuestPicker(false)}
//             >
//               Done
//             </button>
//           </div>
//         )}

//         <button className="search-button">
//           <FaSearch className="button-icon" />
//           <span>Search</span>
//         </button>
//       </div>
//     </div>
//   );
// };

// export default TourismBooking;