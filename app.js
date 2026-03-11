// Adicionamos um proxy para contornar o bloqueio de CORS da API do governo
const PROXY_URL = "https://api.allorigins.win/raw?url=";
const TARGET_URL = "https://api-dados-abertos.tce.ce.gov.br/bens_municipios?codigo_municipio=065&data_aquisicao_bem=2010-01-01_2025-01-31&quantidade=0&deslocamento=1";
const API_URL = PROXY_URL + encodeURIComponent(TARGET_URL);

const tableBody = document.getElementById("tableBody");
const statusText = document.getElementById("statusText");
const searchInput = document.getElementById("searchInput");
const sortBtn = document.getElementById("sortBtn");

let originalItems = [];
let sortDirection = "asc";

function setStatus(msg) {
  statusText.textContent = msg;
}

function renderTable(items) {
  tableBody.innerHTML = "";
  items.forEach(item => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.numero_registro_bem || '-'}</td>
      <td>${item.descricao_bem1 || '-'}</td> 
      <td>${item.data_aquisicao_bem ? item.data_aquisicao_bem.split('T')[0] : '-'}</td>
      <td>${item.data_referencia_bem || '-'}</td>
    `;
    tableBody.appendChild(tr);
  });
  setStatus(`Mostrando ${items.length} registros.`);
}

function applyFilterAndSort() {
  const term = searchInput.value.toLowerCase();
  
  // Filtra por descricao_bem1
  let filtered = originalItems.filter(item => 
    String(item.descricao_bem1 || "").toLowerCase().includes(term)
  );

  // Ordena por descricao_bem1
  filtered.sort((a, b) => {
    const valA = String(a.descricao_bem1 || "").toLowerCase();
    const valB = String(b.descricao_bem1 || "").toLowerCase();
    if (sortDirection === "asc") return valA.localeCompare(valB);
    return valB.localeCompare(valA);
  });

  renderTable(filtered);
}

async function loadData() {
  try {
    setStatus("Buscando dados (via Proxy)...");
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Erro na requisição");
    
    const data = await response.json();
    originalItems = Array.isArray(data) ? data : (data.data || []);
    
    applyFilterAndSort();
  } catch (error) {
    console.error(error);
    setStatus("Erro ao carregar dados. Verifique o console (F12).");
  }
}

sortBtn.addEventListener("click", () => {
  sortDirection = sortDirection === "asc" ? "desc" : "asc";
  sortBtn.textContent = sortDirection === "asc" ? "Ordenar: A–Z" : "Ordenar: Z–A";
  applyFilterAndSort();
});

searchInput.addEventListener("input", applyFilterAndSort);

loadData();