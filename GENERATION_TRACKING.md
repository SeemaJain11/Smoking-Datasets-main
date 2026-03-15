# 📊 Report Generation Tracking Implementation

## Overview

This document describes the report generation tracking system that identifies whether reports are generated via **ML Model** or **Rule-Based Fallback**.

---

## 🔍 Code Paths Analysis

### **Files Involved:**

- `api_server_enhanced.py` (primary backend file)

### **Key Functions:**

| Function                     | Purpose                                    | Location        |
| ---------------------------- | ------------------------------------------ | --------------- |
| `predict()`                  | Main endpoint for report generation        | Line ~352       |
| `generate_cessation_plan()`  | Creates personalized report text           | Line ~70        |
| `generate_fallback_report()` | Rule-based calculation when ML unavailable | Line ~352 (NEW) |
| `load_model()`               | Loads ML model at startup                  | Line ~62        |
| `generation_stats()`         | Returns analytics on generation methods    | Line ~985 (NEW) |

---

## 🚦 Decision Logic (Router)

### **Before Changes:**

```
User Request → Check model → If None: Return Error 503
                         → If Exists: Use ML Model
```

### **After Changes:**

```
User Request → Check model → If None OR Error: Use Fallback
                         → If Exists & Works: Use ML Model
                         → Log generation method
                         → Track in database
```

---

## 🎯 Generation Methods

### **1. ML Model Path (Primary)**

**When Used:**

- Model file exists at `models/smoking_model.pkl`
- Model loads successfully
- Prediction succeeds without errors

**How It Works:**

```python
# Prepare features
input_data = {...}
df = pd.DataFrame([input_data])

# Feature engineering
df['Smoking Percentage'] = ...
df['Craving-Nicotine Interaction'] = ...

# ML prediction
prediction_proba = model.predict_proba(df)[0]
quit_probability = float(prediction_proba[1] * 100)

generated_by = 'model'
fallback_reason = None
```

**Tracking:**

- `generated_by: 'model'`
- `fallback_reason: null`

---

### **2. Rule-Based Fallback (Secondary)**

**When Used:**

- Model file doesn't exist
- Model fails to load
- Prediction throws an error

**How It Works:**

```python
def generate_fallback_report(data):
    risk_score = 0

    # Cigarettes per day impact
    if cigarettes_per_day > 15: risk_score += 30
    elif cigarettes_per_day > 10: risk_score += 20
    else: risk_score += 10

    # Years smoking impact
    if years_smoking > 10: risk_score += 25
    elif years_smoking > 5: risk_score += 15
    else: risk_score += 5

    # Age factor
    if age < 30: risk_score -= 10
    elif age > 50: risk_score += 10

    # Stress impact
    if stress_level >= 7: risk_score += 15

    # Support system benefit
    if support_system >= 7: risk_score -= 15
    elif support_system >= 4: risk_score -= 5

    # Calculate quit probability
    quit_probability = max(10, min(90, 100 - risk_score))

    return quit_probability
```

**Tracking:**

- `generated_by: 'fallback'`
- `fallback_reason: 'model_not_loaded'` or `'model_prediction_error: <error>'`

---

## 📝 Tracking Fields

### **Database Schema Updates**

**New Fields Added to Report Data:**

```json
{
  "user_id": "string",
  "quit_probability": "float",
  "report_text": "string",
  "cloudinary_url": "string|null",
  "timestamp": "ISO datetime",
  "user_data": "object",

  // NEW FIELDS
  "generated_by": "model|fallback",
  "fallback_reason": "string|null"
}
```

### **API Response Updates**

**Before:**

```json
{
  "success": true,
  "quit_probability": 65.3,
  "report": "...",
  "report_id": "report_123",
  "cloudinary_url": null
}
```

**After:**

```json
{
  "success": true,
  "quit_probability": 65.3,
  "report": "...",
  "report_id": "report_123",
  "cloudinary_url": null,
  "generated_by": "model",
  "fallback_reason": null
}
```

---

## 📊 Logging & Telemetry

### **Console Logs**

**ML Model Path:**

```
✅ ML model prediction: 65.3%
📊 Report generated using ML model | User: user_123 | Probability: 65.3%
```

**Fallback Path:**

```
⚠️ ML model not available, using fallback rule-based generation
⚠️ Report generated using FALLBACK | User: user_123 | Reason: model_not_loaded | Probability: 55.0%
```

### **Startup Messages**

**Model Loaded:**

```
📊 Model status: ✅ Loaded (will use ML predictions)
🔄 Fallback: Always available for resilience
```

**Model Not Loaded:**

```
📊 Model status: ⚠️ Not loaded (will use rule-based fallback)
🔄 Fallback: Always available for resilience
```

---

## 🔌 New API Endpoints

### **1. Enhanced Health Check**

**Endpoint:** `GET /api/health`

**Response:**

```json
{
  "status": "healthy",
  "model_loaded": true,
  "generation_method": "model",
  "fallback_available": true
}
```

### **2. Generation Statistics**

