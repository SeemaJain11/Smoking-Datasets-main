from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
import os
import cloudinary
import cloudinary.uploader
import cloudinary.api
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
import io
import json
import tempfile
from storage_manager import get_storage_manager

app = Flask(__name__)
CORS(app)  # Enable CORS for React app

# Load the trained model
MODEL_PATH = 'models/smoking_model.pkl'
model = None

# Configure Cloudinary
cloudinary.config(
    cloud_name = os.getenv('CLOUDINARY_CLOUD_NAME', 'your_cloud_name'),
    api_key = os.getenv('CLOUDINARY_API_KEY', 'your_api_key'),
    api_secret = os.getenv('CLOUDINARY_API_SECRET', 'your_api_secret')
)

# Initialize Storage Manager (Firebase + JSON fallback)
storage = get_storage_manager()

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
        success_message = "You have a good chance of quitting smoking. With the right strategies and commitment, you can successfully quit."
    elif quit_probability >= 40:
        success_message = "You have a moderate chance of quitting smoking. Focus on the high-priority recommendations."
    else:
        success_message = "Quitting will be challenging, but achievable with proper support and commitment."
    
    # Build personalized recommendations
    recommended_strategies = []
    
    if stress_level >= 7:
        recommended_strategies.append("Your high stress levels may make quitting more difficult. Consider stress-management techniques.")
    
    if age < 30:
        recommended_strategies.append("As a younger smoker, focus on immediate benefits like improved fitness and saving money.")
    elif age >= 50:
        recommended_strategies.append("Focus on significant health improvements including reduced risk of heart disease.")
    
    if previous_attempts >= 2:
        recommended_strategies.append("Analyze what triggered relapse in previous attempts and develop specific strategies.")
    
    if support_system < 4:
        recommended_strategies.append("Build a stronger support network by joining a quit-smoking group.")
    
    if nicotine_dependence >= 7:
        recommended_strategies.append("Consider using prescription medications like Varenicline or Bupropion.")
    
    if physical_activity < 4:
        recommended_strategies.append("Increase physical activity gradually. Exercise helps manage cravings.")
    
    if not recommended_strategies:
        recommended_strategies.append("You have a good foundation for quitting. Stay committed to your quit plan.")
    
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
Estimated probability: {quit_probability:.1f}%

{success_message}

=== PERSONALIZED RECOMMENDATIONS ===
{'\\n'.join(f'{i+1}. {rec}' for i, rec in enumerate(recommended_strategies))}

=== 7-DAY QUIT PLAN ===
Day 1-2: Preparation
• Set your quit date
• Remove all cigarettes and smoking materials
• Tell friends and family about your plan

Day 3-4: Quit Day and Early Coping
• Use nicotine replacement if prescribed
• Practice stress management techniques
• Stay busy with activities

Day 5-7: Building Momentum
• Track your success and savings
• Avoid triggers
• Reward yourself for making it through the first week

=== RESOURCES ===
• National Quitline: 1-800-QUIT-NOW
• SmokeFree.gov: https://smokefree.gov
• American Lung Association: https://www.lung.org/quit-smoking

