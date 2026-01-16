# Imagen base de Python ligera
FROM python:3.10-slim

# Evitar que Python genere basura y ver logs en tiempo real
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Instalamos dependencias de sistema necesarias para OpenCV y detección
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Instalamos las dependencias de Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiamos el resto del código
COPY . .

# Exponemos el puerto de Flask
EXPOSE 5000

# Comando para arrancar la aplicación
# (Ajustado según tu estructura: carpeta video_app -> archivo app.py)
CMD ["python", "app.py"]