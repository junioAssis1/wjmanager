import React, { useEffect, useState } from 'react';
import { equipamentoService, clienteService } from '../services/api';
import { Modal } from '../components/Modal';
import { Plus, Search, Edit2, Trash2, Laptop, User, Tag } from 'lucide-react';

export function Equipamentos() {
  const [equipamentos, setEquipamentos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [equipamentoEdicao, setEquipamentoEdicao] = useState(null);
  const [form, setForm] = useState({
    clienteId: '',
    tipo: '',
    marca: '',
    modelo: '',
    numeroSerie: '',
    descricao: ''
  });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    setLoading(true);
    try {
      const [eqs, clis] = await Promise.all([
        equipamentoService.listar(),
        clienteService.listar()
      ]);
      setEquipamentos(eqs || []);
      setClientes(clis || []);
    } catch (err) {
      alert('Erro ao carregar equipamentos: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  function getNomeCliente(clienteId) {
    const c = clientes.find(item => item.id === clienteId);
    return c ? c.nome : `Cliente #${clienteId}`;
  }

  function abrirNovo() {
    setEquipamentoEdicao(null);
    setForm({
      clienteId: clientes[0]?.id || '',
      tipo: '',
      marca: '',
      modelo: '',
      numeroSerie: '',
      descricao: ''
    });
    setErro('');
    setModalAberto(true);
  }

  function abrirEditar(eq) {
    setEquipamentoEdicao(eq);
    setForm({
      clienteId: eq.clienteId,
      tipo: eq.tipo || '',
      marca: eq.marca || '',
      modelo: eq.modelo || '',
      numeroSerie: eq.numeroSerie || '',
      descricao: eq.descricao || ''
    });
    setErro('');
    setModalAberto(true);
  }

  async function salvar(e) {
    e.preventDefault();
    setSalvando(true);
    setErro('');

    try {
      const payload = {
        ...form,
        clienteId: Number(form.clienteId)
      };

      if (equipamentoEdicao) {
        await equipamentoService.atualizar(equipamentoEdicao.id, payload);
      } else {
        await equipamentoService.criar(payload);
      }
      setModalAberto(false);
      await carregarDados();
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(id, modelo) {
    if (!confirm(`Deseja desativar o equipamento "${modelo}"?`)) return;
    try {
      await equipamentoService.deletar(id);
      await carregarDados();
    } catch (err) {
      alert('Erro ao excluir: ' + err.message);
    }
  }

  const filtrados = equipamentos.filter(eq =>
    eq.tipo.toLowerCase().includes(busca.toLowerCase()) ||
    eq.marca.toLowerCase().includes(busca.toLowerCase()) ||
    eq.modelo.toLowerCase().includes(busca.toLowerCase()) ||
    (eq.numeroSerie && eq.numeroSerie.toLowerCase().includes(busca.toLowerCase())) ||
    getNomeCliente(eq.clienteId).toLowerCase().includes(busca.toLowerCase())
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
            placeholder="Buscar por tipo, marca, modelo ou cliente..."
            className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800"
          />
        </div>

        <button
          onClick={abrirNovo}
          className="px-4 py-2 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          Novo Equipamento
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Carregando equipamentos...</div>
        ) : filtrados.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">Nenhum equipamento ativo encontrado.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Equipamento</th>
                  <th className="px-6 py-3.5">Marca / Modelo</th>
                  <th className="px-6 py-3.5">Cliente Vinculado</th>
                  <th className="px-6 py-3.5">Nº de Série</th>
                  <th className="px-6 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtrados.map((eq) => (
                  <tr key={eq.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800 flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
                        <Laptop className="w-4 h-4" />
                      </div>
                      <span>{eq.tipo}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-700">{eq.marca}</span>
                      <span className="text-slate-400 text-xs ml-1.5">— {eq.modelo}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                        <User className="w-3 h-3 text-slate-400" />
                        {getNomeCliente(eq.clienteId)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">
                      {eq.numeroSerie || '—'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => abrirEditar(eq)}
                          className="p-1.5 text-slate-400 hover:text-orange-600 rounded-lg hover:bg-orange-50 transition-colors"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => excluir(eq.id, eq.modelo)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          title="Desativar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Criar/Editar */}
      <Modal
        isOpen={modalAberto}
        onClose={() => setModalAberto(false)}
        title={equipamentoEdicao ? 'Editar Equipamento' : 'Novo Equipamento'}
      >
        {erro && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">
            {erro}
          </div>
        )}
        <form onSubmit={salvar} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cliente Vinculado *</label>
            <select
              required
              value={form.clienteId}
              onChange={(e) => setForm({ ...form, clienteId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
            >
              <option value="" disabled>Selecione um cliente...</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.nome} ({c.telefone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tipo *</label>
              <input
                type="text"
                required
                placeholder="Ex: Notebook"
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Marca *</label>
              <input
                type="text"
                required
                placeholder="Ex: Dell"
                value={form.marca}
                onChange={(e) => setForm({ ...form, marca: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Modelo *</label>
              <input
                type="text"
                required
                placeholder="Ex: Inspiron 15"
                value={form.modelo}
                onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Número de Série</label>
            <input
              type="text"
              placeholder="Opcional"
              value={form.numeroSerie}
              onChange={(e) => setForm({ ...form, numeroSerie: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Descrição / Avarias Iniciais</label>
            <textarea
              rows="2"
              placeholder="Ex: Riscos na tampa, sem carregador"
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
            ></textarea>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalAberto(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50"
            >
              {salvando ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
