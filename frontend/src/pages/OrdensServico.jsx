import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ordemServicoService, clienteService, equipamentoService, pecaService } from '../services/api';
import { Modal } from '../components/Modal';
import { imprimirComprovanteOS } from '../utils/imprimirOS';
import { 
  Plus, Search, Filter, History, Clock, Printer,
  Wrench, DollarSign, XCircle, CheckCircle2, ChevronRight, User, Laptop, PackagePlus
} from 'lucide-react';

const STATUS_COLORS = {
  ABERTA: 'bg-amber-100 text-amber-800 border-amber-200',
  EM_ANALISE: 'bg-blue-100 text-blue-800 border-blue-200',
  AGUARDANDO_APROVACAO: 'bg-purple-100 text-purple-800 border-purple-200',
  APROVADA: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  EM_MANUTENCAO: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  CONCLUIDA: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  ENTREGUE: 'bg-slate-100 text-slate-800 border-slate-200',
  CANCELADA: 'bg-red-100 text-red-800 border-red-200',
};

const PROXIMOS_STATUS = {
  ABERTA: ['EM_ANALISE', 'CANCELADA'],
  EM_ANALISE: ['AGUARDANDO_APROVACAO', 'CANCELADA'],
  AGUARDANDO_APROVACAO: ['APROVADA', 'CANCELADA'],
  APROVADA: ['EM_MANUTENCAO', 'CANCELADA'],
  EM_MANUTENCAO: ['CONCLUIDA', 'CANCELADA'],
  CONCLUIDA: ['ENTREGUE', 'CANCELADA'],
  ENTREGUE: [],
  CANCELADA: []
};

