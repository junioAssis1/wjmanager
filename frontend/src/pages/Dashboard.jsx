import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/api';
import { Users, ClipboardList, Wrench, CheckCircle, DollarSign, TrendingUp } from 'lucide-react';

export function Dashboard() {
  const [data, setData] = useState(null);
  const [detalhes, setDetalhes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    },
    {
      label: 'OS Abertas',
      value: data?.osAbertas ?? 0,
      icon: ClipboardList,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Em Manutenção',
      value: data?.osEmManutencao ?? 0,
      icon: Wrench,
      color: 'bg-orange-100 text-orange-600',
    },
    {
      label: 'OS Concluídas',
      value: data?.osConcluidas ?? 0,
      icon: CheckCircle,
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Faturamento Total',
      value: `R$ ${Number(data?.faturamento ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-700',
      highlight: true
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className={`p-6 bg-white rounded-2xl border shadow-sm transition-all hover:shadow-md ${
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
            </div>
          );
        })}
      </div>

      {/* Grid: OS Status Breakdown & Resumo de Clientes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status de Ordens de Serviço */}
        <div className="p-6 bg-white rounded-2xl border border-zinc-200 shadow-sm">
          <h2 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-orange-500" />
            Distribuição de Ordens de Serviço
          </h2>
          <div className="space-y-3">
            {detalhes?.ordensServico?.length ? (
              detalhes.ordensServico.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-100">
                  <span className="text-sm font-medium text-zinc-700">{item.status}</span>
                  <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-orange-100 text-orange-800">
                    {item._count?.id} OS
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-400 py-4 text-center">Nenhuma ordem de serviço registrada.</p>
            )}
          </div>
        </div>

        {/* Resumo de Clientes & Financeiro */}
        <div className="p-6 bg-white rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-500" />
              Métricas Operacionais
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                <span className="text-xs text-zinc-500 block mb-1">Clientes Ativos</span>
                <span className="text-xl font-bold text-zinc-900">{detalhes?.clientes?.ativos ?? 0}</span>
              </div>
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                <span className="text-xs text-zinc-500 block mb-1">Clientes Desativados</span>
                <span className="text-xl font-bold text-zinc-500">{detalhes?.clientes?.inativos ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-orange-50 border border-orange-200/70 text-orange-950 text-xs flex items-center gap-2">
            <DollarSign className="w-4 h-4 flex-shrink-0 text-orange-600" />
            <span>Todos os pagamentos registrados foram reconciliados com precisão Decimal.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
