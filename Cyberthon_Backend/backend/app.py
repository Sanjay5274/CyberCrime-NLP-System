from flask import Flask, request, jsonify, make_response
import re
from flask_bcrypt import Bcrypt
from pymongo import MongoClient
from datetime import datetime, timedelta, timezone
import jwt
import sys
import os

# Minimal JWT check
if not hasattr(jwt, 'encode'):
    print("[CRITICAL] Naming conflict detected! 'jwt' module is missing 'encode'.")
    print("Ensure you are running the app with the virtual environment's Python.")
    sys.exit(1)

import io
import base64
import pyotp
import qrcode
from bson import ObjectId
from flask_cors import CORS

print("=" * 50)
print(f"PYTHON EXE: {sys.executable}")
print(f"JWT FILE: {jwt.__file__}")
print(f"JWT HAS ENCODE: {hasattr(jwt, 'encode')}")
print(f"JWT VERSION: {jwt.__version__}")
print("=" * 50)

# ----------------- APP SETUP -----------------
app = Flask(__name__)

# Standard Flask-CORS configuration
CORS(
    app,
    supports_credentials=True,
    origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176"
    ],
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"]
)

# ----------------- LOGGING -----------------
@app.before_request
def log_request_info():
    try:
        origin = request.headers.get('Origin', 'No Origin')
        print(f"[IN] {request.method} {request.path} from {request.remote_addr} (Origin: {origin})")
    except Exception as e:
        print(f"Logging before_request error: {e}")

@app.after_request
def log_response_info(response):
    try:
        # Manual CORS fallback for errors (Flask-CORS handles success cases)
        origin = request.headers.get('Origin')
        if origin and 'localhost' in origin and 'Access-Control-Allow-Origin' not in response.headers:
            response.headers['Access-Control-Allow-Origin'] = origin
            response.headers['Access-Control-Allow-Credentials'] = 'true'
            response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
            response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
            
        print(f"[OUT] {request.method} {request.path} -> {response.status}")
    except Exception as e:
        print(f"Logging after_request error: {e}")
    return response

@app.errorhandler(Exception)
def handle_exception(e):
    # Handle both HTTP and non-HTTP exceptions
    print(f"[ERROR] Global Handler: {str(e)}")
    res = jsonify({"error": str(e)})
    
    # Manually add CORS here too, just in case
    origin = request.headers.get('Origin')
    if origin and 'localhost' in origin:
        res.headers['Access-Control-Allow-Origin'] = origin
        res.headers['Access-Control-Allow-Credentials'] = 'true'
        
    return res, 500

bcrypt = Bcrypt(app)

# ----------------- CONFIG -----------------
app.config['SECRET_KEY'] = 'your-secret-key'
TOKEN_EXPIRATION_DAYS = 7

MONGO_URI = "mongodb+srv://sanjayy123:Sanjay%402004@cluster0.s0tfcpn.mongodb.net/?retryWrites=true&w=majority"
client = MongoClient(MONGO_URI)

db = client['cybercrime_platform']
users_collection = db['users']
complaints_collection = db['complaints']
admins_collection = db['admins']
police_collection = db['police']

users_collection.create_index([("email", 1)], unique=True)
admins_collection.create_index([("email", 1)], unique=True)
police_collection.create_index([("email", 1)], unique=True)

# Helper to ensure initial admin/police if needed
def ensure_default_roles():
    if not admins_collection.find_one({"email": "admin@gmail.com"}):
        admins_collection.insert_one({
            "username": "Super Admin",
            "email": "admin@gmail.com",
            "password": bcrypt.generate_password_hash("admin123").decode('utf-8'),
            "role": "admin"
        })
    if not police_collection.find_one({"email": "police@gmail.com"}):
        police_collection.insert_one({
            "username": "Station Officer",
            "email": "police@gmail.com",
            "password": bcrypt.generate_password_hash("police123").decode('utf-8'),
            "role": "police",
            "mfa_enabled": False,
            "mfa_secret": None,
            "mfa_backup_codes": [],
            "mfa_failed_attempts": 0,
            "mfa_locked_until": None,
            "mfa_last_used_otp": None
        })

