import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  dashboardService,
  clienteService,
  ordemServicoService,
  equipamentoService,
  pagamentoService,
  caixaService
} from '../services/api';
import { Modal } from '../components/Modal';
import { imprimirComprovanteOS } from '../utils/imprimirOS';
import {
  Users,
  ClipboardList,
  Wrench,
  CheckCircle,
  DollarSign,
  TrendingUp,
  ArrowRight,
  Printer,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
  Phone,
  Mail
} from 'lucide-react';

const STATUS_BADGE = {
  ABERTA: 'bg-amber-100 text-amber-800',
  EM_ANALISE: 'bg-blue-100 text-blue-800',
  AGUARDANDO_APROVACAO: 'bg-purple-100 text-purple-800',
  APROVADA: 'bg-indigo-100 text-indigo-800',
  EM_MANUTENCAO: 'bg-cyan-100 text-cyan-800',
  CONCLUIDA: 'bg-emerald-100 text-emerald-800',
  ENTREGUE: 'bg-zinc-200 text-zinc-800',
  CANCELADA: 'bg-red-100 text-red-800',
};

function formatarMoeda(v) {
  return `R$ ${Number(v ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

export function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [detalhes, setDetalhes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal de detalhamento clicável
  const [modal, setModal] = useState(null); // { titulo, tipo, itens, rota, labelRota, statusFiltro }
  const [carregandoModal, setCarregandoModal] = useState(false);

  useEffect(() => {
    carregarDashboard();
  }, []);

  async function carregarDashboard() {
    setLoading(true);
    try {
      const [resumo, infoDetalhada] = await Promise.all([
        dashboardService.resumo(),
        dashboardService.detalhado()
      ]);
      setData(resumo);
      setDetalhes(infoDetalhada);
    } catch (err) {
      setError(err.message || 'Erro ao carregar dados do dashboard.');
    } finally {
      setLoading(false);
    }
  }

  async function abrirClientes(ativos = true) {
    setModal({
      titulo: ativos ? 'Clientes Ativos' : 'Clientes Desativados',
      tipo: 'clientes',
      itens: [],
      rota: '/clientes',
      labelRota: 'Abrir página de Clientes'
    });
    setCarregandoModal(true);
    try {
      const lista = ativos ? await clienteService.listar() : await clienteService.listarInativos();
      setModal((prev) => prev && { ...prev, itens: lista || [] });
    } catch (err) {
      alert('Erro ao carregar clientes: ' + err.message);
    } finally {
      setCarregandoModal(false);
    }
  }

  async function abrirOrdensPorStatus(status, titulo) {
    setModal({
      titulo: titulo || `Ordens de Serviço — ${status}`,
      tipo: 'os',
      itens: [],
      rota: `/ordens-servico?status=${encodeURIComponent(status)}`,
      labelRota: 'Abrir em Ordens de Serviço'
    });
    setCarregandoModal(true);
    try {
      const [osList, clis, eqs] = await Promise.all([
        ordemServicoService.listar(),
        clienteService.listar(),
        equipamentoService.listar()
      ]);
      const filtradas = (osList || [])
        .filter((os) => os.status === status)
        .map((os) => {
          const cli = (clis || []).find((c) => c.id === os.clienteId);
          const eq = (eqs || []).find((e) => e.id === os.equipamentoId);
          return {
            ...os,
            clienteNome: cli ? cli.nome : `Cliente #${os.clienteId}`,
            equipamentoDesc: eq ? `${eq.tipo} ${eq.marca} ${eq.modelo}` : `Equipamento #${os.equipamentoId}`
          };
        });
      setModal((prev) => prev && { ...prev, itens: filtradas });
    } catch (err) {
      alert('Erro ao carregar ordens de serviço: ' + err.message);
    } finally {
      setCarregandoModal(false);
    }
  }

  async function abrirFinanceiro(filtroTipo = 'ENTRADAS') {
    const titulos = {
      ENTRADAS: 'Faturamento Total (Pagamentos OS + Entradas)',
      SAIDAS: 'Saídas do Caixa (Despesas)',
      TODOS: 'Movimentações e Saldo em Caixa'
    };
    setModal({
      titulo: titulos[filtroTipo] || 'Resumo Financeiro',
      tipo: 'financeiro',
      itens: [],
      rota: '/financeiro',
      labelRota: 'Abrir módulo Financeiro'
    });
    setCarregandoModal(true);
    try {
      const [pagamentos, caixa] = await Promise.all([
        pagamentoService.listar(),
        caixaService.listar()
      ]);

      const itensPagamentos = (pagamentos || [])
        .filter((p) => p.status === 'PAGO')
        .map((p) => ({
          id: `pag-${p.id}`,
          origem: `OS #${p.ordemServico?.numero || p.ordemServicoId}`,
          descricao: `Pagamento de OS — ${p.ordemServico?.cliente?.nome || 'Cliente'}`,
          tipo: 'ENTRADA',
          metodo: p.metodo,
          data: p.dataPagamento || p.createdAt,
          valor: Number(p.valor)
        }));

      const itensCaixa = (caixa?.movimentacoes || []).map((m) => ({
        id: `cx-${m.id}`,
        origem: m.categoria || 'CAIXA',
        descricao: m.descricao,
        tipo: m.tipo,
        metodo: m.metodo,
        data: m.data || m.createdAt,
        valor: Number(m.valor)
      }));

      let combinados = [...itensPagamentos, ...itensCaixa];
      if (filtroTipo === 'ENTRADAS') {
        combinados = combinados.filter((i) => i.tipo === 'ENTRADA');
      } else if (filtroTipo === 'SAIDAS') {
        combinados = combinados.filter((i) => i.tipo === 'SAIDA');
      }

      combinados.sort((a, b) => new Date(b.data) - new Date(a.data));
      setModal((prev) => prev && { ...prev, itens: combinados });
    } catch (err) {
      alert('Erro ao carregar lançamentos: ' + err.message);
    } finally {
      setCarregandoModal(false);
    }
  }

  async function imprimirOS(id) {
    try {
      const comprovante = await ordemServicoService.comprovante(id);
      imprimirComprovanteOS(comprovante);
    } catch (err) {
      alert('Erro ao gerar comprovante: ' + err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl border border-red-200">
        {error}
      </div>
    );
  }

  const kpis = [
    {
      label: 'Clientes Ativos',
      value: data?.totalClientes ?? 0,
      icon: Users,
      color: 'bg-zinc-900 text-orange-400',
      onClick: () => abrirClientes(true),
    },
    {
      label: 'OS Abertas',
      value: data?.osAbertas ?? 0,
      icon: ClipboardList,
      color: 'bg-amber-100 text-amber-700',
      onClick: () => abrirOrdensPorStatus('ABERTA', 'Ordens de Serviço Abertas'),
    },
    {
      label: 'Em Manutenção',
      value: data?.osEmManutencao ?? 0,
      icon: Wrench,
      color: 'bg-orange-100 text-orange-600',
      onClick: () => abrirOrdensPorStatus('EM_MANUTENCAO', 'Ordens em Manutenção'),
    },
    {
      label: 'OS Concluídas',
      value: data?.osConcluidas ?? 0,
      icon: CheckCircle,
      color: 'bg-emerald-100 text-emerald-700',
      onClick: () => abrirOrdensPorStatus('CONCLUIDA', 'Ordens Concluídas'),
    },
    {
      label: 'Faturamento Total',
      value: formatarMoeda(data?.faturamento),
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-700',
      highlight: true,
      onClick: () => abrirFinanceiro('ENTRADAS'),
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Cards (todos clicáveis) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <button
              key={idx}
              type="button"
              onClick={kpi.onClick}
              className={`text-left group p-6 bg-white rounded-2xl border shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                kpi.highlight
                  ? 'border-orange-200 ring-2 ring-orange-500/15'
                  : 'border-zinc-200'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase text-zinc-500 tracking-wider">
                  {kpi.label}
                </span>
                <div className={`p-2.5 rounded-xl ${kpi.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-zinc-900 tracking-tight">{kpi.value}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600 opacity-75 group-hover:opacity-100 transition-opacity">
                Ver lista <ArrowRight className="w-3 h-3" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid: OS Status Breakdown & Métricas Operacionais / Caixa */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status de Ordens de Serviço (clicável) */}
        <div className="p-6 bg-white rounded-2xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-orange-500" />
              Distribuição de Ordens de Serviço
            </h2>
            <span className="text-[11px] text-zinc-400">Clique em um status</span>
          </div>
          <div className="space-y-2.5">
            {detalhes?.ordensServico?.length ? (
              detalhes.ordensServico.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => abrirOrdensPorStatus(item.status, `Ordens de Serviço — ${item.status}`)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-50 hover:bg-orange-50 border border-zinc-100 hover:border-orange-200 transition-all group"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full ${STATUS_BADGE[item.status] || 'bg-zinc-200 text-zinc-800'}`}>
                      {item.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-orange-100 text-orange-800">
                      {item._count?.id} OS
                    </span>
                    <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-orange-600 transition-colors" />
                  </div>
                </button>
              ))
            ) : (
              <p className="text-sm text-zinc-400 py-4 text-center">Nenhuma ordem de serviço registrada.</p>
            )}
          </div>
        </div>

        {/* Métricas Operacionais & Caixa (clicáveis) */}
        <div className="p-6 bg-white rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-500" />
              Métricas Operacionais e Caixa
            </h2>
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => abrirClientes(true)}
                className="text-left p-4 rounded-xl bg-zinc-50 hover:bg-orange-50 border border-zinc-100 hover:border-orange-200 transition-all"
              >
                <span className="text-xs text-zinc-500 block mb-1">Clientes Ativos</span>
                <span className="text-xl font-bold text-zinc-900">{detalhes?.clientes?.ativos ?? 0}</span>
              </button>
              <button
                type="button"
                onClick={() => abrirClientes(false)}
                className="text-left p-4 rounded-xl bg-zinc-50 hover:bg-orange-50 border border-zinc-100 hover:border-orange-200 transition-all"
              >
                <span className="text-xs text-zinc-500 block mb-1">Clientes Desativados</span>
                <span className="text-xl font-bold text-zinc-500">{detalhes?.clientes?.inativos ?? 0}</span>
              </button>
              <button
                type="button"
                onClick={() => abrirFinanceiro('SAIDAS')}
                className="text-left p-4 rounded-xl bg-red-50/70 hover:bg-red-50 border border-red-100 hover:border-red-200 transition-all"
              >
                <span className="text-xs text-red-700 flex items-center gap-1 mb-1">
                  <ArrowUpCircle className="w-3.5 h-3.5" /> Saídas no Caixa
                </span>
                <span className="text-lg font-bold text-red-700">{formatarMoeda(detalhes?.totalSaidasCaixa)}</span>
              </button>
              <button
                type="button"
                onClick={() => abrirFinanceiro('TODOS')}
                className="text-left p-4 rounded-xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-100 hover:border-emerald-200 transition-all"
              >
                <span className="text-xs text-emerald-700 flex items-center gap-1 mb-1">
                  <Wallet className="w-3.5 h-3.5" /> Saldo em Caixa
                </span>
                <span className="text-lg font-bold text-emerald-700">{formatarMoeda(detalhes?.saldoCaixa)}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => abrirFinanceiro('TODOS')}
            className="w-full p-4 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200/70 text-orange-950 text-xs flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2 text-left">
              <DollarSign className="w-4 h-4 flex-shrink-0 text-orange-600" />
              <span>Entradas OS + entradas manuais menos saídas, calculados com precisão Decimal.</span>
            </span>
            <ArrowRight className="w-4 h-4 text-orange-600 flex-shrink-0" />
          </button>
        </div>
      </div>

      {/* MODAL DE DETALHAMENTO */}
      <Modal
        isOpen={!!modal}
        onClose={() => setModal(null)}
        title={modal?.titulo || 'Detalhes'}
      >
        {carregandoModal ? (
          <div className="py-10 text-center text-zinc-400 text-sm">Carregando lista...</div>
        ) : !modal?.itens?.length ? (
          <div className="py-10 text-center text-zinc-400 text-sm">Nenhum registro encontrado.</div>
        ) : (
          <div className="space-y-3">
            {modal.tipo === 'clientes' && modal.itens.map((c) => (
              <div key={c.id} className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-zinc-900 text-sm">{c.nome}</span>
                  {c.cpf_cnpj && <span className="text-[11px] font-mono text-zinc-500">{c.cpf_cnpj}</span>}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600">
                  <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3 text-orange-500" />{c.telefone}</span>
                  {c.email && <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3 text-orange-500" />{c.email}</span>}
                </div>
              </div>
            ))}

            {modal.tipo === 'os' && modal.itens.map((os) => (
              <div key={os.id} className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-zinc-900">#{os.numero}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${STATUS_BADGE[os.status] || 'bg-zinc-200 text-zinc-800'}`}>
                      {os.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-zinc-800">{formatarMoeda(os.valorTotal)}</span>
                    <button
                      type="button"
                      onClick={() => imprimirOS(os.id)}
                      title="Imprimir / PDF Comprovante"
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-orange-600 hover:bg-orange-100 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-semibold text-zinc-800">{os.clienteNome} • <span className="font-normal text-zinc-500">{os.equipamentoDesc}</span></p>
                <p className="text-xs text-zinc-500 line-clamp-2">{os.problema}</p>
              </div>
            ))}

            {modal.tipo === 'financeiro' && modal.itens.map((item) => (
              <div key={item.id} className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.tipo === 'ENTRADA' ? (
                    <ArrowDownCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <ArrowUpCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 truncate">{item.descricao}</p>
                    <p className="text-[11px] text-zinc-500">
                      {item.origem} • {item.metodo} • {new Date(item.data).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <span className={`text-sm font-extrabold whitespace-nowrap ${item.tipo === 'ENTRADA' ? 'text-emerald-600' : 'text-red-600'}`}>
                  {item.tipo === 'ENTRADA' ? '+' : '-'} {formatarMoeda(item.valor)}
                </span>
              </div>
            ))}
          </div>
        )}

        {modal?.rota && (
          <div className="mt-5 pt-4 border-t border-zinc-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-100 rounded-lg"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={() => {
                const rota = modal.rota;
                setModal(null);
                navigate(rota);
              }}
              className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm flex items-center gap-1.5"
            >
              {modal.labelRota}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
