import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Quiz.css';
import { useNavigate } from 'react-router-dom';

const Quiz = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState({
    activities: [],
    continents: []
  });
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);

  const quizData = {
    questions: [
      {
        id: 1,
        text: "What type of activities do you enjoy?",
        choices: [
          { id: 1, text: "General Sightseeing" },
          { id: 2, text: "Food & Drink" },
          { id: 3, text: "Historical & Cultural" },
          { id: 4, text: "Water Activities" },
          { id: 5, text: "Nature & Wildlife" },
          { id: 6, text: "Nightlife & Entertainment" },
          { id: 7, text: "Luxury Experiences" },
          { id: 8, text: "Adventure & Thrill" },
          { id: 9, text: "Shopping & Retail" }
        ]
      },
      {
        id: 2,
        text: "Which continents would you like to visit?",
        choices: [
          { id: 10, text: "Africa" },
          { id: 12, text: "Asia" },
          { id: 13, text: "Europe" },
          { id: 14, text: "America" },
          { id: 15, text: "Australia" }
        ]
      }
    ]
  };

  const activityMapping = {
    "General Sightseeing": 0,
    "Food & Drink": 1,
    "Historical & Cultural": 2,
    "Water Activities": 3,
    "Nature & Wildlife": 4,
    "Nightlife & Entertainment": 5,
    "Luxury Experiences": 6,
    "Adventure & Thrill": 7,
    "Shopping & Retail": 8
  };

  const continentMapping = {
    "Africa": 2,
    "Asia": 0,
    "Europe": 1,
    "America": 4,
    "Australia": 3,
  };

  useEffect(() => {
    if (recommendations) {
      const checkImages = () => {
        document.querySelectorAll('.country-image').forEach(img => {
          const imgUrl = img.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)[1];
          fetch(imgUrl, { method: 'HEAD' })
            .then(res => {
              if (!res.ok) {
                img.querySelector('.image-fallback').style.display = 'flex';
              }
            })
            .catch(() => {
              img.querySelector('.image-fallback').style.display = 'flex';
            });
        });
      };
      setTimeout(checkImages, 100);
    }
  }, [recommendations]);

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep(prev => prev + 1);
    } else {
      submitQuizResults();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handleActivityToggle = (activity) => {
    setAnswers(prev => {
      const newActivities = prev.activities.includes(activity)
        ? prev.activities.filter(a => a !== activity)
        : [...prev.activities, activity];
      return { ...prev, activities: newActivities };
    });
  };

  const handleContinentSelect = (continent) => {
    setAnswers(prev => {
      const newContinents = prev.continents.includes(continent)
        ? prev.continents.filter(c => c !== continent)
        : [...prev.continents, continent];
      return { ...prev, continents: newContinents };
    });
  };

  const handleCountrySelect = (countryData) => {
    // Navigate to the quiz page with the country name in the path
    navigate(`/quiz/${encodeURIComponent(countryData.country.trim().toLowerCase())}`);
  };

  const submitQuizResults = async () => {
    try {
      setLoading(true);
      const selectedActivityIds = answers.activities.map(activity => activityMapping[activity]);
      const selectedContinentIds = answers.continents.map(continent => continentMapping[continent]);

      const response = await axios.post('http://localhost:5000/api/recommend', {
        activities: selectedActivityIds,
        continents: selectedContinentIds
      });

      if (response.data.status === 'success') {
        setRecommendations(response.data.results);
        setCurrentStep(3); // Now step 3 is results page
      } else {
        setRecommendations([]);
        setSubmissionStatus({
          success: false,
          message: response.data.message || 'No recommendations found'
        });
        setCurrentStep(3);
      }
    } catch (error) {
      setSubmissionStatus({
        success: false,
        message: 'Failed to get recommendations',
        error: error.response?.data?.message || error.message
      });
      setCurrentStep(3);
    } finally {
      setLoading(false);
    }
  };

  const isActivitySelected = (activity) => answers.activities.includes(activity);
  const isContinentSelected = (continent) => answers.continents.includes(continent);
  const getCssClassName = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '');

  return (
    <div className="quiz-container">
      <div className="step-container">
        {/* Step 1 - Activities */}
        {currentStep === 1 && (
          <div className="step-active">
            <h2>{quizData.questions[0].text}</h2>
            <p className="subtext">Select all that apply</p>
            <div className="options-grid">
              {quizData.questions[0].choices.map((choice) => (
                <div 
                  key={choice.id}
                  className={`option-card ${isActivitySelected(choice.text) ? 'selected' : ''} ${getCssClassName(choice.text)}`}
                  onClick={() => handleActivityToggle(choice.text)}
                >
                  <div 
                    className="card-image"
                    style={{ 
                      backgroundImage: `url(${process.env.PUBLIC_URL}/images/${choice.text.replace(/\s+/g, '_')}.jpg)` 
                    }}
                  ></div>
                  <div className="card-label">{choice.text}</div>
                  {isActivitySelected(choice.text) && (
                    <div className="card-overlay">
                      <i className="fas fa-check-circle"></i>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="buttons">
              <button 
                className="btn btn-next" 
                onClick={handleNext}
                disabled={answers.activities.length === 0}
              >
                Next <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        )}
        
        {/* Step 2 - Continents (now last step before results) */}
        {currentStep === 2 && (
          <div className="step-active">
            <h2>{quizData.questions[1].text}</h2>
            <p className="subtext">Select all that apply</p>
            <div className="options-grid">
              {quizData.questions[1].choices.map((choice) => (
                <div 
                  key={choice.id}
                  className={`option-card ${isContinentSelected(choice.text) ? 'selected' : ''} ${getCssClassName(choice.text)}`}
                  onClick={() => handleContinentSelect(choice.text)}
                >
                   <div 
                    className="card-image"
                    style={{ 
                      backgroundImage: `url(${process.env.PUBLIC_URL}/images/${choice.text.replace(/\s+/g, '_')}.jpg)` 
                    }}
                  ></div>
                  <div className="card-label">{choice.text}</div>
                  {isContinentSelected(choice.text) && (
                    <div className="card-overlay">
                      <i className="fas fa-check-circle"></i>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="buttons">
              <button className="btn btn-prev" onClick={handlePrev}>
                <i className="fas fa-arrow-left"></i> Previous
              </button>
              <button 
                className="btn btn-next" 
                onClick={handleNext}
                disabled={loading || answers.continents.length === 0}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Finding Recommendations...
                  </>
                ) : (
                  <>
                    Find My Destination <i className="fas fa-search-location"></i>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Results Page (now step 3) */}
        {currentStep === 3 && (
          <div className="step-active">
            <div className="result-container">
              <h2>Recommended Destinations</h2>
              <p>Based on your preferences, we recommend these destinations:</p>
              
              {submissionStatus && !submissionStatus.success && (
                <div className="submission-status error">
                  {submissionStatus.message}
                </div>
              )}
              
              {recommendations && recommendations.length > 0 ? (
                <div className="countries-grid">
                  {recommendations.flatMap(continent => 
                    continent.safety_levels.flatMap(safety => 
                      safety.locations.map((location, index) => (
                        <div 
                          key={`${location.country}-${index}`} 
                          className="country-card"
                          onClick={() => handleCountrySelect(location)}
                        >
                          <div 
                            className="card-image"
                            style={{ 
                              backgroundImage: `url(${process.env.PUBLIC_URL}/images/countries/${location.country.replace(/\s+/g, '_')}.jpg)`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center'
                            }}
                          >
                            {!location.country && (
                              <div className="image-placeholder">
                                {location.country}
                              </div>
                            )}
                          </div>
                          
                          <div className="card-content">
                            <h3>{location.country}</h3>
                            <p><strong>Safety Level:</strong> {safety.safety_level}</p>
                            <p><strong>Language:</strong> {location.language}</p>
                            <p className="continent">{continent.continent}</p>
                           
                            <button 
                              className="explore-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCountrySelect(location);
                              }}
                            >
                              Explore {location.country}
                            </button>
                          </div>
                        </div>
                      ))
                    )
                  )}
                </div>
              ) : (
                <div className="no-results">
                  <p>No destinations found matching your criteria.</p>
                </div>
              )}
              
              <button 
                className="btn-restart" 
                onClick={() => {
                  setCurrentStep(1);
                  setAnswers({
                    activities: [],
                    continents: []
                  });
                  setRecommendations(null);
                  setSubmissionStatus(null);
                }}
              >
                <i className="fas fa-sync-alt"></i> Start Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;