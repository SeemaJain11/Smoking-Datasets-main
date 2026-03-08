from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import sys
import os
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import io
import json
import sqlite3
from dotenv import load_dotenv
import cloudinary
import cloudinary.uploader
import cloudinary.api

# Load environment variables
load_dotenv()

# Add jupyter_code to path to import the advisor
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'jupyter_code'))
from smoking1 import SmokingCessationAdvisor

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Initialize the advisor
advisor = SmokingCessationAdvisor()

# Configure Cloudinary
cloudinary.config(
    cloud_name=os.getenv('CLOUDINARY_CLOUD_NAME', 'demo'),
    api_key=os.getenv('CLOUDINARY_API_KEY', ''),
    api_secret=os.getenv('CLOUDINARY_API_SECRET', '')
)

# Initialize SQLite database
def init_db():
    conn = sqlite3.connect('reports.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS reports
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  user_email TEXT,
                  user_name TEXT,
                  report_data TEXT,
                  success_probability REAL,
                  pdf_url TEXT,
                  cloudinary_id TEXT,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS contacts
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  name TEXT,
                  email TEXT,
                  subject TEXT,
                  message TEXT,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  status TEXT DEFAULT 'unread')''')
    conn.commit()
    conn.close()

init_db()

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        # Map the frontend data to the expected format
        user_profile = {
            'Location': 'User Location',
            'Gender': data.get('gender', 'Male'),
            'Smoking Behavior': 'Cigarette Use (Youth)',
            'Age': int(data.get('age', 25)),
            'Smoking Duration': int(data.get('years_smoking', 5)),
            'Cigarettes per day': int(data.get('cigarettes_per_day', 10)),
            'Previous Quit Attempts': int(data.get('previous_attempts', 0)),
            'Craving Level': map_level(int(data.get('craving_level', 3))),
            'Stress Level': map_level(int(data.get('stress_level', 3))),
            'Physical Activity': map_activity_level(int(data.get('physical_activity', 3))),
            'Support System': map_support_system(int(data.get('support_system', 2))),
            'Nicotine Dependence Score': int(data.get('nicotine_dependence', 5)),
            'Reason for Start Smoking': data.get('reason_for_starting', 'Curiosity'),
            'Smoking Percentage': float(data.get('cigarettes_per_day', 10))
        }
        
        # Get user info
        user_email = data.get('user_email', 'anonymous@example.com')
        user_name = data.get('user_name', 'Anonymous')
        
        # Generate recommendations
        recommendations = advisor.get_recommendations(user_profile)
        
        # Generate comprehensive report
        report_text = advisor.generate_report(user_profile, recommendations, 'comprehensive')
        
        # Generate PDF
        pdf_buffer = generate_pdf_report(report_text, user_profile)
        
        # Save PDF locally
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        pdf_filename = f"smoking_report_{timestamp}.pdf"
        
        with open(pdf_filename, 'wb') as f:
            f.write(pdf_buffer.getvalue())
        
        # Upload to Cloudinary
        cloudinary_response = None
        cloudinary_url = None
        cloudinary_id = None
        
        try:
            cloudinary_response = cloudinary.uploader.upload(
                pdf_filename,
                resource_type="raw",
                folder="smoking_reports",
                public_id=f"report_{timestamp}"
            )
            cloudinary_url = cloudinary_response.get('secure_url')
            cloudinary_id = cloudinary_response.get('public_id')
        except Exception as cloud_error:
            print(f"Cloudinary upload error: {cloud_error}")
            cloudinary_url = f"/api/download/{pdf_filename}"
        
        # Calculate success probability
        success_probability = advisor.predict_quit_success(user_profile)
        
        # Save to database
        try:
            conn = sqlite3.connect('reports.db')
            c = conn.cursor()
            c.execute('''INSERT INTO reports 
                        (user_email, user_name, report_data, success_probability, pdf_url, cloudinary_id)
                        VALUES (?, ?, ?, ?, ?, ?)''',
                     (user_email, user_name, json.dumps(user_profile), 
                      float(success_probability * 100), cloudinary_url, cloudinary_id))
            conn.commit()
            report_id = c.lastrowid
            conn.close()
        except Exception as db_error:
            print(f"Database error: {db_error}")
            report_id = None
        
        return jsonify({
            'success': True,
            'report': report_text,
            'success_probability': float(success_probability * 100),
            'pdf_file': pdf_filename,
            'pdf_url': cloudinary_url,
            'cloudinary_id': cloudinary_id,
            'report_id': report_id,
            'recommendations': [rec['recommendation'] for rec in recommendations[:5]]
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/download/<filename>')
def download_report(filename):
    try:
        return send_file(filename, as_attachment=True, download_name=filename)
    except Exception as e:
        return jsonify({'error': str(e)}), 404

# Contact Us endpoint
@app.route('/api/contact', methods=['POST'])
def contact():
    try:
        data = request.json
        name = data.get('name')
        email = data.get('email')
        subject = data.get('subject')
        message = data.get('message')
        
        # Save to database
        conn = sqlite3.connect('reports.db')
        c = conn.cursor()
        c.execute('''INSERT INTO contacts (name, email, subject, message)
                    VALUES (?, ?, ?, ?)''', (name, email, subject, message))
        conn.commit()
        contact_id = c.lastrowid
        conn.close()
        
        return jsonify({
            'success': True,
            'message': 'Your message has been sent successfully!',
            'contact_id': contact_id
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# Report History endpoint
@app.route('/api/reports/history', methods=['GET'])
def get_report_history():
    try:
        user_email = request.args.get('email', '')
        
        conn = sqlite3.connect('reports.db')
        c = conn.cursor()
        
        if user_email:
            c.execute('''SELECT id, user_name, success_probability, pdf_url, created_at 
                        FROM reports WHERE user_email = ? 
                        ORDER BY created_at DESC''', (user_email,))
        else:
            c.execute('''SELECT id, user_name, success_probability, pdf_url, created_at 
                        FROM reports 
                        ORDER BY created_at DESC LIMIT 50''')
        
        reports = []
        for row in c.fetchall():
            reports.append({
                'id': row[0],
                'user_name': row[1],
                'success_probability': row[2],
                'pdf_url': row[3],
                'created_at': row[4]
            })
        
        conn.close()
        
        return jsonify({
            'success': True,
            'reports': reports
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# Get single report
@app.route('/api/reports/<int:report_id>', methods=['GET'])
def get_report(report_id):
    try:
        conn = sqlite3.connect('reports.db')
        c = conn.cursor()
        c.execute('''SELECT * FROM reports WHERE id = ?''', (report_id,))
        row = c.fetchone()
        conn.close()
        
        if row:
            return jsonify({
                'success': True,
                'report': {
                    'id': row[0],
                    'user_email': row[1],
                    'user_name': row[2],
                    'report_data': json.loads(row[3]),
                    'success_probability': row[4],
                    'pdf_url': row[5],
                    'created_at': row[7]
                }
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Report not found'
            }), 404
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# Admin: Get all contacts
@app.route('/api/admin/contacts', methods=['GET'])
def admin_get_contacts():
    try:
        conn = sqlite3.connect('reports.db')
        c = conn.cursor()
        c.execute('''SELECT * FROM contacts ORDER BY created_at DESC''')
        
        contacts = []
        for row in c.fetchall():
            contacts.append({
                'id': row[0],
                'name': row[1],
                'email': row[2],
                'subject': row[3],
                'message': row[4],
                'created_at': row[5],
                'status': row[6]
            })
        
        conn.close()
        
        return jsonify({
            'success': True,
            'contacts': contacts
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# Admin: Update contact status
@app.route('/api/admin/contacts/<int:contact_id>', methods=['PUT'])
def admin_update_contact(contact_id):
    try:
        data = request.json
        status = data.get('status', 'read')
        
        conn = sqlite3.connect('reports.db')
        c = conn.cursor()
        c.execute('''UPDATE contacts SET status = ? WHERE id = ?''', (status, contact_id))
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'message': 'Contact status updated'
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# Admin: Get statistics
@app.route('/api/admin/stats', methods=['GET'])
def admin_stats():
    try:
        conn = sqlite3.connect('reports.db')
        c = conn.cursor()
        
        # Total reports
        c.execute('SELECT COUNT(*) FROM reports')
        total_reports = c.fetchone()[0]
        
        # Total contacts
        c.execute('SELECT COUNT(*) FROM contacts')
        total_contacts = c.fetchone()[0]
        
        # Unread contacts
        c.execute("SELECT COUNT(*) FROM contacts WHERE status = 'unread'")
        unread_contacts = c.fetchone()[0]
        
        # Average success rate
        c.execute('SELECT AVG(success_probability) FROM reports')
        avg_success = c.fetchone()[0] or 0
        
        # Recent reports
        c.execute('''SELECT id, user_name, success_probability, created_at 
                    FROM reports ORDER BY created_at DESC LIMIT 10''')
        recent_reports = []
        for row in c.fetchall():
            recent_reports.append({
                'id': row[0],
                'user_name': row[1],
                'success_probability': row[2],
                'created_at': row[3]
            })
        
        conn.close()
        
        return jsonify({
            'success': True,
            'stats': {
                'total_reports': total_reports,
                'total_contacts': total_contacts,
                'unread_contacts': unread_contacts,
                'avg_success_rate': round(avg_success, 2),
                'recent_reports': recent_reports
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def map_level(value):
    """Map numeric level (1-5) to Low/Medium/High"""
    if value <= 2:
        return 'Low'
    elif value <= 4:
        return 'Medium'
    else:
        return 'High'

def map_activity_level(value):
    """Map numeric activity level to Sedentary/Moderate/Active"""
    if value <= 2:
        return 'Sedentary'
    elif value <= 4:
        return 'Moderate'
    else:
        return 'Active'

def map_support_system(value):
    """Map numeric support system to None/Family & Friends/Professional Help"""
    if value <= 1:
        return 'None'
    elif value <= 3:
        return 'Family & Friends'
    else:
        return 'Professional Help'

def generate_pdf_report(report_text, user_profile):
    """Generate a PDF from the report text"""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter,
                           rightMargin=72, leftMargin=72,
                           topMargin=72, bottomMargin=18)
    
    # Container for the 'Flowable' objects
    elements = []
    
    # Define styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        textColor='darkblue',
        spaceAfter=30,
        alignment=1  # Center
    )
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=12,
        textColor='navy',
        spaceAfter=12,
        spaceBefore=12
    )
    
    # Split report into sections
    lines = report_text.split('\n')
    
    for line in lines:
        line = line.strip()
        if not line:  # Skip empty lines
            elements.append(Spacer(1, 0.1*inch))
            continue
            
        # Handle different line types
        if line.startswith('===') and '===' in line[3:]:
            # Main section header
            clean_line = line.replace('=', '').strip()
            if clean_line:
                elements.append(Paragraph(clean_line, title_style))
                elements.append(Spacer(1, 0.2*inch))
        elif line.startswith('---'):
            # Sub-section header
            clean_line = line.replace('-', '').strip()
            if clean_line:
                elements.append(Paragraph(clean_line, heading_style))
        elif line.startswith('•') or line.startswith('*'):
            # Bullet point
            elements.append(Paragraph(line, styles['Normal']))
        else:
            # Regular text
            elements.append(Paragraph(line, styles['Normal']))
    
    # Build PDF
    doc.build(elements)
    buffer.seek(0)
    return buffer

if __name__ == '__main__':
    print("Starting Smoking Cessation API Server...")
    print("API will be available at http://localhost:5000")
    print("Frontend should connect to http://localhost:5000/api/predict")
    app.run(debug=True, port=5000, host='0.0.0.0')
