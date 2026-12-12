(() => {
  const logo = document.querySelector('.brand img');
  const pre = document.createElement('div'); pre.id = 'precarga';
  pre.innerHTML = `<div>${logo ? `<img src="${logo.getAttribute('src')}" alt="">` : ''}<p>GLUCOSCAN</p><i><u></u></i></div>`;
  document.body.prepend(pre);
  const quitar = () => { pre.classList.add('fuera'); setTimeout(() => pre.remove(), 700); };
  addEventListener('load', () => setTimeout(quitar, 500)); setTimeout(quitar, 2500);
  const cab = document.querySelector('.header');
  const subir = document.createElement('button'); subir.id = 'subir'; subir.type = 'button'; subir.setAttribute('aria-label', 'Volver arriba'); subir.textContent = '↑';
  subir.onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); document.body.appendChild(subir);
  addEventListener('scroll', () => { const s = scrollY > 40; if (cab) cab.classList.toggle('scrolled', s); subir.classList.toggle('ver', scrollY > 500); }, { passive: true });
  const fondo = document.querySelector('.hero-fondo');
  if (fondo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 14; i++) {
      const g = document.createElement('span'); g.className = 'gota-flota'; g.setAttribute('aria-hidden', 'true');
      g.style.cssText = `left:${Math.random() * 100}%;animation-duration:${8 + Math.random() * 8}s;animation-delay:${-Math.random() * 12}s;scale:${0.6 + Math.random()}`;
      fondo.appendChild(g);
    }
  }
})();
