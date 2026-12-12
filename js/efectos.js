document.addEventListener('DOMContentLoaded', () => {
    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducirMovimiento) return;

    document.documentElement.classList.add('js-efectos');

    // 1. BARRA DE PROGRESO DE LECTURA
    const barra = document.createElement('div');
    barra.className = 'barra-progreso';
    document.body.prepend(barra);

    // 2. APARICIÓN AL HACER SCROLL
    const selectoresReveal = [
        '.hero-content', '.information h2', '.info-card', '.diabetes-content', '.cta-content',
        '.about > *', '.que-es-contenido', '.tipos h2', '.tipos .subtitulo', '.tabla-contenedor',
        '.recomendaciones h2', '.tarjeta', '.videos-wrapper h2', '.video', '.formulario',
        '.fuentes h2', '.fuentes-container a', '.tarjeta-mv', '.tarjeta-equipo',
        '.flip-card', '.glucometro-contenido'
    ].join(',');

    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visible');
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll(selectoresReveal).forEach((el, i) => {
        el.classList.add('reveal');
        el.style.transitionDelay = ((i % 4) * 0.08) + 's'; // entrada escalonada
        observador.observe(el);
    });

    // 3. PARALAJE (imágenes que se desplazan más lento que la página)
    const paralaje = [
        ['.banner-imagen-fondo img', 0.15],
        ['.banner-imagen-fondo video', 0.15],
        ['.hero-image img', 0.08],
        ['.diabetes-image img', 0.06],
        ['.cta-image img', 0.06],
        ['.about > img', 0.06]
    ];
    const elementosParalaje = [];
    paralaje.forEach(([selector, velocidad]) => {
        document.querySelectorAll(selector).forEach((el) => {
            el.dataset.parallax = velocidad;
            elementosParalaje.push(el);
        });
    });

    let animando = false;
    const actualizar = () => {
        const alto = window.innerHeight;
        const scrollTotal = document.documentElement.scrollHeight - alto;
        barra.style.transform = 'scaleX(' + (scrollTotal > 0 ? window.scrollY / scrollTotal : 0) + ')';

        elementosParalaje.forEach((el) => {
            const caja = el.getBoundingClientRect();
            if (caja.bottom < -200 || caja.top > alto + 200) return; // fuera de pantalla
            const centro = caja.top + caja.height / 2 - alto / 2;
            el.style.setProperty('--py', (-centro * parseFloat(el.dataset.parallax)).toFixed(1) + 'px');
        });
        animando = false;
    };
    const alScroll = () => {
        if (!animando) {
            animando = true;
            requestAnimationFrame(actualizar);
        }
    };
    window.addEventListener('scroll', alScroll, { passive: true });
    window.addEventListener('resize', alScroll);
    actualizar();

    // 4. TARJETAS CON INCLINACIÓN 3D (solo con mouse)
    if (window.matchMedia('(hover: hover)').matches) {
        document.querySelectorAll('.info-card, .tarjeta, .tarjeta-mv, .tarjeta-equipo, .sabias-card')
            .forEach((tarjeta) => {
                tarjeta.classList.add('tilt-3d');
                tarjeta.addEventListener('mousemove', (e) => {
                    const caja = tarjeta.getBoundingClientRect();
                    const x = (e.clientX - caja.left) / caja.width - 0.5;
                    const y = (e.clientY - caja.top) / caja.height - 0.5;
                    tarjeta.style.transform =
                        'perspective(800px) rotateX(' + (-y * 12).toFixed(2) + 'deg) rotateY(' +
                        (x * 12).toFixed(2) + 'deg) scale(1.03)';
                    tarjeta.classList.add('inclinada');
                });
                tarjeta.addEventListener('mouseleave', () => {
                    tarjeta.style.transform = '';
                    tarjeta.classList.remove('inclinada');
                });
            });
    }
});
