// SIDEBAR DROPDOWN
const allDropdown = document.querySelectorAll('#sidebar .side-dropdown');
const sidebar = document.getElementById('sidebar');

allDropdown.forEach(item=> {
	const a = item.parentElement.querySelector('a:first-child');
	a.addEventListener('click', function (e) {
		e.preventDefault();

		if(!this.classList.contains('active')) {
			allDropdown.forEach(i=> {
				const aLink = i.parentElement.querySelector('a:first-child');

				aLink.classList.remove('active');
				i.classList.remove('show');
			})
		}

		this.classList.toggle('active');
		item.classList.toggle('show');
	})
})





// SIDEBAR COLLAPSE
const toggleSidebar = document.querySelector('nav .toggle-sidebar');
const allSideDivider = document.querySelectorAll('#sidebar .divider');

if(sidebar.classList.contains('hide')) {
	allSideDivider.forEach(item=> {
		item.textContent = '-'
	})
	allDropdown.forEach(item=> {
		const a = item.parentElement.querySelector('a:first-child');
		a.classList.remove('active');
		item.classList.remove('show');
	})
} else {
	allSideDivider.forEach(item=> {
		item.textContent = item.dataset.text;
	})
}

toggleSidebar.addEventListener('click', function () {
	sidebar.classList.toggle('hide');

	if(sidebar.classList.contains('hide')) {
		allSideDivider.forEach(item=> {
			item.textContent = '-'
		})

		allDropdown.forEach(item=> {
			const a = item.parentElement.querySelector('a:first-child');
			a.classList.remove('active');
			item.classList.remove('show');
		})
	} else {
		allSideDivider.forEach(item=> {
			item.textContent = item.dataset.text;
		})
	}
})




sidebar.addEventListener('mouseleave', function () {
	if(this.classList.contains('hide')) {
		allDropdown.forEach(item=> {
			const a = item.parentElement.querySelector('a:first-child');
			a.classList.remove('active');
			item.classList.remove('show');
		})
		allSideDivider.forEach(item=> {
			item.textContent = '-'
		})
	}
})



sidebar.addEventListener('mouseenter', function () {
	if(this.classList.contains('hide')) {
		allDropdown.forEach(item=> {
			const a = item.parentElement.querySelector('a:first-child');
			a.classList.remove('active');
			item.classList.remove('show');
		})
		allSideDivider.forEach(item=> {
			item.textContent = item.dataset.text;
		})
	}
})







// MENU
const allMenu = document.querySelectorAll('main .content-data .head .menu');

allMenu.forEach(item=> {
	const icon = item.querySelector('.icon');
	const menuLink = item.querySelector('.menu-link');

	icon.addEventListener('click', function () {
		menuLink.classList.toggle('show');
	})
})


// SCROLL SUAVE A MODELOS
const modelLinks = document.querySelectorAll('.model-link');

modelLinks.forEach(link => {
	link.addEventListener('click', function (e) {
		e.preventDefault();
 
		const targetId = this.getAttribute('href').substring(1);
		const targetSection = document.getElementById(targetId);

		if (targetSection) {
			targetSection.scrollIntoView({
				behavior: 'smooth',
				block: 'start'
			});
		}
	});
});

