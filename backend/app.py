from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import hashlib
import jwt
import datetime
from functools import wraps
import os

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing

# JWT secret key (should use environment variables in production)
app.config['SECRET_KEY'] = 'your-secret-key-here'

# MySQL database configuration
DB_CONFIG = {
    'host': 'localhost',
    'database': 'team03_db',
    'user': 'root',
    'password': 'your_mysql_password'  
}

def get_db_connection():
    """Establish database connection"""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def hash_password(password):
    """Hash password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

def token_required(f):
    """JWT authentication decorator"""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            if token.startswith('Bearer '):
                token = token[7:]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
        except:
            return jsonify({'message': 'Token is invalid!'}), 401
        
        return f(*args, **kwargs)
    return decorated

@app.route('/api/register', methods=['POST'])
def register():
    """User registration endpoint"""
    try:
        data = request.get_json()
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        
        # Validate required fields
        if not all([name, email, password]):
            return jsonify({'error': 'All fields are required'}), 400
        
        # Validate SFSU email
        if not email.lower().endswith('@sfsu.edu'):
            return jsonify({'error': 'Only @sfsu.edu email addresses are allowed'}), 400
        
        # Establish database connection
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        
        # Check if email already exists
        cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            return jsonify({'error': 'Email already registered'}), 400
        
        # Insert new user
        hashed_password = hash_password(password)
        cursor.execute(
            "INSERT INTO users (name, email, password, created_at) VALUES (%s, %s, %s, %s)",
            (name, email, hashed_password, datetime.datetime.now())
        )
        connection.commit()
        
        # Get new user ID
        user_id = cursor.lastrowid
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': user_id,
            'email': email,
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'message': 'Registration successful',
            'user': {
                'id': user_id,
                'name': name,
                'email': email
            },
            'token': token
        }), 201
        
    except Exception as e:
        print(f"Registration error: {e}")
        return jsonify({'error': 'Registration failed'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if not all([email, password]):
            return jsonify({'error': 'Email and password are required'}), 400
        
        # Validate SFSU email
        if not email.lower().endswith('@sfsu.edu'):
            return jsonify({'error': 'Only @sfsu.edu email addresses are allowed'}), 400
        
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        
        # Find user
        hashed_password = hash_password(password)
        cursor.execute(
            "SELECT id, name, email FROM users WHERE email = %s AND password = %s",
            (email, hashed_password)
        )
        user = cursor.fetchone()
        
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': user[0],
            'email': user[2],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'message': 'Login successful',
            'user': {
                'id': user[0],
                'name': user[1],
                'email': user[2]
            },
            'token': token
        }), 200
        
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({'error': 'Login failed'}), 500

@app.route('/api/users', methods=['GET'])
@token_required
def get_users():
    """Get all users (authentication required)"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        cursor.execute("SELECT id, name, email, created_at FROM users")
        users = cursor.fetchall()
        
        users_list = []
        for user in users:
            users_list.append({
                'id': user[0],
                'name': user[1],
                'email': user[2],
                'created_at': user[3].isoformat() if user[3] else None
            })
        
        cursor.close()
        connection.close()
        
        return jsonify({'users': users_list}), 200
        
    except Exception as e:
        print(f"Get users error: {e}")
        return jsonify({'error': 'Failed to fetch users'}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'OK', 'message': 'Backend API is running'}), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=8001)
