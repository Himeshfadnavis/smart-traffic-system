import cv2
import numpy as np
from ultralytics import YOLO
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import threading
import time

app = FastAPI()

# Allow the frontend (React/HTML) to access this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 1. GLOBAL VARIABLES FOR JSON API ---
traffic_data = {
    "vehicles_in_lane": 0,
    "signal_state": "RED",
    "locked_green_time": 0.0,
    "red_wait_timer": 5.0,
    "emergency_detected": False,
    "green_wave_active": False,
    "calculated_time": 10.0
}
current_frame_bytes = None 

# --- 2. CONFIGURATION & YOLO SETUP ---
model = YOLO('yolov8n.pt') 
video_path = 'video.mp4'  # Matches your reference file
vehicle_classes = [2, 3, 5, 7] 

roi_points = np.array([
    [248, 231], [750, 232], [1102, 601], [49, 601]
], np.int32)

BASE_GREEN_TIME = 10   
MAX_GREEN_TIME = 60    
TIME_WEIGHTS = {2: 2.0, 3: 1.0, 5: 3.5, 7: 3.5}

def is_emergency_vehicle(frame, x1, y1, x2, y2):
    vehicle_crop = frame[y1:y2, x1:x2]
    if vehicle_crop.size == 0: return False
    hsv_crop = cv2.cvtColor(vehicle_crop, cv2.COLOR_BGR2HSV)

    lower_red1, upper_red1 = np.array([0, 100, 100]), np.array([10, 255, 255])
    lower_red2, upper_red2 = np.array([160, 100, 100]), np.array([179, 255, 255])
    mask_red = cv2.inRange(hsv_crop, lower_red1, upper_red1) + cv2.inRange(hsv_crop, lower_red2, upper_red2)

    lower_white, upper_white = np.array([0, 0, 200]), np.array([180, 30, 255])
    mask_white = cv2.inRange(hsv_crop, lower_white, upper_white)

    total_pixels = vehicle_crop.shape[0] * vehicle_crop.shape[1]
    red_ratio = cv2.countNonZero(mask_red) / total_pixels
    white_ratio = cv2.countNonZero(mask_white) / total_pixels

    if red_ratio > 0.40 or white_ratio > 0.50: return True
    return False