**Endpoint:** `GET /api/stats/generation`

**Response:**

```json
{
  "success": true,
  "stats": {
    "total_reports": 15,
    "model_generated": 12,
    "fallback_generated": 3,
    "unknown_method": 0,
    "model_percentage": 80.0,
    "fallback_reasons": {
      "model_not_loaded": 2,
      "model_prediction_error: MemoryError": 1
    }
  }
}
```

---

## 🧪 Testing the Implementation

### **Test 1: With Model Loaded**

```bash
# Start server (model should load)
python api_server_enhanced.py

# Generate report
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "age": 25,
    "gender": "Male",
    "years_smoking": 5,
    "cigarettes_per_day": 10,
    "previous_attempts": 2,
    "craving_level": 5,
    "stress_level": 6,
    "physical_activity": 4,
    "support_system": 3,
    "nicotine_dependence": 5,
    "reason_for_starting": "Curiosity",
    "user_id": "test_user"
  }'

# Expected: generated_by = "model"
```

### **Test 2: Without Model (Fallback)**

```bash
# Rename model file temporarily
mv models/smoking_model.pkl models/smoking_model.pkl.backup

# Restart server
python api_server_enhanced.py

# Generate report (same payload as above)

# Expected: generated_by = "fallback", fallback_reason = "model_not_loaded"

# Restore model
mv models/smoking_model.pkl.backup models/smoking_model.pkl
```

### **Test 3: Check Statistics**

```bash
curl http://localhost:5000/api/stats/generation
```

---

## 📈 Analytics Use Cases

### **Monitor Model Performance**

```sql
-- See how many reports use ML vs fallback
SELECT
  generated_by,
  COUNT(*) as count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER(), 1) as percentage
FROM reports
GROUP BY generated_by;
```

### **Track Fallback Reasons**

```sql
-- Identify why fallback is being used
SELECT
  fallback_reason,
  COUNT(*) as occurrences
FROM reports
WHERE generated_by = 'fallback'
GROUP BY fallback_reason
ORDER BY occurrences DESC;
```

### **Compare Success Rates**

```sql
-- Compare quit probabilities between methods
SELECT
  generated_by,
  AVG(quit_probability) as avg_probability,
  MIN(quit_probability) as min_probability,
  MAX(quit_probability) as max_probability
FROM reports
GROUP BY generated_by;
```

---

## 🔧 Configuration

### **Environment Variables**

No additional configuration needed. The system automatically:

- Tries to load ML model at startup
- Falls back gracefully if model unavailable
- Tracks generation method in all cases

### **Model Path**

Default: `models/smoking_model.pkl`

To change, update in `api_server_enhanced.py`:

```python
MODEL_PATH = 'models/smoking_model.pkl'
```

---

## 🚨 Error Handling

### **Scenario 1: Model File Missing**

- **Action:** Use fallback immediately
- **Logged:** `⚠️ ML model not available, using fallback rule-based generation`
- **Tracking:** `generated_by = 'fallback'`, `fallback_reason = 'model_not_loaded'`

### **Scenario 2: Model Prediction Fails**

- **Action:** Catch exception, switch to fallback
- **Logged:** `⚠️ ML model prediction failed: <error>, using fallback`
- **Tracking:** `generated_by = 'fallback'`, `fallback_reason = 'model_prediction_error: <error>'`

### **Scenario 3: Both Methods Fail**

- **Action:** Return error 500
- **Response:** `{'success': False, 'error': '<error message>'}`

---

## 📊 Benefits

### **Before Implementation:**

❌ No fallback - errors returned when model unavailable  
❌ No tracking of generation method  
❌ No analytics on model usage  
❌ Hard to debug production issues

### **After Implementation:**

✅ Graceful fallback ensures service continuity  
✅ Complete visibility into generation methods  
✅ Analytics for monitoring and optimization  
✅ Easy debugging with detailed logging  
✅ Better user experience (always get reports)

---

## 📝 Summary

| Aspect              | Details                                              |
| ------------------- | ---------------------------------------------------- |
| **Primary Method**  | ML Model (scikit-learn pipeline)                     |
| **Fallback Method** | Rule-based calculation                               |
| **Tracking Fields** | `generated_by`, `fallback_reason`                    |
| **Logging**         | Console logs with emojis and details                 |
| **API Endpoints**   | Enhanced `/api/health` + new `/api/stats/generation` |
| **Database**        | All fields saved to Firebase/JSON                    |
| **Resilience**      | 100% uptime - fallback always available              |

---

## 🎯 Next Steps (Optional Enhancements)

1. **A/B Testing:** Compare user outcomes between ML and fallback
2. **Model Monitoring:** Alert when fallback usage exceeds threshold
3. **Advanced Analytics:** Track prediction accuracy over time
4. **Multi-Model:** Support multiple ML models with versioning
5. **Feedback Loop:** Use fallback data to improve ML model

---

**Last Updated:** March 12, 2026  
**Version:** 2.0 with Generation Tracking
