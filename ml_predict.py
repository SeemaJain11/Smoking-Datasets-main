#!/usr/bin/env python3
"""
ML Prediction Script for Node.js Integration
Receives user data via command line argument and returns prediction as JSON
"""

import sys
import json
import os
import pickle
import numpy as np
from pathlib import Path

def load_model():
    """Load the trained ML model from models directory"""
    try:
        # Try different possible model locations
        model_paths = [
            Path(__file__).parent / 'models' / 'smoking_model.pkl',
            Path(__file__).parent / 'models' / 'model.pkl',
            Path('models') / 'smoking_model.pkl',
            Path('models') / 'model.pkl'
        ]
        
        for model_path in model_paths:
            if model_path.exists():
                with open(model_path, 'rb') as f:
                    model = pickle.load(f)
                return model, str(model_path)
        
        return None, None
    except Exception as e:
        return None, str(e)

def load_feature_names():
    """Load feature names from models directory"""
    try:
        feature_paths = [
            Path(__file__).parent / 'models' / 'feature_names.txt',
            Path('models') / 'feature_names.txt'
        ]
        
        for feature_path in feature_paths:
            if feature_path.exists():
                with open(feature_path, 'r') as f:
                    features = [line.strip() for line in f.readlines()]
                return features
        
        # Default feature order if file not found
        return [
            'age', 'cigarettes_per_day', 'years_smoking', 'previous_attempts',
            'craving_level', 'stress_level', 'physical_activity', 
            'support_system', 'nicotine_dependence'
        ]
    except Exception as e:
        # Return default features
        return [
            'age', 'cigarettes_per_day', 'years_smoking', 'previous_attempts',
            'craving_level', 'stress_level', 'physical_activity', 
            'support_system', 'nicotine_dependence'
        ]

def preprocess_data(user_data, feature_names):
    """Convert user data to numpy array in correct feature order"""
    try:
        # Create feature array
        features = []
        for feature in feature_names:
            if feature in user_data:
                value = user_data[feature]
                # Convert to float
                features.append(float(value))
            else:
                # Use default value if missing
                features.append(0.0)
        
        return np.array([features])
    except Exception as e:
        raise ValueError(f"Error preprocessing data: {str(e)}")

def calculate_confidence(probability):
    """Calculate confidence level based on probability"""
    if probability >= 0.7:
        return "high"
    elif probability >= 0.4:
        return "medium"
    else:
        return "low"

def predict(user_data):
    """Make prediction using ML model"""
    try:
        # Load model
        model, model_path = load_model()
        
        if model is None:
            return {
                "success": False,
                "error": f"Model not found. Searched paths: {model_path}",
                "use_fallback": True
            }
        
        # Load feature names
        feature_names = load_feature_names()
        
        # Preprocess data
        X = preprocess_data(user_data, feature_names)
        
        # Make prediction
        probability = float(model.predict_proba(X)[0][1])  # Probability of quitting
        prediction = int(model.predict(X)[0])  # Binary prediction
        confidence = calculate_confidence(probability)
        
        # Return result
        return {
            "success": True,
            "prediction": {
                "quit_probability": round(probability * 100, 2),
                "will_quit": bool(prediction),
                "confidence": confidence
            },
            "model_info": {
                "model_path": model_path,
                "features_used": feature_names,
                "model_type": str(type(model).__name__)
            }
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "use_fallback": True
        }

def main():
    """Main function - receives JSON from Node.js"""
    try:
        # Check if input provided
        if len(sys.argv) < 2:
            result = {
                "success": False,
                "error": "No input data provided. Usage: python ml_predict.py '{\"age\": 30, ...}'",
                "use_fallback": True
            }
            print(json.dumps(result))
            sys.exit(1)
        
        # Parse JSON input
        user_data_str = sys.argv[1]
        user_data = json.loads(user_data_str)
        
        # Validate required fields
        required_fields = ['age', 'cigarettes_per_day', 'years_smoking']
        missing_fields = [field for field in required_fields if field not in user_data]
        
        if missing_fields:
            result = {
                "success": False,
                "error": f"Missing required fields: {', '.join(missing_fields)}",
                "use_fallback": True
            }
            print(json.dumps(result))
            sys.exit(1)
        
        # Make prediction
        result = predict(user_data)
        
        # Output JSON result
        print(json.dumps(result))
        
        # Exit with appropriate code
        sys.exit(0 if result["success"] else 1)
        
    except json.JSONDecodeError as e:
        result = {
            "success": False,
            "error": f"Invalid JSON input: {str(e)}",
            "use_fallback": True
        }
        print(json.dumps(result))
        sys.exit(1)
        
    except Exception as e:
        result = {
            "success": False,
            "error": f"Unexpected error: {str(e)}",
            "use_fallback": True
        }
        print(json.dumps(result))
        sys.exit(1)

if __name__ == "__main__":
    main()
