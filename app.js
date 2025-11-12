/* ---------------------------
   Variables y persistencia
   --------------------------- */
const state = {
  produccion: JSON.parse(localStorage.getItem('laSerrana_produccion') || '[]'),
  pedidos: JSON.parse(localStorage.getItem('laSerrana_pedidos') || '[]'),
  precios: JSON.parse(localStorage.getItem('laSerrana_precios') || '[]'),
  editingProdIndex: null,
  editingPedIndex: null,
  editingPrecioIndex: null,
};

const COLORS = {
  pinkLight: getComputedStyle(document.documentElement).getPropertyValue('--pink-light').trim(),
  pinkStrong: getComputedStyle(document.documentElement).getPropertyValue('--pink-strong').trim()
};

/* ---------------------------
   Helpers DOM
   --------------------------- */
const $ = id => document.getElementById(id);
function show(viewId){
  ['homeView','produccionForm','produccionList','pedidosForm','pedidosList','preciosView'].forEach(v=>{
    $(v).classList.add('hidden');
  });
  $(viewId).classList.remove('hidden');
  window.scrollTo(0,0);
}

function saveAll(){
  localStorage.setItem('laSerrana_produccion', JSON.stringify(state.produccion));
  localStorage.setItem('laSerrana_pedidos', JSON.stringify(state.pedidos));
  localStorage.setItem('laSerrana_precios', JSON.stringify(state.precios));
}

/* ---------------------------
   Inicialización botones
   --------------------------- */
$('btnProduccion').addEventListener('click', ()=> show('produccionForm'));
$('btnPedidos').addEventListener('click', ()=> show('pedidosForm'));
$('btnPrecios').addEventListener('click', ()=> show('preciosView'));

// volver botones
$('volverHomeFromProd').addEventListener('click', ()=> show('homeView'));
$('prodVolverHome').addEventListener('click', ()=> show('homeView'));
$('volverHomeFromPed').addEventListener('click', ()=> show('homeView'));
$('pedVolverHome').addEventListener('click', ()=> show('homeView'));
$('volverHomeFromPrecios').addEventListener('click', ()=> show('homeView'));

// add another navigation
$('prodAddOtro').addEventListener('click', ()=> show('produccionForm'));
$('pedAddOtro').addEventListener('click', ()=> show('pedidosForm'));

/* ---------------------------
   PRODUCCIÓN: guardar / editar / listar
   --------------------------- */
function renderProduccionGroups(){
  const container = $('produccionGroups');
  container.innerHTML = '';
  const categorias = ['Materia Prima','Accesorios','Herramientas'];
  categorias.forEach(cat=>{
    const group = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = cat;
    title.style.marginBottom = '8px';
    title.style.fontSize = '16px';
    group.appendChild(title);

    const items = state.produccion.map((p, i)=> ({...p, _i:i})).filter(x=> x.etiqueta === cat);
    if(items.length === 0){
      const pEmpty = document.createElement('p');
      pEmpty.textContent = 'No hay items';
      pEmpty.className = 'muted';
      group.appendChild(pEmpty);
    } else {
      items.forEach(item=>{
        const card = document.createElement('div');
        card.className = 'card';
        const row = document.createElement('div');
        row.className = 'card-row';

        const left = document.createElement('div');
        left.className = 'card-left';
        left.innerHTML = `<div><strong>Nombre:</strong> ${escapeHtml(item.nombre)}</div>
                          <div class="small"><strong>Precio:</strong> $${escapeHtml(item.precio)}</div>
                          <div class="small"><strong>Color:</strong> ${escapeHtml(item.color)}</div>`;

        const right = document.createElement('div');
        right.className = 'card-right';

        const editBtn = document.createElement('button');
        editBtn.className = 'icon-btn';
        editBtn.innerHTML = svgPencil();
        editBtn.style.color = COLORS.pinkStrong;
        editBtn.addEventListener('click', ()=> {
          $('prodEtiqueta').value = item.etiqueta;
          $('prodNombre').value = item.nombre;
          $('prodPrecio').value = item.precio;
          $('prodColor').value = item.color;
          state.editingProdIndex = item._i;
          show('produccionForm');
        });

        const delBtn = document.createElement('button');
        delBtn.className = 'icon-btn';
        delBtn.innerHTML = svgTrash();
        delBtn.style.color = COLORS.pinkStrong;
        delBtn.addEventListener('click', ()=> {
          if(confirm('¿Eliminar este ítem de producción?')) {
            state.produccion = state.produccion.filter((_, idx)=> idx !== item._i);
            saveAll(); renderProduccionGroups();
          }
        });

        right.appendChild(editBtn);
        right.appendChild(delBtn);
        row.appendChild(left);
        row.appendChild(right);
        card.appendChild(row);
        group.appendChild(card);
      });
    }

    container.appendChild(group);
  });
}

