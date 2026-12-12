document.addEventListener("DOMContentLoaded", () => {

    // 1. MENÚ 
    const menuToggle = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.navigation');

    if (menuToggle && navigation) {
        menuToggle.addEventListener('click', () => {
            navigation.classList.toggle('active');
        });
    }

    // 2. AUTOEVALUACIÓN DE RIESGO
    const formRiesgo = document.getElementById('formRiesgo');
    if (formRiesgo) {
        formRiesgo.addEventListener('submit', (e) => {
            e.preventDefault();

            const p1 = document.querySelector('input[name="pregunta1"]:checked');
            const p2 = document.querySelector('input[name="pregunta2"]:checked');
            const p3 = document.querySelector('input[name="pregunta3"]:checked');

            if (!p1 || !p2 || !p3) {
                alert("Por favor, responde todas las preguntas.");
                return;
            }

            let puntaje = 0;
            if (p1.value === 'no') puntaje++;
            if (p2.value === 'si') puntaje++;
            if (p3.value === 'si') puntaje++;

            const divResultado = document.getElementById('resultado');
            if (divResultado) {
                if (puntaje >= 2) {
                    divResultado.textContent = "Resultado: Riesgo moderado-alto. Te recomendamos consultar con un especialista.";
                } else {
                    divResultado.textContent = "Resultado: Riesgo bajo. ¡Sigue manteniendo hábitos saludables!";
                }
            }
        });
    }

    // 3. VALIDACIÓN DEL FORMULARIO DE CONTACTO    
    const formContacto = document.getElementById('formContacto');    const modalExito = document.getElementById('modalExito');    const btnCerrarModal = document.getElementById('cerrarModal');    const datosContactoModal = document.getElementById('datosContactoModal');
    if (formContacto) {
        formContacto.addEventListener('submit', (e) => {
            e.preventDefault();
            // 1. Capturamos los datos ANTES de limpiar el formulario            
            const nombres = document.getElementById('nombres').value.trim();            const telefono = document.getElementById('telefono').value.trim();            const correo = document.getElementById('correo').value.trim();
            // 2. Insertamos los datos en la ventana flotante            
            if (datosContactoModal) {
                datosContactoModal.innerHTML = `                
                <p><strong>Teléfono:</strong> ${telefono}</p>                <p><strong>Correo:</strong> ${correo}</p>            `;
            }
            // 3. Mostramos el modal            
            if (modalExito) {
                modalExito.style.display = 'flex';
            }
            // 4. Limpiamos el formulario            
            formContacto.reset();
        });
    }
            if (btnCerrarModal && modalExito) {
                btnCerrarModal.addEventListener('click', () => {
                    modalExito.style.display = 'none';
                });
                window.addEventListener('click', (e) => {
                    if (e.target === modalExito) {
                        modalExito.style.display = 'none';
                    }
                });
            }

    // 4. SIMULACIÓN DE RESERVA DE CITA 
    const btnProbarReserva = document.querySelector('.reservar .btn-probar');
    const modalReserva = document.getElementById('modalReserva');
    const cerrarModalReserva = document.getElementById('cerrarModal');
    const btnAceptarReserva = document.getElementById('btnAceptarModal');

    if (btnProbarReserva) {
        btnProbarReserva.addEventListener('click', (e) => {
            e.preventDefault();
            const numeroDoc = document.getElementById('numero').value.trim();
            const nombre = document.getElementById('nombre').value.trim();
            const checkboxConfirmacion = document.querySelector('input[name="confirmacion"]');

            if (numeroDoc === "" || nombre === "") {
                alert("Por favor, completa los campos obligatorios de ejemplo.");
            } else if (checkboxConfirmacion && !checkboxConfirmacion.checked) {
                alert("Por favor, debes confirmar que estás usando datos ficticios para continuar.");
            } else {
                const codigo = "GS-" + Math.floor(10000 + Math.random() * 90000);
                let htmlResumen = `<p><strong>Código de Cita:</strong> <span style="color:#1b4d3e; font-weight:bold;">${codigo}</span></p><hr style="margin:8px 0; border:0; border-top:1px solid #ddd;">`;

                const formulario = btnProbarReserva.closest('form') || document.querySelector('.reservar');
                const campos = formulario.querySelectorAll("input, select, textarea");

                campos.forEach(campo => {
                    if (campo.type !== "submit" && campo.type !== "button" && campo.type !== "checkbox" && campo.value.trim() !== "") {
                        if (campo.type === "radio" && !campo.checked) return;

                        let etiqueta = campo.name || campo.id || "Dato";
                        const labelAsociado = document.querySelector(`label[for="${campo.id}"]`);
                        if (labelAsociado) {
                            etiqueta = labelAsociado.textContent.replace(":", "").trim();
                        } else if (campo.type === "radio") {
                            etiqueta = "Motivo de solicitud";
                            const labelRadio = campo.closest('label') || document.querySelector(`label[for="${campo.id}"]`);
                            if (labelRadio) htmlResumen += `<p><strong>${etiqueta}:</strong> ${labelRadio.textContent.trim()}</p>`;
                            return;
                        }

                        htmlResumen += `<p><strong>${etiqueta}:</strong> ${campo.value}</p>`;
                    }
                });

                document.getElementById("resumenDatos").innerHTML = htmlResumen;
                if (modalReserva) modalReserva.style.display = "flex";
                if (formulario.tagName === "FORM") formulario.reset();
            }
        });
    }

    if (modalReserva) {
        const ocultarModalReserva = () => { modalReserva.style.display = "none"; };
        if (cerrarModalReserva) cerrarModalReserva.addEventListener("click", ocultarModalReserva);
        if (btnAceptarReserva) btnAceptarReserva.addEventListener("click", ocultarModalReserva);
        window.addEventListener("click", (e) => {
            if (e.target === modalReserva) ocultarModalReserva();
        });
    }


    // 5. VIDEOS: VISTA PREVIA AL PASAR EL MOUSE (20 segundos)
    // - Con servidor local (http://localhost) o hosting: se reproduce el video de YouTube sin sonido.
    // - Si el contenedor tiene data-clip="assets/video/archivo.mp4", se usa ese clip local,
    //   que funciona incluso abriendo la página con doble clic (file://).
    // - Si no hay ninguna de las dos opciones, queda la miniatura con enlace a YouTube.
    const DURACION_PREVIA = 20; // segundos
    const esLocal = window.location.protocol === 'file:';

    document.querySelectorAll('.video[data-video-id]').forEach((contenedor) => {
        const id = contenedor.dataset.videoId;
        const clip = (contenedor.dataset.clip || '').trim();
        const tarjeta = contenedor.querySelector('.video-respaldo');
        if (!tarjeta) return;
        if (esLocal && !clip) return; // YouTube bloquea el reproductor en file:// (Error 153)

        let reproductor = null;
        let esperaInicio = null;
        let temporizador = null;

        const detener = () => {
            clearTimeout(esperaInicio);
            clearTimeout(temporizador);
            if (reproductor) {
                reproductor.remove();
                reproductor = null;
            }
            contenedor.classList.remove('reproduciendo');
        };

        const iniciar = () => {
            if (reproductor) return;

            if (clip) {
                reproductor = document.createElement('video');
                reproductor.src = clip;
                reproductor.muted = true;
                reproductor.loop = true;
                reproductor.playsInline = true;
                reproductor.autoplay = true;
            } else {
                reproductor = document.createElement('iframe');
                reproductor.src = 'https://www.youtube.com/embed/' + id +
                    '?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&start=0&end=' + DURACION_PREVIA;
                reproductor.title = 'Vista previa del video';
                reproductor.allow = 'autoplay; encrypted-media; picture-in-picture';
                reproductor.referrerPolicy = 'strict-origin-when-cross-origin';
            }

            reproductor.className = 'video-previa';
            tarjeta.prepend(reproductor);
            contenedor.classList.add('reproduciendo');
            temporizador = setTimeout(detener, DURACION_PREVIA * 1000);
        };

        // Computadora: al entrar el mouse (con una pequeña espera para evitar activaciones accidentales)
        contenedor.addEventListener('mouseenter', () => {
            esperaInicio = setTimeout(iniciar, 250);
        });
        contenedor.addEventListener('mouseleave', detener);

        // Celular o tableta (sin mouse): el primer toque inicia la vista previa; el segundo abre YouTube
        contenedor.addEventListener('click', (e) => {
            if (window.matchMedia('(hover: none)').matches && !reproductor) {
                e.preventDefault();
                iniciar();
            }
        });
    });

    // 6. TARJETAS FLIP: en pantallas táctiles se voltean con un toque; con Enter o Espacio en teclado
    document.querySelectorAll('.flip-card').forEach((tarjeta) => {
        tarjeta.addEventListener('click', () => {
            if (window.matchMedia('(hover: none)').matches) {
                tarjeta.classList.toggle('volteada');
            }
        });
        tarjeta.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                tarjeta.classList.toggle('volteada');
            }
        });
    });

    // 8. VIDEOS DE FONDO: siempre se reproducen (sin imágenes de reemplazo)
    document.querySelectorAll('.video-fondo').forEach((video) => {
        const nombre = (video.querySelector('source') || video).getAttribute('src') || 'video';
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;

        const mostrar = () => {
            video.classList.add('activo');
            const portada = video.closest('.hero');
            if (portada) portada.classList.add('con-video');
        };
        // Se muestra en cuanto hay un fotograma listo (aunque el navegador aún no haya iniciado la reproducción)
        video.addEventListener('loadeddata', mostrar);
        video.addEventListener('playing', mostrar);

        // Diagnóstico: el motivo exacto aparece en la consola (F12)
        const avisar = (motivo) => console.warn('[GLUCOSCAN] El video "' + nombre + '" no se reproduce: ' + motivo);
        const fuente = video.querySelector('source');
        if (fuente) fuente.addEventListener('error', () => avisar('no se encontró el archivo o el formato no es compatible. Revisa que exista en assets/video/ y que la ruta sea correcta.'));
        video.addEventListener('error', () => {
            const e = video.error;
            avisar('error de carga (código ' + (e ? e.code : '?') + '). Código 4 = archivo no encontrado o formato no compatible; 3 = archivo dañado.');
        });

        const reproducir = () => {
            const intento = video.play();
            if (intento && intento.catch) {
                intento.catch((e) => {
                    avisar('el navegador bloqueó la reproducción automática (' + e.name + '). Se reintentará al primer clic, toque o desplazamiento.');
                });
            }
        };
        reproducir();

        // Si el navegador bloqueó el autoplay (ahorro de energía, etc.), reintenta con la primera interacción
        const reintentar = () => { if (video.paused) reproducir(); };
        ['click', 'touchstart', 'keydown', 'scroll', 'pointermove'].forEach((ev) =>
            window.addEventListener(ev, reintentar, { once: true, passive: true }));
        document.addEventListener('visibilitychange', () => { if (!document.hidden) reintentar(); });
    });

    // 9. CELULAR DE LA SECCIÓN "CONÓCENOS": la página se abre dentro del marco y se desplaza sola
    const enCelular = new URLSearchParams(location.search).get('vista') === 'movil' && window.self !== window.top;
    if (enCelular) {
        document.documentElement.classList.add('vista-movil');
        let activo = true, bajando = true, espera = 1500, y = 0, antes = 0;
        window.addEventListener('message', (e) => {
            if (e.data === 'glucoscan:pausa') activo = false;
            if (e.data === 'glucoscan:seguir') activo = true;
        });
        const mover = (t) => {
            const dt = Math.min(64, t - antes); antes = t;
            const tope = document.documentElement.scrollHeight - window.innerHeight;
            if (activo && tope > 0) {
                if (espera > 0) espera -= dt;
                else {
                    y += (bajando ? 0.11 : -0.7) * dt;   // baja despacio, vuelve rápido
                    if (y >= tope) { y = tope; bajando = false; espera = 1800; }
                    else if (y <= 0) { y = 0; bajando = true; espera = 1500; }
                    window.scrollTo({ top: y, behavior: 'instant' });
                }
            }
            requestAnimationFrame(mover);
        };
        requestAnimationFrame(mover);
    }

    // El celular solo se mueve mientras se ve en pantalla (ahorra recursos)
    const pantallaCelular = document.querySelector('.telefono-pantalla');
    if (pantallaCelular) {
        let visible = false;
        const avisar = () => {
            if (pantallaCelular.contentWindow) pantallaCelular.contentWindow.postMessage(visible ? 'glucoscan:seguir' : 'glucoscan:pausa', '*');
        };
        new IntersectionObserver((en) => { visible = en[0].isIntersecting; avisar(); }).observe(pantallaCelular);
        pantallaCelular.addEventListener('load', avisar);
    }

});
