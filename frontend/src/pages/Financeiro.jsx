import React, { useEffect, useState } from 'react';
import { pagamentoService, ordemServicoService, caixaService } from '../services/api';
import { Modal } from '../components/Modal';
import {
  DollarSign,
  Plus,
  CheckCircle,
  Trash2,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet
} from 'lucide-react';

function formatarMoeda(valor) {
  return `R$ ${Number(valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

export function Financeiro() {
  const [faturamento, setFaturamento] = useState(null);
  const [todosPagamentos, setTodosPagamentos] = useState([]);
  const [caixaResumo, setCaixaResumo] = useState(null);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [filtroCaixa, setFiltroCaixa] = useState('TODAS');
  const [ordens, setOrdens] = useState([]);
  const [osSelecionada, setOsSelecionada] = useState(null);
  const [dadosOS, setDadosOS] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal registrar pagamento de OS
  const [modalPagamento, setModalPagamento] = useState(false);
  const [formPag, setFormPag] = useState({
    ordemServicoId: '',
    valor: '',
    metodo: 'PIX',
    status: 'PAGO',
    dataPagamento: new Date().toISOString().split('T')[0]
  });

  // Modal registrar entrada/saída de caixa
  const [modalCaixa, setModalCaixa] = useState(false);
  const [formCaixa, setFormCaixa] = useState({
    tipo: 'ENTRADA',
    descricao: '',
    categoria: 'VENDA',
    valor: '',
    metodo: 'PIX',
    data: new Date().toISOString().split('T')[0],
    observacao: ''
  });

  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregarFinanceiro();
  }, []);

  async function carregarFinanceiro(manterOsId = osSelecionada) {
    setLoading(true);
    try {
      const [fat, osList, pagList, caixaData] = await Promise.all([
        pagamentoService.faturamento(),
        ordemServicoService.listar(),
        pagamentoService.listar(),
        caixaService.listar()
      ]);

      setFaturamento(fat);
      setOrdens(osList || []);
      setTodosPagamentos(pagList || []);
      setCaixaResumo(caixaData?.resumo || null);
      setMovimentacoes(caixaData?.movimentacoes || []);

      const idAlvo = manterOsId && (osList || []).some((o) => o.id === manterOsId)
        ? manterOsId
        : osList?.[0]?.id;

      if (idAlvo) {
        await selecionarOS(idAlvo);
      } else {
        setOsSelecionada(null);
        setDadosOS(null);
      }
    } catch (err) {
      alert('Erro ao carregar dados financeiros: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function selecionarOS(id) {
    setOsSelecionada(id);
    try {
      const dados = await pagamentoService.porOS(id);
      setDadosOS(dados);
    } catch (err) {
      alert('Erro ao buscar pagamentos da OS: ' + err.message);
    }
  }

  async function registrarPagamento(e) {
    e.preventDefault();
    setSalvando(true);
    setErro('');

    try {
      await pagamentoService.registrar({
        ordemServicoId: Number(formPag.ordemServicoId),
        valor: Number(formPag.valor),
        metodo: formPag.metodo,
        status: formPag.status,
        dataPagamento: formPag.dataPagamento ? new Date(formPag.dataPagamento).toISOString() : null
      });
      setModalPagamento(false);
      await carregarFinanceiro(Number(formPag.ordemServicoId));
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  async function excluirPagamento(p) {
    const label = p.ordemServico?.numero ? `OS #${p.ordemServico.numero}` : `#${p.id}`;
    if (!confirm(`Deseja realmente excluir o pagamento de ${formatarMoeda(p.valor)} (${label})?`)) return;
    try {
      await pagamentoService.deletar(p.id);
      await carregarFinanceiro();
    } catch (err) {
      alert('Erro ao excluir pagamento: ' + err.message);
    }
  }

  function abrirModalCaixa(tipo) {
    setFormCaixa({
      tipo,
      descricao: '',
      categoria: tipo === 'ENTRADA' ? 'VENDA' : 'DESPESA',
      valor: '',
      metodo: 'PIX',
      data: new Date().toISOString().split('T')[0],
      observacao: ''
    });
    setErro('');
    setModalCaixa(true);
  }

  async function salvarMovimentacaoCaixa(e) {
    e.preventDefault();
    setSalvando(true);
    setErro('');

    try {
      await caixaService.registrar({
        tipo: formCaixa.tipo,
        descricao: formCaixa.descricao,
        categoria: formCaixa.categoria,
        valor: Number(formCaixa.valor),
        metodo: formCaixa.metodo,
        data: formCaixa.data ? new Date(`${formCaixa.data}T12:00:00`).toISOString() : null,
        observacao: formCaixa.observacao
      });
      setModalCaixa(false);
      await carregarFinanceiro();
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  async function excluirMovimentacao(m) {
    if (!confirm(`Deseja realmente excluir a movimentação "${m.descricao}" (${formatarMoeda(m.valor)})?`)) return;
    try {
      await caixaService.deletar(m.id);
      await carregarFinanceiro();
    } catch (err) {
      alert('Erro ao excluir movimentação: ' + err.message);
    }
  }

  const movFiltradas = movimentacoes.filter((m) =>
    filtroCaixa === 'TODAS' ? true : m.tipo === filtroCaixa
  );

  return (
    <div className="space-y-8">
      {/* Cards Consolidados do Caixa */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 bg-white rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase text-zinc-500 tracking-wider">Pagamentos de OS</span>
            <p className="text-2xl font-extrabold text-zinc-900 mt-1">
              {formatarMoeda(caixaResumo?.totalPagamentosOS ?? faturamento?.faturamento)}
            </p>
            <span className="text-[11px] text-zinc-400">{faturamento?.quantidadePagamentos || 0} confirmados</span>
          </div>
          <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase text-zinc-500 tracking-wider">Entradas no Caixa</span>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">
              {formatarMoeda(caixaResumo?.totalEntradasCaixa)}
            </p>
            <span className="text-[11px] text-zinc-400">Lançamentos manuais</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <ArrowDownCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase text-zinc-500 tracking-wider">Saídas no Caixa</span>
            <p className="text-2xl font-extrabold text-red-600 mt-1">
              {formatarMoeda(caixaResumo?.totalSaidasCaixa)}
            </p>
            <span className="text-[11px] text-zinc-400">Despesas e retiradas</span>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-2xl">
            <ArrowUpCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-gradient-to-br from-zinc-900 via-zinc-900 to-orange-950 text-white rounded-2xl shadow-lg border border-orange-500/20 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-orange-400">Saldo em Caixa</span>
            <p className="text-2xl font-extrabold text-white mt-1">
              {formatarMoeda(caixaResumo?.saldoCaixa)}
            </p>
            <span className="text-[11px] text-zinc-400">Entradas − Saídas</span>
          </div>
          <div className="p-3 bg-orange-500/20 text-orange-400 rounded-2xl">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Barra de Ações Rápidas */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => abrirModalCaixa('ENTRADA')}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm shadow-sm flex items-center gap-2 transition-colors"
        >
          <ArrowDownCircle className="w-4 h-4" />
          Registrar Entrada no Caixa
        </button>

        <button
          onClick={() => abrirModalCaixa('SAIDA')}
          className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm shadow-sm flex items-center gap-2 transition-colors"
        >
          <ArrowUpCircle className="w-4 h-4" />
          Registrar Saída no Caixa
        </button>

        <button
          onClick={() => {
            setFormPag({
              ordemServicoId: osSelecionada || ordens[0]?.id || '',
              valor: '',
              metodo: 'PIX',
              status: 'PAGO',
              dataPagamento: new Date().toISOString().split('T')[0]
            });
            setErro('');
            setModalPagamento(true);
          }}
          className="px-4 py-2.5 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-xl text-sm shadow-sm flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" />
          Registrar Pagamento de OS
        </button>
      </div>

      {/* Fluxo de Caixa — Entradas e Saídas Manuais */}
      <div className="p-6 bg-white rounded-2xl border border-zinc-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-orange-500" />
              Entradas e Saídas do Caixa
            </h2>
            <p className="text-xs text-zinc-500">Registre vendas avulsas, compras de peças, despesas ou retiradas.</p>
          </div>

          <select
            value={filtroCaixa}
            onChange={(e) => setFiltroCaixa(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-700 bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="TODAS">Todas as movimentações</option>
            <option value="ENTRADA">Apenas Entradas</option>
            <option value="SAIDA">Apenas Saídas</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-600">
            <thead className="bg-zinc-50 border-b border-zinc-100 text-xs font-semibold uppercase text-zinc-500">
              <tr>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Descrição</th>
                <th className="px-5 py-3">Categoria</th>
                <th className="px-5 py-3">Método</th>
                <th className="px-5 py-3">Data</th>
                <th className="px-5 py-3 text-right">Valor</th>
                <th className="px-5 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr><td colSpan="7" className="px-5 py-8 text-center text-zinc-400 text-xs">Carregando...</td></tr>
              ) : movFiltradas.length === 0 ? (
                <tr><td colSpan="7" className="px-5 py-8 text-center text-zinc-400 text-xs">Nenhuma movimentação de caixa registrada ainda.</td></tr>
              ) : movFiltradas.map((m) => (
                <tr key={m.id} className="hover:bg-zinc-50/70">
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      m.tipo === 'ENTRADA' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {m.tipo === 'ENTRADA' ? 'ENTRADA' : 'SAÍDA'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-semibold text-zinc-800 block">{m.descricao}</span>
                    {m.observacao && <span className="text-[11px] text-zinc-400 block">{m.observacao}</span>}
                  </td>
                  <td className="px-5 py-3 text-xs text-zinc-600">{m.categoria || '—'}</td>
                  <td className="px-5 py-3 text-xs font-medium text-zinc-700">{m.metodo}</td>
                  <td className="px-5 py-3 text-xs text-zinc-500">
                    {new Date(m.data || m.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                  <td className={`px-5 py-3 text-right font-bold whitespace-nowrap ${
                    m.tipo === 'ENTRADA' ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {m.tipo === 'ENTRADA' ? '+' : '-'} {formatarMoeda(m.valor)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => excluirMovimentacao(m)}
                      title="Excluir movimentação"
                      className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Todos os Pagamentos de OS (permite excluir pagamentos de teste!) */}
      <div className="p-6 bg-white rounded-2xl border border-zinc-200 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-zinc-900">Todos os Pagamentos de OS</h2>
          <p className="text-xs text-zinc-500">Use o ícone de lixeira caso precise apagar algum pagamento de teste ou lançado incorretamente.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-600">
            <thead className="bg-zinc-50 border-b border-zinc-100 text-xs font-semibold uppercase text-zinc-500">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">OS / Cliente</th>
                <th className="px-5 py-3">Método</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Data</th>
                <th className="px-5 py-3 text-right">Valor</th>
                <th className="px-5 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {todosPagamentos.length === 0 ? (
                <tr><td colSpan="7" className="px-5 py-8 text-center text-zinc-400 text-xs">Nenhum pagamento registrado.</td></tr>
              ) : todosPagamentos.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50/70">
                  <td className="px-5 py-3 text-xs font-mono text-zinc-400">#{p.id}</td>
                  <td className="px-5 py-3">
                    <span className="font-semibold text-zinc-800 block">OS #{p.ordemServico?.numero || p.ordemServicoId}</span>
                    <span className="text-[11px] text-zinc-500 block">{p.ordemServico?.cliente?.nome || '—'}</span>
                  </td>
                  <td className="px-5 py-3 text-xs font-medium text-zinc-700">{p.metodo}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      p.status === 'PAGO' ? 'bg-emerald-100 text-emerald-800' :
                      p.status === 'PENDENTE' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-zinc-500">
                    {p.dataPagamento ? new Date(p.dataPagamento).toLocaleDateString('pt-BR') : '—'}
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-zinc-900 whitespace-nowrap">
                    {formatarMoeda(p.valor)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => excluirPagamento(p)}
                      title="Excluir pagamento"
                      className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detalhes por Ordem de Serviço */}
      <div className="p-6 bg-white rounded-2xl border border-zinc-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-zinc-900">Auditoria de Saldo por Ordem de Serviço</h2>
            <p className="text-xs text-zinc-500">Selecione uma OS para conferir valor total, pago e saldo restante.</p>
          </div>

          <select
            value={osSelecionada || ''}
            onChange={(e) => selecionarOS(Number(e.target.value))}
            className="px-4 py-2 rounded-xl border border-zinc-200 text-sm font-semibold text-zinc-700 bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {ordens.map((os) => (
              <option key={os.id} value={os.id}>
                OS #{os.numero} (Total: {formatarMoeda(os.valorTotal)}) — {os.status}
              </option>
            ))}
          </select>
        </div>

        {dadosOS && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100">
            <div>
              <span className="text-xs text-zinc-500 block">Valor Total da OS</span>
              <span className="text-lg font-bold text-zinc-800">{formatarMoeda(dadosOS.valorTotal)}</span>
            </div>
            <div>
              <span className="text-xs text-zinc-500 block">Total Efetivamente Pago</span>
              <span className="text-lg font-bold text-emerald-600">{formatarMoeda(dadosOS.totalPago)}</span>
            </div>
            <div>
              <span className="text-xs text-zinc-500 block">Saldo Restante</span>
              <span className={`text-lg font-bold ${Number(dadosOS.saldoRestante) > 0 ? 'text-amber-600' : 'text-zinc-400'}`}>
                {formatarMoeda(dadosOS.saldoRestante)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Modal Entrada / Saída de Caixa */}
      <Modal
        isOpen={modalCaixa}
        onClose={() => setModalCaixa(false)}
        title={formCaixa.tipo === 'ENTRADA' ? 'Registrar Entrada no Caixa' : 'Registrar Saída no Caixa'}
      >
        {erro && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">{erro}</div>}
        <form onSubmit={salvarMovimentacaoCaixa} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Tipo *</label>
              <select
                value={formCaixa.tipo}
                onChange={(e) => setFormCaixa({
                  ...formCaixa,
                  tipo: e.target.value,
                  categoria: e.target.value === 'ENTRADA' ? 'VENDA' : 'DESPESA'
                })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
              >
                <option value="ENTRADA">Entrada</option>
                <option value="SAIDA">Saída</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Categoria</label>
              <select
                value={formCaixa.categoria}
                onChange={(e) => setFormCaixa({ ...formCaixa, categoria: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
              >
                {formCaixa.tipo === 'ENTRADA' ? (
                  <>
                    <option value="VENDA">Venda avulsa</option>
                    <option value="SERVICO">Serviço rápido</option>
                    <option value="APORTE">Aporte / Suprimento</option>
                    <option value="OUTRO">Outro</option>
                  </>
                ) : (
                  <>
                    <option value="DESPESA">Despesa operacional</option>
                    <option value="PECA">Compra de peças</option>
                    <option value="ALUGUEL">Aluguel / Contas</option>
                    <option value="RETIRADA">Retirada / Sangria</option>
                    <option value="OUTRO">Outro</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Descrição *</label>
            <input
              type="text"
              required
              placeholder={formCaixa.tipo === 'ENTRADA' ? 'Ex: Venda de carregador USB-C' : 'Ex: Compra de tela / Conta de energia'}
              value={formCaixa.descricao}
              onChange={(e) => setFormCaixa({ ...formCaixa, descricao: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Valor (R$) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={formCaixa.valor}
                onChange={(e) => setFormCaixa({ ...formCaixa, valor: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Método *</label>
              <select
                value={formCaixa.metodo}
                onChange={(e) => setFormCaixa({ ...formCaixa, metodo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
              >
                <option value="PIX">PIX</option>
                <option value="DINHEIRO">Dinheiro</option>
                <option value="CARTAO">Cartão</option>
                <option value="OUTRO">Outro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Data</label>
              <input
                type="date"
                value={formCaixa.data}
                onChange={(e) => setFormCaixa({ ...formCaixa, data: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Observação</label>
            <textarea
              rows="2"
              value={formCaixa.observacao}
              onChange={(e) => setFormCaixa({ ...formCaixa, observacao: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalCaixa(false)} className="px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-100 rounded-lg">Cancelar</button>
            <button
              type="submit"
              disabled={salvando}
              className={`px-4 py-2 text-sm text-white font-semibold rounded-lg shadow-sm disabled:opacity-50 ${
                formCaixa.tipo === 'ENTRADA' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {salvando ? 'Salvando...' : formCaixa.tipo === 'ENTRADA' ? 'Salvar Entrada' : 'Salvar Saída'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Registrar Pagamento de OS */}
      <Modal isOpen={modalPagamento} onClose={() => setModalPagamento(false)} title="Registrar Pagamento de OS">
        {erro && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">{erro}</div>}
        <form onSubmit={registrarPagamento} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Ordem de Serviço *</label>
            <select
              required
              value={formPag.ordemServicoId}
              onChange={(e) => setFormPag({ ...formPag, ordemServicoId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
            >
              <option value="" disabled>Selecione uma OS...</option>
              {ordens.map((os) => (
                <option key={os.id} value={os.id}>
                  OS #{os.numero} (Total: {formatarMoeda(os.valorTotal)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Valor (R$) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={formPag.valor}
                onChange={(e) => setFormPag({ ...formPag, valor: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Método *</label>
              <select
                required
                value={formPag.metodo}
                onChange={(e) => setFormPag({ ...formPag, metodo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
              >
                <option value="PIX">PIX</option>
                <option value="CARTAO">Cartão</option>
                <option value="DINHEIRO">Dinheiro</option>
                <option value="OUTRO">Outro</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Status *</label>
              <select
                required
                value={formPag.status}
                onChange={(e) => setFormPag({ ...formPag, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
              >
                <option value="PAGO">PAGO</option>
                <option value="PENDENTE">PENDENTE</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Data Pagamento</label>
              <input
                type="date"
                value={formPag.dataPagamento}
                onChange={(e) => setFormPag({ ...formPag, dataPagamento: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalPagamento(false)} className="px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-100 rounded-lg">Cancelar</button>
            <button type="submit" disabled={salvando} className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm disabled:opacity-50">
              {salvando ? 'Registrando...' : 'Confirmar Pagamento'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
