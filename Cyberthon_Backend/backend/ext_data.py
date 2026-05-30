import pandas as pd

new_data = [
    ("I received a call from someone claiming to be from my bank. They said my account would be blocked unless I shared the OTP sent to my phone. I shared it and lost money.", "Phishing"),
    ("A text message arrived with a link to update my KYC details. When I clicked it and entered my banking password, unauthorized transactions happened.", "Phishing"),
    ("Someone impersonated a customer service executive on Twitter and asked for my credit card CVV to process a refund. Now my card is charged.", "Phishing"),
    ("I got a fake email from PayPal saying my account is restricted. It directed me to a fake website where I entered my login credentials.", "Phishing"),
    ("A person called me pretending to be from the electricity board, asking me to pay a past due bill immediately via a link or power would be cut.", "Phishing"),
    ("I received a WhatsApp message offering a part-time job. They asked me to pay a registration fee and share my bank details for salary deposit.", "Phishing"),
    ("A fake courier service sent me an SMS saying my package was delayed and asked me to pay a small customs fee via a link, stealing my payment details.", "Phishing"),
    ("I was asked to download a remote access app like AnyDesk by someone claiming to be my internet provider's support team. They accessed my bank.", "Phishing"),
    ("A fraudulent email claiming to be from the Income Tax Department asked me to click a link to claim my tax refund.", "Phishing"),
    ("I received an SMS about winning a lucky draw from a supermarket. The link asked for my Aadhaar and PAN card details to claim the prize.", "Phishing"),
    ("Someone sent me a QR code on WhatsApp to receive payment for an item I was selling, but it deducted money from my account instead.", "Phishing"),
    ("I got an email that looked exactly like Netflix, asking me to update my expired payment method. It was a phishing site.", "Phishing"),
    ("A scammer called saying my credit card was compromised and asked me to verify my details including the OTP to 'block' the fraudulent transaction.", "Phishing"),
    ("I entered my details on a fake government portal promising subsidies. They used my details to access my bank account.", "Phishing"),
    ("A text saying 'Your UPI payment of Rs. 5000 is pending, click here to receive' tricked me into entering my UPI PIN.", "Phishing"),
    ("Someone claiming to be from my telecom provider asked me to forward an SMS to upgrade my SIM to 5G, which was actually a SIM swap attempt.", "Phishing"),
    ("I received a phishing email disguised as a Google Security Alert, urging me to change my password on a malicious domain.", "Phishing"),
    ("A fake Facebook login page was sent to me by a 'friend' asking me to vote for them in a contest. It stole my credentials.", "Phishing"),
    ("I was contacted by a fake travel agent offering extremely cheap flights, but they asked for my credit card details directly over the phone.", "Phishing"),
    ("An email claiming my Apple ID was locked provided a link to a fake Apple portal where I entered my password and payment details.", "Phishing"),
    ("A fraudulent SMS said my bank account was suspended due to suspicious activity and provided a link to a fake login page.", "Phishing"),
    ("Someone impersonating Paytm KYC support called and asked me to download a screen-sharing app to complete my verification.", "Phishing"),
    ("I received an email from what looked like my HR department, asking me to click a link to view a new company policy, stealing my employee login.", "Phishing"),
    ("A fake alert popped up on my computer saying it was infected with a virus, urging me to call a support number where they asked for my credit card.", "Phishing"),
    ("I got a text message claiming I had a missed delivery from FedEx. The link led to a page asking for a $2 redelivery fee and my card details.", "Phishing"),
    ("Someone pretending to be a buyer on OLX asked me to scan a QR code to receive the advance payment, but it sent money from my account.", "Phishing"),
    ("A fake email from Amazon claimed my recent order couldn't be shipped until I updated my payment method via their link.", "Phishing"),
    ("I received a call offering a pre-approved personal loan. They asked for my net banking credentials as 'proof of income'.", "Phishing"),
    ("A text message from 'Voter ID update' asked me to click a link and submit my bank details to link my Aadhaar.", "Phishing"),
    ("I got a fake email from a cryptocurrency exchange saying there was an unauthorized login attempt and to click a link to secure my account.", "Phishing"),
    
    # Non-Cybercrime
    ("My food delivery is over an hour late and the restaurant won't answer.", "Not Cybercrime"),
    ("The washing machine I bought last week stopped working and the warranty center is not helping.", "Not Cybercrime"),
    ("My landlord hasn't returned my security deposit even after two months.", "Not Cybercrime"),
    ("I want to report a pothole on my street that has caused multiple accidents.", "Not Cybercrime"),
    ("The local grocery store gave me expired milk and refused to exchange it.", "Not Cybercrime"),
    ("I missed my train because the display board at the station showed the wrong platform.", "Not Cybercrime"),
    ("My neighbor plays loud music every night until 3 AM and it's bothering us.", "Not Cybercrime"),
    ("I ordered a blue shirt but received a red one from the online clothing store.", "Not Cybercrime"),
    ("The ATM machine deducted the amount from my account but didn't dispense cash. Usually resolves in 3 days but I'm worried.", "Not Cybercrime"),
    ("I lost my keys at the park yesterday and couldn't get into my house.", "Not Cybercrime")
]

df = pd.read_csv("cybercrime_dataset.csv")
new_df = pd.DataFrame(new_data, columns=["Complaint", "Category"])
combined = pd.concat([df, new_df], ignore_index=True)
combined.to_csv("cybercrime_dataset.csv", index=False)
print(f"Added {len(new_data)} rows. New total: {len(combined)}")
