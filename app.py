from flask import Flask, render_template, request, redirect, url_for, send_from_directory, jsonify, send_file # Importar jsonify para test uploads.py
import os
from werkzeug.utils import secure_filename
from inferencia.imgs import process_image 
from inferencia.videos import process_video

from upload_scrpts import UploadManager

from uploads import save_file # Importar la función save_file desde uploads.py (prueba)
import json
import zipfile


app = Flask(__name__)


# Configuración
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads", "videos")

ALLOWED_EXTENSIONS = {'mp4', 'webm', 'ogg', 'avi', 'mov'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024  # 500 MB

uploader = UploadManager(app)
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def index():
    files = uploader.list_files()
    videos = []
    for filename in os.listdir(app.config['UPLOAD_FOLDER']):
        if allowed_file(filename):
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            size = os.path.getsize(file_path)
            videos.append({
                'filename': filename,
                'size': round(size / (1024 * 1024), 2),
                'url': url_for('play_video', filename=filename)
            })

    filename_result = request.args.get('filename_result')
    count = request.args.get('count')

    return render_template('index.html', videos=videos, filename_result=filename_result, count=count)

@app.route('/upload', methods=['POST'])
def upload_file():
    return uploader.save_file()


@app.route('/play/<filename>')
def play_video(filename):
    return render_template('player.html', filename=filename)

@app.route('/video/<filename>')
def video_file(filename):
    return uploader.serve_file(filename)


# Actvar el modelo y procesar imagen para devolver la cantidad de papas detectadas y una imagen
@app.route('/activate_model', methods=['POST'])
def activate_model():
    file_path, file_type = save_file()  # guarda el archivo en uploads/
    if not file_path:
        return "No se subió archivo", 400
    
    # Obtener la ruta completa del archivo guardado
    full_path = os.path.join(app.root_path, file_path.lstrip('/'))

    #=========================== Procesamiento de archivos ========================================
    if file_type == "image":
        result_path_processed, count_papas, model_name, fecha, hora = process_image(full_path)
    elif file_type == "video":
        result_path_processed, count_papas, model_name, fecha, hora = process_video(full_path)


    #=========================== Crear diccionario con todos los datos ==========================
    data = {
        "type": file_type,
        "result_path_processed": result_path_processed,
        "count_papas": count_papas,
        "model_name": model_name,
        "fecha": fecha,
        "hora": hora,
        "original_file": file_path
    }

    #=========================== creaer archivo .json ========================================
    historial_path = os.path.join(BASE_DIR, "static", "resultados", "jsons")
    os.makedirs(historial_path, exist_ok=True)
    fecha_safe = fecha.replace("/", "_")  
    hora_safe  = hora.replace(":", "_")  

    json_file_name = f"result_{model_name}_{fecha_safe}_{hora_safe}.json"    

    json_path = os.path.join(historial_path, json_file_name)
    with open(json_path, 'w', encoding="utf-8") as json_file:
        json.dump(data, json_file, indent=4, ensure_ascii=False)


    # Devolver respuesta JSON con los resultados y tipo de archivo
    return jsonify({
        "type": file_type,
        "result_path_processed": result_path_processed,
        "count_papas": count_papas
    })


#funcion para obtener los metadatos para los resultados
@app.route("/api/results", methods=["GET"])
def get_results():
    json_dir = os.path.join(app.root_path, "static", "resultados", "jsons")

    results = []

    for file in sorted(os.listdir(json_dir)):
        if file.endswith(".json"):
            with open(os.path.join(json_dir, file), "r", encoding="utf-8") as f:
                results.append(json.load(f))

    return jsonify(results)


#funcion para descargar todo el historial
@app.route("/download-files", methods=["GET"])
def download_files():
    base_dir = app.root_path

    imgs_dir = os.path.join(base_dir, "static", "resultados", "imgs")
    videos_dir = os.path.join(base_dir, "static", "resultados", "videos")

    zip_path = os.path.join(base_dir, "static", "resultados", "archivos_procesados.zip")

    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zipf:

        # Agregar imágenes
        if os.path.exists(imgs_dir):
            for filename in os.listdir(imgs_dir):
                file_path = os.path.join(imgs_dir, filename)
                if os.path.isfile(file_path):
                    zipf.write(file_path, arcname=f"imagenes/{filename}")

        # Agregar videos
        if os.path.exists(videos_dir):
            for filename in os.listdir(videos_dir):
                file_path = os.path.join(videos_dir, filename)
                if os.path.isfile(file_path):
                    zipf.write(file_path, arcname=f"videos/{filename}")

    return send_file(
        zip_path,
        as_attachment=True,
        download_name="archivos_procesados.zip"
    )





# redirecciones a subpaginas
@app.route('/count-papas')
def count_papas():
    return render_template('count_papas.html')

# index
@app.route('/inicio')
def inicio():
    return render_template('index.html')

# resultados
@app.route('/resultados')
def resultados():
    return render_template('resultados.html')

#funcion de prueba para uploads.py
#@app.route("/guardar_archivo", methods=["POST"])
#def guardar_archivo_route():
#    file_path = save_file()  # guarda el archivo en uploads/
#    if not file_path:
#        return "No se subió archivo", 400    

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)