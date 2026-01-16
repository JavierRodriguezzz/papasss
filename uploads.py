import os
from datetime import datetime
from flask import request

# Carpetas base
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_BASE = os.path.join(BASE_DIR, "static", "uploads")
IMAGE_FOLDER = os.path.join(UPLOAD_BASE, "imgs")
VIDEO_FOLDER = os.path.join(UPLOAD_BASE, "videos")

os.makedirs(IMAGE_FOLDER, exist_ok=True)
os.makedirs(VIDEO_FOLDER, exist_ok=True)

# Variable global
current_file = None

def save_file():
    global current_file

    if "file" not in request.files:
        return None, None  # No se recibió archivo
    
    file = request.files["file"]
    if file.filename == "":
        return None, None  # Archivo sin nombre

    # ================= EXTENSIÓN ================= #
    filename_original = file.filename
    ext = filename_original.rsplit(".", 1)[-1].lower()

    image_exts = {"jpg", "jpeg", "png", "bmp"}
    video_exts = {"mp4", "avi", "mov", "mkv"}

    # ================= TIPO ================= #
    if ext in image_exts:
        target_folder = IMAGE_FOLDER
        file_type = "image"
    elif ext in video_exts:
        target_folder = VIDEO_FOLDER
        file_type = "video"
    else:
        return None, None  # tipo no soportado

    # ================= NOMBRE ÚNICO ================= #
    filename = datetime.now().strftime("%Y%m%d%H%M%S_") + filename_original
    filepath = os.path.join(target_folder, filename)

    file.save(filepath)
    current_file = filename

    # Ruta relativa para web
    web_path = f"/{target_folder}/{filename}"

    return web_path, file_type
