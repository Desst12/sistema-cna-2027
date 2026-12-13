'use strict';

const STORAGE_KEY = 'cna2027_applicants_v1';
const PROGRAMS = [
  'Arquitectura de Plataformas y Servicios de TI',
  'Desarrollo de Sistemas de Información',
  'Contabilidad',
  'Enfermería Técnica',
  'Producción Agropecuaria',
  'Secretariado Ejecutivo'
];
const DEMO_UBIGEO = {
  'PUNO': {'PUNO':['PUNO','ACORA','ATUNCOLLA','CAPACHICA','CHUCUITO','COATA','HUATA','MAÑAZO','PAUCARCOLLA','PICHACANI','SAN ANTONIO','TIQUILLACA','VILQUE'],'SAN ROMAN':['JULIACA','CABANA','CABANILLAS','CARACOTO'],'AZANGARO':['AZANGARO','ACHAYA','ARAPA','ASILLO','CAMINACA','CHUPA','JOSE DOMINGO CHOQUEHUANCA','MUÑANI','POTONI','SAMAN','SAN ANTON'],'EL COLLAO':['ILAVE','CAPAZO','PILCUYO','SANTA ROSA','CONDURIRI'],'CHUCUITO':['JULI','DESAGUADERO','HUACULLANI','KELLUYO','PISACOMA','POMATA','ZEPITA']},
  'LIMA': {'LIMA':['LIMA','ANCON','ATE','BARRANCO','BREÑA','CARABAYLLO','CHORRILLOS','COMAS','EL AGUSTINO','INDEPENDENCIA','JESUS MARIA','LA MOLINA','LA VICTORIA','LINCE','LOS OLIVOS','MAGDALENA DEL MAR','MIRAFLORES','PUEBLO LIBRE','SAN BORJA','SAN ISIDRO','SAN JUAN DE LURIGANCHO','SAN MIGUEL','SANTIAGO DE SURCO','SURQUILLO','VILLA EL SALVADOR','VILLA MARIA DEL TRIUNFO'],'HUARAL':['HUARAL','ATAVILLOS ALTO','ATAVILLOS BAJO','AUCALLAMA','CHANCAY','IHUARI','LAMPIAN','PACARAOS','SAN MIGUEL DE ACOS','SANTA CRUZ DE ANDAMARCA','SUMBILCA','VEINTISIETE DE NOVIEMBRE'],'CAÑETE':['SAN VICENTE DE CAÑETE','ASIA','CALANGO','CERRO AZUL','CHILCA','IMPERIAL','LUNAHUANA','MALA','NUEVO IMPERIAL','QUILMANA','SAN ANTONIO','SAN LUIS','SANTA CRUZ DE FLORES','ZUÑIGA']},
  'CUSCO': {'CUSCO':['CUSCO','CCORCA','POROY','SAN JERONIMO','SAN SEBASTIAN','SANTIAGO','SAYLLA','WANCHAQ'],'URUBAMBA':['URUBAMBA','CHINCHERO','HUAYLLABAMBA','MACHUPICCHU','MARAS','OLLANTAYTAMBO','YUCAY'],'ANTA':['ANTA','ANCAHUASI','CACHIMAYO','CHINCHAYPUJIO','HUAROCONDO','LIMATAMBO','MOLLEPATA','PUCYURA','ZURITE']},
  'AREQUIPA': {'AREQUIPA':['AREQUIPA','ALTO SELVA ALEGRE','CAYMA','CERRO COLORADO','JACOBO HUNTER','MARIANO MELGAR','MIRAFLORES','PAUCARPATA','SACHACA','SOCABAYA','TIABAYA','YANAHUARA'],'CAYLLOMA':['CHIVAY','ACHOMA','CABANACONDE','CALLALLI','CAYLLOMA','COPORAQUE','HUAMBO','ICHUPAMPA','LARI','LLUTA','MACA','MADRIGAL','SAN ANTONIO DE CHUCA','SIBAYO','TAPAY','TISCO','TUTI','YANQUE']},
  'LA LIBERTAD': {'TRUJILLO':['TRUJILLO','EL PORVENIR','FLORENCIA DE MORA','HUANCHACO','LA ESPERANZA','LAREDO','MOCHE','POROTO','SALAVERRY','SIMBAL','VICTOR LARCO HERRERA'],'ASCOPE':['ASCOPE','CHICAMA','CHOCOPE','MAGDALENA DE CAO','PAIJAN','RAZURI','SANTIAGO DE CAO','CASA GRANDE']}
};
const DEPARTMENTS = ['AMAZONAS','ANCASH','APURIMAC','AREQUIPA','AYACUCHO','CAJAMARCA','CALLAO','CUSCO','HUANCAVELICA','HUANUCO','ICA','JUNIN','LA LIBERTAD','LAMBAYEQUE','LIMA','LORETO','MADRE DE DIOS','MOQUEGUA','PASCO','PIURA','PUNO','SAN MARTIN','TACNA','TUMBES','UCAYALI'];
let photoData = '';
let activeApplicant = null;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const getApplicants = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } };
const saveApplicants = rows => localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
const toast = message => { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 3400); };
const todayISO = () => new Date().toISOString().slice(0,10);

