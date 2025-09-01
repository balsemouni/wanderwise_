from flask import Flask, render_template, request, jsonify
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, OrdinalEncoder
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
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

# Ensure the 'content' directory exists
if not os.path.exists('content'):
    os.makedirs('content')

# Load data function
def load_data():
    # Load and preprocess data
    df = pd.read_csv('content/Activity class (1) (1).csv')
    df = df.drop(columns=['Unnamed: 0.1', 'Unnamed: 0', 'Country'])

    # Encode categorical variables
    for col in ['Safty_level', 'Activity_Class', 'Continent']:
        ordinal_encoder = OrdinalEncoder(categories=[df[col].unique()])
        df[col] = ordinal_encoder.fit_transform(df[[col]])

    # Load additional data
    df_ = pd.read_csv('content/Activity class (1) (1).csv')
    df_activity_classes = pd.read_csv("content/Activity_class.csv")
    df_languages = pd.read_csv('content/df_lang_des.csv')
    
    return df, df_, df_activity_classes, df_languages

# Process recommendations
def get_recommendations(selected_activities, selected_continents):
    df, df_, df_activity_classes, df_languages = load_data()
    
    # Filter data
    filtered = df[
        df['Activity_Class'].isin(selected_activities) &
        df['Continent'].isin(selected_continents) &
        (df['Safty_level'] >= 0) & (df['Safty_level'] <= 4)
    ].copy()

    if len(filtered) > 0:
        # If only one point, return it directly without clustering
        if len(filtered) == 1:
            matching_locations = df_[
                (df_['Latitude'] == filtered.iloc[0]['Latitude']) &
                (df_['Longitude'] == filtered.iloc[0]['Longitude']) &
                (df['Activity_Class'].isin(selected_activities))
            ]
        else:
            # Cluster analysis for multiple points
            X = filtered[['Latitude', 'Longitude']]
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X)
            
            # Determine optimal clusters using silhouette score (if enough points)
            if len(filtered) >= 2:
                silhouette_scores = []
                max_clusters = min(10, len(filtered)-1)
                k_values = range(2, max_clusters+1)
                
                for k in k_values:
                    kmeans = KMeans(n_clusters=k, random_state=42)
                    kmeans.fit(X_scaled)
                    score = silhouette_score(X_scaled, kmeans.labels_)
                    silhouette_scores.append(score)
                
                optimal_k = k_values[np.argmax(silhouette_scores)]
                
                # Final clustering
                final_kmeans = KMeans(n_clusters=optimal_k, random_state=42)
                final_kmeans.fit(X_scaled)
                filtered['Cluster'] = final_kmeans.labels_
            
            # Get matching locations with full details
            matching_locations = pd.DataFrame()
            for _, row in filtered.iterrows():
                matches = df_[
                    (df_['Latitude'] == row['Latitude']) &
                    (df_['Longitude'] == row['Longitude']) &
                    (df['Activity_Class'].isin(selected_activities))
                ]
                matching_locations = pd.concat([matching_locations, matches])
        
        matching_locations = matching_locations.drop_duplicates()
        
        # Merge with activity and language data
        merged_df = pd.merge(matching_locations, df_activity_classes, 
                            on=['Country', 'Activity_Class'], how='left')
        final_output = pd.merge(merged_df, 
                            df_languages[['Country', 'Language_1']].drop_duplicates(),
                            on='Country', how='left').fillna({'Language_1': 'Language data not available'})
        
        # Prepare safety level ordering
        safety_order = ['Low', 'Medium', 'High', 'Very High']
        final_output['Safty_level'] = pd.Categorical(final_output['Safty_level'], 
                                                    categories=safety_order, ordered=True)
        
        # Sort and organize final output
        final_output_sorted = final_output.sort_values(['Continent', 'Safty_level'])
        
        # Convert to dictionary for JSON response
        results = []
        for continent, continent_group in final_output_sorted.groupby('Continent'):
            continent_data = {
                'continent': str(continent),
                'safety_levels': []
            }
            
            for safety, safety_group in continent_group.groupby('Safty_level'):
                safety_data = {
                    'safety_level': str(safety),
                    'locations': []
                }
                
                # Group by unique combinations of country, coordinates, language, and activity class
                for location_key, _ in safety_group.groupby(
                    ['Country', 'Language_1', 'Activity_Class']):
                    
                    country,  language, activity_class = location_key
                    
                    location_data = {
                        'country': str(country),
                        
                        'language': str(language.split(',')[0]),
                        'activity_class': str(activity_class)
                        # Removed the 'activities' field since we don't want specific activity names
                    }
                    safety_data['locations'].append(location_data)
                
                continent_data['safety_levels'].append(safety_data)
            
            results.append(continent_data)
        
        return {
            'status': 'success',
            'results': results
        }
    else:
        return {
            'status': 'error',
            'message': 'No data points found for the current selections'
        }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/recommend', methods=['POST'])
def recommend():
    try:
        data = request.get_json()
        selected_activities = [int(x) for x in data.get('activities', [])]
        selected_continents = [int(x) for x in data.get('continents', [])]
        
        if not selected_activities or not selected_continents:
            return jsonify({
                'status': 'error',
                'message': 'Please select at least one activity and one continent'
            }), 400
        
        result = get_recommendations(selected_activities, selected_continents)
        return jsonify(result)
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500
def start_app():
    app.run(debug=True)  # or set debug=False in production

if __name__ == '__main__':
    app.start_app(debug=True)