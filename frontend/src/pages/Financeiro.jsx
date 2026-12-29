import React, { useEffect, useState } from 'react';
import { pagamentoService, ordemServicoService } from '../services/api';
import { Modal } from '../components/Modal';
import { DollarSign, Plus, CheckCircle, Clock, CreditCard, Banknote, QrCode } from 'lucide-react';

export function Financeiro() {
  const [faturamento, setFaturamento] = useState(null);
  const [ordens, setOrdens] = useState([]);
  const [osSelecionada, setOsSelecionada] = useState(null);
  const [dadosOS, setDadosOS] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal registrar pagamento
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState({
    ordemServicoId: '',
    valor: '',
    metodo: 'PIX',
    status: 'PAGO',
    dataPagamento: new Date().toISOString().split('T')[0]
  });
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregarFinanceiro();
  }, []);

  async function carregarFinanceiro() {
    setLoading(true);
    try {
      const [fat, osList] = await Promise.all([
        pagamentoService.faturamento(),
        ordemServicoService.listar()
      ]);
      setFaturamento(fat);
      setOrdens(osList || []);

      if (osList?.length > 0 && !osSelecionada) {
        selecionarOS(osList[0].id);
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
        ordemServicoId: Number(form.ordemServicoId),
        valor: Number(form.valor),
        metodo: form.metodo,
        status: form.status,
        dataPagamento: form.dataPagamento ? new Date(form.dataPagamento).toISOString() : null
      });
      setModalAberto(false);
      await carregarFinanceiro();
      if (osSelecionada) await selecionarOS(osSelecionada);
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Cards de Faturamento */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Faturamento Recebido</span>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">
              R$ {Number(faturamento?.faturamento || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Pagamentos Confirmados</span>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">
              {faturamento?.quantidadePagamentos || 0}
            </p>
          </div>
          <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-zinc-900 via-zinc-900 to-orange-950 text-white rounded-2xl shadow-lg border border-orange-500/20 flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">Ação Rápida</span>
            <p className="text-sm font-medium text-zinc-200 mt-0.5">Registre entradas financeiras com baixa imediata de saldo.</p>
          </div>
          <button
            onClick={() => {
              setForm({
                ordemServicoId: osSelecionada || ordens[0]?.id || '',
                valor: '',
                metodo: 'PIX',
                status: 'PAGO',
                dataPagamento: new Date().toISOString().split('T')[0]
              });
              setErro('');
              setModalAberto(true);
            }}
            className="mt-4 px-4 py-2 bg-gradient-to-r from-orange-600 to-orange-500 text-white font-semibold rounded-xl text-sm hover:from-orange-500 hover:to-amber-500 transition-all shadow-md shadow-orange-600/25 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Novo Pagamento
          </button>
        </div>
      </div>

      {/* Detalhes por Ordem de Serviço */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Pagamentos e Saldos por Ordem de Serviço</h2>
            <p className="text-xs text-slate-500">Selecione uma OS para auditar os pagamentos e saldo devedor.</p>
          </div>

          <select
            value={osSelecionada || ''}
            onChange={(e) => selecionarOS(Number(e.target.value))}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {ordens.map(os => (
              <option key={os.id} value={os.id}>
                OS #{os.numero} (Total: R$ {Number(os.valorTotal).toFixed(2)}) — {os.status}
              </option>
            ))}
          </select>
        </div>

        {/* Resumo Financeiro da OS selecionada */}
        {dadosOS && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div>
              <span className="text-xs text-slate-500 block">Valor Total da OS</span>
              <span className="text-lg font-bold text-slate-800">
                R$ {Number(dadosOS.valorTotal).toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Total Efetivamente Pago</span>
              <span className="text-lg font-bold text-emerald-600">
                R$ {Number(dadosOS.totalPago).toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Saldo Restante</span>
              <span className={`text-lg font-bold ${Number(dadosOS.saldoRestante) > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                R$ {Number(dadosOS.saldoRestante).toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* Lista de pagamentos da OS */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Valor</th>
                <th className="px-6 py-3">Método</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dadosOS?.pagamentos?.length ? (
                dadosOS.pagamentos.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3 text-xs font-mono text-slate-400">#{p.id}</td>
                    <td className="px-6 py-3 font-semibold text-slate-800">
                      R$ {Number(p.valor).toFixed(2)}
                    </td>
                    <td className="px-6 py-3 text-xs font-medium text-slate-700">
                      {p.metodo}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        p.status === 'PAGO' ? 'bg-emerald-100 text-emerald-800' :
                        p.status === 'PENDENTE' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-500">
                      {p.dataPagamento ? new Date(p.dataPagamento).toLocaleDateString('pt-BR') : '—'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-400 text-xs">
                    Nenhum pagamento registrado para esta ordem de serviço.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Registrar Pagamento */}
      <Modal isOpen={modalAberto} onClose={() => setModalAberto(false)} title="Registrar Pagamento">
        {erro && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">{erro}</div>}
        <form onSubmit={registrarPagamento} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Ordem de Serviço *</label>
            <select
              required
              value={form.ordemServicoId}
              onChange={(e) => setForm({ ...form, ordemServicoId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
            >
              <option value="" disabled>Selecione uma OS...</option>
              {ordens.map(os => (
                <option key={os.id} value={os.id}>
                  OS #{os.numero} (Total: R$ {Number(os.valorTotal).toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Valor (R$) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={form.valor}
                onChange={(e) => setForm({ ...form, valor: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Método *</label>
              <select
                required
                value={form.metodo}
                onChange={(e) => setForm({ ...form, metodo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">Status *</label>
              <select
                required
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
              >
                <option value="PAGO">PAGO</option>
                <option value="PENDENTE">PENDENTE</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Data Pagamento</label>
              <input
                type="date"
                value={form.dataPagamento}
                onChange={(e) => setForm({ ...form, dataPagamento: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalAberto(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
            <button type="submit" disabled={salvando} className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm">
              {salvando ? 'Registrando...' : 'Confirmar Pagamento'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