function navigate(view) {
  $$('.view').forEach(section => section.classList.toggle('active', section.id === `view-${view}`));
  $$('.nav-link').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  const titles = {dashboard:'Resumen general',registration:'Registrar postulante',applicants:'Postulantes inscritos',settings:'Configuración'};
  $('#pageTitle').textContent = titles[view] || 'Sistema CNA';
  $('#sidebar').classList.remove('open');
  if (view === 'dashboard') renderDashboard();
  if (view === 'applicants') renderApplicants();
  window.scrollTo({top:0,behavior:'smooth'});
}

function fillPrograms() {
  $$('.program-select').forEach((select, index) => {
    const first = index === 0;
    select.innerHTML = `<option value="">${first ? 'Seleccionar programa' : 'Sin segunda opción'}</option>` + PROGRAMS.map(program => `<option>${escapeHtml(program)}</option>`).join('');
  });
}
function initUbigeoSelects() {
  $$('.department-select').forEach(select => {
    select.innerHTML = '<option value="">Seleccionar departamento</option>' + DEPARTMENTS.map(dept => `<option value="${escapeHtml(dept)}">${escapeHtml(titleCase(dept))}</option>`).join('');
    const prefix = select.id.replace('Department','');
    const province = $(`#${prefix}Province`), district = $(`#${prefix}District`);
    select.addEventListener('change', () => {
      province.innerHTML = '<option value="">Seleccionar provincia</option>';
      district.innerHTML = '<option value="">Seleccionar distrito</option>';
      district.disabled = true;
      const dept = select.value;
      const provinces = Object.keys(DEMO_UBIGEO[dept] || {});
      if (provinces.length) {
        province.innerHTML += provinces.map(item => `<option value="${escapeHtml(item)}">${escapeHtml(titleCase(item))}</option>`).join('');
        province.disabled = false;
      } else {
        province.disabled = true;
        province.innerHTML = '<option value="">No disponible en catálogo de demostración</option>';
        toast('Este departamento no está en el catálogo local de demostración. Consulta la guía para conectar UBIGEO completo.');
      }
    });
    province.addEventListener('change', () => {
      district.innerHTML = '<option value="">Seleccionar distrito</option>';
      const districts = DEMO_UBIGEO[select.value]?.[province.value] || [];
      district.innerHTML += districts.map(item => `<option value="${escapeHtml(item)}">${escapeHtml(titleCase(item))}</option>`).join('');
      district.disabled = districts.length === 0;
    });
  });
}
function titleCase(value) { return value.toLowerCase().replace(/\b\w/g, char => char.toUpperCase()); }
function makeCode() {
  const year = '27';
  const next = String(getApplicants().length + 1).padStart(5,'0');
  return `CNA${year}-${next}`;
}
function setNewCode() { $('#applicantCode').value = makeCode(); }
function calculateAge() {
  const value = $('#birthDate').value;
  if (!value) { $('#age').value = ''; return; }
  const birth = new Date(`${value}T00:00:00`), today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate())) age--;
  $('#age').value = age >= 0 ? age : '';
}
function readForm() {
  const data = Object.fromEntries(new FormData($('#registrationForm')).entries());
  data.photo = photoData;
  data.createdAt = new Date().toISOString();
  data.status = 'Registrado (demo)';
  return data;
}
function validateForm(data) {
  const required = ['modality','shift','firstProgram','dni','paternalSurname','maternalSurname','names','phone','address'];
  const missing = required.filter(key => !String(data[key] || '').trim());
  if (missing.length) return 'Completa los campos obligatorios marcados con asterisco.';
  if (!/^\d{8}$/.test(data.dni)) return 'El DNI debe contener exactamente 8 dígitos.';
  if (!/^\d{9}$/.test(data.phone)) return 'El teléfono debe contener 9 dígitos.';
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return 'El correo electrónico no tiene un formato válido.';
  if (data.secondProgram && data.secondProgram === data.firstProgram) return 'La segunda opción debe ser distinta de la primera.';
  const duplicate = getApplicants().some(row => row.dni === data.dni && row.code !== data.code);
  if (duplicate) return 'Ya existe una inscripción con ese DNI en este navegador.';
  return '';
}
function resetRegistration() { $('#registrationForm').reset(); photoData=''; $('#photoPreview').innerHTML='<span>＋</span><strong>Fotografía</strong><small>Vista previa</small>'; setNewCode(); $('#age').value=''; }

