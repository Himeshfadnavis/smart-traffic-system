import cv2
import numpy as np
from ultralytics import YOLO

# --- 1. EMERGENCY VEHICLE COLOR DETECTION ---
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

# --- 2. INITIALIZATION ---
model = YOLO('yolov8n.pt') 
video_path = 'video.mp4' 
cap = cv2.VideoCapture(video_path)

if not cap.isOpened():
    print("ERROR: Could not open video file.")
    exit()

fps = cap.get(cv2.CAP_PROP_FPS)
if fps == 0 or fps != fps: fps = 30.0

vehicle_classes = [2, 3, 5, 7] 

roi_points = np.array([
    [248, 231], [750, 232], [1102, 601], [49, 601]
], np.int32)

# --- 3. TRAFFIC LOGIC PARAMETERS ---
BASE_GREEN_TIME = 10   
MAX_GREEN_TIME = 60    

# --- NEW: VEHICLE TIME WEIGHTS (in seconds) ---
# 2: Car, 3: Motorcycle, 5: Bus, 7: Truck
TIME_WEIGHTS = {
    2: 2.0,  
    3: 1.0,  # Bikes need less time!
    5: 3.5,  # Buses need more time!
    7: 3.5   # Trucks need more time!
}

# --- 4. STATE MACHINE VARIABLES ---
signal_state = "RED"
locked_green_time = 0.0
red_wait_timer = 5.0 

print("Intelligent Traffic Engine running... Press 'q' to quit.")

while cap.isOpened():
    success, frame = cap.read()
    if not success: break

    results = model(frame, classes=vehicle_classes, conf=0.5, verbose=False) 
    
    vehicles_in_lane = 0
    # --- NEW: Variable to hold the dynamically calculated time based on vehicle type ---
    dynamic_time_needed = 0.0 
    emergency_detected = False

    for box in results[0].boxes:
        x1, y1, x2, y2 = map(int, box.xyxy[0])
        cx, cy = int((x1 + x2) / 2), y2 
        cls_id = int(box.cls[0])
        
        if cv2.pointPolygonTest(roi_points, (cx, cy), False) >= 0:
            vehicles_in_lane += 1
            cv2.circle(frame, (cx, cy), 5, (0, 255, 0), -1) 
            
            # --- NEW: Add weighted time based on the vehicle type ---
            if cls_id in TIME_WEIGHTS:
                dynamic_time_needed += TIME_WEIGHTS[cls_id]
            
            # Emergency Check
            if cls_id in [2, 5, 7]: 
                if is_emergency_vehicle(frame, x1, y1, x2, y2):
                    emergency_detected = True
                    cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 4)
                    cv2.putText(frame, "EMERGENCY", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 255), 2)

    cv2.polylines(frame, [roi_points], isClosed=True, color=(255, 0, 0), thickness=2)

    # --- 5. DYNAMIC MATH WITH WEIGHTS ---
    # Combine the base minimum time with our new weighted vehicle time pool
    calculated_time = BASE_GREEN_TIME + dynamic_time_needed
    if calculated_time > MAX_GREEN_TIME:
        calculated_time = MAX_GREEN_TIME

    # --- 6. GREEN WAVE LOGIC (NODE B COMMUNICATION) ---
    green_wave_triggered = False
    # If there are more than 8 vehicles waiting, OR an emergency is coming, signal the next intersection
    if vehicles_in_lane >= 8 or emergency_detected:
        green_wave_triggered = True

    # State Machine Logic
    if signal_state == "RED":
        red_wait_timer -= (1 / fps) 
        if red_wait_timer <= 0:
            locked_green_time = float(calculated_time)
            signal_state = "GREEN"

    elif signal_state == "GREEN":
        if emergency_detected:
            locked_green_time = float(MAX_GREEN_TIME) 
        else:
            locked_green_time -= (1 / fps) 

        if locked_green_time <= 0:
            locked_green_time = 0.0
            signal_state = "RED"
            red_wait_timer = 10.0 

    # --- 7. VISUAL OVERLAYS ---
    cv2.putText(frame, f'Vehicles: {vehicles_in_lane}', (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (255, 255, 255), 2)
    
    light_y_pos = 100
    if signal_state == "RED":
        cv2.circle(frame, (40, light_y_pos), 20, (0, 0, 255), -1)
        cv2.putText(frame, 'NODE A: RED', (75, light_y_pos + 10), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 3)
        cv2.putText(frame, f'Required Time: {int(calculated_time)}s', (20, light_y_pos + 50), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (200, 200, 200), 2)
        cv2.putText(frame, f'Turning Green in: {int(red_wait_timer)}s', (20, light_y_pos + 80), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (200, 200, 200), 2)
    
    elif signal_state == "GREEN":
        cv2.circle(frame, (40, light_y_pos), 20, (0, 255, 0), -1)
        cv2.putText(frame, 'NODE A: GREEN', (75, light_y_pos + 10), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 255, 0), 3)
        cv2.putText(frame, f'Time Remaining: {int(locked_green_time)}s', (20, light_y_pos + 50), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

    # --- NEW: GREEN WAVE SIMULATOR UI (Top Right) ---
    # Get frame width to position this on the right side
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

    cv2.imshow("Intelligent Traffic Management Node", frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()