export function OrdensServico() {
  const [searchParams] = useSearchParams();
  const [ordens, setOrdens] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [pecas, setPecas] = useState([]);
  const [filtroStatus, setFiltroStatus] = useState(() => searchParams.get('status') || 'TODOS');
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);

  // Modais
  const [modalNovaOS, setModalNovaOS] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);
  const [modalDiagnostico, setModalDiagnostico] = useState(null);
  const [modalValor, setModalValor] = useState(null);
  const [modalPeca, setModalPeca] = useState(null);
  const [modalHistorico, setModalHistorico] = useState(null);
  const [historicoLista, setHistoricoLista] = useState([]);

  // Forms
  const [formNova, setFormNova] = useState({ numero: '', clienteId: '', equipamentoId: '', problema: '' });
  const [formDiag, setFormDiag] = useState({ diagnostico: '', servico: '' });
  const [formMaoObra, setFormMaoObra] = useState('');
  const [formItemPeca, setFormItemPeca] = useState({ pecaId: '', quantidade: 1 });
  const [erro, setErro] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    setLoading(true);
    try {
      const [osData, clis, eqs, pcs] = await Promise.all([
        ordemServicoService.listar(),
        clienteService.listar(),
        equipamentoService.listar(),
        pecaService.listar()
      ]);
      setOrdens(osData || []);
      setClientes(clis || []);
      setEquipamentos(eqs || []);
      setPecas(pcs || []);
    } catch (err) {
      alert('Erro ao carregar Ordens de Serviço: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  function getClienteNome(id) {
    const c = clientes.find(item => item.id === id);
    return c ? c.nome : `#${id}`;
  }

  function getEquipamentoDesc(id) {
    const eq = equipamentos.find(item => item.id === id);
    return eq ? `${eq.tipo} ${eq.marca} ${eq.modelo}` : `#${id}`;
  }

  // Criar OS
  async function criarOS(e) {
    e.preventDefault();
    setErro('');
    try {
      await ordemServicoService.criar({
        numero: Number(formNova.numero),
        clienteId: Number(formNova.clienteId),
        equipamentoId: Number(formNova.equipamentoId),
        problema: formNova.problema
      });
      setModalNovaOS(false);
      await carregarDados();
    } catch (err) {
      setErro(err.message);
    }
  }

  // Mudar Status
  async function confirmarMudarStatus(novoStatus) {
    if (!modalStatus) return;
    try {
      await ordemServicoService.status(modalStatus.id, novoStatus);
      setModalStatus(null);
      await carregarDados();
    } catch (err) {
      alert('Erro ao alterar status: ' + err.message);
    }
  }

  // Salvar Diagnóstico e Serviço
  async function salvarDiagnostico(e) {
    e.preventDefault();
    try {
      if (formDiag.diagnostico) {
        await ordemServicoService.diagnostico(modalDiagnostico.id, formDiag.diagnostico);
      }
      if (formDiag.servico) {
        await ordemServicoService.servico(modalDiagnostico.id, formDiag.servico);
      }
      setModalDiagnostico(null);
      await carregarDados();
    } catch (err) {
      alert('Erro: ' + err.message);
    }
  }

  // Definir Mão de Obra
  async function salvarValor(e) {
    e.preventDefault();
    try {
      await ordemServicoService.valor(modalValor.id, Number(formMaoObra));
      setModalValor(null);
      await carregarDados();
    } catch (err) {
      alert('Erro: ' + err.message);
    }
  }

  // Vincular Peça à OS (decrementa estoque atomicamente)
  async function vincularPeca(e) {
    e.preventDefault();
    try {
      await pecaService.utilizarOS(modalPeca.id, Number(formItemPeca.pecaId), Number(formItemPeca.quantidade));
      setModalPeca(null);
      await carregarDados();
    } catch (err) {
      alert('Erro ao utilizar peça: ' + err.message);
    }
  }

  // Ver Histórico
  async function abrirHistorico(os) {
    setModalHistorico(os);
    try {
      const hist = await ordemServicoService.historico(os.id);
      setHistoricoLista(hist || []);
    } catch (err) {
      alert('Erro ao carregar histórico: ' + err.message);
    }
  }

  // Imprimir / Gerar PDF Comprovante
  async function imprimirOS(os) {
    try {
      const comprovante = await ordemServicoService.comprovante(os.id);
      imprimirComprovanteOS(comprovante);
    } catch (err) {
      alert('Erro ao gerar comprovante: ' + err.message);
    }
  }

  // Cancelar OS
  async function cancelarOS(os) {
    if (!confirm(`Tem certeza que deseja cancelar a OS #${os.numero}?`)) return;
    try {
      await ordemServicoService.cancelar(os.id);
      await carregarDados();
    } catch (err) {
      alert('Erro: ' + err.message);
    }
  }

  const equipamentosDoCliente = equipamentos.filter(eq => String(eq.clienteId) === String(formNova.clienteId));

  const ordensFiltradas = ordens.filter(os => {
    const matchStatus = filtroStatus === 'TODOS' || os.status === filtroStatus;
    const matchBusca = 
      String(os.numero).includes(busca) ||
      getClienteNome(os.clienteId).toLowerCase().includes(busca.toLowerCase()) ||
      getEquipamentoDesc(os.equipamentoId).toLowerCase().includes(busca.toLowerCase()) ||
      os.problema.toLowerCase().includes(busca.toLowerCase());
    return matchStatus && matchBusca;
  });

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Search & Status Filter */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[240px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por número, cliente, equipamento..."
              className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800"
            />
          </div>

          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="px-3 py-2 bg-white rounded-xl border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="TODOS">Todos os Status</option>
            {Object.keys(STATUS_COLORS).map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {/* New OS Button */}
        <button
          onClick={() => {
            setFormNova({
              numero: Math.floor(Math.random() * 800000) + 100000,
              clienteId: clientes[0]?.id || '',
              equipamentoId: '',
              problema: ''
            });
            setErro('');
            setModalNovaOS(true);
          }}
          className="px-4 py-2 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          Abrir Ordem de Serviço
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Carregando ordens de serviço...</div>
        ) : ordensFiltradas.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">Nenhuma ordem de serviço encontrada.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Nº OS</th>
                  <th className="px-6 py-3.5">Cliente & Equipamento</th>
                  <th className="px-6 py-3.5">Problema</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Valor Total</th>
                  <th className="px-6 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ordensFiltradas.map((os) => {
                  const statusBadgeClass = STATUS_COLORS[os.status] || 'bg-slate-100 text-slate-800';
                  const podeEditar = os.status !== 'CANCELADA' && os.status !== 'ENTREGUE';

                  return (
                    <tr key={os.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-bold font-mono text-slate-900 text-base">
                        #{os.numero}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            {getClienteNome(os.clienteId)}
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1.5">
                            <Laptop className="w-3.5 h-3.5 text-slate-400" />
                            {getEquipamentoDesc(os.equipamentoId)}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 max-w-xs text-xs text-slate-600 truncate">
                        {os.problema}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusBadgeClass}`}>
                          {os.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-800">
                        R$ {Number(os.valorTotal || 0).toFixed(2)}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {podeEditar && (
                            <>
                              <button
                                onClick={() => setModalStatus(os)}
                                title="Alterar Status"
                                className="p-1.5 text-slate-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setModalDiagnostico(os);
                                  setFormDiag({ diagnostico: os.diagnostico || '', servico: os.servico || '' });
                                }}
                                title="Diagnóstico & Serviço"
                                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              >
                                <Wrench className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setModalPeca(os);
                                  setFormItemPeca({ pecaId: pecas[0]?.id || '', quantidade: 1 });
                                }}
                                title="Aplicar Peça do Estoque"
                                className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                              >
                                <PackagePlus className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setModalValor(os);
                                  setFormMaoObra(os.valorMaoObra || '0');
                                }}
                                title="Definir Mão de Obra"
                                className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                              >
                                <DollarSign className="w-4 h-4" />
                              </button>
                            </>
                          )}

                          <button
                            onClick={() => imprimirOS(os)}
                            title="Imprimir / PDF Comprovante"
                            className="p-1.5 text-zinc-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => abrirHistorico(os)}
                            title="Consultar Histórico"
                            className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          >
                            <History className="w-4 h-4" />
                          </button>

                          {podeEditar && (
                            <button
                              onClick={() => cancelarOS(os)}
                              title="Cancelar OS"
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: ABRIR NOVA OS */}
      <Modal isOpen={modalNovaOS} onClose={() => setModalNovaOS(false)} title="Nova Ordem de Serviço">
        {erro && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">{erro}</div>}
        <form onSubmit={criarOS} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Número da OS *</label>
            <input
              type="number"
              required
              value={formNova.numero}
              onChange={(e) => setFormNova({ ...formNova, numero: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cliente *</label>
            <select
              required
              value={formNova.clienteId}
              onChange={(e) => {
                const cliId = e.target.value;
                const eqDisponivel = equipamentos.find(eq => String(eq.clienteId) === String(cliId));
                setFormNova({
                  ...formNova,
                  clienteId: cliId,
                  equipamentoId: eqDisponivel?.id || ''
                });
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
            >
              <option value="" disabled>Selecione um cliente...</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>{c.nome} ({c.telefone})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Equipamento do Cliente *</label>
            <select
              required
              value={formNova.equipamentoId}
              onChange={(e) => setFormNova({ ...formNova, equipamentoId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
            >
              <option value="" disabled>Selecione o equipamento...</option>
              {equipamentosDoCliente.map(eq => (
                <option key={eq.id} value={eq.id}>{eq.tipo} {eq.marca} {eq.modelo}</option>
              ))}
            </select>
            {formNova.clienteId && equipamentosDoCliente.length === 0 && (
              <span className="text-[11px] text-amber-600 block mt-1">Este cliente não possui equipamentos cadastrados. Cadastre um na aba Equipamentos.</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Problema Relatado *</label>
            <textarea
              required
              rows="3"
              value={formNova.problema}
              onChange={(e) => setFormNova({ ...formNova, problema: e.target.value })}
              placeholder="Ex: Aparelho molhou e não dá imagem na tela..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            ></textarea>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalNovaOS(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm">Abrir OS</button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: MUDAR STATUS */}
      <Modal isOpen={!!modalStatus} onClose={() => setModalStatus(null)} title={`Avançar Status — OS #${modalStatus?.numero}`}>
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Status atual: <span className="font-bold text-slate-800">{modalStatus?.status}</span>
          </p>
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Transições Permitidas:</span>
            {PROXIMOS_STATUS[modalStatus?.status]?.length ? (
              PROXIMOS_STATUS[modalStatus?.status].map(prox => (
                <button
                  key={prox}
                  onClick={() => confirmarMudarStatus(prox)}
                  className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-between transition-all ${
                    prox === 'CANCELADA'
                      ? 'bg-red-50 text-red-700 hover:bg-red-100'
                      : 'bg-orange-50 text-orange-700 hover:bg-orange-100'
                  }`}
                >
                  <span>Mudar para {prox}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ))
            ) : (
              <p className="text-sm text-slate-400">Nenhuma transição permitida a partir deste status.</p>
            )}
          </div>
        </div>
      </Modal>

      {/* MODAL 3: DIAGNÓSTICO E SERVIÇO */}
      <Modal isOpen={!!modalDiagnostico} onClose={() => setModalDiagnostico(null)} title={`Diagnóstico & Serviço — OS #${modalDiagnostico?.numero}`}>
        <form onSubmit={salvarDiagnostico} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Diagnóstico Técnico</label>
            <textarea
              rows="3"
              value={formDiag.diagnostico}
              onChange={(e) => setFormDiag({ ...formDiag, diagnostico: e.target.value })}
              placeholder="Descreva o defeito diagnosticado na bancada..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            ></textarea>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Serviço Executado</label>
            <textarea
              rows="3"
              value={formDiag.servico}
              onChange={(e) => setFormDiag({ ...formDiag, servico: e.target.value })}
              placeholder="Descreva os procedimentos realizados..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            ></textarea>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalDiagnostico(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm">Salvar</button>
          </div>
        </form>
      </Modal>

      {/* MODAL 4: APLICAR PEÇA */}
      <Modal isOpen={!!modalPeca} onClose={() => setModalPeca(null)} title={`Utilizar Peça — OS #${modalPeca?.numero}`}>
        <form onSubmit={vincularPeca} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Peça do Estoque *</label>
            <select
              required
              value={formItemPeca.pecaId}
              onChange={(e) => setFormItemPeca({ ...formItemPeca, pecaId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
            >
              <option value="" disabled>Selecione uma peça...</option>
              {pecas.map(p => (
                <option key={p.id} value={p.id}>
                  {p.nome} (Disp: {p.quantidade}) — R$ {Number(p.precoVenda).toFixed(2)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Quantidade a Utilizar *</label>
            <input
              type="number"
              min="1"
              required
              value={formItemPeca.quantidade}
              onChange={(e) => setFormItemPeca({ ...formItemPeca, quantidade: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalPeca(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm">Confirmar Baixa</button>
          </div>
        </form>
      </Modal>

      {/* MODAL 5: MÃO DE OBRA */}
      <Modal isOpen={!!modalValor} onClose={() => setModalValor(null)} title={`Mão de Obra — OS #${modalValor?.numero}`}>
        <form onSubmit={salvarValor} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Valor da Mão de Obra (R$) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={formMaoObra}
              onChange={(e) => setFormMaoObra(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalValor(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm">Salvar Valor</button>
          </div>
        </form>
      </Modal>

      {/* MODAL 6: HISTÓRICO */}
      <Modal isOpen={!!modalHistorico} onClose={() => setModalHistorico(null)} title={`Histórico de Status — OS #${modalHistorico?.numero}`}>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {historicoLista.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Nenhum evento registrado ainda.</p>
          ) : (
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {historicoLista.map((h) => (
                <div key={h.id} className="relative">
                  <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-orange-500 ring-4 ring-white"></div>
                  <div className="text-xs text-slate-400 mb-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(h.createdAt).toLocaleString('pt-BR')}
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    {h.statusAnterior ? `${h.statusAnterior} → ` : ''}
                    <span className="text-orange-600">{h.statusNovo}</span>
                  </p>
                  {h.observacao && <p className="text-xs text-slate-500 mt-0.5">{h.observacao}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