$('guardarProduccionBtn').addEventListener('click', ()=>{
  const nueva = {
    etiqueta: $('prodEtiqueta').value,
    nombre: $('prodNombre').value.trim(),
    precio: $('prodPrecio').value,
    color: $('prodColor').value.trim()
  };
  if(!nueva.nombre){ alert('Completá el nombre'); return; }
  if(state.editingProdIndex !== null){
    state.produccion[state.editingProdIndex] = nueva;
    state.editingProdIndex = null;
  } else {
    state.produccion.push(nueva);
  }
  $('prodEtiqueta').value = 'Materia Prima';
  $('prodNombre').value = '';
  $('prodPrecio').value = '';
  $('prodColor').value = '';
  saveAll();
  renderProduccionGroups();
  show('produccionList');
});

/* ---------------------------
   PEDIDOS: guardar / editar / listar
   --------------------------- */
function renderPedidos(){
  const container = $('pedidosContainer');
  container.innerHTML = '';
  if(state.pedidos.length === 0){
    const p = document.createElement('p'); p.className='muted'; p.textContent='No hay pedidos registrados';
    container.appendChild(p); return;
  }

  state.pedidos.forEach((p, i)=>{
    const card = document.createElement('div');
    card.className = 'card';

    const content = document.createElement('div');
    content.className = 'card-row';

    const left = document.createElement('div');
    left.className = 'card-left';
    left.innerHTML = `<div><strong>Pedido ${i+1}</strong></div>
                      <div class="small"><strong>Fecha Pedido:</strong> ${escapeHtml(p.fecha)}</div>
                      <div class="small"><strong>Cliente:</strong> ${escapeHtml(p.cliente)}</div>
                      <div class="small"><strong>Producto:</strong> ${escapeHtml(p.producto)}</div>
                      <div class="small"><strong>Cantidad:</strong> ${escapeHtml(p.cantidad)}</div>
                      <div class="small"><strong>Fecha Entrega:</strong> ${escapeHtml(p.fechaEntrega)}</div>
                      <div class="small"><strong>Seña Abonada:</strong> ${escapeHtml(p.seña)}</div>
                      <div class="small"><strong>Medidas:</strong> ${escapeHtml(p.medidas)}</div>
                      <div class="small"><strong>Nota:</strong> ${escapeHtml(p.nota)}</div>`;

    const right = document.createElement('div');
    right.className = 'card-right';

    const eBtn = document.createElement('button');
    eBtn.className = 'icon-btn';
    eBtn.innerHTML = svgPencil();
    eBtn.style.color = COLORS.pinkStrong;
    eBtn.addEventListener('click', ()=>{
      $('pedFecha').value = p.fecha;
      $('pedCliente').value = p.cliente;
      $('pedProducto').value = p.producto;
      $('pedCantidad').value = p.cantidad;
      $('pedFechaEntrega').value = p.fechaEntrega;
      $('pedSena').value = p.seña;
      $('pedMedidas').value = p.medidas;
      $('pedEstado').value = p.estado || 'Pendiente';
      $('pedNota').value = p.nota;
      state.editingPedIndex = i;
      show('pedidosForm');
    });

    const dBtn = document.createElement('button');
    dBtn.className = 'icon-btn';
    dBtn.innerHTML = svgTrash();
    dBtn.style.color = COLORS.pinkStrong;
    dBtn.addEventListener('click', ()=>{
      if(confirm('¿Eliminar este pedido?')) {
        state.pedidos = state.pedidos.filter((_, idx)=> idx !== i);
        saveAll(); renderPedidos();
      }
    });

    right.appendChild(eBtn);
    right.appendChild(dBtn);
    content.appendChild(left);
    content.appendChild(right);
    card.appendChild(content);

    const estadoWrap = document.createElement('div');
    estadoWrap.className = 'estado-graph';
    ['Pendiente','En proceso','Finalizado'].forEach(st=>{
      const step = document.createElement('div');
      step.className = 'estado-step';
      const dot = document.createElement('div');
      dot.className = 'dot';
      if(st === (p.estado || 'Pendiente')){
        dot.style.backgroundColor = COLORS.pinkStrong;
      } else {
        dot.style.backgroundColor = '#eee';
      }
      step.appendChild(dot);
      const lbl = document.createElement('div'); lbl.textContent = st; lbl.style.opacity = 0.9; lbl.style.fontSize='12px';
      step.appendChild(lbl);
      estadoWrap.appendChild(step);
    });
    card.appendChild(estadoWrap);

    container.appendChild(card);
  });
}

$('guardarPedidoBtn').addEventListener('click', ()=>{
  const nuevo = {
    fecha: $('pedFecha').value,
    cliente: $('pedCliente').value.trim(),
    producto: $('pedProducto').value.trim(),
    cantidad: $('pedCantidad').value,
    fechaEntrega: $('pedFechaEntrega').value,
    seña: $('pedSena').value.trim(),
    medidas: $('pedMedidas').value.trim(),
    estado: $('pedEstado').value,
    nota: $('pedNota').value.trim()
  };
  if(!nuevo.cliente || !nuevo.producto){ alert('Completá Cliente y Producto'); return; }

  if(state.editingPedIndex !== null){
    state.pedidos[state.editingPedIndex] = nuevo;
    state.editingPedIndex = null;
  } else {
    state.pedidos.push(nuevo);
  }

  $('pedFecha').value = '';
  $('pedCliente').value = '';
  $('pedProducto').value = '';
  $('pedCantidad').value = '';
  $('pedFechaEntrega').value = '';
  $('pedSena').value = '';
  $('pedMedidas').value = '';
  $('pedEstado').value = 'Pendiente';
  $('pedNota').value = '';
  saveAll();
  renderPedidos();
  show('pedidosList');
});

