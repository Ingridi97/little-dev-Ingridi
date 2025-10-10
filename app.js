let materials = [];

const cardsDestaqueContainer = document.getElementById('cardsDestaque');
const cardsContainer = document.getElementById('cardsContainer');
const searchInput = document.getElementById('search');
const filterArea = document.getElementById('filterArea');
const filterDisciplina = document.getElementById('filterDisciplina');

async function fetchArquivos() {
  try {
    const res = await fetch('/arquivos');
    const data = await res.json();
    if (data.success) {
      materials = data.arquivos;
      renderDestaque(materials);
      renderCards(materials);
    }
  } catch (err) {
    console.error('Erro ao carregar materiais:', err);
  }
}
fetchArquivos();

// Dark mode
document.getElementById('darkModeBtn').addEventListener('click', () => document.body.classList.toggle('dark'));

// Render
function renderDestaque(list) {
  cardsDestaqueContainer.innerHTML = '';
  list.filter(m => m.tipo === 'Plano de Aula' || m.tipo === 'Material').forEach(m => {
    const card = document.createElement('div');
    card.className = 'card-destaque';
    card.innerHTML = `
      <h3>${m.titulo}</h3>
      <p class="meta">${m.area} • ${m.disciplina} • ${m.turma} • ${m.professor} • ${new Date(m.data_upload).toLocaleDateString()}</p>
      <p>${m.resumo}</p>
      <div class="card-buttons">
        ${m.nome_arquivo ? `<button>Baixar</button>` : ''}
        ${m.links ? `<button>🔗</button>` : ''}
        <button>Visualizar</button>
      </div>`;
    cardsDestaqueContainer.appendChild(card);
  });
  attachCardButtons();
}

function renderCards(list) {
  cardsContainer.innerHTML = '';
  list.filter(m => m.tipo !== 'Plano de Aula' && m.tipo !== 'Material').forEach(m => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${m.titulo}</h3>
      <p class="meta">${m.area} • ${m.disciplina} • ${m.turma} • ${m.professor} • ${new Date(m.data_upload).toLocaleDateString()}</p>
      <p>${m.resumo}</p>
      <div class="card-buttons">
        ${m.nome_arquivo ? `<button>Baixar</button>` : ''}
        ${m.links ? `<button>🔗</button>` : ''}
        <button>Visualizar</button>
      </div>`;
    cardsContainer.appendChild(card);
  });
  attachCardButtons();
}

function attachCardButtons() {
  document.querySelectorAll('.card-buttons button').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.textContent.toLowerCase();
      const cardTitle = btn.closest('.card, .card-destaque').querySelector('h3').textContent;
      if (action.includes('visualizar')) alert(`Visualizando: ${cardTitle}`);
      else if (action.includes('baixar')) alert(`Baixando: ${cardTitle}`);
      else if (action.includes('🔗')) alert(`Abrindo link: ${cardTitle}`);
    });
  });
}

// Filtros
function applyFilters() {
  const area = filterArea.value;
  const disciplina = filterDisciplina.value;
  const searchQ = searchInput.value.toLowerCase();
  const filtered = materials.filter(m =>
    (area === "" || m.area === area) &&
    (disciplina === "" || m.disciplina === disciplina) &&
    (m.titulo.toLowerCase().includes(searchQ) || m.resumo.toLowerCase().includes(searchQ))
  );
  renderDestaque(filtered);
  renderCards(filtered);
}
filterArea.addEventListener('change', applyFilters);
filterDisciplina.addEventListener('change', applyFilters);
searchInput.addEventListener('input', applyFilters);

// Sidebar toggle
const toggleSidebarBtn = document.getElementById('toggleSidebar');
const sidebar = document.getElementById('sidebar');
toggleSidebarBtn.addEventListener('click', () => {
  sidebar.classList.toggle('active');
  document.body.classList.toggle('sidebar-active');
});

// Modal upload
const uploadBtn = document.getElementById('openModal');
const uploadModal = document.getElementById('uploadModal');
const closeModal = document.getElementById('closeModal');

uploadBtn.addEventListener('click', () => uploadModal.classList.remove('hidden'));
closeModal.addEventListener('click', () => uploadModal.classList.add('hidden'));
uploadModal.addEventListener('click', e => { if (e.target === uploadModal) uploadModal.classList.add('hidden'); });

// Form upload
document.getElementById('uploadForm').addEventListener('submit', async e => {
  e.preventDefault();
  const formData = new FormData(e.target);
  try {
    const res = await fetch('/upload', { method: 'POST', body: formData });
    const data = await res.json();
    alert(data.message);
    uploadModal.classList.add('hidden');
    e.target.reset();
    fetchArquivos();
  } catch (err) {
    console.error(err);
    alert('Erro ao enviar material!');
  }
});
