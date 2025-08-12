from flask import Flask, request, jsonify
from flask_cors import CORS
import face_recognition
import numpy as np
import os
import cv2
from datetime import datetime
import pickle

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

# Utility to save encodings
def save_encodings():
    with open(ENCODINGS_FILE, 'wb') as f:
        pickle.dump(known_faces, f)

@app.route('/register', methods=['POST'])
def register():
    file = request.files['file']
    name = request.form['name']
    roll = request.form['roll']

    image = face_recognition.load_image_file(file)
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

@app.route('/track', methods=['POST'])
def track():
    file = request.files['file']
    image = face_recognition.load_image_file(file)
    encodings = face_recognition.face_encodings(image)

    if not encodings:
        return jsonify({'message': 'No face detected'}), 400

    current_encoding = encodings[0]
    for face in known_faces:
        match = face_recognition.compare_faces([face['encoding']], current_encoding)[0]
        if match:
            mark_attendance(face['name'], face['roll'])
            return jsonify({'message': f"Attendance marked for {face['name']}"}), 200

    return jsonify({'message': 'Face not recognized'}), 404

def mark_attendance(name, roll):
    now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    with open(ATTENDANCE_FILE, 'a') as f:
        f.write(f'{name},{roll},{now}\n')

if __name__ == '__main__':
    app.run(debug=True)
