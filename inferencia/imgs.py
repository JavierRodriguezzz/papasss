# archivo: processor_image.py
import cv2
from ultralytics import YOLO
import os
from datetime import datetime


# Cargar modelo solo una vez al iniciar Flask
BASE_DIR = os.path.dirname(os.path.abspath(__file__)) # extrae la ruta del directorio actual sin importar donde se ejecute
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "yolov11nv2.pt") # ruta del modelo

model = YOLO(MODEL_PATH)

def process_image(input_image_path):
    """
    Procesa una imagen para detectar y contar papas usando YOLOv8.
    input_image_path: ruta de la imagen subida
    return: ruta de la imagen procesada
    """

    # Carpeta de resultados
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    output_dir = os.path.join(BASE_DIR, "..", "static","resultados", "imgs")
    os.makedirs(output_dir, exist_ok=True)

    # Nombre único
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    model_name = os.path.basename(MODEL_PATH).replace(".pt", "")
    output_image_path = os.path.join(output_dir, f"img_{model_name}_{timestamp}.jpg")

    # Leer imagen
    image = cv2.imread(input_image_path)
    if image is None:
        raise ValueError("No se pudo abrir la imagen.")

    # Ajuste de tamaño de la img
    target_width = 460  # o el valor que tú quieras
    h, w = image.shape[:2]
    scale = target_width / w
    new_w = int(w * scale)
    new_h = int(h * scale)
    image = cv2.resize(image, (new_w, new_h), interpolation=cv2.INTER_AREA)

    annotated = image.copy()

    # Detección
    results = model(image, conf=0.4, device="cpu", verbose=False)

    count_papas = 0

    # Procesar detecciones
    if results[0].boxes is not None:
        boxes = results[0].boxes.xyxy
        classes = results[0].boxes.cls
        scores = results[0].boxes.conf

        for box, cls, score in zip(boxes, classes, scores):
            class_name = model.names[int(cls)]
            if class_name.lower() == "papa":  # ajusta según tu clase
                count_papas += 1
                x1, y1, x2, y2 = map(int, box)
                confidence = int(score * 100)
                # Dibujar caja y texto
                cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(annotated,
                            f"Papa {count_papas} ({confidence}%)",
                            (x1, y1 - 5),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.5,
                            (0, 255, 0),
                            1)

    # Texto total
    cv2.putText(annotated,
                f"Total papas: {count_papas}",
                (20, 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                1,
                (0, 0, 255),
                2)

    # Guardar imagen procesada
    cv2.imwrite(output_image_path, annotated)
    print(f"Imagen procesada guardada en: {output_image_path}")
    print(f"Total de papas: {count_papas}")
    web_path = "/static/resultados/imgs/" + os.path.basename(output_image_path) # ruta para web
    fecha = datetime.now().strftime("%d/%m/%Y")
    hora  = datetime.now().strftime("%H:%M:%S") 
    return web_path, count_papas, model_name, fecha, hora