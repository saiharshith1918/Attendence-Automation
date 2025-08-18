from flask import Flask, request, jsonify
from flask_cors import CORS
import face_recognition
import numpy as np
import os
from datetime import datetime
import pickle
import base64
import cv2

app = Flask(__name__)
CORS(app)

# Storage paths
ENCODINGS_FILE = 'data/encodings.pkl'
ATTENDANCE_FILE = 'data/attendance.csv'
os.makedirs('data', exist_ok=True)

# Load existing encodings
if os.path.exists(ENCODINGS_FILE):
    with open(ENCODINGS_FILE, 'rb') as f:
        known_faces = pickle.load(f)
else:
    known_faces = []

# Save encodings utility
def save_encodings():
    with open(ENCODINGS_FILE, 'wb') as f:
        pickle.dump(known_faces, f)

# Register a face
@app.route('/register', methods=['POST'])
def register():
    data = request.json
    name = data['name']
    roll = data['roll']
    img_data = data['image']

    # Decode base64 image
    image_bytes = base64.b64decode(img_data.split(',')[1])
    np_arr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    encodings = face_recognition.face_encodings(image)
    if not encodings:
        return jsonify({'message': 'No face detected'}), 400

    face_data = {
        'name': name,
        'roll': roll,
        'encoding': encodings[0]
    }
    known_faces.append(face_data)
    save_encodings()

    return jsonify({'message': f'{name} registered successfully'}), 200

# Track attendance
@app.route('/track', methods=['POST'])
def track():
    data = request.json
    img_data = data['image']

    # Decode base64 image
    image_bytes = base64.b64decode(img_data.split(',')[1])
    np_arr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    encodings = face_recognition.face_encodings(image)
    if not encodings:
        return jsonify({'message': 'No face detected'}), 400

    current_encoding = encodings[0]
    for face in known_faces:
        match = face_recognition.compare_faces([face['encoding']], current_encoding)[0]
        if match:
            success = mark_attendance(face['name'], face['roll'])
            if success:
                return jsonify({'message': f"Attendance marked for {face['name']}"}), 200
            else:
                return jsonify({'message': f"{face['name']} already marked present today"}), 200

    return jsonify({'message': 'Face not recognized'}), 404

# Prevent duplicate attendance in one day
def mark_attendance(name, roll):
    today = datetime.now().strftime('%Y-%m-%d')

    if not os.path.exists(ATTENDANCE_FILE):
        with open(ATTENDANCE_FILE, 'w') as f:
            f.write('Name,Roll,DateTime\n')

    with open(ATTENDANCE_FILE, 'r') as f:
        lines = f.readlines()

    for line in lines:
        if line.startswith(f"{name},{roll},") and today in line:
            return False

    now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    with open(ATTENDANCE_FILE, 'a') as f:
        f.write(f"{name},{roll},{now}\n")

    return True

if __name__ == '__main__':
    app.run(debug=True)
