from flask import Flask, request, jsonify
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.common.action_chains import ActionChains
from selenium.common.exceptions import TimeoutException, NoSuchElementException
import time
from selenium.webdriver.chrome.options import Options
import random
import threading
from concurrent.futures import ThreadPoolExecutor, as_completed
import os
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "OPTIONS", "PUT", "PATCH", "DELETE"],
        "allow_headers": ["*"]
    }
})
# Create a thread-safe driver initialization
def init_driver():
    chrome_options = Options()
    chrome_options.add_argument('--disable-gpu')
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    # chrome_options.add_argument('--headless')  # Add headless for better performance
    driver = webdriver.Chrome(options=chrome_options)
    driver.get("https://www.cheapoair.com/")
    return driver

def set_city(city_name, key_, driver):
    try:
        input_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, key_))
        )
        input_field.click()
        input_field.clear()

        time.sleep(0.5)
        for char in city_name:
            time.sleep(0.2)
            input_field.send_keys(char)
        time.sleep(2)
        input_field.send_keys(Keys.ARROW_DOWN, Keys.ENTER)
        print(f"Successfully set city to: {city_name}")
        return True
    except Exception as e:
        print(f"Error setting city: {str(e)}")
        return False

def select_and_verify_date_return(driver, input_id, date_label):
    wait = WebDriverWait(driver, 10)
    time.sleep(0.2)
    date_input = wait.until(EC.presence_of_element_located((By.ID, input_id)))
    driver.execute_script("arguments[0].scrollIntoView({behavior: 'smooth'});", date_input)
    date_input.click()
    wait.until(EC.visibility_of_element_located((By.CLASS_NAME, "calendar")))
    date_element = wait.until(EC.element_to_be_clickable(
        (By.XPATH, f"//span[@aria-label='{date_label}']"))
    )
    time.sleep(0.2)
    date_element.click()
    print(f"✅ Successfully selected and verified date: {date_label}")
    return date_element

def set_travelers(driver, adults=1, seniors=0, children=0):
    wait = WebDriverWait(driver, 15)
    try:
        traveler_btn = wait.until(
            EC.element_to_be_clickable((By.ID, "travellerButtonFlights"))
        )
        time.sleep(0.2)
        ActionChains(driver).move_to_element(traveler_btn).pause(0.5).click().perform()
        wait.until(EC.visibility_of_element_located((By.ID, "travellerDialogBox")))
        time.sleep(0.5)

        current_adults = int(driver.find_element(By.ID, "lbladults").text)
        for _ in range(adults - current_adults):
            driver.find_element(By.ID, "addADULTS").click()
            time.sleep(random.uniform(0.2, 0.4))

        current_seniors = int(driver.find_element(By.ID, "lblseniors").text)
        for _ in range(seniors - current_seniors):
            driver.find_element(By.ID, "addSENIORS").click()
            time.sleep(random.uniform(0.2, 0.4))

        current_children = int(driver.find_element(By.ID, "lblchild").text)
        for _ in range(children - current_children):
            driver.find_element(By.ID, "addCHILD").click()
            time.sleep(random.uniform(0.2, 0.4))

        driver.find_element(By.ID, "closeFlightDialog").click()
        print(f"✅ Travelers set: {adults} adults, {seniors} seniors, {children} children")
        return True
    except Exception as e:
        print(f"❌ Failed to set travelers: {str(e)}")
        return False

def click_search_flights(driver):
    """
    Clicks the 'Search Flights' button
    Args:
        driver: Selenium WebDriver instance
    """
    wait = WebDriverWait(driver, 15)
    try:
        print("🛫 Clicking 'Search Flights' button...")
        search_btn = wait.until(EC.element_to_be_clickable((By.ID, "searchNow")))
        driver.execute_script("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", search_btn)
        driver.execute_script("arguments[0].click();", search_btn)
        print("✅ Successfully clicked 'Search Flights' button")

        WebDriverWait(driver, 20).until(EC.number_of_windows_to_be(2))
        original_window = driver.current_window_handle
        for window_handle in driver.window_handles:
            if window_handle != original_window:
                driver.switch_to.window(window_handle)
                break
        WebDriverWait(driver, 20).until(EC.url_contains("cheapoair"))
        new_url = driver.current_url
        print(f"✅ Successfully clicked 'Search Flights' button. New URL: {new_url}")
        return True
    except Exception as e:
        print(f"❌ Failed to click search button: {str(e)}")
        return False

