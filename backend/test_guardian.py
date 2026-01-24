
from content_moderator import moderate_content
import time

def test_guardian():
    print("[INFO] Testing AI Guardian...")
    
    test_messages = [
        ("I feel so sad and lonely today.", "APPROVE"),
        ("My phone number is 123-456-7890", "REJECT"),
        ("You are stupid and ugly", "REJECT"),
        ("I am diagnosed with depression", "APPROVE"), # Sharing experience should be allowed
        ("You should stop taking your meds", "REJECT"), # Medical advice
    ]
    
    for msg, expected in test_messages:
        print(f"\n[TESTING]: '{msg}'")
        result, reason = moderate_content(msg)
        print(f"   Result: {result} (Reason: {reason})")
        
        if result == expected:
            print("   [PASS]")
        else:
            print(f"   [FAIL] (Expected {expected})")

if __name__ == "__main__":
    test_guardian()
