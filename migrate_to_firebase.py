"""
Data Migration Script: JSON Files → Firebase Realtime Database

This script migrates existing data from local JSON files to Firebase Realtime Database.
Run this after setting up Firebase service account credentials.

Usage:
    python migrate_to_firebase.py [--dry-run] [--backup]

Options:
    --dry-run    Show what would be migrated without actually migrating
    --backup     Create backup of JSON files before migration
"""

import sys
import json
import os
import shutil
from datetime import datetime
from storage_manager import get_storage_manager


def backup_json_files():
    """Create backup of JSON files before migration"""
    backup_dir = f'data/backup_{datetime.now().strftime("%Y%m%d_%H%M%S")}'
    os.makedirs(backup_dir, exist_ok=True)
    
    files_to_backup = ['contacts.json', 'reports.json', 'quotes.json']
    
    for filename in files_to_backup:
        src = os.path.join('data', filename)
        if os.path.exists(src):
            dst = os.path.join(backup_dir, filename)
            shutil.copy2(src, dst)
            print(f"✅ Backed up {filename} to {backup_dir}")
    
    print(f"\n📦 Backup created at: {backup_dir}\n")
    return backup_dir


def load_json_file(filepath):
    """Load data from JSON file"""
    if os.path.exists(filepath):
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"❌ Error reading {filepath}: {e}")
            return []
    return []


def migrate_reports(storage, dry_run=False):
    """Migrate reports from JSON to Firebase"""
    print("📄 Migrating reports...")
    reports = load_json_file('data/reports.json')
    
    if not reports:
        print("   No reports found to migrate")
        return 0
    
    print(f"   Found {len(reports)} reports")
    
    if dry_run:
        print("   [DRY RUN] Would migrate:")
        for i, report in enumerate(reports[:5], 1):
            user_id = report.get('user_id', 'N/A')
            timestamp = report.get('timestamp', 'N/A')
            print(f"      {i}. Report for user {user_id} at {timestamp}")
        if len(reports) > 5:
            print(f"      ... and {len(reports) - 5} more")
        return len(reports)
    
    migrated = 0
    failed = 0
    
    for report in reports:
        try:
            # Remove local 'id' field if it exists (Firebase will generate new IDs)
            report_copy = report.copy()
            if 'id' in report_copy:
                del report_copy['id']
            
            storage.save_report(report_copy)
            migrated += 1
        except Exception as e:
            print(f"   ⚠️ Failed to migrate report: {e}")
            failed += 1
    
    print(f"   ✅ Migrated {migrated} reports")
    if failed > 0:
        print(f"   ⚠️ Failed to migrate {failed} reports")
    
    return migrated


def migrate_contacts(storage, dry_run=False):
    """Migrate contacts from JSON to Firebase"""
    print("📞 Migrating contacts...")
    contacts = load_json_file('data/contacts.json')
    
    if not contacts:
        print("   No contacts found to migrate")
        return 0
    
    print(f"   Found {len(contacts)} contacts")
    
    if dry_run:
        print("   [DRY RUN] Would migrate:")
        for i, contact in enumerate(contacts[:5], 1):
            name = contact.get('name', 'N/A')
            email = contact.get('email', 'N/A')
            print(f"      {i}. Contact from {name} ({email})")
        if len(contacts) > 5:
            print(f"      ... and {len(contacts) - 5} more")
        return len(contacts)
    
    migrated = 0
    failed = 0
    
    for contact in contacts:
        try:
            # Remove local 'id' field if it exists
            contact_copy = contact.copy()
            if 'id' in contact_copy:
                del contact_copy['id']
            
            storage.save_contact(contact_copy)
            migrated += 1
        except Exception as e:
            print(f"   ⚠️ Failed to migrate contact: {e}")
            failed += 1
    
    print(f"   ✅ Migrated {migrated} contacts")
    if failed > 0:
        print(f"   ⚠️ Failed to migrate {failed} contacts")
    
    return migrated


