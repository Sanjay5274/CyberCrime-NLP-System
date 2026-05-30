import jwt
import sys
print(f"JWT version: {getattr(jwt, '__version__', 'unknown')}")
print(f"JWT file: {jwt.__file__}")
print(f"Has encode: {hasattr(jwt, 'encode')}")
if hasattr(jwt, 'encode'):
    print("Testing encode: ", jwt.encode({'test': 'data'}, 'secret', algorithm='HS256'))