ensure_default_roles()

# ----------------- JWT -----------------
def create_jwt_token(user_id):
    payload = {
        'user_id': str(user_id),
        'exp': datetime.now(timezone.utc) + timedelta(days=TOKEN_EXPIRATION_DAYS)
    }
    return jwt.encode(payload, app.config['SECRET_KEY'], algorithm="HS256")
def decode_jwt_token(token):
    if not token:
        print("[ERROR] No token found in request cookies")
        return None
    try:
        if not hasattr(jwt, 'decode'):
            print("[ERROR] JWT module has no 'decode' attribute. Environment issue.")
            return None
        payload = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
        return payload['user_id']
    except jwt.ExpiredSignatureError:
        print("[ERROR] JWT Token has expired")
        return None
    except jwt.InvalidTokenError:
        print("[ERROR] Invalid JWT Token")
        return None
    except Exception as e:
        print(f"[ERROR] JWT Error: {str(e)}")
        return None

def email_exists(email):
    """Check across all relevant collections to prevent duplicate emails."""
    if users_collection.find_one({"email": email}): return True
    if admins_collection.find_one({"email": email}): return True
    if police_collection.find_one({"email": email}): return True
    return False

# Helper for MongoDB Serialization
def serialize_doc(doc):
    if not doc: return None
    # Only stringify _id if it exists (handles nested objects)
    if "_id" in doc:
        doc["_id"] = str(doc["_id"])
        
    for key, value in doc.items():
        if isinstance(value, datetime):
            doc[key] = value.isoformat()
        elif isinstance(value, list):
            for i, item in enumerate(value):
                if isinstance(item, dict):
                    value[i] = serialize_doc(item)
    return doc

# Helper for secure role checks
def get_user_by_id(user_id):
    if not user_id: 
        return None
    try:
        oid = ObjectId(user_id)
        # Check all relevant collections
        user = admins_collection.find_one({"_id": oid})
        if not user:
            user = police_collection.find_one({"_id": oid})
        if not user:
            user = users_collection.find_one({"_id": oid})
        return user
    except:
        print(f"[ERROR] Invalid User ID format: {user_id}")
        return None

# ----------------- ML MODEL (NLP Classifier) -----------------
from nlp_classifier import CybercrimeClassifier
classifier = CybercrimeClassifier()

# ----------------- REGISTER -----------------
@app.route('/register', methods=['POST'])
def register():
    try:
        data = request.json
        # Use timezone-aware UTC datetime
        user = {
            "username": data["username"],
            "email": data["email"],
            "password": bcrypt.generate_password_hash(data["password"]).decode('utf-8'),
            "role": data.get("role", "user"),
            "created_at": datetime.now(timezone.utc)
        }
        
        if users_collection.find_one({"email": user["email"]}):
            return jsonify({"error": "User already exists"}), 400
            
        result = users_collection.insert_one(user)
        token = create_jwt_token(result.inserted_id)
        res = make_response(jsonify({
            "message": "Registered",
            "user": {
                "_id": str(result.inserted_id),
                "username": user["username"],
                "email": user["email"],
                "role": user["role"]
            }
        }))
        res.set_cookie("token", token, httponly=True, samesite="Lax")
        return res
    except Exception as e:
        print(f"[REGISTER ERROR] {str(e)}")
        return jsonify({"error": f"Database error: {str(e)}"}), 500

# ----------------- LOGIN -----------------
@app.route('/login', methods=['POST'])
def login():
    data = request.json
    user = users_collection.find_one({"email": data["email"]})
    if not user or not bcrypt.check_password_hash(user["password"], data["password"]):
        return jsonify({"error": "Invalid credentials"}), 401
    if user.get("is_blocked"):
        return jsonify({"error": "Account blocked. Contact admin."}), 403
    token = create_jwt_token(user["_id"])
    res = make_response(jsonify({
        "user": {
            "_id": str(user["_id"]),
            "username": user["username"],
            "email": user["email"],
            "role": user.get("role", "user")
        }
    }))
    res.set_cookie("token", token, httponly=True, samesite="Lax")
    return res