/* ---------------------------
   PRECIOS: calcular / historial / borrar / editar
   --------------------------- */
function renderHistorialPrecios(){
  const container = $('historialPrecios');
  container.innerHTML = '';
  if(state.precios.length === 0){
    const p = document.createElement('p'); p.className='muted'; p.textContent='Aún no hay cálculos guardados';
    container.appendChild(p); return;
  }

  state.precios.forEach((r, i)=>{
    const card = document.createElement('div');
    card.className = 'card';
    const content = document.createElement('div');
    content.className = 'card-row';
    const left = document.createElement('div'); left.className='card-left';
    left.innerHTML = `<div class="small"><strong>Materia prima:</strong> $${r.materia}</div>
                      <div class="small"><strong>Mano de obra:</strong> $${r.mano}</div>
                      <div class="small"><strong>Accesorios:</strong> $${r.acc}</div>
                      <div class="small"><strong>Ganancia:</strong> ${r.gan}%</div>
                      <div style="margin-top:6px;"><strong>Precio final:</strong> $${r.result}</div>`;
    const right = document.createElement('div'); right.className='card-right';

    const eBtn = document.createElement('button');
    eBtn.className = 'icon-btn'; eBtn.innerHTML = svgPencil(); eBtn.style.color = COLORS.pinkStrong;
    eBtn.addEventListener('click', ()=> {
      $('precioMateria').value = r.materia;
      $('precioMano').value = r.mano;
      $('precioAcc').value = r.acc;
      $('precioGan').value = r.gan;
      state.editingPrecioIndex = i;
      state.precios = state.precios.filter((_, idx)=> idx !== i);
      saveAll(); renderHistorialPrecios();
      show('preciosView');
    });

    const dBtn = document.createElement('button');
    dBtn.className = 'icon-btn'; dBtn.innerHTML = svgTrash(); dBtn.style.color = COLORS.pinkStrong;
    dBtn.addEventListener('click', ()=> {
      if(confirm('¿Eliminar este cálculo?')) {
        state.precios = state.precios.filter((_, idx)=> idx !== i);
        saveAll(); renderHistorialPrecios();
      }
    });

    right.appendChild(eBtn); right.appendChild(dBtn);
    content.appendChild(left); content.appendChild(right);
    card.appendChild(content);
    container.appendChild(card);
  });
}

$('calcularPrecioBtn').addEventListener('click', ()=>{
  const materia = parseFloat($('precioMateria').value || 0);
  const mano = parseFloat($('precioMano').value || 0);
  const acc = parseFloat($('precioAcc').value || 0);
  const gan = parseFloat($('precioGan').value || 0);
  const totalCosto = materia + mano + acc;
  const resultado = totalCosto + (totalCosto * gan / 100);
  const resultadoFixed = resultado.toFixed(2);

  const resArea = $('precioResultadoArea');
  resArea.innerHTML = '';
  const card = document.createElement('div'); card.className = 'card';
  card.innerHTML = `<div style="font-weight:600; font-size:16px;">Precio de venta sugerido: $${resultadoFixed}</div>`;
  resArea.appendChild(card);

  state.precios.push({ materia: materia.toFixed(2), mano: mano.toFixed(2), acc: acc.toFixed(2), gan: gan.toFixed(2), result: resultadoFixed });
  saveAll();
  renderHistorialPrecios();

  $('precioMateria').value = '';
  $('precioMano').value = '';
  $('precioAcc').value = '';
  $('precioGan').value = '';
});

/* ---------------------------
   Utilities / inicial render
   --------------------------- */
function escapeHtml(str){
  if(str === null || str === undefined) return '';
  return String(str).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}

function svgPencil(){
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 21v-3.75L14.06 6.19a2.25 2.25 0 013.18 0l0 0a2.25 2.25 0 010 3.18L6.39 20.25H3z"></path>
    <path d="M14.06 6.19l3.75 3.75"></path>
  </svg>`;
}

function svgTrash(){
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"></path>
    <path d="M10 11v6"></path>
    <path d="M14 11v6"></path>
    <path d="M9 6V4a2 2 0 012-2h2a2 2 0 012 2v2"></path>
  </svg>`;
}

renderProduccionGroups();
renderPedidos();
renderHistorialPrecios();
show('homeView');

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js')
    .then(() => console.log('Service Worker registrado'))
    .catch(err => console.error('Error al registrar Service Worker:', err));
}
