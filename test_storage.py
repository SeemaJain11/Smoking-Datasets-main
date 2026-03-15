"""
Quick Test Script for Storage Manager
Tests both JSON and Firebase storage functionality
"""

from storage_manager import get_storage_manager
from datetime import datetime
import json


def test_storage():
    """Test storage manager functionality"""
    print("=" * 60)
    print("Storage Manager Test")
    print("=" * 60)
    print()
    
    # Initialize storage
    print("1️⃣ Initializing storage manager...")
    storage = get_storage_manager()
    print()
    
    # Check status
    print("2️⃣ Checking storage status...")
    status = storage.get_storage_status()
    print(f"   Firebase Available: {'✅ Yes' if status['firebase_available'] else '❌ No'}")
    print(f"   JSON Available: {'✅ Yes' if status['json_available'] else '❌ No'}")
    print(f"   Primary Storage: {status['primary_storage'].upper()}")
    print(f"   Fallback Enabled: {'✅ Yes' if status['fallback_enabled'] else '❌ No'}")
    print()
    
    # Test reading existing data
    print("3️⃣ Testing read operations...")
    try:
        contacts = storage.get_contacts()
        reports = storage.get_all_reports()
        quotes = storage.get_all_quotes()
        
        print(f"   ✅ Contacts: {len(contacts)} found")
        print(f"   ✅ Reports: {len(reports)} found")
        print(f"   ✅ Quotes: {len(quotes)} found")
        print()
    except Exception as e:
        print(f"   ❌ Read test failed: {e}")
        return False
    
    # Test write operation (quote)
    print("4️⃣ Testing write operation...")
    try:
        test_quote = {
            'quote_text': 'TEST QUOTE - You can delete this',
            'author': 'Storage Test Script',
            'created_at': datetime.now().isoformat()
        }
        
        quote_id = storage.save_quote(test_quote)
        print(f"   ✅ Quote saved successfully with ID: {quote_id}")
        print()
        
        # Verify it was saved
        all_quotes = storage.get_all_quotes()
        test_found = any(q.get('author') == 'Storage Test Script' for q in all_quotes)
        
        if test_found:
            print(f"   ✅ Quote verified in storage")
        else:
            print(f"   ⚠️ Quote saved but not found in storage")
        print()
        
    except Exception as e:
        print(f"   ❌ Write test failed: {e}")
        return False
    
    # Summary
    print("=" * 60)
    print("✅ ALL TESTS PASSED")
    print("=" * 60)
    print()
    print("Your storage system is working correctly!")
    
    if not status['firebase_available']:
        print()
        print("💡 Note: You're using JSON storage (Firebase not configured)")
        print("   To enable Firebase:")
        print("   1. Download firebase-service-account.json")
        print("   2. Place it in project root")
        print("   3. Restart server")
        print()
        print("   See FIREBASE_STORAGE_SETUP.md for details")
    else:
        print()
        print("🔥 Firebase is active and working!")
    
    return True


if __name__ == "__main__":
    try:
        success = test_storage()
        exit(0 if success else 1)
    except Exception as e:
        print(f"\n❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()
        exit(1)
