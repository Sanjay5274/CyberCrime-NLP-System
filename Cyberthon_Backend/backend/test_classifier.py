"""Quick test script for the CybercrimeClassifier."""
import json
from nlp_classifier import CybercrimeClassifier

c = CybercrimeClassifier()

tests = [
    "Hi",
    "Hello how are you",
    "test",
    "Someone hacked my email and changed my password",
    "I received a phishing email asking for my OTP",
    "The weather is nice today",
    "I was scammed by an online seller who stole my money",
    "My computer is locked and demanding Bitcoin payment",
    "Someone is sending me threatening messages on social media",
    "I lost my wallet on the street",
    "My bank account was accessed without permission",
    "A fake website stole my credit card details",
]

print("\n" + "=" * 90)
print(f"{'INPUT':<55} {'TYPE':<20} {'CYBER':<7} {'CONF'}")
print("=" * 90)

for t in tests:
    r = c.predict(t)
    print(f"{t:<55} {r['crime_type']:<20} {str(r['is_cybercrime']):<7} {r['confidence']}")

print("=" * 90)