@app.route('/login/admin', methods=['POST'])
def admin_login():
    data = request.json
    user = admins_collection.find_one({"email": data["email"]})
    if not user or not bcrypt.check_password_hash(user["password"], data["password"]):
        return jsonify({"error": "Invalid admin credentials"}), 401
    token = create_jwt_token(user["_id"])
    res = make_response(jsonify({
        "user": {
            "_id": str(user["_id"]),
            "username": user["username"],
            "email": user["email"],
            "role": "admin"
        }
    }))
    res.set_cookie("token", token, httponly=True, samesite="Lax")
    return res

@app.route('/login/police', methods=['POST'])
def police_login():
    data = request.json
    user = police_collection.find_one({"email": data["email"]})
    if not user or not bcrypt.check_password_hash(user["password"], data["password"]):
        return jsonify({"error": "Invalid police credentials"}), 401

    # Check if account is locked due to failed MFA attempts
    if user.get("mfa_locked_until"):
        lock_time = user["mfa_locked_until"]
        if isinstance(lock_time, datetime) and datetime.now(timezone.utc) < lock_time.replace(tzinfo=timezone.utc) if lock_time.tzinfo is None else datetime.now(timezone.utc) < lock_time:
            return jsonify({"error": "Account temporarily locked due to too many failed MFA attempts. Try again in 15 minutes."}), 429

    # Generate a short-lived temporary token for the MFA step (5 min window)
    temp_payload = {
        'user_id': str(user["_id"]),
        'purpose': 'mfa_verification',
        'exp': datetime.now(timezone.utc) + timedelta(minutes=5)
    }
    temp_token = jwt.encode(temp_payload, app.config['SECRET_KEY'], algorithm="HS256")

    if not user.get("mfa_enabled"):
        # First-time MFA setup: generate secret + QR code
        secret = pyotp.random_base32()
        totp = pyotp.TOTP(secret)
        uri = totp.provisioning_uri(
            name=user["email"],
            issuer_name="CyberCrime Police Portal"
        )

        # Generate QR code as base64 PNG
        qr = qrcode.make(uri)
        buffer = io.BytesIO()
        qr.save(buffer, format="PNG")
        qr_base64 = base64.b64encode(buffer.getvalue()).decode()

        # Store the secret temporarily (not confirmed until setup verification)
        police_collection.update_one(
            {"_id": user["_id"]},
            {"$set": {"mfa_secret": secret}}
        )

        print(f"[MFA] Setup initiated for {user['email']}")
        return jsonify({
            "mfa_required": True,
            "mfa_setup": True,
            "qr_code": f"data:image/png;base64,{qr_base64}",
            "manual_key": secret,
            "temp_token": temp_token
        })
    else:
        # MFA already set up — ask for TOTP code
        print(f"[MFA] Verification requested for {user['email']}")
        return jsonify({
            "mfa_required": True,
            "mfa_setup": False,
            "temp_token": temp_token
        })

