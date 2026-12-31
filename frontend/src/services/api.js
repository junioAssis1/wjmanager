const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Acorda o servidor (Render) e o banco (Neon) silenciosamente em segundo plano
 * enquanto o usuário digita e-mail e senha na tela de login.
 */
export function aquecerServidor() {
  fetch(`${API_URL}/health?warm=1`, { method: 'GET' }).catch(() => {});
}

export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('@wjmanager:token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);

  // Tratar logout em caso de token expirado
  if (response.status === 401 && !endpoint.includes('/usuarios/login')) {
    localStorage.removeItem('@wjmanager:token');
    localStorage.removeItem('@wjmanager:user');
    window.location.href = '/login';
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = data?.mensagem || data?.message || 'Ocorreu um erro na requisição.';
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// ----------------------------------------------------------------------
// AUTH
// ----------------------------------------------------------------------
export const authService = {
  login: (email, senha) => request('/usuarios/login', { method: 'POST', body: { email, senha } }),
  cadastrar: (dados) => request('/usuarios', { method: 'POST', body: dados }),
  listar: () => request('/usuarios'),
};

// ----------------------------------------------------------------------
// CLIENTES
// ----------------------------------------------------------------------
export const clienteService = {
  listar: () => request('/clientes'),
  listarInativos: () => request('/clientes?ativo=false'),
  buscar: (id) => request(`/clientes/${id}`),
  criar: (dados) => request('/clientes', { method: 'POST', body: dados }),
  atualizar: (id, dados) => request(`/clientes/${id}`, { method: 'PUT', body: dados }),
  deletar: (id) => request(`/clientes/${id}`, { method: 'DELETE' }),
};

// ----------------------------------------------------------------------
// EQUIPAMENTOS
// ----------------------------------------------------------------------
export const equipamentoService = {
  listar: () => request('/equipamentos'),
  buscar: (id) => request(`/equipamentos/${id}`),
  criar: (dados) => request('/equipamentos', { method: 'POST', body: dados }),
  atualizar: (id, dados) => request(`/equipamentos/${id}`, { method: 'PUT', body: dados }),
  deletar: (id) => request(`/equipamentos/${id}`, { method: 'DELETE' }),
};

// ----------------------------------------------------------------------
// ORDENS DE SERVIÇO
// ----------------------------------------------------------------------
export const ordemServicoService = {
  listar: () => request('/ordens-servico'),
  buscar: (id) => request(`/ordens-servico/${id}`),
  comprovante: (id) => request(`/ordens-servico/${id}/comprovante`),
  criar: (dados) => request('/ordens-servico', { method: 'POST', body: dados }),
  atualizar: (id, dados) => request(`/ordens-servico/${id}`, { method: 'PUT', body: dados }),
  deletar: (id) => request(`/ordens-servico/${id}`, { method: 'DELETE' }),
  diagnostico: (id, diagnostico) => request(`/ordens-servico/${id}/diagnostico`, { method: 'PATCH', body: { diagnostico } }),
  servico: (id, servico) => request(`/ordens-servico/${id}/servico`, { method: 'PATCH', body: { servico } }),
  status: (id, status) => request(`/ordens-servico/${id}/status`, { method: 'PATCH', body: { status } }),
  valor: (id, valorMaoObra) => request(`/ordens-servico/${id}/valor`, { method: 'PATCH', body: { valorMaoObra } }),
  cancelar: (id) => request(`/ordens-servico/${id}/cancelar`, { method: 'PATCH' }),
  finalizar: (id) => request(`/ordens-servico/${id}/finalizar`, { method: 'PATCH' }),
  historico: (id) => request(`/ordens-servico/${id}/historico`),
  obterValor: (id) => request(`/ordens-servico/${id}/valor`),
};

// ----------------------------------------------------------------------
// PEÇAS / ESTOQUE
// ----------------------------------------------------------------------
export const pecaService = {
  listar: () => request('/pecas'),
  criar: (dados) => request('/pecas', { method: 'POST', body: dados }),
  atualizar: (id, dados) => request(`/pecas/${id}`, { method: 'PUT', body: dados }),
  entrada: (id, quantidade) => request(`/pecas/${id}/entrada`, { method: 'PATCH', body: { quantidade } }),
  saida: (id, quantidade) => request(`/pecas/${id}/saida`, { method: 'PATCH', body: { quantidade } }),
  utilizarOS: (ordemServicoId, pecaId, quantidade) => request('/pecas/utilizar-os', { method: 'POST', body: { ordemServicoId, pecaId, quantidade } }),
};

// ----------------------------------------------------------------------
// PAGAMENTOS / FINANCEIRO
// ----------------------------------------------------------------------
export const pagamentoService = {
  listar: () => request('/pagamentos'),
  registrar: (dados) => request('/pagamentos', { method: 'POST', body: dados }),
  deletar: (id) => request(`/pagamentos/${id}`, { method: 'DELETE' }),
  porOS: (ordemServicoId) => request(`/pagamentos/${ordemServicoId}`),
  faturamento: () => request('/pagamentos/faturamento'),
};

// ----------------------------------------------------------------------
// CAIXA (ENTRADAS E SAÍDAS MANUAIS)
// ----------------------------------------------------------------------
export const caixaService = {
  listar: () => request('/caixa'),
  registrar: (dados) => request('/caixa', { method: 'POST', body: dados }),
  deletar: (id) => request(`/caixa/${id}`, { method: 'DELETE' }),
};

// ----------------------------------------------------------------------
// DASHBOARD
// ----------------------------------------------------------------------
export const dashboardService = {
  resumo: () => request('/dashboard'),
  detalhado: () => request('/dashboard/informacoes'),
};
