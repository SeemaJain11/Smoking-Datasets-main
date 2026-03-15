"""
Storage Manager with Firebase Realtime Database as Primary and JSON as Fallback
Provides a unified interface for data storage operations.
"""

import json
import os
from datetime import datetime
from abc import ABC, abstractmethod
from typing import List, Dict, Optional, Any
import firebase_admin
from firebase_admin import credentials, db


class StorageInterface(ABC):
    """Abstract base class for storage implementations"""
    
    @abstractmethod
    def save_contact(self, contact_data: Dict) -> str:
        """Save a contact form submission"""
        pass
    
    @abstractmethod
    def get_contacts(self) -> List[Dict]:
        """Get all contact form submissions"""
        pass
    
    @abstractmethod
    def update_contact_status(self, contact_id: str, status: str) -> bool:
        """Update contact status"""
        pass
    
    @abstractmethod
    def delete_contact(self, contact_id: str) -> bool:
        """Delete a contact"""
        pass
    
    @abstractmethod
    def save_report(self, report_data: Dict) -> str:
        """Save a cessation report"""
        pass
    
    @abstractmethod
    def get_user_reports(self, user_id: str) -> List[Dict]:
        """Get all reports for a specific user"""
        pass
    
    @abstractmethod
    def get_all_reports(self) -> List[Dict]:
        """Get all cessation reports"""
        pass
    
    @abstractmethod
    def delete_report(self, report_id: str) -> bool:
        """Delete a report"""
        pass
    
    @abstractmethod
    def save_quote(self, quote_data: Dict) -> str:
        """Save a motivational quote"""
        pass
    
    @abstractmethod
    def get_all_quotes(self) -> List[Dict]:
        """Get all quotes"""
        pass
    
    @abstractmethod
    def delete_quote(self, quote_id: str) -> bool:
        """Delete a quote"""
        pass
    
    @abstractmethod
    def update_quote(self, quote_id: str, quote_data: Dict) -> bool:
        """Update a quote"""
        pass
    
    @abstractmethod
    def is_available(self) -> bool:
        """Check if storage is available"""
        pass