// Funcionalidad del botón Probar
// Funcionalidad Modular para Toggle (Imagen/Video) y Upload
document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // CONFIGURACIÓN DE ARCHIVOS DE RESULTADO (DEMO)
    // ==========================================
    // Aquí defines qué archivo mostrar al dar click en "Probar"
    const demoResults = {
        'yolov5': {
            'image': '/static/home/imgs/Yolo_res.jpg',
            'video': '/static/home/videos/Yolo_res.mp4',
            'count': 119
        },
        'yolov8': {
            'image': '/static/home/imgs/Yolo_res.jpg',
            'video': '/static/home/videos/Yolo_res.mp4',
            'count': 125
        },
        'yolov11': {
            'image': '/static/home/imgs/Yolo_res.jpg',
            'video': '/static/home/videos/Yolo_res.mp4',
            'count': 130
        }
    };

    // Seleccionamos todas las secciones de modelos
    const modelSections = document.querySelectorAll('main');

    modelSections.forEach(section => {
        // --------------------------------------------------
        // 1. REFERENCIAS A ELEMENTOS
        // --------------------------------------------------
        const radios = section.querySelectorAll('input[type="radio"]');
        const uploadInput = section.querySelector('.media-upload');
        const previewContainer = section.querySelector('.preview-container'); // Izquierda
        const btnPredict = section.querySelector('.btn-predict');
        const predictionContainer = section.querySelector('.image-container.prediction'); // Derecha
        const countValue = section.querySelector('.count-value');
        const modelId = section.id; // 'yolov5', 'yolov8', etc.

        // --------------------------------------------------
        // 2. LÓGICA DE VISTA PREVIA (IZQUIERDA - INPUT)
        // --------------------------------------------------
        
        // Función para actualizar la vista previa (1.jpeg o 1.mp4)
        const updatePreviewType = (type) => {
            if (!previewContainer) return; 

            previewContainer.innerHTML = ''; // Limpiar contenedor

            if (type === 'image') {
                const img = document.createElement('img');
                img.classList.add('preview-test');
                // Ruta de la imagen de entrada (Input)
                img.src = '/static/home/imgs/1.jpeg'; 
                img.style.width = '100%'; // Asegurar estilo
                previewContainer.appendChild(img);
                
                if(uploadInput) uploadInput.accept = 'image/*';
            } else {
                const video = document.createElement('video');
                video.controls = true;
                video.style.width = '100%'; 
                // Ruta del video de entrada (Input)
                video.innerHTML = `<source src="/static/home/videos/1.mp4" type="video/mp4">`;
                previewContainer.appendChild(video);
                
                if(uploadInput) uploadInput.accept = 'video/*';
            }
        };

        // Inicializar por defecto al cargar la página
        const checkedRadio = Array.from(radios).find(r => r.checked);
        if (checkedRadio) {
            updatePreviewType(checkedRadio.value);
        }

        // Listener: Cambio entre Radio Buttons
        radios.forEach(radio => {
            radio.addEventListener('change', e => {
                updatePreviewType(e.target.value);
            });
        });

        // Listener: Subida de archivo manual (Upload)
        if (uploadInput) {
            uploadInput.addEventListener('change', e => {
                const file = e.target.files[0];
                if (!file) return;

                const url = URL.createObjectURL(file);
                const media = previewContainer.firstChild; // img o video

                if (media) {
                    // Actualizamos el src del elemento existente
                    if (media.tagName === 'IMG' || media.tagName === 'VIDEO') {
                        media.src = url;
                    } 
                    // Si es video, a veces es necesario recargar el source
                    if (media.tagName === 'VIDEO') {
                        media.innerHTML = `<source src="${url}" type="${file.type}">`;
                        media.load();
                    }
                }
            });
        }

        // --------------------------------------------------
        // 3. LÓGICA DEL BOTÓN PROBAR (DERECHA - OUTPUT)
        // --------------------------------------------------
        if (btnPredict) {
            btnPredict.addEventListener('click', () => {
                
                // Determinar qué modo está activo actualmente (imagen o video)
                const activeRadio = section.querySelector('input[type="radio"]:checked');
                const mediaType = activeRadio ? activeRadio.value : 'image';

                // Mostrar estado de "Procesando..."
                const originalBtnText = btnPredict.textContent;
                btnPredict.textContent = "Procesando...";
                btnPredict.disabled = true;
                
                // Mostrar spinner o texto de carga en el contenedor de resultados
                predictionContainer.innerHTML = `
                    <div style="height:100%; display:flex; align-items:center; justify-content:center; flex-direction:column;">
                        <p>Analizando...</p>
                    </div>`;

                // Simular tiempo de espera (1.5 segundos)
                setTimeout(() => {
                    predictionContainer.innerHTML = ''; // Limpiar mensaje de carga

                    // Buscar el archivo correspondiente en la configuración 'demoResults'
                    // Si no existe, usa una ruta por defecto para evitar errores
                    let resultPath = '';
                    let resultCount = 0;

                    if (demoResults[modelId]) {
                        resultPath = demoResults[modelId][mediaType];
                        resultCount = demoResults[modelId]['count'];
                    } else {
                        console.warn(`No hay configuración demo para ${modelId}`);
                        resultPath = mediaType === 'image' ? '/static/home/imgs/default.jpg' : '/static/home/videos/default.mp4';
                    }

                    // Crear elemento IMG o VIDEO según el tipo
                    if (mediaType === 'image') {
                        const img = document.createElement('img');
                        img.src = resultPath;
                        img.alt = "Resultado Procesado";
                        img.style.width = "100%";
                        img.onerror = () => { console.error("No se encontró la imagen resultado:", resultPath); };
                        predictionContainer.appendChild(img);
                    } else {
                        const video = document.createElement('video');
                        video.src = resultPath;
                        video.controls = true;
                        video.style.width = "100%";
                        video.onerror = () => { console.error("No se encontró el video resultado:", resultPath); };
                        predictionContainer.appendChild(video);
                    }

                    // Actualizar el contador de papas
                    if (countValue) {
                        countValue.textContent = resultCount;
                    }

                    // Restaurar botón
                    btnPredict.textContent = originalBtnText;
                    btnPredict.disabled = false;

                }, 1500); // Fin del setTimeout
            });
        }
    });
});