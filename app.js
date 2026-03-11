// Mudamos para um proxy mais estável
const PROXY_URL = "https://corsproxy.io/?";
const TARGET_URL = "https://api-dados-abertos.tce.ce.gov.br/bens_municipios?codigo_municipio=065&data_aquisicao_bem=2010-01-01_2025-01-31&quantidade=0&deslocamento=1";

// A URL final fica assim
const API_URL = PROXY_URL + encodeURIComponent(TARGET_URL);

async function loadData() {
  try {
    setStatus("Conectando ao servidor do TCE...");
    
    // Adicionamos um tempo limite manual (opcional, mas boa prática)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 segundos

    const response = await fetch(API_URL, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`);
    
    const data = await response.json();
    
    // Verificamos se os dados vieram no formato esperado
    originalItems = Array.isArray(data) ? data : (data.data || []);
    
    if (originalItems.length === 0) {
      setStatus("A API respondeu, mas não há dados para este período.");
    } else {
      applyFilterAndSort();
    }

  } catch (error) {
    console.error("Detalhes do erro:", error);
    if (error.name === 'AbortError') {
      setStatus("A conexão demorou demais. Tente recarregar a página.");
    } else {
      setStatus("Não foi possível carregar os dados. Tente novamente em instantes.");
    }
  }
}