# ----------------- POLICE MFA VERIFICATION -----------------
@app.route('/police/mfa/verify-setup', methods=['POST'])
def police_mfa_verify_setup():
    """Verify TOTP code during first-time MFA setup and activate MFA."""
    data = request.json
    temp_token = data.get("temp_token")
    totp_code = data.get("totp_code")

    # Decode temporary token
    try:
        payload = jwt.decode(temp_token, app.config['SECRET_KEY'], algorithms=["HS256"])
        if payload.get('purpose') != 'mfa_verification':
            return jsonify({"error": "Invalid token"}), 401
    except jwt.ExpiredSignatureError:
        return jsonify({"error": "MFA session expired. Please login again."}), 401
    except jwt.InvalidTokenError:
        return jsonify({"error": "Invalid token"}), 401

    user = police_collection.find_one({"_id": ObjectId(payload["user_id"])})
    if not user or not user.get("mfa_secret"):
        return jsonify({"error": "MFA setup not initiated"}), 400

    # Verify the TOTP code from the authenticator app
    totp = pyotp.TOTP(user["mfa_secret"])
    if not totp.verify(totp_code, valid_window=1):
        return jsonify({"error": "Invalid verification code. Make sure your authenticator app time is synced."}), 401

    # Generate 8 one-time backup recovery codes
    backup_codes = [pyotp.random_base32()[:8] for _ in range(8)]
    hashed_backups = [bcrypt.generate_password_hash(code).decode('utf-8') for code in backup_codes]

    # Mark MFA as enabled
    police_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "mfa_enabled": True,
            "mfa_backup_codes": hashed_backups,
            "mfa_failed_attempts": 0,
            "mfa_locked_until": None
        }}
    )

    print(f"[MFA] Successfully enabled for {user['email']}")

    # Issue full JWT session token
    token = create_jwt_token(user["_id"])
    res = make_response(jsonify({
        "user": {
            "_id": str(user["_id"]),
            "username": user["username"],
            "email": user["email"],
            "role": "police"
        },
        "backup_codes": backup_codes  # Show ONCE — user must save these
    }))
    res.set_cookie("token", token, httponly=True, samesite="Lax")
    return res

@app.route('/police/mfa/verify', methods=['POST'])
def police_mfa_verify():
    """Verify TOTP code during regular police login."""
    data = request.json
    temp_token = data.get("temp_token")
    totp_code = data.get("totp_code")
    use_backup = data.get("use_backup", False)

    # Decode temporary token
    try:
        payload = jwt.decode(temp_token, app.config['SECRET_KEY'], algorithms=["HS256"])
        if payload.get('purpose') != 'mfa_verification':
            return jsonify({"error": "Invalid token"}), 401
    except jwt.ExpiredSignatureError:
        return jsonify({"error": "MFA session expired. Please login again."}), 401
    except jwt.InvalidTokenError:
        return jsonify({"error": "Invalid token"}), 401

    user = police_collection.find_one({"_id": ObjectId(payload["user_id"])})
    if not user:
        return jsonify({"error": "User not found"}), 401

    # Check lockout status
    if user.get("mfa_locked_until"):
        lock_time = user["mfa_locked_until"]
        lock_aware = lock_time.replace(tzinfo=timezone.utc) if lock_time.tzinfo is None else lock_time
        if datetime.now(timezone.utc) < lock_aware:
            return jsonify({"error": "Account locked due to too many failed attempts. Try again later."}), 429

    verified = False

    if use_backup:
        # Check against backup recovery codes
        for i, hashed_code in enumerate(user.get("mfa_backup_codes", [])):
            if bcrypt.check_password_hash(hashed_code, totp_code):
                # Remove the used backup code
                remaining = user["mfa_backup_codes"][:i] + user["mfa_backup_codes"][i+1:]
                police_collection.update_one(
                    {"_id": user["_id"]},
                    {"$set": {"mfa_backup_codes": remaining}}
                )
                verified = True
                print(f"[MFA] Backup code used by {user['email']}. {len(remaining)} codes remaining.")
                break
    else:
        # Standard TOTP verification
        totp = pyotp.TOTP(user["mfa_secret"])
        if totp.verify(totp_code, valid_window=1):
            # Replay prevention: reject if this exact OTP was already used
            if user.get("mfa_last_used_otp") != totp_code:
                verified = True
                police_collection.update_one(
                    {"_id": user["_id"]},
                    {"$set": {"mfa_last_used_otp": totp_code}}
                )

    if not verified:
        # Increment failed attempts counter
        attempts = user.get("mfa_failed_attempts", 0) + 1
        update_fields = {"mfa_failed_attempts": attempts}

        if attempts >= 5:
            # Lock account for 15 minutes after 5 consecutive failures
            update_fields["mfa_locked_until"] = datetime.now(timezone.utc) + timedelta(minutes=15)
            print(f"[MFA] Account LOCKED for {user['email']} after {attempts} failed attempts")

        police_collection.update_one({"_id": user["_id"]}, {"$set": update_fields})
        remaining_attempts = max(0, 5 - attempts)
        return jsonify({
            "error": f"Invalid verification code. {remaining_attempts} attempts remaining."
        }), 401

    # Success: reset failed attempts and issue JWT
    police_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"mfa_failed_attempts": 0, "mfa_locked_until": None}}
    )

    print(f"[MFA] Verified successfully for {user['email']}")
    token = create_jwt_token(user["_id"])
    res = make_response(jsonify({
        "user": {
            "_id": str(user["_id"]),
            "username": user["username"],
            "email": user["email"],
            "role": "police"
        }
    }))
    res.set_cookie("token", token, httponly=True, samesite="Lax")
    return res

