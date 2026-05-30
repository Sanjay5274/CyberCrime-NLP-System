from pymongo import MongoClient
import sys

MONGO_URI = "mongodb+srv://sanjayy123:Sanjay%402004@cluster0.s0tfcpn.mongodb.net/?retryWrites=true&w=majority"

try:
    print("Connecting to MongoDB...")
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    # The ismaster command is cheap and does not require auth.
    client.admin.command('ismaster')
    print("MongoDB version:", client.server_info()['version'])
    print("Connection successful!")
except Exception as e:
    print("Error connecting to MongoDB:", e)
    sys.exit(1)