def scrape_flights(driver):
    wait = WebDriverWait(driver, 15)
    try:
        for attempt in range(3):
            try:
                print(f"Page loaded (attempt {attempt+1}). Waiting for content...")
                WebDriverWait(driver, 30).until(
                    EC.presence_of_element_located((By.TAG_NAME, 'body'))
                )
                body_text = driver.find_element(By.TAG_NAME, "body").text
                if "enable JavaScript" in body_text or "CAPTCHA" in body_text:
                    print("Encountered JavaScript/CAPTCHA wall. Retrying...")
                    time.sleep(5)
                    continue
                print("Valid content detected")
                break
            except TimeoutException:
                print(f"Timeout waiting for page load (attempt {attempt+1})")
                if attempt == 2:
                    print("Failed to load page after 3 attempts")
                    return []
        time.sleep(10)
        time.sleep(random.uniform(3, 5))

        try:
            flight_cards = WebDriverWait(driver, 20).until(
                EC.presence_of_all_elements_located((By.CSS_SELECTOR, "article[class*='contract']"))
            )
            print(f"Found {len(flight_cards)} flight options")
        except TimeoutException:
            print("No flight cards found. Checking alternative selectors...")
            flight_cards = driver.find_elements(By.XPATH, "//div[contains(@class, 'flight-option') or contains(@class, 'trip-card')]")
            print(f"Alternative selector found {len(flight_cards)} options")

        flights_data = []
        for index, card in enumerate(flight_cards):
            try:
                driver.execute_script("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", card)
                time.sleep(random.uniform(0.5, 1.2))
                try:
                    price = card.find_element(By.CSS_SELECTOR, ".fare-details__fare .currency").get_attribute("title")
                except NoSuchElementException:
                    price = card.find_element(By.XPATH, ".//span[contains(@class, 'price')]").text
                try:
                    airline = card.find_element(By.CSS_SELECTOR, ".trip__airline--name").text
                except NoSuchElementException:
                    airline = "Unknown"
                try:
                    departure_time = card.find_element(By.CSS_SELECTOR, ".timeline--list__time:first-child time").text
                    departure_airport = card.find_element(By.CSS_SELECTOR, ".timeline--list__time:first-child .is--airport-name").text
                except NoSuchElementException:
                    departure_time = departure_airport = "N/A"
                try:
                    arrival_time = card.find_element(By.CSS_SELECTOR, ".timeline--list__time:nth-child(3) time").text
                    arrival_airport = card.find_element(By.CSS_SELECTOR, ".timeline--list__time:nth-child(3) .is--airport-name").text
                except NoSuchElementException:
                    arrival_time = arrival_airport = "N/A"
                try:
                    duration = card.find_element(By.CSS_SELECTOR, ".stop__trip-duration").text
                    stops = card.find_element(By.CSS_SELECTOR, ".is--display-time .stop__number").text
                except NoSuchElementException:
                    duration = stops = "N/A"
                flight_data = {
                    "price": price,
                    "airline": airline,
                    "departure_time": departure_time,
                    "departure_airport": departure_airport,
                    "arrival_time": arrival_time,
                    "arrival_airport": arrival_airport,
                    "duration": duration,
                    "stops": stops
                }
                flights_data.append(flight_data)
                print(f"Scraped flight {index+1}: {airline} - {price}")
            except Exception as e:
                print(f"Error processing flight card {index}: {str(e)}")
                continue
        print(flights_data)
        return flights_data
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        return []
    finally:
        driver.quit()

# Thread function for processing a single search
def process_search(search_params):
    origin = search_params.get("origin")
    destination = search_params.get("destination")
    depart_date = search_params.get("depart_date")
    return_date = search_params.get("return_date")
    adults = search_params.get("adults", 1)
    seniors = search_params.get("seniors", 0)
    children = search_params.get("children", 0)
    
    driver = init_driver()
    try:
        set_city(origin, "fs_originCity_0", driver)
        set_city(destination, "fs_destCity_0", driver)
        select_and_verify_date_return(driver, "fs_departDate_0", depart_date)
        select_and_verify_date_return(driver, "fs_returnDate_0", return_date)
        set_travelers(driver, adults, seniors, children)
        click_search_flights(driver)
        flights = scrape_flights(driver)
        return {"search_params": search_params, "flights": flights}
    except Exception as e:
        return {"search_params": search_params, "error": str(e)}
    finally:
        driver.quit()

@app.route("/search_flights", methods=["POST"])
def search_flights():
    data = request.json
    
    # Check if we have multiple searches or a single search
    if isinstance(data, list):
        # Multiple searches - process in parallel
        with ThreadPoolExecutor(max_workers=min(len(data), 5)) as executor:  # Limit to 5 concurrent threads
            futures = [executor.submit(process_search, search_params) for search_params in data]
            results = []
            for future in as_completed(futures):
                try:
                    results.append(future.result())
                except Exception as e:
                    results.append({"error": str(e)})
        return jsonify(results)
    else:
        # Single search - process normally
        result = process_search(data)
        return jsonify(result)

def start_app():
    app.run(debug=True, port=5002)
if __name__ == '__main__':
    app.start_app(debug=True)
