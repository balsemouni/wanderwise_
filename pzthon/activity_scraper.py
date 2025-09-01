from flask import Flask, jsonify, request
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
import time
from flask_cors import CORS
import threading
from concurrent.futures import ThreadPoolExecutor, as_completed

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "OPTIONS", "PUT", "PATCH", "DELETE"],
        "allow_headers": ["*"]
    }
})

# Configure Chrome options
def get_chrome_options():
    chrome_options = Options()
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
    chrome_options.add_argument("--disable-blink-features=AutomationControlled")
    chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
    chrome_options.add_experimental_option('useAutomationExtension', False)
    chrome_options.add_argument("--enable-unsafe-swiftshader")
    chrome_options.add_argument("--disable-extensions")
    chrome_options.add_argument("--dns-prefetch-disable")
    chrome_options.add_argument("--headless=new")
    chrome_options.add_argument("--start-maximized")
    return chrome_options

# Thread-local storage for WebDriver
thread_local = threading.local()

def get_driver():
    if not hasattr(thread_local, "driver"):
        thread_local.driver = webdriver.Chrome(options=get_chrome_options())
    return thread_local.driver

def close_driver():
    if hasattr(thread_local, "driver"):
        thread_local.driver.quit()
        del thread_local.driver

def perform_search(country):
    """Perform the search operation in a thread"""
    driver = get_driver()
    try:
        driver.get("https://www.getyourguide.com/san-francisco-l61/")
        input_field = WebDriverWait(driver, 15).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "input.search-box-field"))
        )
        input_field.clear()
        input_field.send_keys(country)
        
        search_button = WebDriverWait(driver, 15).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button.search-bar__submit-btn"))
        )
        search_button.click()
        
        WebDriverWait(driver, 15).until(
            EC.presence_of_element_located((By.CSS_SELECTOR, ".grid-wrapper.container"))
        )
        
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        time.sleep(1)
        
        return driver.find_elements(By.CSS_SELECTOR, ".activity-card-block")
    except Exception as e:
        print(f"Error in search for {country}: {str(e)}")
        raise

def process_activity(activity, country):
    """Process a single activity card"""
    try:
        activity_data = {
            "country": country,
            "title": "N/A",
            "rating": "N/A",
            "reviews": "N/A",
            "duration": "N/A",
            "price": "N/A",
            "image_url": "N/A"
        }
        
        title_element = activity.find_element(By.CSS_SELECTOR, "h3.vertical-activity-card__title")
        activity_data["title"] = title_element.text.strip()
        
        try:
            rating_element = activity.find_element(By.CSS_SELECTOR, ".c-activity-rating__rating")
            activity_data["rating"] = rating_element.text.strip()
            reviews_element = activity.find_element(By.CSS_SELECTOR, ".c-activity-rating__label")
            activity_data["reviews"] = reviews_element.text.strip().replace('(', '').replace(')', '')
        except:
            pass
        
        try:
            duration_element = activity.find_element(By.CSS_SELECTOR, ".activity-attributes__attribute")
            activity_data["duration"] = duration_element.text.split('•')[0].strip()
        except:
            pass
        
        try:
            price_element = activity.find_element(By.CSS_SELECTOR, "ins.activity-price__text span.activity-price__text-price")
            activity_data["price"] = price_element.text.strip()
        except:
            try:
                fallback_price_element = activity.find_element(By.CSS_SELECTOR, "span.c-text-atom--body-compact-strong.activity-price__text-price")
                activity_data["price"] = fallback_price_element.text.strip()
            except:
                pass
        
        try:
            image_element = activity.find_element(By.CSS_SELECTOR, "img.c-image__img")
            activity_data["image_url"] = image_element.get_attribute("src")
        except:
            pass
        
        return activity_data
        
    except Exception as e:
        print(f"Error processing activity: {str(e)}")
        return None

def scrape_country(country):
    """Full scraping workflow for a country"""
    try:
        activities = perform_search(country)
        results = []
        
        # Process activities in parallel
        with ThreadPoolExecutor(max_workers=5) as executor:
            futures = [executor.submit(process_activity, activity, country) for activity in activities]
            for future in as_completed(futures):
                result = future.result()
                if result:
                    results.append(result)
        
        return {
            "status": "success",
            "country": country,
            "activities": results
        }
    except Exception as e:
        return {
            "status": "error",
            "country": country,
            "message": str(e)
        }

@app.route('/scrape_activities', methods=['GET'])
def scrape_activities():
    country = request.args.get('country', default='France')
    
    try:
        result = scrape_country(country)
        if result["status"] == "success":
            return jsonify(result)
        else:
            return jsonify(result), 500
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

@app.teardown_appcontext
def teardown(exception):
    close_driver()

# def start_app():
#     app.run(debug=True, port=5001)

if __name__ == '__main__':
    app.run(debug=True, port=5001)