Remember: Quitting smoking is one of the most important things you can do for your health.
"""
    
    return plan

def generate_pdf_report(report_text, user_data):
    """Generate a PDF from the report text"""
    buffer = io.BytesIO()
    
    # Create PDF document
    doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
    story = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        textColor=colors.HexColor('#1e40af'),
        spaceAfter=20,
        alignment=TA_CENTER
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#1e40af'),
        spaceAfter=10,
        spaceBefore=15
    )
    
    body_style = ParagraphStyle(
        'CustomBody',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=10,
        alignment=TA_LEFT
    )
    
    # Parse the report text and add to PDF
    lines = report_text.split('\n')
    
    for line in lines:
        line = line.strip()
        if not line:
            story.append(Spacer(1, 0.1*inch))
            continue
        
        if line.startswith('==='):
            # Section headers
            continue
        elif 'SMOKING CESSATION PLAN' in line:
            story.append(Paragraph(line, title_style))
        elif line.startswith('==='):
            header_text = line.replace('=', '').strip()
            if header_text:
                story.append(Paragraph(header_text, heading_style))
        elif ':' in line and len(line) < 50:
            # Key-value pairs
            story.append(Paragraph(line, body_style))
        else:
            # Regular text
            story.append(Paragraph(line.replace('•', '&bull;'), body_style))
    
    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer

def upload_to_cloudinary(file_buffer, filename, resource_type='raw'):
    """Upload file to Cloudinary"""
    try:
        result = cloudinary.uploader.upload(
            file_buffer,
            public_id=f"reports/{filename}",
            resource_type=resource_type,
            folder="smoking_reports"
        )
        return result['secure_url']
    except Exception as e:
        print(f"Cloudinary upload error: {e}")
        return None

# ========================================
# CONTACT US ENDPOINTS
# ========================================

@app.route('/api/contact', methods=['POST'])
def submit_contact():
    """Submit a contact form"""
    try:
        data = request.json
        
        contact_data = {
            'name': data.get('name'),
            'email': data.get('email'),
            'subject': data.get('subject'),
            'message': data.get('message'),
            'timestamp': datetime.now().isoformat(),
            'status': 'unread'
        }
        
        # Store using storage manager (Firebase primary, JSON fallback)
        contact_id = storage.save_contact(contact_data)
        
        return jsonify({
            'success': True,
            'message': 'Contact form submitted successfully',
            'contact_id': contact_id
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/contacts', methods=['GET'])
def get_contacts():
    """Get all contact form submissions (Admin only)"""
    try:
        # Check admin authentication (simplified for now)
        admin_key = request.headers.get('X-Admin-Key')
        if admin_key != os.getenv('ADMIN_KEY', 'admin123'):
            return jsonify({'error': 'Unauthorized'}), 401
        
        # Get contacts using storage manager
        contacts_list = storage.get_contacts()
        
        return jsonify({
            'success': True,
            'contacts': contacts_list
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========================================
# REPORT GENERATION ENDPOINTS
# ========================================

def generate_fallback_report(data):
    """Generate a rule-based report when ML model is unavailable"""
    age = int(data.get('age', 25))
    cigarettes_per_day = int(data.get('cigarettes_per_day', 10))
    years_smoking = int(data.get('years_smoking', 5))
    stress_level = int(data.get('stress_level', 5))
    support_system = int(data.get('support_system', 3))
    
    # Simple rule-based probability estimation
    risk_score = 0
    
    # Cigarettes per day impact
    if cigarettes_per_day > 15: risk_score += 30
    elif cigarettes_per_day > 10: risk_score += 20
    else: risk_score += 10
    
    # Years smoking impact
    if years_smoking > 10: risk_score += 25
    elif years_smoking > 5: risk_score += 15
    else: risk_score += 5
    
    # Age factor (younger = better chance)
    if age < 30: risk_score -= 10
    elif age > 50: risk_score += 10
    
    # Stress impact
    if stress_level >= 7: risk_score += 15
    
    # Support system benefit
    if support_system >= 7: risk_score -= 15
    elif support_system >= 4: risk_score -= 5
    
    # Invert for quit probability (higher risk = lower quit probability)
    quit_probability = max(10, min(90, 100 - risk_score))
    
    return quit_probability

@app.route('/api/predict', methods=['POST'])
def predict():
    """Generate smoking cessation report and save to cloud"""
    try:
        data = request.json
        user_id = data.get('user_id', 'anonymous')
        
        # Initialize generation tracking
        generated_by = 'model'
        fallback_reason = None
        
        # Get numeric values
        age = int(data.get('age', 25))
        smoking_duration = int(data.get('years_smoking', 5))
        cigarettes_per_day = int(data.get('cigarettes_per_day', 10))
        craving_level_num = int(data.get('craving_level', 5))
        nicotine_dependence = int(data.get('nicotine_dependence', 5))
        
        # Check if model is available
        if model is None:
            print("⚠️ ML model not available, using fallback rule-based generation")
            generated_by = 'fallback'
            fallback_reason = 'model_not_loaded'
            quit_probability = generate_fallback_report(data)
            prediction_proba = [1 - quit_probability/100, quit_probability/100]
        else:
            try:
                # Map craving level
                craving_level_cat = 'High' if craving_level_num >= 7 else 'Medium' if craving_level_num >= 4 else 'Low'
                craving_level_map = {'Low': 1, 'Medium': 2, 'High': 3}
                
                # Prepare ML model input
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
                
                # Feature Engineering
                df['Smoking Percentage'] = (df['Smoking Duration'] * df['Cigarettes per day']) / df['Age']
                df['Craving-Nicotine Interaction'] = df['Nicotine Dependence Score'] * df['Craving Level'].map(craving_level_map)
                
                # Get prediction
                prediction_proba = model.predict_proba(df)[0]
                quit_probability = float(prediction_proba[1] * 100)
                print(f"✅ ML model prediction: {quit_probability:.1f}%")
            except Exception as model_error:
                print(f"⚠️ ML model prediction failed: {model_error}, using fallback")
                generated_by = 'fallback'
                fallback_reason = f'model_prediction_error: {str(model_error)}'
                quit_probability = generate_fallback_report(data)
                prediction_proba = [1 - quit_probability/100, quit_probability/100]
        
        # Generate report text
        report = generate_cessation_plan(data, prediction_proba)
        
        # Generate PDF
        pdf_buffer = generate_pdf_report(report, data)
        
        # Upload to Cloudinary
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"report_{user_id}_{timestamp}"
        
        cloudinary_url = upload_to_cloudinary(pdf_buffer.getvalue(), filename, 'raw')
        
        # Save report metadata to database with tracking fields
        report_data = {
            'user_id': user_id,
            'quit_probability': quit_probability,
            'report_text': report,
            'cloudinary_url': cloudinary_url,
            'timestamp': datetime.now().isoformat(),
            'user_data': data,
            'generated_by': generated_by,  # NEW: Track generation method
            'fallback_reason': fallback_reason  # NEW: Track why fallback was used
        }
        
        # Log generation path for analytics
        if generated_by == 'model':
            print(f"📊 Report generated using ML model | User: {user_id} | Probability: {quit_probability:.1f}%")
        else:
            print(f"⚠️ Report generated using FALLBACK | User: {user_id} | Reason: {fallback_reason} | Probability: {quit_probability:.1f}%")
        
        # Save report using storage manager
        report_id = storage.save_report(report_data)
        
        return jsonify({
            'success': True,
            'quit_probability': quit_probability,
            'report': report,
            'report_id': report_id,
            'cloudinary_url': cloudinary_url,
            'generated_by': generated_by,  # NEW: Return generation method
            'fallback_reason': fallback_reason  # NEW: Return fallback reason if applicable
        })
        
    except Exception as e:
        print(f"❌ Error in predict: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========================================
# REPORT HISTORY ENDPOINTS
# ========================================

@app.route('/api/reports/user/<user_id>', methods=['GET'])
def get_user_reports(user_id):
    """Get all reports for a specific user"""
    try:
        # Get user reports using storage manager
        user_reports = storage.get_user_reports(user_id)
        
        # Sort by timestamp (newest first)
        user_reports.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
        
        return jsonify({
            'success': True,
            'reports': user_reports
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/reports', methods=['GET'])
def get_all_reports():
    """Get all reports (Admin only)"""
    try:
        admin_key = request.headers.get('X-Admin-Key')
        if admin_key != os.getenv('ADMIN_KEY', 'admin123'):
            return jsonify({'error': 'Unauthorized'}), 401
        
        # Get all reports using storage manager
        reports_list = storage.get_all_reports()
        
        reports_list.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
        
        return jsonify({
            'success': True,
            'reports': reports_list
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/reports/<report_id>', methods=['DELETE'])
def delete_report(report_id):
    """Delete a report (Admin only)"""
    try:
        admin_key = request.headers.get('X-Admin-Key')
        if admin_key != os.getenv('ADMIN_KEY', 'admin123'):
            return jsonify({'error': 'Unauthorized'}), 401
        
        # Delete report using storage manager
        storage.delete_report(report_id)
        
        return jsonify({
            'success': True,
            'message': 'Report deleted successfully'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========================================
# DAILY QUOTES ENDPOINTS
# ========================================

def get_quote_storage():
    """Get quotes from storage manager"""
    return storage.get_all_quotes()

def initialize_default_quotes():
    """Initialize database with default motivational quotes"""
    default_quotes = [
        {
            "quote_text": "Every day is a new opportunity to quit smoking and embrace a healthier life.",
            "author": "Unknown",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "The best time to quit smoking was yesterday. The second best time is now.",
            "author": "Anonymous",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "Quitting smoking is easy. I've done it a thousand times.",
            "author": "Mark Twain",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "Your health is an investment, not an expense. Quit smoking today.",
            "author": "Unknown",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "You don't have to be great to start, but you have to start to be great at quitting.",
            "author": "Zig Ziglar",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "Smoking is a habit that drains your money and kills you slowly, one puff at a time.",
            "author": "Unknown",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "The difference between try and triumph is just a little umph!",
            "author": "Marvin Phillips",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "Believe you can and you're halfway there. You can quit smoking!",
            "author": "Theodore Roosevelt",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "Success is not final, failure is not fatal. It's the courage to quit that counts.",
            "author": "Winston Churchill",
            "created_at": datetime.now().isoformat()
        },
        {
            "quote_text": "Your life is worth more than a cigarette. Choose health, choose life.",
            "author": "Unknown",
            "created_at": datetime.now().isoformat()
        }
    ]
    
    existing_quotes = get_quote_storage()
    if not existing_quotes:
        # Use storage manager to save default quotes
        for quote in default_quotes:
            storage.save_quote(quote)

@app.route('/api/quote/daily', methods=['GET'])
def get_daily_quote():
    """Get the daily motivational quote"""
    try:
        quotes = get_quote_storage()
        
        if not quotes:
            initialize_default_quotes()
            quotes = get_quote_storage()
        
        if not quotes:
            return jsonify({
                'success': False,
                'error': 'No quotes available'
            }), 404
        
        # Select quote based on day of year (changes daily)
        from datetime import date
        day_of_year = date.today().timetuple().tm_yday
        quote_index = day_of_year % len(quotes)
        daily_quote = quotes[quote_index]
        
        return jsonify({
            'success': True,
            'quote': daily_quote
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/quote/refresh', methods=['POST'])
def refresh_quote():
    """Manually get a random quote"""
    try:
        quotes = get_quote_storage()
        
        if not quotes:
            return jsonify({
                'success': False,
                'error': 'No quotes available'
            }), 404
        
        import random
        random_quote = random.choice(quotes)
        
        return jsonify({
            'success': True,
            'quote': random_quote
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/quotes', methods=['GET'])
def get_all_quotes():
    """Get all quotes (Admin only)"""
    try:
        admin_key = request.headers.get('X-Admin-Key')
        if admin_key != os.getenv('ADMIN_KEY', 'admin123'):
            return jsonify({'error': 'Unauthorized'}), 401
        
        quotes = get_quote_storage()
        
        return jsonify({
            'success': True,
            'quotes': quotes
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/quotes', methods=['POST'])
def add_quote():
    """Add a new quote (Admin only)"""
    try:
        admin_key = request.headers.get('X-Admin-Key')
        if admin_key != os.getenv('ADMIN_KEY', 'admin123'):
            return jsonify({'error': 'Unauthorized'}), 401
        
        data = request.json
        
        new_quote = {
            'quote_text': data.get('quote_text'),
            'author': data.get('author', 'Unknown'),
            'created_at': datetime.now().isoformat()
        }
        
        # Save quote using storage manager
        quote_id = storage.save_quote(new_quote)
        
        return jsonify({
            'success': True,
            'message': 'Quote added successfully',
            'quote_id': quote_id
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/quotes/<quote_id>', methods=['PUT'])
def update_quote(quote_id):
    """Update an existing quote (Admin only)"""
    try:
        admin_key = request.headers.get('X-Admin-Key')
        if admin_key != os.getenv('ADMIN_KEY', 'admin123'):
            return jsonify({'error': 'Unauthorized'}), 401
        
        data = request.json
        
        # Update quote using storage manager
        update_data = {
            'quote_text': data.get('quote_text'),
            'author': data.get('author', 'Unknown')
        }
        storage.update_quote(quote_id, update_data)
        
        return jsonify({
            'success': True,
            'message': 'Quote updated successfully'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/quotes/<quote_id>', methods=['DELETE'])
def delete_quote(quote_id):
    """Delete a quote (Admin only)"""
    try:
        admin_key = request.headers.get('X-Admin-Key')
        if admin_key != os.getenv('ADMIN_KEY', 'admin123'):
            return jsonify({'error': 'Unauthorized'}), 401
        
        # Delete quote using storage manager
        storage.delete_quote(quote_id)
        
        return jsonify({
            'success': True,
            'message': 'Quote deleted successfully'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========================================
# ADMIN STATS ENDPOINT
# ========================================

@app.route('/api/admin/stats', methods=['GET'])
def get_admin_stats():
    """Get statistics for admin dashboard"""
    try:
        admin_key = request.headers.get('X-Admin-Key')
        if admin_key != os.getenv('ADMIN_KEY', 'admin123'):
            return jsonify({'error': 'Unauthorized'}), 401
        
        # Get stats using storage manager
        all_reports = storage.get_all_reports()
        all_contacts = storage.get_contacts()
        
        reports_count = len(all_reports)
        contacts_count = len(all_contacts)
        
        return jsonify({
            'success': True,
            'stats': {
                'total_reports': reports_count,
                'total_contacts': contacts_count,
                'total_users': 0  # Can be implemented with user tracking
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'generation_method': 'model' if model is not None else 'fallback',
        'fallback_available': True  # Fallback is always available now
    })

@app.route('/api/storage/status', methods=['GET'])
def storage_status():
    """Get storage backend status"""
    return jsonify({
        'success': True,
        'storage': storage.get_storage_status()
    })

@app.route('/api/stats/generation', methods=['GET'])
def generation_stats():
    """Get statistics about report generation methods"""
    try:
        # Get reports using storage manager
        reports_list = storage.get_all_reports()
        
        # Calculate statistics
        total_reports = len(reports_list)
        model_generated = sum(1 for r in reports_list if r.get('generated_by') == 'model')
        fallback_generated = sum(1 for r in reports_list if r.get('generated_by') == 'fallback')
        unknown_method = total_reports - model_generated - fallback_generated
        
        # Count fallback reasons
        fallback_reasons = {}
        for r in reports_list:
            if r.get('generated_by') == 'fallback' and r.get('fallback_reason'):
                reason = r.get('fallback_reason')
                fallback_reasons[reason] = fallback_reasons.get(reason, 0) + 1
        
        return jsonify({
            'success': True,
            'stats': {
                'total_reports': total_reports,
                'model_generated': model_generated,
                'fallback_generated': fallback_generated,
                'unknown_method': unknown_method,
                'model_percentage': round(model_generated / total_reports * 100, 1) if total_reports > 0 else 0,
                'fallback_reasons': fallback_reasons
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    load_model()
    initialize_default_quotes()
    print("🚀 Enhanced Smoking Cessation API Server starting...")
    print("📊 Model status:", "✅ Loaded (will use ML predictions)" if model else "⚠️ Not loaded (will use rule-based fallback)")
    print("🔄 Fallback: Always available for resilience")
    print("☁️  Cloudinary:", "Configured" if cloudinary.config().cloud_name else "Not configured")
    print("💬 Daily Quotes: Initialized")
    print("🌐 Server running on http://localhost:5000")
    print("🔗 React app should run on http://localhost:5173")
    print("\n📝 Admin Key:", os.getenv('ADMIN_KEY', 'admin123'))
    print("📈 Generation Stats: http://localhost:5000/api/stats/generation")
    app.run(debug=True, port=5000)
