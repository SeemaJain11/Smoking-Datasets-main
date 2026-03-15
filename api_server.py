from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for React app

# Load the trained model
MODEL_PATH = 'models/smoking_model.pkl'
model = None

def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print(f"Model loaded from {MODEL_PATH}")
    else:
        print(f"Warning: Model file not found at {MODEL_PATH}")

def generate_cessation_plan(data, prediction_proba):
    """Generate a personalized smoking cessation plan"""
    quit_probability = prediction_proba[1] * 100
    
    location = data.get('location', 'India')
    gender = data.get('gender', 'Male')
    age = data.get('age', 25)
    smoking_duration = data.get('years_smoking', 5)
    cigarettes_per_day = data.get('cigarettes_per_day', 10)
    previous_attempts = data.get('previous_attempts', 1)
    craving_level = data.get('craving_level', 5)
    stress_level = data.get('stress_level', 5)
    physical_activity = data.get('physical_activity', 3)
    support_system = data.get('support_system', 3)
    nicotine_dependence = data.get('nicotine_dependence', 5)
    reason_for_starting = data.get('reason_for_starting', 'Social Influence')
    
    # Map numeric values to text descriptions
    stress_text = 'High' if stress_level >= 7 else 'Medium' if stress_level >= 4 else 'Low'
    physical_activity_text = 'Good' if physical_activity >= 7 else 'Moderate' if physical_activity >= 4 else 'Low'
    support_system_text = 'Strong' if support_system >= 7 else 'Family & Friends' if support_system >= 4 else 'Limited'
    
    # Determine success level description
    if quit_probability >= 60:
        success_message = "You have a good chance of quitting smoking. With the right strategies and commitment,\nyou can successfully quit. Focus especially on the high-priority recommendations."
    elif quit_probability >= 40:
        success_message = "You have a moderate chance of quitting smoking. With the right strategies and commitment,\nyou can significantly improve your odds. Focus especially on the high-priority recommendations."
    else:
        success_message = "Quitting will be challenging, but it is absolutely achievable with proper support and commitment.\nFocus on building your support system and addressing key risk factors."
    
    # Build personalized recommendations
    recommended_strategies = []
    
    # Strategy based on stress level
    if stress_level >= 7:
        recommended_strategies.append(
            "1. Your high stress levels may make quitting more difficult. Consider stress-management techniques such as meditation, exercise, or counseling.\n"
            "   Why: Stress is a common trigger for smoking and a major cause of relapse."
        )
    
    # Strategy based on age
    if age < 30:
        recommended_strategies.append(
            f"{len(recommended_strategies) + 1}. As a younger smoker, focus on the immediate benefits like improved fitness, better skin, and saving money to stay motivated.\n"
            "   Why: Younger smokers are often more motivated by immediate benefits than long-term health concerns."
        )
    elif age >= 50:
        recommended_strategies.append(
            f"{len(recommended_strategies) + 1}. At your age, focus on the significant health improvements you'll experience, including reduced risk of heart disease and improved lung function.\n"
            "   Why: Health benefits of quitting are substantial even for long-term smokers."
        )
    
    # Strategy based on previous attempts
    if previous_attempts >= 2:
        recommended_strategies.append(
            f"{len(recommended_strategies) + 1}. Analyze what triggered relapse in your previous quit attempts and develop specific strategies to address those situations.\n"
            "   Why: Each quit attempt provides valuable information for future success. Most successful quitters tried multiple times before succeeding."
        )
    
    # Strategy based on support system
    if support_system < 4:
        recommended_strategies.append(
            f"{len(recommended_strategies) + 1}. Build a stronger support network by joining a quit-smoking group or finding an accountability partner.\n"
            "   Why: Having social support significantly increases your chances of successfully quitting."
        )
    
    # Strategy based on nicotine dependence
    if nicotine_dependence >= 7:
        recommended_strategies.append(
            f"{len(recommended_strategies) + 1}. Given your high nicotine dependence, strongly consider using prescription medications like Varenicline or Bupropion in addition to NRT.\n"
            "   Why: Combination therapy is most effective for highly dependent smokers."
        )
    
    # Strategy based on physical activity
    if physical_activity < 4:
        recommended_strategies.append(
            f"{len(recommended_strategies) + 1}. Increase your physical activity gradually, starting with short walks. Exercise helps manage cravings and prevents weight gain.\n"
            "   Why: Physical activity releases endorphins that reduce cravings and improve mood during withdrawal."
        )
    
    # If no specific strategies, add generic one
    if not recommended_strategies:
        recommended_strategies.append(
            "1. You have a good foundation for quitting. Focus on maintaining your support systems and staying committed to your quit plan.\n"
            "   Why: Your current situation provides favorable conditions for successful cessation."
        )
    
    recommended_strategies_text = "\n\n".join(recommended_strategies)
    
    # General recommendations
    general_recommendations = """1. Set a quit date within the next two weeks and remove all smoking products from your environment.
   Why: Having a concrete plan with a specific date increases commitment to quitting.

2. Practice the 4Ds when cravings hit: Delay, Deep breathe, Drink water, Do something else.
   Why: Most cravings pass within 3-5 minutes if you can distract yourself.

3. Write down your top reasons for quitting and review them daily, especially when cravings hit.
   Why: Maintaining motivation is crucial for long-term success.

4. Plan rewards for reaching milestones (1 day, 1 week, 1 month smoke-free).
   Why: Positive reinforcement helps maintain motivation during the quit process."""
    
    plan = f"""====================================================
     COMPREHENSIVE SMOKING CESSATION PLAN
====================================================
Generated on: {datetime.now().strftime('%B %d, %Y')}

=== YOUR PROFILE ===
Age: {age}
Gender: {gender}
Smoking Duration: {smoking_duration} years
Cigarettes per day: {cigarettes_per_day}
Nicotine Dependence: {nicotine_dependence}/10
Previous Quit Attempts: {previous_attempts}
Stress Level: {stress_text}
Physical Activity: {physical_activity_text}
Support System: {support_system_text}

=== YOUR QUIT SUCCESS PROBABILITY ===
Estimated probability of successfully quitting: {quit_probability:.1f}%

{success_message}

=== YOUR PERSONALIZED RECOMMENDATIONS ===

--- RECOMMENDED STRATEGIES ---
{recommended_strategies_text}


--- GENERAL RECOMMENDATIONS ---
{general_recommendations}


=== YOUR 7-DAY QUIT PLAN ===
Day 1-2: Preparation
• Set your quit date
• Remove all cigarettes, lighters, and ashtrays from your environment
• Tell friends and family about your plan to quit

Day 3-4: Quit Day and Early Coping
• Use nicotine replacement if prescribed
• Practice the 4Ds when cravings hit
• Stay busy with activities you enjoy

Day 5-7: Building Momentum
• Track your success and savings
• Avoid triggers and high-risk situations
• Reward yourself for making it through the first week

=== COMPREHENSIVE RESOURCES ===
• National Quitline: 1-800-QUIT-NOW (1-800-784-8669)
• SmokeFree.gov: https://smokefree.gov
• American Lung Association: https://www.lung.org/quit-smoking
• CDC Tips From Former Smokers: https://www.cdc.gov/tobacco/campaign/tips/

=== HANDLING COMMON CHALLENGES ===
• Intense Cravings: Practice deep breathing, use the 4Ds, call a support person
• Social Situations: Have a plan before attending events where others may smoke
• Stress: Develop healthy alternatives like exercise, meditation, or hobbies
• Weight Gain Concerns: Focus on healthy eating and moderate physical activity
• Slips and Relapses: Don't give up - learn from the experience and try again

=== REMEMBER ===
Quitting smoking is one of the most important things you can do for your health.
The benefits begin within 20 minutes of your last cigarette and continue to grow.
Millions of people have successfully quit smoking, and you can too.
"""
    
    return plan

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        if model is None:
            return jsonify({
                'error': 'Model not loaded. Please train the model first by running: python interaction.py',
                'report': 'Model training required. Please run the ML training script.'
            }), 503
        
        data = request.json
        
        # Get numeric values
        age = int(data.get('age', 25))
        smoking_duration = int(data.get('years_smoking', 5))
        cigarettes_per_day = int(data.get('cigarettes_per_day', 10))
        craving_level_num = int(data.get('craving_level', 5))
        nicotine_dependence = int(data.get('nicotine_dependence', 5))
        
        # Map craving level to category
        craving_level_cat = 'High' if craving_level_num >= 7 else 'Medium' if craving_level_num >= 4 else 'Low'
        craving_level_map = {'Low': 1, 'Medium': 2, 'High': 3}
        
        # Prepare features for prediction
        # Create a DataFrame with the input data
        input_data = {
            'Location': data.get('location', 'Maharashtra'),
            'Gender': data.get('gender', 'Male'),
            'Smoking Behavior': 'Cigarette Use (Youth)',
            'Age': age,
            'Smoking Duration': smoking_duration,
            'Cigarettes per day': cigarettes_per_day,
            'Previous Quit Attempts': int(data.get('previous_attempts', 1)),
            'Craving Level': craving_level_cat,
            'Stress Level': 'High' if int(data.get('stress_level', 5)) >= 7 else 'Medium' if int(data.get('stress_level', 5)) >= 4 else 'Low',
            'Physical Activity': 'High' if int(data.get('physical_activity', 5)) >= 7 else 'Medium' if int(data.get('physical_activity', 5)) >= 4 else 'Low',
            'Support System': 'Family' if int(data.get('support_system', 5)) >= 5 else 'None',
            'Nicotine Dependence Score': nicotine_dependence,
            'Reason for Start Smoking': data.get('reason_for_starting', 'Curiosity')
        }
        
        df = pd.DataFrame([input_data])
        
        # Feature Engineering (must match training pipeline)
        df['Smoking Percentage'] = (df['Smoking Duration'] * df['Cigarettes per day']) / df['Age']
        df['Craving-Nicotine Interaction'] = df['Nicotine Dependence Score'] * df['Craving Level'].map(craving_level_map)
        
        # Get prediction probability
        prediction_proba = model.predict_proba(df)[0]
        
        # Generate personalized cessation plan
        report = generate_cessation_plan(data, prediction_proba)
        
        return jsonify({
            'success': True,
            'quit_probability': float(prediction_proba[1] * 100),
            'report': report
        })
        
    except Exception as e:
        return jsonify({
            'error': str(e),
            'report': f'Error generating report: {str(e)}'
        }), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None
    })

if __name__ == '__main__':
    load_model()
    print("🚀 Smoking Cessation API Server starting...")
    print("📊 Model status:", "Loaded" if model else "Not loaded - train model first!")
    print("🌐 Server running on http://localhost:5000")
    print("🔗 React app should run on http://localhost:5173")
    app.run(debug=True, port=5000)