def migrate_quotes(storage, dry_run=False):
    """Migrate quotes from JSON to Firebase"""
    print("💬 Migrating quotes...")
    quotes = load_json_file('data/quotes.json')
    
    if not quotes:
        print("   No quotes found to migrate")
        return 0
    
    print(f"   Found {len(quotes)} quotes")
    
    if dry_run:
        print("   [DRY RUN] Would migrate:")
        for i, quote in enumerate(quotes[:5], 1):
            text = quote.get('quote_text', 'N/A')[:50]
            author = quote.get('author', 'Unknown')
            print(f"      {i}. \"{text}...\" - {author}")
        if len(quotes) > 5:
            print(f"      ... and {len(quotes) - 5} more")
        return len(quotes)
    
    migrated = 0
    failed = 0
    
    for quote in quotes:
        try:
            # Remove local 'id' field if it exists
            quote_copy = quote.copy()
            if 'id' in quote_copy:
                del quote_copy['id']
            
            storage.save_quote(quote_copy)
            migrated += 1
        except Exception as e:
            print(f"   ⚠️ Failed to migrate quote: {e}")
            failed += 1
    
    print(f"   ✅ Migrated {migrated} quotes")
    if failed > 0:
        print(f"   ⚠️ Failed to migrate {failed} quotes")
    
    return migrated


def main():
    """Main migration function"""
    print("=" * 60)
    print("Firebase Migration Tool")
    print("=" * 60)
    print()
    
    # Parse command line arguments
    dry_run = '--dry-run' in sys.argv
    do_backup = '--backup' in sys.argv
    
    if dry_run:
        print("🔍 DRY RUN MODE - No data will be migrated\n")
    
    # Initialize storage manager
    print("🔧 Initializing storage manager...")
    storage = get_storage_manager()
    
    # Check storage status
    status = storage.get_storage_status()
    print(f"\n📊 Storage Status:")
    print(f"   Firebase Available: {'Yes ✅' if status['firebase_available'] else 'No ❌'}")
    print(f"   JSON Available: {'Yes ✅' if status['json_available'] else 'No ❌'}")
    print(f"   Primary Storage: {status['primary_storage'].upper()}")
    print()
    
    if not status['firebase_available']:
        print("❌ ERROR: Firebase is not available!")
        print("\nPlease ensure:")
        print("  1. firebase-service-account.json is in the project root")
        print("  2. The service account file has valid credentials")
        print("  3. You have internet connectivity")
        print("\nSee FIREBASE_STORAGE_SETUP.md for setup instructions.")
        return 1
    
    if status['primary_storage'] != 'firebase':
        print("⚠️ WARNING: Primary storage is not Firebase!")
        print("   Migration may not work as expected.")
        print()
    
    # Create backup if requested
    if do_backup and not dry_run:
        backup_dir = backup_json_files()
    elif not dry_run:
        print("⚠️ No backup will be created (use --backup to create backup)")
        print()
    
    # Confirm migration
    if not dry_run:
        print("⚠️ This will migrate all data from JSON files to Firebase.")
        print("   Existing Firebase data will NOT be deleted.")
        print("   Data in JSON files will NOT be deleted.\n")
        
        response = input("Continue with migration? (yes/no): ").strip().lower()
        if response not in ['yes', 'y']:
            print("\n❌ Migration cancelled")
            return 0
        print()
    
    # Perform migration
    print("🚀 Starting migration...\n")
    
    total_migrated = 0
    total_migrated += migrate_reports(storage, dry_run)
    print()
    total_migrated += migrate_contacts(storage, dry_run)
    print()
    total_migrated += migrate_quotes(storage, dry_run)
    print()
    
    # Summary
    print("=" * 60)
    if dry_run:
        print(f"🔍 DRY RUN COMPLETE - Would migrate {total_migrated} items")
        print("\nRun without --dry-run to perform actual migration:")
        print("   python migrate_to_firebase.py --backup")
    else:
        print(f"✅ MIGRATION COMPLETE - Migrated {total_migrated} items")
        print("\nNext steps:")
        print("  1. Verify data in Firebase Console")
        print("  2. Test application endpoints")
        print("  3. Check /api/storage/status")
        if do_backup:
            print(f"  4. Backup saved at: {backup_dir}")
    print("=" * 60)
    
    return 0


if __name__ == "__main__":
    try:
        exit_code = main()
        sys.exit(exit_code)
    except KeyboardInterrupt:
        print("\n\n❌ Migration cancelled by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Migration failed with error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
