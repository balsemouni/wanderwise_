from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
import csv
import time
import pandas as pd
# Configure Chrome options
chrome_options = Options()
chrome_options.add_argument("--disable-gpu")
chrome_options.add_argument("--disable-dev-shm-usage")
chrome_options.add_argument("--no-sandbox")
chrome_options.add_argument("--disable-infobars")
chrome_options.add_argument("--disable-extensions")
chrome_options.add_argument("--disable-notifications")
chrome_options.add_experimental_option('excludeSwitches', ['enable-logging'])
chrome_options.add_argument("--disable-features=NetworkService")
chrome_options.add_argument("--dns-prefetch-disable")
chrome_options.add_argument("--start-maximized")  # Maximize window for better element visibility

driver = webdriver.Chrome(options=chrome_options)
driver.get("https://www.getyourguide.com/")
df=pd.read_csv('countries_with_continents.csv')
# List of values to input sequentially
input_values = list(zip(df['Country'], df['Continent']))

# Prepare CSV file
with open('activities.csv', 'w', newline='', encoding='utf-8') as csvfile:
    csv_writer = csv.writer(csvfile)
    # Write header with additional data points
    csv_writer.writerow(['Country', 'Activity Title', 'Rating', 'Reviews', 'Duration','Continent'])
    
    for country, continent in input_values:
        try:
            # Wait for search box and interact
            input_field = WebDriverWait(driver, 15).until(
                EC.element_to_be_clickable((By.CSS_SELECTOR, "input.search-box-field"))
            )
            
            # Clear and input new value
            input_field.clear()
            input_field.send_keys(country)
            
            # Find and click the search button
            search_button = WebDriverWait(driver, 15).until(
                EC.element_to_be_clickable((By.CSS_SELECTOR, "button.search-bar__submit-btn"))
            )
            search_button.click()
            
            # Wait for results to load
            WebDriverWait(driver, 15).until(
                EC.presence_of_element_located((By.CSS_SELECTOR, ".grid-wrapper.container"))
            )
            
            # Add scrolling to load all content
            driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
            time.sleep(1)  # Allow time for content to load after scroll
            
            # Scrape activity cards
            activities = driver.find_elements(By.CSS_SELECTOR, ".activity-card-block")
            
            # Process each activity card
            for activity in activities:
                try:
                    
                    # Extract title
                    title_element = activity.find_element(By.CSS_SELECTOR, "h3.vertical-activity-card__title")
                    title = title_element.text.strip()
                    
                    # Extract price
                   
                    
                    # Extract rating and reviews
                    rating = "N/A"
                    reviews = "N/A"
                    try:
                        rating_element = activity.find_element(By.CSS_SELECTOR, ".c-activity-rating__rating")
                        rating = rating_element.text.strip()
                        reviews_element = activity.find_element(By.CSS_SELECTOR, ".c-activity-rating__label")
                        reviews = reviews_element.text.strip().replace('(', '').replace(')', '')
                    except:
                        pass  # Rating not available for all activities
                    
                    # Extract duration
                    duration = "N/A"
                    try:
                        duration_element = activity.find_element(By.CSS_SELECTOR, ".activity-attributes__attribute")
                        duration = duration_element.text.split('•')[0].strip()
                    except:
                        pass
                    
                    # Extract link
                    link = activity.find_element(By.CSS_SELECTOR, "a.vertical-activity-card__container").get_attribute("href")
                    
                    # Write to CSV
                    csv_writer.writerow([country, title,  duration, continent])
                    print(f"Saved: {country} - {title}")
                    
                except Exception as e:
                    print(f"Error processing activity: {str(e)}")
                    continue
            
            # Return to homepage for next search
            driver.get("https://www.getyourguide.com/")
            time.sleep(2)  # Brief pause to ensure page loads
            
        except Exception as e:
            print(f"Error occurred for {value}: {str(e)}")
            # Refresh page on error
            driver.get("https://www.getyourguide.com/")
            time.sleep(2)
            continue

driver.quit()
print("Scraping completed. Data saved to activities.csv")