$('#registrationForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = readForm();
  const error = validateForm(data);
  if (error) { toast(error); return; }
  data.code = data.code || makeCode();
  const rows = getApplicants();
  rows.push(data);
  try { saveApplicants(rows); } catch { toast('No se pudo guardar. La fotografía puede superar el almacenamiento disponible.'); return; }
  toast(`Inscripción ${data.code} guardada en este navegador.`);
  resetRegistration();
  navigate('applicants');
});
$('#birthDate').addEventListener('change', calculateAge);
$('#resetForm').addEventListener('click', () => setTimeout(resetRegistration,0));
$('#photoInput').addEventListener('change', event => {
  const file = event.target.files?.[0]; if (!file) return;
  if (!['image/jpeg','image/png'].includes(file.type)) { toast('Selecciona una imagen JPG o PNG.'); event.target.value=''; return; }
  if (file.size > 1024*1024) { toast('La fotografía supera 1 MB.'); event.target.value=''; return; }
  const reader = new FileReader(); reader.onload = () => { photoData = reader.result; $('#photoPreview').innerHTML = `<img src="${photoData}" alt="Fotografía del postulante">`; }; reader.readAsDataURL(file);
});

function lookupDni() {
  toast('Consulta DNI no habilitada en esta versión pública. Completa los nombres manualmente.');
  $('#dniHint').textContent = 'Integración pendiente de backend seguro. No introduzcas claves API en esta página.';
}
$('#lookupDni').addEventListener('click', lookupDni);
function updateApiStatus() {
  $('#dniStatus').textContent = 'Pendiente de backend seguro';
  $('#dniStatus').className = 'muted';
}