# ----------------- CHECK AUTH -----------------
@app.route('/check', methods=['GET'])
def check_auth():
    token = request.cookies.get("token")
    user_id = decode_jwt_token(token)
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify({
        "user": {
            "_id": str(user["_id"]),
            "username": user["username"],
            "email": user["email"],
            "role": user.get("role", "user")
        }
    })

# ----------------- LOGOUT -----------------
@app.route('/logout', methods=['GET', 'POST'])
def logout():
    res = make_response(jsonify({"message": "Logged out"}))
    res.set_cookie("token", "", expires=0, httponly=True, samesite="Lax")
    return res

# ----------------- COMPLAINTS -----------------
@app.route('/validate_complaint', methods=['POST'])
def validate_complaint():
    token = request.cookies.get("token")
    user_id = decode_jwt_token(token)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    text = data.get("complaint", "")

    # Run the NLP classifier (handles validation + confidence internally)
    result = classifier.predict(text)

    # Only persist to DB if it's a valid cybercrime detection
    if result.get("is_cybercrime"):
        complaints_collection.insert_one({
            "user_id": user_id,
            "complaint_text": text,
            "crime_type": result["crime_type"],
            "confidence": result["confidence"],
            "status": "pending",
            "created_at": datetime.now(timezone.utc)
        })

    return jsonify(result)

@app.route('/submit_detailed_complaint', methods=['POST'])
def submit_detailed_complaint():
    token = request.cookies.get("token")
    user_id = decode_jwt_token(token)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401
    data = request.json
    complaint_data = {
        "full_name": data.get("full_name"),
        "contact": data.get("contact"),
        "address": data.get("address"),
        "id_details": data.get("id_details"),
        "category": data.get("category"),
        "description": data.get("description"),
        "incident_date": data.get("incident_date"),
        "location": data.get("location"),
        "status": "pending",
        "updated_at": datetime.utcnow(),
        "audit_log": [
            {
                "action": "Complaint Filed",
                "timestamp": datetime.utcnow(),
                "details": "User submitted detailed official complaint."
            }
        ]
    }
    complaint_id = data.get("complaint_id")
    if complaint_id:
        complaints_collection.update_one({"_id": ObjectId(complaint_id), "user_id": user_id}, {"$set": complaint_data})
        return jsonify({"message": "Updated", "id": complaint_id})
    else:
        complaint_data["user_id"] = user_id
        complaint_data["created_at"] = datetime.utcnow()
        result = complaints_collection.insert_one(complaint_data)
        return jsonify({"message": "Success", "id": str(result.inserted_id)})

@app.route('/complaints', methods=['GET'])
def get_complaints():
    token = request.cookies.get("token")
    user_id = decode_jwt_token(token)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401
    data = [serialize_doc(d) for d in complaints_collection.find({"user_id": user_id})]
    return jsonify(data)

