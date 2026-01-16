const resultsList = document.getElementById("resultsList");

/* ===== EVITAR INTERFERENCIA DEL DROPDOWN ===== */
document.querySelector(".go-index").addEventListener("click", function (e) {
	e.stopPropagation();
	window.location.href = "/";
});

/* ===== INIT ===== */
document.addEventListener("DOMContentLoaded", () => {
	loadResults();
});

/* ===== FETCH AL BACKEND ===== */
async function loadResults() {
	try {
		const response = await fetch("/api/results"); // endpoint Flask
		const data = await response.json();

		renderResults(data);
	} catch (error) {
		console.error("Error cargando resultados:", error);
		resultsList.innerHTML = "<p>Error al cargar resultados.</p>";
	}
}

/* ===== RENDER ===== */
function renderResults(data) {
	resultsList.innerHTML = "";

	if (!data || data.length === 0) {
		resultsList.innerHTML = "<p>No hay resultados registrados.</p>";
		return;
	}

	data.forEach(item => {
		const itemDiv = document.createElement("div");
		itemDiv.className = "result-item";

		/* === estilos base del item === */
		itemDiv.style.display = "flex";
		itemDiv.style.width = "100%";
		itemDiv.style.gap = "12px";
		itemDiv.style.alignItems = "center";
		itemDiv.style.background = "#ffffff";
		itemDiv.style.borderRadius = "14px";
		itemDiv.style.padding = "12px";
		itemDiv.style.boxShadow = "0 4px 10px rgba(0,0,0,0.06)";

		/* ===== PREVIEW (15%) ===== */
		const previewDiv = document.createElement("div");
		previewDiv.style.flex = "0 0 15%";
		previewDiv.style.display = "flex";
		previewDiv.style.justifyContent = "center";
		previewDiv.style.alignItems = "center";

		if (item.type === "video") {
			const video = document.createElement("video");
			video.src = item.result_path_processed;
			video.controls = true;
			video.style.width = "100%";
			video.style.borderRadius = "10px";
			previewDiv.appendChild(video);
		} else if (item.type === "image") {
			const img = document.createElement("img");
			img.src = item.result_path_processed;
			img.style.width = "100%";
			img.style.borderRadius = "10px";
			previewDiv.appendChild(img);
		}

		/* ===== INFO (70%) ===== */
		const infoDiv = document.createElement("div");
		infoDiv.style.flex = "0 0 70%";
		infoDiv.style.display = "flex";
		infoDiv.style.flexDirection = "column";
		infoDiv.style.gap = "6px";

		infoDiv.innerHTML = `
			<span><strong>Modelo:</strong> ${item.model_name}</span>
			<span><strong>Tipo:</strong> ${item.type}</span>
			<span><strong>Papas detectadas:</strong> ${item.count_papas}</span>
			<span><strong>Fecha:</strong> ${item.fecha}</span>
			<span><strong>Hora:</strong> ${item.hora}</span>
		`;

		/* ===== ACTIONS (15%) ===== */
		const actionsDiv = document.createElement("div");
		actionsDiv.style.flex = "0 0 15%";
		actionsDiv.style.display = "flex";
		actionsDiv.style.justifyContent = "center";

		const downloadBtn = document.createElement("a");
		downloadBtn.href = item.result_path_processed;
		downloadBtn.download = "";
		downloadBtn.textContent = "Descargar";
		downloadBtn.style.padding = "10px 14px";
		downloadBtn.style.background = "#2563eb";
		downloadBtn.style.color = "#ffffff";
		downloadBtn.style.borderRadius = "10px";
		downloadBtn.style.textDecoration = "none";
		downloadBtn.style.fontWeight = "600";

		actionsDiv.appendChild(downloadBtn);

		/* ===== ARMADO FINAL ===== */
		itemDiv.appendChild(previewDiv);
		itemDiv.appendChild(infoDiv);
		itemDiv.appendChild(actionsDiv);

		resultsList.appendChild(itemDiv);
	});
}


/*llama a la funcion de download all*/
document.querySelector(".btn-download-all").addEventListener("click", () => {
	window.location.href = "/download-files";
});

