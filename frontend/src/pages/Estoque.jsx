import React, { useEffect, useState } from 'react';
import { pecaService } from '../services/api';
import { Modal } from '../components/Modal';
import { Plus, Search, Edit2, ArrowDownRight, ArrowUpRight, AlertTriangle, Package } from 'lucide-react';

export function Estoque() {
  const [pecas, setPecas] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);

  // Modais
  const [modalNovo, setModalNovo] = useState(false);
  const [pecaEdicao, setPecaEdicao] = useState(null);
  const [modalMovimentacao, setModalMovimentacao] = useState(null); // { tipo: 'entrada' | 'saida', peca: obj }
  const [qtdMovimentacao, setQtdMovimentacao] = useState(1);

  // Form peça
  const [form, setForm] = useState({
    codigo: '',
    nome: '',
    descricao: '',
    quantidade: 0,
    estoqueMinimo: 0,
    precoCusto: '',
    precoVenda: ''
  });
  const [erro, setErro] = useState('');

  useEffect(() => {
    carregarPecas();
  }, []);

  async function carregarPecas() {
    setLoading(true);
    try {
      const data = await pecaService.listar();
      setPecas(data || []);
    } catch (err) {
      alert('Erro ao carregar estoque: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  function abrirNovo() {
    setPecaEdicao(null);
    setForm({
      codigo: '',
      nome: '',
      descricao: '',
      quantidade: 0,
      estoqueMinimo: 0,
      precoCusto: '',
      precoVenda: ''
    });
    setErro('');
    setModalNovo(true);
  }

  function abrirEditar(p) {
    setPecaEdicao(p);
    setForm({
      codigo: p.codigo,
      nome: p.nome,
      descricao: p.descricao || '',
      quantidade: p.quantidade,
      estoqueMinimo: p.estoqueMinimo,
      precoCusto: p.precoCusto,
      precoVenda: p.precoVenda
    });
    setErro('');
    setModalNovo(true);
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = {
        ...form,
        quantidade: Number(form.quantidade),
        estoqueMinimo: Number(form.estoqueMinimo),
        precoCusto: Number(form.precoCusto),
        precoVenda: Number(form.precoVenda)
      };

      if (pecaEdicao) {
        await pecaService.atualizar(pecaEdicao.id, payload);
      } else {
        await pecaService.criar(payload);
      }
      setModalNovo(false);
      await carregarPecas();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function salvarMovimentacao(e) {
    e.preventDefault();
    try {
      const { tipo, peca } = modalMovimentacao;
      if (tipo === 'entrada') {
        await pecaService.entrada(peca.id, Number(qtdMovimentacao));
      } else {
        await pecaService.saida(peca.id, Number(qtdMovimentacao));
      }
      setModalMovimentacao(null);
      setQtdMovimentacao(1);
      await carregarPecas();
    } catch (err) {
      alert('Erro na movimentação: ' + err.message);
    }
  }

  const filtrados = pecas.filter(p =>
    p.nome.toLowerCase().includes(busca.toLowerCase()) ||
    p.codigo.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por código ou nome da peça..."
            className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800"
          />
        </div>

        <button
          onClick={abrirNovo}
          className="px-4 py-2 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          Nova Peça
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Carregando estoque...</div>
        ) : filtrados.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">Nenhuma peça cadastrada.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Código</th>
                  <th className="px-6 py-3.5">Nome / Descrição</th>
                  <th className="px-6 py-3.5">Estoque</th>
                  <th className="px-6 py-3.5">Preço Custo</th>
                  <th className="px-6 py-3.5">Preço Venda</th>
                  <th className="px-6 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtrados.map((p) => {
                  const estoqueBaixo = p.quantidade <= p.estoqueMinimo;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-xs text-slate-800">
                        {p.codigo}
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-800 block">{p.nome}</span>
                        {p.descricao && <span className="text-xs text-slate-400 block">{p.descricao}</span>}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                            estoqueBaixo ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {p.quantidade} un.
                          </span>
                          {estoqueBaixo && (
                            <span title={`Estoque mínimo recomendado: ${p.estoqueMinimo}`}>
                              <AlertTriangle className="w-4 h-4 text-amber-500" />
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-600">
                        R$ {Number(p.precoCusto).toFixed(2)}
                      </td>

                      <td className="px-6 py-4 font-semibold text-emerald-700">
                        R$ {Number(p.precoVenda).toFixed(2)}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setModalMovimentacao({ tipo: 'entrada', peca: p });
                              setQtdMovimentacao(1);
                            }}
                            title="Registrar Entrada"
                            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <ArrowDownRight className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              setModalMovimentacao({ tipo: 'saida', peca: p });
                              setQtdMovimentacao(1);
                            }}
                            title="Registrar Saída"
                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => abrirEditar(p)}
                            title="Editar Peça"
                            className="p-1.5 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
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

      {/* Modal Nova / Editar Peça */}
      <Modal isOpen={modalNovo} onClose={() => setModalNovo(false)} title={pecaEdicao ? 'Editar Peça' : 'Nova Peça'}>
        {erro && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">{erro}</div>}
        <form onSubmit={salvar} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Código *</label>
              <input
                type="text"
                required
                value={form.codigo}
                onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nome da Peça *</label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Descrição</label>
            <input
              type="text"
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {!pecaEdicao && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Quantidade Inicial</label>
                <input
                  type="number"
                  min="0"
                  value={form.quantidade}
                  onChange={(e) => setForm({ ...form, quantidade: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Estoque Mínimo</label>
              <input
                type="number"
                min="0"
                value={form.estoqueMinimo}
                onChange={(e) => setForm({ ...form, estoqueMinimo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Preço Custo (R$) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.precoCusto}
                onChange={(e) => setForm({ ...form, precoCusto: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Preço Venda (R$) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.precoVenda}
                onChange={(e) => setForm({ ...form, precoVenda: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalNovo(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm">Salvar Peça</button>
          </div>
        </form>
      </Modal>

      {/* Modal Entrada / Saída de Estoque */}
      <Modal
        isOpen={!!modalMovimentacao}
        onClose={() => setModalMovimentacao(null)}
        title={modalMovimentacao?.tipo === 'entrada' ? `Entrada no Estoque — ${modalMovimentacao?.peca?.nome}` : `Saída de Estoque — ${modalMovimentacao?.peca?.nome}`}
      >
        <form onSubmit={salvarMovimentacao} className="space-y-4">
          <p className="text-xs text-slate-500">
            Estoque Atual: <span className="font-bold text-slate-800">{modalMovimentacao?.peca?.quantidade} unidades</span>
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Quantidade *</label>
            <input
              type="number"
              min="1"
              required
              value={qtdMovimentacao}
              onChange={(e) => setQtdMovimentacao(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalMovimentacao(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm">Confirmar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
