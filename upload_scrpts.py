import os
from flask import request, redirect, url_for, send_from_directory
from werkzeug.utils import secure_filename

class UploadManager:

    def __init__(self, app):
        self.app = app
        self.upload_folder = app.config['UPLOAD_FOLDER']
        self.allowed_extensions = {
            'mp4','webm','ogg','avi','mov',
            'jpg','jpeg','png','bmp'
        }
        os.makedirs(self.upload_folder, exist_ok=True)

    def allowed_file(self, filename):
        return '.' in filename and \
               filename.rsplit('.', 1)[1].lower() in self.allowed_extensions

    def save_file(self):
        if 'file' not in request.files:
            return redirect(request.referrer)

        file = request.files['file']
        if file.filename == '':
            return redirect(request.referrer)

        if not self.allowed_file(file.filename):
            return 'Formato no permitido', 400

        filename = secure_filename(file.filename)
        filepath = os.path.join(self.upload_folder, filename)
        file.save(filepath)

        return redirect(url_for('index'))

    def list_files(self):
        data = []
        for f in os.listdir(self.upload_folder):
            if self.allowed_file(f):
                ext = f.rsplit('.',1)[1].lower()
                data.append({
                    "name": f,
                    "is_image": ext in {'jpg','jpeg','png','bmp'},
                    "is_video": ext in {'mp4','webm','ogg','avi','mov'},
                    "path": f
                })
        return data

    def serve_file(self, filename):
        return send_from_directory(self.upload_folder, filename)