class FirebaseStorage(StorageInterface):
    """Firebase Realtime Database storage implementation"""
    
    def __init__(self, config: Dict):
        self.config = config
        self.available = False
        self._initialize()
    
    def _initialize(self):
        """Initialize Firebase Admin SDK"""
        try:
            # Check if already initialized
            if firebase_admin._apps:
                self.available = True
                print("✅ Firebase Admin SDK already initialized")
                return
            
            # Try to initialize with service account
            service_account_path = self.config.get('service_account_path', 'firebase-service-account.json')
            
            if os.path.exists(service_account_path):
                cred = credentials.Certificate(service_account_path)
                firebase_admin.initialize_app(cred, {
                    'databaseURL': self.config.get('databaseURL', 'https://snoke-prevention-default-rtdb.firebaseio.com')
                })
                self.available = True
                print(f"✅ Firebase Storage initialized with service account from {service_account_path}")
            else:
                print(f"⚠️ Firebase service account not found at {service_account_path}")
                print("   Firebase Storage will not be available. Using JSON fallback.")
                self.available = False
                
        except Exception as e:
            print(f"❌ Firebase Storage initialization failed: {e}")
            self.available = False
    
    def is_available(self) -> bool:
        return self.available
    
    def save_contact(self, contact_data: Dict) -> str:
        """Save a contact form submission to Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            contact_ref = db.reference('contacts')
            new_contact = contact_ref.push(contact_data)
            return new_contact.key
        except Exception as e:
            raise Exception(f"Firebase save_contact failed: {e}")
    
    def get_contacts(self) -> List[Dict]:
        """Get all contact form submissions from Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            contacts_ref = db.reference('contacts')
            contacts = contacts_ref.get()
            
            if contacts:
                return [{'id': k, **v} for k, v in contacts.items()]
            return []
        except Exception as e:
            raise Exception(f"Firebase get_contacts failed: {e}")
    
    def update_contact_status(self, contact_id: str, status: str) -> bool:
        """Update contact status in Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            contact_ref = db.reference(f'contacts/{contact_id}')
            contact_ref.update({'status': status})
            return True
        except Exception as e:
            raise Exception(f"Firebase update_contact_status failed: {e}")
    
    def delete_contact(self, contact_id: str) -> bool:
        """Delete a contact from Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            contact_ref = db.reference(f'contacts/{contact_id}')
            contact_ref.delete()
            return True
        except Exception as e:
            raise Exception(f"Firebase delete_contact failed: {e}")
    
    def save_report(self, report_data: Dict) -> str:
        """Save a cessation report to Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            reports_ref = db.reference('reports')
            new_report = reports_ref.push(report_data)
            return new_report.key
        except Exception as e:
            raise Exception(f"Firebase save_report failed: {e}")
    
    def get_user_reports(self, user_id: str) -> List[Dict]:
        """Get all reports for a specific user from Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            reports_ref = db.reference('reports')
            all_reports = reports_ref.order_by_child('user_id').equal_to(user_id).get()
            
            if all_reports:
                return [{'id': k, **v} for k, v in all_reports.items()]
            return []
        except Exception as e:
            raise Exception(f"Firebase get_user_reports failed: {e}")
    
    def get_all_reports(self) -> List[Dict]:
        """Get all cessation reports from Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            reports_ref = db.reference('reports')
            reports = reports_ref.get()
            
            if reports:
                return [{'id': k, **v} for k, v in reports.items()]
            return []
        except Exception as e:
            raise Exception(f"Firebase get_all_reports failed: {e}")
    
    def delete_report(self, report_id: str) -> bool:
        """Delete a report from Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            report_ref = db.reference(f'reports/{report_id}')
            report_ref.delete()
            return True
        except Exception as e:
            raise Exception(f"Firebase delete_report failed: {e}")
    
    def save_quote(self, quote_data: Dict) -> str:
        """Save a motivational quote to Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            quotes_ref = db.reference('quotes')
            new_quote = quotes_ref.push(quote_data)
            return new_quote.key
        except Exception as e:
            raise Exception(f"Firebase save_quote failed: {e}")
    
    def get_all_quotes(self) -> List[Dict]:
        """Get all quotes from Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            quotes_ref = db.reference('quotes')
            quotes = quotes_ref.get()
            
            if quotes:
                return [{'id': k, **v} for k, v in quotes.items()]
            return []
        except Exception as e:
            raise Exception(f"Firebase get_all_quotes failed: {e}")
    
    def delete_quote(self, quote_id: str) -> bool:
        """Delete a quote from Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            quote_ref = db.reference(f'quotes/{quote_id}')
            quote_ref.delete()
            return True
        except Exception as e:
            raise Exception(f"Firebase delete_quote failed: {e}")
    
    def update_quote(self, quote_id: str, quote_data: Dict) -> bool:
        """Update a quote in Firebase"""
        if not self.available:
            raise Exception("Firebase not available")
        
        try:
            quote_ref = db.reference(f'quotes/{quote_id}')
            quote_ref.update(quote_data)
            return True
        except Exception as e:
            raise Exception(f"Firebase update_quote failed: {e}")


class JSONStorage(StorageInterface):
    """Local JSON file storage implementation (fallback)"""
    
    def __init__(self, data_dir: str = 'data'):
        self.data_dir = data_dir
        self.contacts_file = os.path.join(data_dir, 'contacts.json')
        self.reports_file = os.path.join(data_dir, 'reports.json')
        self.quotes_file = os.path.join(data_dir, 'quotes.json')
        self._ensure_data_directory()
    
    def _ensure_data_directory(self):
        """Ensure data directory exists"""
        os.makedirs(self.data_dir, exist_ok=True)
    
    def is_available(self) -> bool:
        """JSON storage is always available"""
        return True
    
    def _read_json(self, filepath: str) -> List[Dict]:
        """Read data from JSON file"""
        if os.path.exists(filepath):
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except Exception as e:
                print(f"Error reading {filepath}: {e}")
                return []
        return []
    
    def _write_json(self, filepath: str, data: List[Dict]):
        """Write data to JSON file"""
        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
        except Exception as e:
            raise Exception(f"Error writing to {filepath}: {e}")
    
    def save_contact(self, contact_data: Dict) -> str:
        """Save a contact form submission to JSON"""
        contacts = self._read_json(self.contacts_file)
        contact_id = f"contact_{len(contacts) + 1}_{datetime.now().strftime('%Y%m%d%H%M%S')}"
        contact_data['id'] = contact_id
        contacts.append(contact_data)
        self._write_json(self.contacts_file, contacts)
        return contact_id
    
    def get_contacts(self) -> List[Dict]:
        """Get all contact form submissions from JSON"""
        return self._read_json(self.contacts_file)
    
    def update_contact_status(self, contact_id: str, status: str) -> bool:
        """Update contact status in JSON"""
        contacts = self._read_json(self.contacts_file)
        for contact in contacts:
            if contact.get('id') == contact_id:
                contact['status'] = status
                self._write_json(self.contacts_file, contacts)
                return True
        return False
    
    def delete_contact(self, contact_id: str) -> bool:
        """Delete a contact from JSON"""
        contacts = self._read_json(self.contacts_file)
        original_length = len(contacts)
        contacts = [c for c in contacts if c.get('id') != contact_id]
        if len(contacts) < original_length:
            self._write_json(self.contacts_file, contacts)
            return True
        return False
    
    def save_report(self, report_data: Dict) -> str:
        """Save a cessation report to JSON"""
        reports = self._read_json(self.reports_file)
        report_id = f"report_{len(reports) + 1}_{datetime.now().strftime('%Y%m%d%H%M%S')}"
        report_data['id'] = report_id
        reports.append(report_data)
        self._write_json(self.reports_file, reports)
        return report_id
    
    def get_user_reports(self, user_id: str) -> List[Dict]:
        """Get all reports for a specific user from JSON"""
        reports = self._read_json(self.reports_file)
        return [r for r in reports if r.get('user_id') == user_id]
    
    def get_all_reports(self) -> List[Dict]:
        """Get all cessation reports from JSON"""
        return self._read_json(self.reports_file)
    
    def delete_report(self, report_id: str) -> bool:
        """Delete a report from JSON"""
        reports = self._read_json(self.reports_file)
        original_length = len(reports)
        reports = [r for r in reports if r.get('id') != report_id]
        if len(reports) < original_length:
            self._write_json(self.reports_file, reports)
            return True
        return False
    
    def save_quote(self, quote_data: Dict) -> str:
        """Save a motivational quote to JSON"""
        quotes = self._read_json(self.quotes_file)
        quote_id = f"quote_{len(quotes) + 1}_{datetime.now().strftime('%Y%m%d%H%M%S')}"
        quote_data['id'] = quote_id
        quotes.append(quote_data)
        self._write_json(self.quotes_file, quotes)
        return quote_id
    
    def get_all_quotes(self) -> List[Dict]:
        """Get all quotes from JSON"""
        return self._read_json(self.quotes_file)
    
    def delete_quote(self, quote_id: str) -> bool:
        """Delete a quote from JSON"""
        quotes = self._read_json(self.quotes_file)
        original_length = len(quotes)
        quotes = [q for q in quotes if q.get('id') != quote_id]
        if len(quotes) < original_length:
            self._write_json(self.quotes_file, quotes)
            return True
        return False
    
    def update_quote(self, quote_id: str, quote_data: Dict) -> bool:
        """Update a quote in JSON"""
        quotes = self._read_json(self.quotes_file)
        for quote in quotes:
            if quote.get('id') == quote_id:
                quote.update(quote_data)
                self._write_json(self.quotes_file, quotes)
                return True
        return False


class StorageManager:
    """
    Unified storage manager that uses Firebase as primary and JSON as fallback.
    Automatically handles failover and provides a consistent interface.
    """
    
    def __init__(self, firebase_config: Optional[Dict] = None, json_data_dir: str = 'data'):
        self.firebase = None
        self.json_storage = JSONStorage(json_data_dir)
        
        # Initialize Firebase if config provided
        if firebase_config:
            self.firebase = FirebaseStorage(firebase_config)
        
        self._determine_primary_storage()
    
    def _determine_primary_storage(self):
        """Determine which storage to use as primary"""
        if self.firebase and self.firebase.is_available():
            self.primary = self.firebase
            self.fallback = self.json_storage
            print("📦 Storage Mode: Firebase (primary) → JSON (fallback)")
        else:
            self.primary = self.json_storage
            self.fallback = None
            print("📦 Storage Mode: JSON only (Firebase not available)")
    
    def _execute_with_fallback(self, operation_name: str, *args, **kwargs):
        """
        Execute a storage operation with automatic fallback.
        Tries primary storage first, falls back to JSON if it fails.
        """
        method = getattr(self.primary, operation_name)
        
        try:
            result = method(*args, **kwargs)
            return result
        except Exception as e:
            # If primary is Firebase and it fails, try JSON fallback
            if self.fallback:
                print(f"⚠️ {operation_name} failed on Firebase, using JSON fallback: {e}")
                fallback_method = getattr(self.fallback, operation_name)
                return fallback_method(*args, **kwargs)
            else:
                # No fallback available, re-raise the exception
                raise e
    
    # Contact methods
    def save_contact(self, contact_data: Dict) -> str:
        return self._execute_with_fallback('save_contact', contact_data)
    
    def get_contacts(self) -> List[Dict]:
        return self._execute_with_fallback('get_contacts')
    
    def update_contact_status(self, contact_id: str, status: str) -> bool:
        return self._execute_with_fallback('update_contact_status', contact_id, status)
    
    def delete_contact(self, contact_id: str) -> bool:
        return self._execute_with_fallback('delete_contact', contact_id)
    
    # Report methods
    def save_report(self, report_data: Dict) -> str:
        return self._execute_with_fallback('save_report', report_data)
    
    def get_user_reports(self, user_id: str) -> List[Dict]:
        return self._execute_with_fallback('get_user_reports', user_id)
    
    def get_all_reports(self) -> List[Dict]:
        return self._execute_with_fallback('get_all_reports')
    
    def delete_report(self, report_id: str) -> bool:
        return self._execute_with_fallback('delete_report', report_id)
    
    # Quote methods
    def save_quote(self, quote_data: Dict) -> str:
        return self._execute_with_fallback('save_quote', quote_data)
    
    def get_all_quotes(self) -> List[Dict]:
        return self._execute_with_fallback('get_all_quotes')
    
    def delete_quote(self, quote_id: str) -> bool:
        return self._execute_with_fallback('delete_quote', quote_id)
    
    def update_quote(self, quote_id: str, quote_data: Dict) -> bool:
        return self._execute_with_fallback('update_quote', quote_id, quote_data)
    
    def get_storage_status(self) -> Dict:
        """Get status of storage backends"""
        return {
            'firebase_available': self.firebase.is_available() if self.firebase else False,
            'json_available': self.json_storage.is_available(),
            'primary_storage': 'firebase' if (self.firebase and self.firebase.is_available()) else 'json',
            'fallback_enabled': self.fallback is not None
        }


# Global storage manager instance
_storage_manager = None


def get_storage_manager() -> StorageManager:
    """Get the global storage manager instance"""
    global _storage_manager
    
    if _storage_manager is None:
        # Initialize with Firebase config
        firebase_config = {
            'databaseURL': 'https://snoke-prevention-default-rtdb.firebaseio.com',
            'service_account_path': 'firebase-service-account.json'
        }
        _storage_manager = StorageManager(firebase_config=firebase_config, json_data_dir='data')
    
    return _storage_manager
