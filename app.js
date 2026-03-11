const API_URL =
  "https://api-dados-abertos.tce.ce.gov.br/bens_municipios?codigo_municipio=065&data_aquisicao_bem=2010-01-01_2025-01-31&quantidade=0&deslocamento=1";

const tableBody = document.getElementById("tableBody");
const statusText = document.getElementById("statusText");
const searchInput = document.getElementById("searchInput");
const sortBtn = document.getElementById("sortBtn");
const reloadBtn = document.getElementById("reloadBtn");

let originalItems = [];
let viewItems = [];
let sortDirection = "asc";

function setStatus(msg) {
  statusText.textContent = msg;
}

function normalizeToArray(apiJson) {
  // A API pode retornar um array direto OU um objeto com a lista em alguma chave.
  if (Array.isArray(apiJson)) return apiJson;

  // Tentativas comuns (ajuste depois de ver o console.log)
  if (apiJson && Array.isArray(apiJson.data)) return apiJson.data;
  if (apiJson && apiJson.result && Array.isArray(apiJson.result)) return apiJson.result;
  if (apiJson && apiJson.items && Array.isArray(apiJson.items)) return apiJson.items;

  // Se não achou, devolve vazio e você investiga no console
  return [];
}

function formatDate(value) {
  if (!value) return "";
  // Mantém simples: se vier "YYYY-MM-DD..." você pode mostrar só a parte da data
  if (typeof value === "string" && value.includes("T")) return value.split("T")[0];
  return String(value);
}

function renderTable(items) {
  tableBody.innerHTML = "";

  const fragment = document.createDocumentFragment();

  for (const item of items) {
    const tr = document.createElement("tr");

    const nr = document.createElement("td");
    nr.textContent = item.numero_registro_bem ?? "";
    tr.appendChild(nr);

    const desc = document.createElement("td");
    desc.textContent = item.descricao_bem ?? "";
    tr.appendChild(desc);

    const aq = document.createElement("td");
    aq.textContent = formatDate(item.data_aquisicao_bem);
    tr.appendChild(aq);

    const ref = document.createElement("td");
    ref.textContent = formatDate(item.data_referencia_bem);
    tr.appendChild(ref);

    fragment.appendChild(tr);
  }

  tableBody.appendChild(fragment);
  setStatus(`Mostrando ${items.length} registro(s).`);
}

function applyFilterAndSort() {
  const term = searchInput.value.trim().toLowerCase();

  let filtered = originalItems;

  if (term) {
    filtered = originalItems.filter((x) =>
      String(x.descricao_bem ?? "").toLowerCase().includes(term)
    );
  }

  const dir = sortDirection;
  filtered.sort((a, b) => {
    const da = String(a.descricao_bem ?? "").toLowerCase();
    const db = String(b.descricao_bem ?? "").toLowerCase();
    if (da < db) return dir === "asc" ? -1 : 1;
    if (da > db) return dir === "asc" ? 1 : -1;
    return 0;
  });

  viewItems = filtered;
  renderTable(viewItems);
}

async function loadData() {
  setStatus("Carregando dados da API...");
  tableBody.innerHTML = "";

  const res = await fetch(API_URL);

  // Mesmo que a API devolva HTTP 200 em erro, ainda assim vamos tentar ler o JSON
  const json = await res.json();

  console.log("Resposta bruta da API:", json);

  const items = normalizeToArray(json);

  if (!items.length) {
    setStatus("Não consegui encontrar a lista de itens no retorno. Veja o console (F12) e me diga quais chaves aparecem.");
    return;
  }

  originalItems = items;
  applyFilterAndSort();
}

sortBtn.addEventListener("click", () => {
  sortDirection = sortDirection === "asc" ? "desc" : "asc";
  sortBtn.textContent =
    sortDirection === "asc" ? "Ordenar descrição: A–Z" : "Ordenar descrição: Z–A";
  applyFilterAndSort();
});

searchInput.addEventListener("input", () => {
  applyFilterAndSort();
});

reloadBtn.addEventListener("click", () => {
  loadData();
});

// Inicia
loadData();