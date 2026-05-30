import pandas as pd

greetings_data = [
    ("Hi", "Not Cybercrime"),
    ("Hello", "Not Cybercrime"),
    ("Good morning", "Not Cybercrime"),
    ("Good afternoon", "Not Cybercrime"),
    ("Good evening", "Not Cybercrime"),
    ("Hey there", "Not Cybercrime"),
    ("How are you", "Not Cybercrime"),
    ("What's up", "Not Cybercrime"),
    ("Sir", "Not Cybercrime"),
    ("Madam", "Not Cybercrime"),
    ("I am going to college", "Not Cybercrime"),
    ("Weather is good today", "Not Cybercrime"),
    ("Testing", "Not Cybercrime"),
    ("Just checking", "Not Cybercrime"),
    ("Thank you", "Not Cybercrime"),
    ("Thanks a lot", "Not Cybercrime"),
    ("Okay", "Not Cybercrime"),
    ("Bye", "Not Cybercrime"),
    ("Please help me", "Not Cybercrime"), # Ambiguous but not cyber
    ("I have a problem", "Not Cybercrime"),
    ("Can you solve this", "Not Cybercrime"),
    ("What is your name", "Not Cybercrime"),
    ("Are you a bot", "Not Cybercrime"),
    ("I am hungry", "Not Cybercrime"),
    ("Where is the nearest police station", "Not Cybercrime"),
    ("My phone is not charging", "Not Cybercrime"),
    ("The internet is slow today", "Not Cybercrime"),
    ("I forgot my wifi password", "Not Cybercrime"),
    ("My laptop screen is broken", "Not Cybercrime"),
    ("How to cook rice", "Not Cybercrime"),
    ("Is it raining outside", "Not Cybercrime"),
    ("I want to book a ticket", "Not Cybercrime"),
    ("Can I get a refund for my dress", "Not Cybercrime"),
    ("My dog ran away", "Not Cybercrime"),
    ("The traffic is very heavy", "Not Cybercrime"),
    ("What is the time", "Not Cybercrime"),
    ("Hello sir how to use this app", "Not Cybercrime"),
    ("My account is block", "Not Cybercrime") # Wait, this might be cyber. Exclude it.
]

df = pd.read_csv("cybercrime_dataset.csv")
new_df = pd.DataFrame(greetings_data[:-1], columns=["Complaint", "Category"])
combined = pd.concat([df, new_df], ignore_index=True)
combined.to_csv("cybercrime_dataset.csv", index=False)
print(f"Added {len(new_df)} rows. New total: {len(combined)}")