# ----------------- ADMIN DASHBOARD -----------------
@app.route('/admin/users', methods=['GET'])
def admin_users():
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    users = [serialize_doc(u) for u in users_collection.find({}, {"password": 0})]
    return jsonify(users)

@app.route('/admin/complaints', methods=['GET'])
def admin_complaints():
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    data = [serialize_doc(d) for d in complaints_collection.find()]
    return jsonify(data)

@app.route('/admin/complaints/<id>', methods=['DELETE'])
def admin_delete_complaint(id):
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    complaints_collection.delete_one({"_id": ObjectId(id)})
    return jsonify({"message": "Deleted"})

@app.route('/admin/users/<id>/block', methods=['PUT'])
def admin_block_user(id):
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    data = request.json
    users_collection.update_one({"_id": ObjectId(id)}, {"$set": {"is_blocked": data.get("is_blocked", False)}})
    return jsonify({"message": "Status updated"})

# ----------------- ADMIN POLICE MANAGEMENT -----------------
@app.route('/admin/police', methods=['GET'])
def admin_police():
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    police = [serialize_doc(p) for p in police_collection.find({}, {"password": 0})]
    return jsonify(police)

@app.route('/admin/police/add', methods=['POST'])
def admin_add_police():
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    
    data = request.json
    email = data.get("email")
    
    if email_exists(email):
        return jsonify({"error": "Email already registered in system"}), 400
        
    new_officer = {
        "username": data.get("username"),
        "email": email,
        "password": bcrypt.generate_password_hash(data.get("password")).decode('utf-8'),
        "role": "police",
        "mfa_enabled": False,
        "mfa_secret": None,
        "mfa_backup_codes": [],
        "mfa_failed_attempts": 0,
        "mfa_locked_until": None,
        "mfa_last_used_otp": None,
        "created_at": datetime.now(timezone.utc)
    }
    
    result = police_collection.insert_one(new_officer)
    return jsonify({"message": "Police officer created", "id": str(result.inserted_id)})

@app.route('/admin/police/<id>', methods=['DELETE'])
def admin_delete_police(id):
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    police_collection.delete_one({"_id": ObjectId(id)})
    return jsonify({"message": "Police account purged"})

@app.route('/admin/police/<id>/block', methods=['PUT'])
def admin_block_police(id):
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    data = request.json
    police_collection.update_one({"_id": ObjectId(id)}, {"$set": {"is_blocked": data.get("is_blocked", False)}})
    return jsonify({"message": "Police status updated"})

# ----------------- POLICE DASHBOARD -----------------
@app.route('/police/complaints', methods=['GET'])
def police_complaints():
    token = request.cookies.get("token")
    user_id = decode_jwt_token(token)
    user = get_user_by_id(user_id)
    
    if not user:
        print(f"[ERROR] Police Access Denied: No user found for ID {user_id}")
        return jsonify({"error": "Session Invalid"}), 401
        
    role = user.get("role")
    if role != "police" and role != "admin":
        print(f"[ERROR] Police Access Denied: User {user.get('email')} has role {role}")
        return jsonify({"error": "Insufficient Privileges"}), 403
        
    data = [serialize_doc(d) for d in complaints_collection.find()]
    return jsonify(data)

@app.route('/police/update/<id>', methods=['PUT'])
def update_status(id):
    token = request.cookies.get("token")
    user = get_user_by_id(decode_jwt_token(token))
    if not user or (user.get("role") != "police" and user.get("role") != "admin"):
        return jsonify({"error": "Forbidden"}), 403
    data = request.json
    status = data.get("status")
    remarks = data.get("remarks")
    complaints_collection.update_one({"_id": ObjectId(id)}, {
        "$set": {"status": status, "remarks": remarks, "updated_at": datetime.utcnow()},
        "$push": {"audit_log": {"action": f"Status Updated: {status}", "timestamp": datetime.utcnow(), "details": remarks or "No remarks provided."}}
    })
    return jsonify({"message": "Updated"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True, use_reloader=False)