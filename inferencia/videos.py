import cv2
from ultralytics import YOLO
import os
from datetime import datetime

# ================= CARGA DEL MODELO (UNA SOLA VEZ) ================= #
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "yolov11nv2.pt")

model = YOLO(MODEL_PATH)

def process_video(input_video_path):
    """
    Procesa un video para detectar y contar papas usando YOLO + tracking.
    - No abre ventanas
    - Guarda video procesado
    - Cuenta papas por ID único

    return:
        output_video_path (str),
        total_papas (int)
    """

    # ================= VALIDACIÓN ================= #
    cap = cv2.VideoCapture(input_video_path)
    if not cap.isOpened():
        raise ValueError("No se pudo abrir el video")

    # ================= CARPETA DE SALIDA ================= #
    output_dir = os.path.join(BASE_DIR, "..", "static", "resultados", "videos")
    os.makedirs(output_dir, exist_ok=True)

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    model_name = os.path.basename(MODEL_PATH).replace(".pt", "")
    output_video_path = os.path.join(
        output_dir, f"video_{model_name}_{timestamp}.mp4"
    )

    # ================= PROPIEDADES DEL VIDEO ================= #
    fps = cap.get(cv2.CAP_PROP_FPS)
    if fps == 0:
        fps = 20

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    fourcc = cv2.VideoWriter_fourcc(*"X264")

    out = cv2.VideoWriter(output_video_path, fourcc, fps, (width, height))

    if not out.isOpened():
        raise RuntimeError("No se pudo crear el VideoWriter")

    # ================= VARIABLES DE CONTEO ================= #
    counted_ids = set()
    total_papas = 0

    # ================= PROCESAMIENTO ================= #
    while True:
        ret, frame = cap.read()
        if not ret:
            break

        annotated = frame.copy()

        results = model.track(
            frame,
            persist=True,
            conf=0.2,
            iou=0.5,
            tracker="bytetrack.yaml",
            device="cpu",
            verbose=False
        )

        if results[0].boxes is not None and results[0].boxes.id is not None:
            boxes = results[0].boxes.xyxy
            ids = results[0].boxes.id
            scores = results[0].boxes.conf
            classes = results[0].boxes.cls

            for box, track_id, score, cls in zip(boxes, ids, scores, classes):
                class_name = model.names[int(cls)].lower()

                if class_name == "papa":
                    track_id = int(track_id)

                    # Conteo por ID único
                    if track_id not in counted_ids:
                        counted_ids.add(track_id)
                        total_papas += 1

                    x1, y1, x2, y2 = map(int, box)
                    confidence = int(score * 100)

                    cv2.rectangle(annotated, (x1, y1), (x2, y2),
                                  (0, 255, 0), 2)

                    cv2.putText(
                        annotated,
                        f"Papa ID {track_id} ({confidence}%)",
                        (x1, y1 - 5),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.5,
                        (0, 255, 0),
                        1
                    )

        # Texto total
        cv2.putText(
            annotated,
            f"Total papas: {total_papas}",
            (20, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 0, 255),
            2
        )

        out.write(annotated)

    cap.release()
    out.release()


    # ================= RUTA PARA WEB ================= #
    web_path = "/static/resultados/videos/" + os.path.basename(output_video_path)
    fecha = datetime.now().strftime("%d/%m/%Y")
    hora  = datetime.now().strftime("%H:%M:%S") 

    return web_path, total_papas, model_name, fecha, hora
