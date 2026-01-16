/* ===== REDIRECCIONAR AL INDEX ===== */
document.querySelector(".go-index").addEventListener("click", function (e) {
    e.stopPropagation(); 
    window.location.href = "/";
});

/* ===== ELEMENTOS DEL DOM ===== */
const uploadBox = document.querySelector(".panel-left .upload-box");
const fileInput = document.getElementById("fileInput");
const uploadText = uploadBox.querySelector(".upload-text");
const resultValue = document.querySelector(".result-value");

/* ===== ELEMENTOS DE RESULTADO ===== */
const resultContainer = document.querySelector(".result-image");
const resultPlaceholder = resultContainer.querySelector(".result-placeholder");
const loadingOverlay = document.querySelector(".loading-overlay"); // 👈 overlay carga

/* ===== FUNCIONES DE CARGA ===== */
function showLoading(text = "Procesando…") {
    if (!loadingOverlay) return;
    loadingOverlay.querySelector("span").textContent = text;
    loadingOverlay.style.display = "flex";
}

function hideLoading() {
    if (!loadingOverlay) return;
    loadingOverlay.style.display = "none";
}

/* ===== ESTADO INICIAL ===== */
resultPlaceholder.style.display = "flex";

/* ===== MOSTRAR RESULTADO (IMG O VIDEO) ===== */
function mostrarResultado(tipo, ruta) {
    resultContainer.innerHTML = "";
    resultContainer.appendChild(resultPlaceholder);

    let element;

    if (tipo === "image") {
        element = document.createElement("img");
        element.src = ruta + "?t=" + Date.now();
    }

    if (tipo === "video") {
        element = document.createElement("video");
        element.src = ruta + "?t=" + Date.now();
        element.controls = true;
    }

    element.onload = () => {
        resultPlaceholder.style.display = "none";
    };

    resultContainer.appendChild(element);
}

/* ===== SUBIR ARCHIVO Y PREVIEW ===== */
uploadBox.addEventListener("click", () => {
    fileInput.click();
});

fileInput.addEventListener("change", () => {
    if(fileInput.files.length === 0) return;

    const file = fileInput.files[0];
    const reader = new FileReader();

    reader.onload = (e) => {
        const url = e.target.result;

        const existingPreview = uploadBox.querySelector(".preview");
        if(existingPreview) existingPreview.remove();

        if(uploadText) uploadText.style.display = "none";

        let previewElement;
        if(file.type.startsWith("image/")){
            previewElement = document.createElement("img");
            previewElement.src = url;
        } else if(file.type.startsWith("video/")){
            previewElement = document.createElement("video");
            previewElement.src = url;
            previewElement.controls = true;
        } else {
            previewElement = document.createElement("span");
            previewElement.textContent = "Archivo no soportado";
        }

        previewElement.classList.add("preview");
        uploadBox.appendChild(previewElement);

        resultValue.textContent = "0";
    };

    reader.readAsDataURL(file);
});

/* ===== activar o descativar BOTON EJECUTAR ===== */
function disableButton() {
    btnRun.disabled = true;
    btnRun.classList.add("disabled");
    btnRun.textContent = "Procesando...";
}

function enableButton() {
    btnRun.disabled = false;
    btnRun.classList.remove("disabled");
    btnRun.textContent = "Ejecutar";
}


/* ===== BOTON EJECUTAR ===== */
const btnRun = document.querySelector(".btn-run");
btnRun.addEventListener("click", async (e) => {
    e.preventDefault();

    if(fileInput.files.length === 0) {
        alert("Por favor sube un archivo primero");
        return;
    }

    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append("file", file);

    disableButton();

    if (file.type.startsWith("video/")) {
        showLoading("Procesando video… esto puede tardar");
    } else {
        showLoading("Procesando imagen…");
    }

    try {
        const response = await fetch("/activate_model", {
            method: "POST",
            body: formData
        });

        if(!response.ok) throw new Error("Error al procesar");

        const data = await response.json();
        resultPlaceholder.style.display = "none";

        

        hideLoading();
        enableButton();

        mostrarResultado(data.type, data.result_path_processed);
        resultValue.textContent = data.count_papas;

    } catch (error) {
        hideLoading(); 
        console.error(error);
        alert("No se pudo procesar el archivo");
    }
});