# --- 3. BACKGROUND AI ENGINE THREAD ---
def run_ai_engine():
    global traffic_data, current_frame_bytes
    
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0

    while True: 
        if not cap.isOpened():
            cap = cv2.VideoCapture(video_path)
            
        success, frame = cap.read()
        if not success:
            cap.set(cv2.CAP_PROP_POS_FRAMES, 0) # Loop video endlessly
            continue

        results = model(frame, classes=vehicle_classes, conf=0.5, verbose=False) 
        
        vehicles_in_lane = 0
        dynamic_time_needed = 0.0 
        emergency_detected = False

        # Detection Processing
        for box in results[0].boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            cx, cy = int((x1 + x2) / 2), y2 
            cls_id = int(box.cls[0])
            
            if cv2.pointPolygonTest(roi_points, (cx, cy), False) >= 0:
                vehicles_in_lane += 1
                cv2.circle(frame, (cx, cy), 5, (0, 255, 0), -1) 
                
                if cls_id in TIME_WEIGHTS:
                    dynamic_time_needed += TIME_WEIGHTS[cls_id]
                
                if cls_id in [2, 5, 7]: 
                    if is_emergency_vehicle(frame, x1, y1, x2, y2):
                        emergency_detected = True
                        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 4)
                        cv2.putText(frame, "EMERGENCY", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 255), 2)

        cv2.polylines(frame, [roi_points], isClosed=True, color=(255, 0, 0), thickness=2)

        calculated_time = BASE_GREEN_TIME + dynamic_time_needed
        if calculated_time > MAX_GREEN_TIME:
            calculated_time = MAX_GREEN_TIME

        green_wave_triggered = vehicles_in_lane >= 8 or emergency_detected

        # State Machine Logic
        if traffic_data["signal_state"] == "RED":
            traffic_data["red_wait_timer"] -= (1 / fps) 
            if traffic_data["red_wait_timer"] <= 0:
                traffic_data["locked_green_time"] = float(calculated_time)
                traffic_data["signal_state"] = "GREEN"

        elif traffic_data["signal_state"] == "GREEN":
            if emergency_detected:
                traffic_data["locked_green_time"] = float(MAX_GREEN_TIME) 
            else:
                traffic_data["locked_green_time"] -= (1 / fps) 

            if traffic_data["locked_green_time"] <= 0:
                traffic_data["locked_green_time"] = 0.0
                traffic_data["signal_state"] = "RED"
                traffic_data["red_wait_timer"] = 10.0 

        # --- 4. VISUAL OVERLAYS BAKED INTO VIDEO ---
        cv2.putText(frame, f'Vehicles: {vehicles_in_lane}', (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (255, 255, 255), 2)
        
        light_y_pos = 100
        if traffic_data["signal_state"] == "RED":
            cv2.circle(frame, (40, light_y_pos), 20, (0, 0, 255), -1)
            cv2.putText(frame, 'NODE A: RED', (75, light_y_pos + 10), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 3)
            cv2.putText(frame, f'Required Time: {int(calculated_time)}s', (20, light_y_pos + 50), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (200, 200, 200), 2)
            cv2.putText(frame, f'Turning Green in: {int(traffic_data["red_wait_timer"])}s', (20, light_y_pos + 80), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (200, 200, 200), 2)
        
        elif traffic_data["signal_state"] == "GREEN":
            cv2.circle(frame, (40, light_y_pos), 20, (0, 255, 0), -1)
            cv2.putText(frame, 'NODE A: GREEN', (75, light_y_pos + 10), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 255, 0), 3)
            cv2.putText(frame, f'Time Remaining: {int(traffic_data["locked_green_time"])}s', (20, light_y_pos + 50), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

        fw = frame.shape[1] 
        cv2.rectangle(frame, (fw - 350, 10), (fw - 10, 100), (40, 40, 40), -1)
        cv2.putText(frame, "DOWNSTREAM (NODE B)", (fw - 340, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        
        if green_wave_triggered:
            cv2.putText(frame, "STATUS: GREEN WAVE ACTIVE", (fw - 340, 70), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
            cv2.putText(frame, "PREPARING EARLY GREEN...", (fw - 340, 90), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
        else:
            cv2.putText(frame, "STATUS: STANDARD CYCLE", (fw - 340, 70), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (150, 150, 150), 2)

        if emergency_detected:
            cv2.putText(frame, "EMERGENCY: CLEARING ALL NODES!", (20, frame.shape[0] - 50), cv2.FONT_HERSHEY_DUPLEX, 1.0, (0, 0, 255), 3)

        # Update JSON global dictionary
        traffic_data["vehicles_in_lane"] = vehicles_in_lane
        traffic_data["emergency_detected"] = emergency_detected
        traffic_data["green_wave_active"] = green_wave_triggered
        traffic_data["calculated_time"] = float(calculated_time)

        # Encode the frame so the web endpoints can stream it
        ret, buffer = cv2.imencode('.jpg', frame)
        current_frame_bytes = buffer.tobytes()

        # Small sleep to prevent maxing out CPU
        time.sleep(0.01) 

# Boot the AI thread when server starts
@app.on_event("startup")
def startup_event():
    print("Starting AI Engine in background...")
    ai_thread = threading.Thread(target=run_ai_engine, daemon=True)
    ai_thread.start()

# --- 5. FASTAPI WEB ENDPOINTS ---
def video_streamer():
    global current_frame_bytes
    while True:
        if current_frame_bytes is not None:
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + current_frame_bytes + b'\r\n')
        time.sleep(0.03) 

@app.get('/video_feed')
def video_feed():
    return StreamingResponse(video_streamer(), media_type='multipart/x-mixed-replace; boundary=frame')

@app.get('/api/traffic_data')
def get_traffic_data():
    return traffic_data