const $ = (s) => document.querySelector(s);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const clasificar = (v) => v < 70 ? { n: 'Baja', c: '#f59e0b', t: 'Valor bajo: en una persona con diabetes se recomienda actuar según su plan médico.' }
  : v < 100 ? { n: 'Normal', c: '#22c55e', t: 'Dentro del rango habitual en ayunas.' }
  : v < 126 ? { n: 'Elevada', c: '#f97316', t: 'Por encima de lo habitual en ayunas: conviene consultar con un profesional.' }
  : { n: 'Alta', c: '#ef4444', t: 'Valor alto: se recomienda una evaluación médica.' };

/* ---------- Glucómetro 3D ---------- */
(() => {
  const caja = $('#escena');
  if (!caja) return;
  const falla = (m) => { caja.insertAdjacentHTML('afterbegin', `<p style="color:#fff;padding:40px">${m}</p>`); };
  if (!window.THREE || !THREE.OrbitControls) return falla('Se necesita Internet para ver el modelo 3D.');
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return falla('Tu navegador no admite 3D.'); }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  caja.prepend(r.domElement);
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const CAM = new THREE.Vector3(3, 1.5, 11), OBJ = new THREE.Vector3(0, 0.9, 0);
  camara.position.copy(CAM);
  const ctl = new THREE.OrbitControls(camara, r.domElement);
  Object.assign(ctl, { target: OBJ.clone(), enableDamping: true, enablePan: false, minDistance: 4.5, maxDistance: 14, autoRotate: true, autoRotateSpeed: 1.2 });
  ctl.update();
  let inactivo;
  ctl.addEventListener('start', () => { ctl.autoRotate = false; clearTimeout(inactivo); });
  ctl.addEventListener('end', () => { inactivo = setTimeout(() => { ctl.autoRotate = true; }, 4000); });

  // Entorno de estudio (reflejos realistas)
  const env = new THREE.Scene(); env.background = new THREE.Color(0x10303a);
  [[0, 9, 0, 9, 9, 1.57], [-9, 2, 3, 3, 8, 0], [9, 1, 2, 3, 8, 0]].forEach(([x, y, z, w, h, rx]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 7, 7), side: 2 }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  });
  const pm = new THREE.PMREMGenerator(r); escena.environment = pm.fromScene(env).texture;
  const sol = new THREE.DirectionalLight(0xffffff, 1.1); sol.position.set(4, 8, 6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); sol.shadow.radius = 5;
  escena.add(sol, new THREE.HemisphereLight(0xcdeeff, 0x0b2a33, 0.5));
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.4 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -2.1; suelo.receiveShadow = true; escena.add(suelo);

  const P = (c, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.4, metalness: 0.05 }, o));
  const caj = (w, h, rad, d, mat, bev = 0.05) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + rad, y); s.lineTo(x + w - rad, y); s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + h - rad); s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rad);
    s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 6, curveSegments: 16 });
    g.translate(0, 0, -d / 2);
    const m = new THREE.Mesh(g, mat); m.castShadow = true; return m;
  };
  const grupo = (id, ...hijos) => { const g = new THREE.Group(); hijos.forEach((h) => g.add(h)); g.userData.id = id; g.traverse((o) => { o.userData.id = id; }); equipo.add(g); return g; };
  const equipo = new THREE.Group(); escena.add(equipo);
  const ancla = (g, x, y, z) => { const a = new THREE.Object3D(); a.position.set(x, y, z); g.add(a); g.userData.ancla = a; };

  // LCD
  const lcd = document.createElement('canvas'); lcd.width = lcd.height = 512;
  const cx = lcd.getContext('2d'), tex = new THREE.CanvasTexture(lcd); tex.encoding = THREE.sRGBEncoding;
  const dibujar = (num, sub, color = '#073b4c', encendido = true) => {
    cx.fillStyle = encendido ? '#e6f7ee' : '#0b1114'; cx.fillRect(0, 0, 512, 512);
    if (encendido) {
      const g = cx.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#ffffff55'); g.addColorStop(1, '#00000000'); cx.fillStyle = g; cx.fillRect(0, 0, 512, 512);
      cx.fillStyle = '#073b4c'; cx.font = '28px sans-serif'; cx.textAlign = 'left'; cx.fillText('GLUCOSCAN', 28, 50);
      cx.fillRect(432, 28, 48, 22); cx.fillRect(480, 34, 6, 10);
      cx.textAlign = 'center'; cx.fillStyle = color;
      cx.font = `bold ${String(num).length > 3 ? 120 : 210}px sans-serif`; cx.fillText(num, 256, 300);
      cx.font = '32px sans-serif'; cx.fillText(sub || '', 256, 360);
      if (String(num).match(/^\d{2,3}$/)) { cx.fillStyle = '#073b4c'; cx.font = '34px sans-serif'; cx.fillText('mg/dL', 256, 430); }
    }
    tex.needsUpdate = true;
  };
  dibujar('', '', '', false);

  // Piezas
  const cuerpo = caj(2.1, 3.9, 0.62, 0.62, P(0x0f766e, { clearcoat: 1, clearcoatRoughness: 0.08, roughness: 0.3 }), 0.09);
  const gomas = [-1, 1].map((s) => { const g = caj(0.12, 1.7, 0.05, 0.5, P(0x0b2a33, { roughness: 0.9 }), 0.02); g.position.set(s * 1.1, -0.6, 0); return g; });
  const carcasa = grupo('carcasa', cuerpo, ...gomas); ancla(carcasa, -1.1, -1.5, 0.3);
  const marco = caj(1.85, 1.55, 0.2, 0.08, P(0x05080a, { clearcoat: 1, roughness: 0.15 }), 0.03); marco.position.set(0, 0.65, 0);
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); vidrio.position.set(0, 0.65, 0.09);
  const brillo = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), P(0xffffff, { transparent: true, opacity: 0.08, roughness: 0, clearcoat: 1 })); brillo.position.set(0, 0.65, 0.1);
  const pantalla = grupo('pantalla', marco, vidrio, brillo); pantalla.position.z = 0.4 + 0.04; ancla(pantalla, 0.55, 1.2, 0.15);
  const boton = (x, rad) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.12, 40), P(0xf4f7f7, { clearcoat: 1, roughness: 0.25 })); b.rotation.x = Math.PI / 2; b.position.set(x, -0.95, 0); b.castShadow = true; return b; };
  const botones = grupo('boton', boton(0, 0.28), boton(-0.7, 0.17), boton(0.7, 0.17)); botones.position.z = 0.4 + 0.02; ancla(botones, 0, -0.95, 0.12);
  const puerto = caj(1.1, 0.22, 0.05, 0.5, P(0x0a1114, { roughness: 0.5 }), 0.02); puerto.position.set(0, 1.97, 0);
  const ranura = grupo('ranura', puerto); ancla(ranura, 0.6, 2.05, 0.3);
  const tira = new THREE.Group();
  const lamina = caj(0.46, 1.9, 0.04, 0.03, P(0xf5f2e8, { roughness: 0.6 }), 0.005);
  const punta = caj(0.46, 0.5, 0.04, 0.032, P(0x2563eb, { roughness: 0.5 }), 0.005); punta.position.y = 0.7;
  const oro = caj(0.34, 0.12, 0.02, 0.036, P(0xd4a017, { metalness: 1, roughness: 0.25 }), 0.004); oro.position.y = -0.95;
  const gota = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 32), P(0xc81e1e, { clearcoat: 1, roughness: 0.1 })); gota.position.set(0, 0.98, 0.05); gota.scale.setScalar(0.001);
  tira.add(lamina, punta, oro, gota); tira.traverse((o) => { o.userData.id = 'tira'; o.castShadow = true; });
  tira.userData.id = 'tira'; equipo.add(tira); ancla(tira, 0.5, 0.2, 0.1);
  const tapa = caj(1.3, 1.15, 0.2, 0.05, P(0x0b5e57, { roughness: 0.5 }), 0.02); tapa.position.set(0, -0.35, 0);
  const pila = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 48), P(0xc9d1d6, { metalness: 1, roughness: 0.25 })); pila.rotation.x = Math.PI / 2; pila.position.set(0, -0.35, -0.12);
  const bateria = grupo('bateria', tapa, pila); bateria.position.z = -0.4; ancla(bateria, 0, -0.35, -0.2);

  const PARTES = {
    pantalla: ['Pantalla', 'Muestra el resultado en mg/dL con números grandes y el estado de la lectura.', 'Procura que esté limpia y que la luz no genere reflejos.'],
    boton: ['Botones', 'Encienden el equipo y permiten revisar el historial de lecturas.', 'Pulsa con calma y espera la confirmación en pantalla.'],
    ranura: ['Puerto de la tira', 'Recibe la tira reactiva y conecta sus contactos con el circuito.', 'Mantén la zona seca y sin polvo.'],
    tira: ['Tira reactiva', 'Absorbe la gota de sangre; una reacción química genera la señal que se mide.', 'Es de un solo uso y debe estar vigente.'],
    bateria: ['Batería', 'Una pila de botón alimenta la pantalla y el circuito.', 'Cámbiala cuando aparezca el aviso de batería baja.'],
    carcasa: ['Carcasa', 'Protege los componentes y las agarraderas evitan resbalones.', 'Guárdalo en su estuche, lejos del calor y la humedad.']
  };
  const grupos = { pantalla, boton: botones, ranura, tira, bateria, carcasa };
  const objetos = []; equipo.traverse((o) => { if (o.isMesh) objetos.push(o); });

  // Etiquetas, selección y panel
  let sel = null, verEt = true;
  const pins = {}, chips = {};
  const info = $('#g-info'), estado = $('#g-estado');
  const seleccionar = (id) => {
    sel = id; const [n, f, c] = PARTES[id];
    info.innerHTML = `<h3>${n}</h3><p>${f}</p><p><b>Consejo:</b> ${c}</p>`;
    Object.keys(PARTES).forEach((k) => { chips[k].classList.toggle('activo', k === id); pins[k].classList.toggle('activo', k === id); });
    const g = grupos[id]; g.userData.ancla.getWorldPosition(tmp);
    ctl.autoRotate = false; foco.copy(tmp); zoom = id === 'bateria' ? -1 : 0;
  };
  const tmp = new THREE.Vector3(), foco = OBJ.clone(); let zoom = 0;
  Object.keys(PARTES).forEach((k) => {
    const c = document.createElement('button'); c.type = 'button'; c.textContent = PARTES[k][0]; c.onclick = () => seleccionar(k);
    $('#g-partes').appendChild(c); chips[k] = c;
    const p = document.createElement('button'); p.type = 'button'; p.setAttribute('aria-label', PARTES[k][0]); p.onclick = () => seleccionar(k);
    $('#etiquetas').appendChild(p); pins[k] = p;
  });
  seleccionar('pantalla'); sel = 'pantalla'; foco.copy(OBJ); ctl.autoRotate = true;
  $('#g-lab').onclick = () => { verEt = !verEt; Object.values(pins).forEach((p) => p.classList.toggle('oculto', !verEt)); };
  $('#g-cam').onclick = () => { foco.copy(OBJ); camara.position.copy(CAM); ctl.autoRotate = true; };
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let d0;
  caja.addEventListener('pointerdown', (e) => { d0 = [e.clientX, e.clientY]; });
  caja.addEventListener('pointerup', (e) => {
    if (!d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 5 || e.target.tagName === 'BUTTON') return;
    const b = r.domElement.getBoundingClientRect(); pt.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(pt, camara); const h = ray.intersectObjects(objetos, false)[0]; if (h) seleccionar(h.object.userData.id);
  });

  // Vista explosionada y glucosa
  let explota = 0, explotaMeta = 0, glucosa = 92;
  $('#g-explota').oninput = (e) => { explotaMeta = e.target.value / 100; };
  const presets = [['Baja', 62], ['Normal', 92], ['Elevada', 118], ['Alta', 185]];
  const fijar = (v) => { glucosa = Number(v); $('#g-gluc').value = v; $('#g-val').textContent = v; };
  $('#g-gluc').oninput = (e) => fijar(e.target.value);
  presets.forEach(([n, v]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${n} (${v})`; b.onclick = () => fijar(v); $('#g-presets').appendChild(b); });

  // Simulación de medición
  let paso = 0, ticket = 0, tiraMeta = { y: 3.3, x: 1.7, rz: 0.6 }, gotaMeta = 0.001;
  const fuera = () => { tiraMeta = { y: 3.3, x: 1.7, rz: 0.6 }; gotaMeta = 0.001; };
  const dentro = () => { tiraMeta = { y: 2.45, x: 0, rz: 0 }; };
  fuera(); tira.position.set(1.7, 3.3, 0); tira.rotation.z = 0.6;
  const boton1 = $('#btn-sim');
  boton1.onclick = async () => {
    const t = ++ticket; boton1.disabled = true; fijar(glucosa);
    const ok = () => t === ticket;
    dibujar('HOLA', 'Encendiendo…', '#0f766e'); estado.textContent = 'Encendiendo el equipo…'; await esperar(900); if (!ok()) return;
    dibujar('', 'Inserta la tira', '#0f766e'); estado.textContent = 'Inserta la tira reactiva en el puerto.'; await esperar(500); dentro(); await esperar(1300); if (!ok()) return;
    dibujar('', 'Aplica la gota', '#0f766e'); estado.textContent = 'Acerca la gota de sangre a la punta de la tira.'; gotaMeta = 1; await esperar(1300); if (!ok()) return;
    for (let i = 5; i > 0; i--) { dibujar(i, 'Analizando', '#0f766e'); estado.textContent = `Analizando la muestra… ${i}`; await esperar(650); if (!ok()) return; }
    const c = clasificar(glucosa); dibujar(glucosa, c.n.toUpperCase(), c.c);
    estado.innerHTML = `<b style="color:${c.c}">${glucosa} mg/dL · ${c.n}.</b> ${c.t} <em>(Lectura simulada, no es una medición real.)</em>`;
    estado.style.borderColor = c.c; boton1.textContent = 'Medir de nuevo'; boton1.disabled = false;
    boton1.onclick = () => { fuera(); dibujar('', '', '', false); boton1.textContent = 'Simular medición'; estado.style.borderColor = ''; estado.textContent = 'Listo para una nueva simulación.'; boton1.onclick = arranque; };
  };
  const arranque = boton1.onclick;

  const ajustar = () => { r.setSize(caja.clientWidth, caja.clientHeight); camara.aspect = caja.clientWidth / caja.clientHeight; camara.updateProjectionMatrix(); };
  addEventListener('resize', ajustar); ajustar();
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches; if (reducir) ctl.autoRotate = false;
  const v = new THREE.Vector3();
  const bucle = () => {
    explota += (explotaMeta - explota) * 0.1;
    pantalla.position.z = 0.44 + explota * 1.4; botones.position.z = 0.42 + explota * 0.9; bateria.position.z = -0.4 - explota * 1.3; pila.position.z = -0.12 - explota * 0.5;
    const k = 0.1; tira.position.y += (tiraMeta.y + explota * 0.8 - tira.position.y) * k; tira.position.x += (tiraMeta.x - tira.position.x) * k; tira.rotation.z += (tiraMeta.rz - tira.rotation.z) * k;
    const gs = gota.scale.x + (gotaMeta - gota.scale.x) * 0.12; gota.scale.setScalar(Math.max(gs, 0.001));
    ctl.target.lerp(foco, 0.06);
    ctl.update();
    Object.entries(pins).forEach(([id, p]) => { grupos[id].userData.ancla.getWorldPosition(v); v.project(camara); p.style.left = ((v.x + 1) / 2) * caja.clientWidth + 'px'; p.style.top = ((1 - v.y) / 2) * caja.clientHeight + 'px'; });
    r.render(escena, camara); requestAnimationFrame(bucle);
  };
  bucle();
})();

/* ---------- Arma tu plato ---------- */
(() => {
  const servido = $('#servido');
  if (!servido) return;
  // [emoji, nombre, zona, impacto 1-3, fibra, proteína, carbohidrato]
  const A = [
    ['🥦', 'Brócoli', 'v', 1, 3, 1, 1], ['🥗', 'Ensalada', 'v', 1, 3, 1, 1], ['🥑', 'Palta', 'v', 1, 3, 1, 1], ['🍅', 'Tomate', 'v', 1, 2, 0, 1],
    ['🍗', 'Pollo', 'p', 1, 0, 3, 0], ['🐟', 'Pescado', 'p', 1, 0, 3, 0], ['🥚', 'Huevo', 'p', 1, 0, 2, 0], ['🫘', 'Lentejas', 'p', 1, 3, 2, 2],
    ['🍚', 'Arroz blanco', 'c', 3, 0, 0, 3], ['🥔', 'Papa', 'c', 2, 1, 0, 3], ['🍠', 'Camote', 'c', 2, 2, 0, 3], ['🍞', 'Pan blanco', 'c', 3, 0, 0, 3],
    ['🥤', 'Gaseosa', 'a', 3, 0, 0, 3], ['🍰', 'Torta', 'a', 3, 0, 0, 3]
  ];
  const cupos = { v: [[78, 100], [78, 205]], p: [[225, 100]], c: [[225, 205]] };
  const nombres = { v: 'verdura', p: 'proteína', c: 'carbohidrato' };
  let plato = [], aviso = '';
  const pintar = () => {
    const u = { v: 0, p: 0, c: 0 };
    servido.innerHTML = plato.map((i, k) => { const [x, y] = cupos[A[i][2]][u[A[i][2]]++]; return `<text class="comida" data-k="${k}" x="${x}" y="${y}">${A[i][0]}</text>`; }).join('');
    const pct = plato.length * 25; $('#anillo').style.setProperty('--p', pct); $('#puntos').textContent = pct + '%';
    const n = plato.length || 1, imp = plato.reduce((s, i) => s + A[i][3], 0) / n;
    $('#impacto').textContent = plato.length ? (imp < 1.6 ? 'Bajo' : imp < 2.3 ? 'Moderado' : 'Alto') : '—';
    $('#barra-imp').style.width = plato.length ? ((imp - 1) / 2) * 100 + '%' : '0';
    const sum = (j) => plato.reduce((s, i) => s + A[i][j], 0);
    $('#nutri').innerHTML = [['Fibra', 4, 12], ['Proteína', 5, 6], ['Carbohidr.', 6, 6]].map(([t, j, m]) => `<div>${t}<i><u style="width:${Math.min(100, (sum(j) / m) * 100)}%"></u></i></div>`).join('');
    const falta = ['v', 'p', 'c'].map((z) => [z, cupos[z].length - u[z]]).filter((x) => x[1] > 0).map(([z, q]) => `${q} ${nombres[z]}`);
    $('#msg-plato').textContent = aviso || (pct === 100 ? '¡Plato equilibrado! Acompáñalo con agua.' : `Te falta: ${falta.join(', ')}.`);
  };
  const agregar = (i) => {
    aviso = ''; const z = A[i][2];
    if (z === 'a') aviso = 'Mejor limita las bebidas azucaradas y los postres: elige agua o fruta entera.';
    else if (plato.filter((n) => A[n][2] === z).length < cupos[z].length) plato.push(i);
    else aviso = 'Esa zona ya está completa. Toca un alimento del plato para cambiarlo.';
    pintar();
  };
  A.forEach((a, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.draggable = true; b.setAttribute('aria-label', 'Agregar ' + a[1]);
    b.innerHTML = `<b>${a[0]}</b>${a[1]}`; b.onclick = () => agregar(i); b.ondragstart = (e) => e.dataTransfer.setData('text', i);
    $('#alimentos').appendChild(b);
  });
  $('#plato').ondragover = (e) => e.preventDefault();
  $('#plato').ondrop = (e) => { e.preventDefault(); const i = e.dataTransfer.getData('text'); if (i !== '') agregar(Number(i)); };
  servido.onclick = (e) => { const g = e.target.closest('[data-k]'); if (g) { plato.splice(Number(g.dataset.k), 1); aviso = ''; pintar(); } };
  $('#vaciar').onclick = () => { plato = []; aviso = ''; pintar(); };
  const tipos = { 'Almuerzo': [1, 3, 5, 10], 'Desayuno': [3, 0, 6, 11], 'Cena': [0, 1, 4, 10] };
  Object.entries(tipos).forEach(([n, ids]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { plato = [...ids]; aviso = `Ejemplo de ${n.toLowerCase()} equilibrado.`; pintar(); }; $('#comidas-tipo').appendChild(b); });
  $('#sugerido').onclick = () => { plato = [1, 0, 5, 10]; aviso = 'Plato sugerido: verduras variadas, pescado y camote.'; pintar(); };
  pintar();
})();

/* ---------- Cuerpo interactivo ---------- */
(() => {
  const svg = $('#svg-cuerpo');
  if (!svg) return;
  const O = {
    ojos: ['Ojos', 'La retina tiene vasos muy finos.', ['Mantiene vasos de la retina sanos', 'Visión estable'], ['Daño en los vasos de la retina (retinopatía)', 'Visión borrosa o pérdida de visión'], ['Examen de la vista una vez al año', 'Controlar glucosa y presión']],
    corazon: ['Corazón', 'Bombea sangre a todo el cuerpo.', ['Menor riesgo cardiovascular', 'Presión y colesterol más fáciles de controlar'], ['Mayor riesgo de infarto y enfermedad del corazón', 'Arterias más rígidas'], ['No fumar y mantenerse activo', 'Controlar presión y colesterol']],
    pancreas: ['Páncreas', 'Produce la insulina que regula la glucosa.', ['La insulina actúa con eficacia', 'Glucosa estable'], ['En la diabetes tipo 2 la insulina rinde menos', 'El páncreas trabaja de más'], ['Alimentación equilibrada y actividad física', 'Mantener un peso saludable']],
    rinones: ['Riñones', 'Filtran la sangre y eliminan desechos.', ['Filtran con normalidad', 'Sin pérdida de proteínas'], ['Daño gradual (nefropatía diabética)', 'Puede avanzar sin síntomas al inicio'], ['Análisis de sangre y orina periódicos', 'Controlar la presión arterial']],
    pies: ['Pies', 'Dependen de nervios y buena circulación.', ['Sensibilidad normal', 'Heridas que cicatrizan bien'], ['Pérdida de sensibilidad (neuropatía)', 'Heridas que tardan en sanar']
      , ['Revisarlos todos los días', 'Usar calzado cómodo y medias secas']]
  };
  let id = 'ojos', riesgo = 10;
  const lista = (a) => '<ul>' + a.map((x) => `<li>${x}</li>`).join('') + '</ul>';
  const color = (q) => `hsl(${Math.round(165 - q * 1.65)} 70% ${44 - q * 0.04}%)`;
  const pintar = () => {
    const alto = riesgo >= 50, [n, rol, bien, mal, cuida] = O[id];
    $('#c-estado').textContent = riesgo < 34 ? 'Bueno' : riesgo < 67 ? 'Regular' : 'Alto sostenido';
    svg.style.setProperty('--lat', (1.7 - riesgo * 0.009) + 's');
    svg.querySelectorAll('[data-o]').forEach((e) => { e.style.fill = color(riesgo); e.style.color = color(riesgo); e.classList.toggle('activo', e.dataset.o === id); });
    svg.querySelector('[data-o=ojos]').style.filter = `blur(${riesgo * 0.02}px)`;
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('activo', b.dataset.tab === id));
    $('#ficha').innerHTML = `<h3>${n}</h3><p>${rol}</p><div class="riesgo-barra"><u style="width:${riesgo}%;background:${color(riesgo)}"></u></div>
      <div class="cols"><div><h4>${alto ? 'Con glucosa alta sostenida' : 'Con buen control'}</h4>${lista(alto ? mal : bien)}</div><div><h4>Cómo cuidarte</h4>${lista(cuida)}</div></div>`;
  };
  Object.keys(O).forEach((k) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.tab = k; b.textContent = O[k][0]; b.onclick = () => { id = k; pintar(); }; $('#tabs').appendChild(b); });
  svg.querySelectorAll('[data-o]').forEach((e) => e.addEventListener('click', () => { id = e.dataset.o; pintar(); }));
  $('#c-riesgo').oninput = (e) => { riesgo = Number(e.target.value); pintar(); };
  pintar();
})();