function formatDate(value) { if (!value) return '—'; const date = new Date(value); return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('es-PE'); }
function fullName(row) { return [row.names,row.paternalSurname,row.maternalSurname].filter(Boolean).join(' '); }
function renderDashboard() {
  const rows = getApplicants();
  $('#statTotal').textContent = rows.length;
  $('#statComplete').textContent = rows.filter(row => row.dni && row.names && row.firstProgram && row.address).length;
  $('#statReview').textContent = rows.length;
  $('#statPrograms').textContent = new Set(rows.map(row => row.firstProgram).filter(Boolean)).size;
  $('#storageCount').textContent = rows.length;
  const recent = rows.slice(-5).reverse();
  $('#recentTable').innerHTML = recent.length ? recent.map(row => `<tr><td><strong>${escapeHtml(row.code)}</strong></td><td>${escapeHtml(fullName(row))}</td><td>${escapeHtml(row.firstProgram)}</td><td>${formatDate(row.createdAt)}</td><td><span class="pill pill-success">Registrado</span></td></tr>`).join('') : '<tr><td colspan="5" class="empty-cell">Todavía no hay inscripciones.</td></tr>';
  updateApiStatus();
}
function renderApplicants() {
  const query = ($('#searchApplicants').value || '').trim().toLowerCase();
  const modality = $('#filterModality').value;
  const rows = getApplicants().filter(row => {
    const haystack = [row.code,row.dni,fullName(row),row.firstProgram].join(' ').toLowerCase();
    return (!query || haystack.includes(query)) && (!modality || row.modality === modality);
  }).reverse();
  $('#applicantsTable').innerHTML = rows.length ? rows.map(row => `<tr><td><strong>${escapeHtml(row.code)}</strong></td><td>${escapeHtml(row.dni)}</td><td>${escapeHtml(fullName(row))}</td><td>${escapeHtml(row.firstProgram)}</td><td>${escapeHtml(row.modality)}</td><td>${formatDate(row.createdAt)}</td><td><button class="btn btn-light btn-sm" data-detail="${escapeHtml(row.code)}">Ver</button> <button class="btn btn-danger btn-sm" data-delete="${escapeHtml(row.code)}">Eliminar</button></td></tr>`).join('') : '<tr><td colspan="7" class="empty-cell">No se encontraron postulantes.</td></tr>';
  $('#tableCount').textContent = `${rows.length} registro(s)`;
}
$('#searchApplicants').addEventListener('input', renderApplicants);
$('#filterModality').addEventListener('change', renderApplicants);
$('#applicantsTable').addEventListener('click', event => {
  const detail = event.target.closest('[data-detail]')?.dataset.detail;
  const remove = event.target.closest('[data-delete]')?.dataset.delete;
  if (detail) openDetail(detail);
  if (remove && confirm(`¿Eliminar la inscripción ${remove}?`)) { saveApplicants(getApplicants().filter(row => row.code !== remove)); renderApplicants(); renderDashboard(); toast('Registro eliminado.'); }
});
function openDetail(code) {
  const row = getApplicants().find(item => item.code === code); if (!row) return;
  activeApplicant = row;
  const fields = [['Código',row.code],['DNI',row.dni],['Apellidos y nombres',fullName(row)],['Modalidad',row.modality],['Turno',row.shift],['Primera opción',row.firstProgram],['Segunda opción',row.secondProgram],['Sexo',row.sex],['Fecha de nacimiento',row.birthDate],['Edad',row.age],['Correo',row.email],['Teléfono',row.phone],['Dirección',row.address],['Distrito',row.homeDistrict],['Provincia',row.homeProvince],['Departamento',row.homeDepartment],['Institución educativa',row.school],['Año de egreso',row.graduationYear],['Fecha de registro',formatDate(row.createdAt)],['Observaciones',row.observations]];
  $('#detailContent').innerHTML = `${row.photo ? `<img src="${row.photo}" alt="Fotografía" style="width:90px;height:105px;object-fit:cover;border-radius:8px;float:right;margin:0 0 12px 12px">` : ''}<div class="detail-grid">${fields.map(([label,value]) => `<div class="detail-item"><small>${escapeHtml(label)}</small><strong>${escapeHtml(value || '—')}</strong></div>`).join('')}</div>`;
  $('#detailDialog').showModal();
}
$('#closeDialog').addEventListener('click', () => $('#detailDialog').close());
$('#closeDialog2').addEventListener('click', () => $('#detailDialog').close());
$('#printDetail').addEventListener('click', () => window.print());
$('#exportCsv').addEventListener('click', () => {
  const rows = getApplicants(); if (!rows.length) { toast('No hay registros para exportar.'); return; }
  const keys = ['code','dni','paternalSurname','maternalSurname','names','modality','shift','firstProgram','secondProgram','sex','birthDate','age','email','phone','address','homeDepartment','homeProvince','homeDistrict','school','graduationYear','createdAt'];
  const csv = [keys.join(';'), ...rows.map(row => keys.map(key => `"${String(row[key] ?? '').replace(/"/g,'""')}"`).join(';'))].join('\r\n');
  const blob = new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'}); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href=url; anchor.download='postulantes_cna_2027_demo.csv'; anchor.click(); URL.revokeObjectURL(url); toast('Archivo CSV exportado.');
});
$('#clearAllData').addEventListener('click', () => { if (!confirm('¿Eliminar permanentemente todos los registros de este navegador?')) return; localStorage.removeItem(STORAGE_KEY); renderDashboard(); renderApplicants(); toast('Se eliminaron todos los registros locales.'); });
$$('[data-view]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.view)));
$$('[data-go]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.go)));
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

fillPrograms(); initUbigeoSelects(); setNewCode(); renderDashboard(); updateApiStatus();
