import prisma from "../database.js";
import { Prisma } from "../generated/prisma/index.js";

/**
 * Métricas gerais do dashboard
 */
export async function obterResumoDashboard() {
    const [
        totalClientes,
        osAbertas,
        osEmManutencao,
        osConcluidas,
        pagamentos,
        movimentacoes
    ] = await Promise.all([
        prisma.cliente.count({ where: { ativo: true } }),
        prisma.ordemServico.count({ where: { ativo: true, status: "ABERTA" } }),
        prisma.ordemServico.count({ where: { ativo: true, status: "EM_MANUTENCAO" } }),
        prisma.ordemServico.count({ where: { ativo: true, status: "CONCLUIDA" } }),
        prisma.pagamento.findMany({ where: { status: "PAGO" }, select: { valor: true } }),
        prisma.movimentacaoCaixa.findMany({ select: { tipo: true, valor: true } })
    ]);

    const faturamentoOS = pagamentos.reduce(
        (total, pagamento) => total.add(pagamento.valor),
        new Prisma.Decimal(0)
    );

    const totalEntradasCaixa = movimentacoes
        .filter((m) => m.tipo === "ENTRADA")
        .reduce((total, m) => total.add(m.valor), new Prisma.Decimal(0));

    const totalSaidasCaixa = movimentacoes
        .filter((m) => m.tipo === "SAIDA")
        .reduce((total, m) => total.add(m.valor), new Prisma.Decimal(0));

    const faturamento = faturamentoOS.add(totalEntradasCaixa);
    const saldoCaixa = faturamento.sub(totalSaidasCaixa);

    return {
        totalClientes,
        osAbertas,
        osEmManutencao,
        osConcluidas,
        faturamento: Number(faturamento),
        faturamentoOS: Number(faturamentoOS),
        totalEntradasCaixa: Number(totalEntradasCaixa),
        totalSaidasCaixa: Number(totalSaidasCaixa),
        saldoCaixa: Number(saldoCaixa)
    };
}

/**
 * Informações detalhadas do dashboard
 */
export async function obterInformacoesDetalhadas() {
    const [
        clientesAtivos,
        clientesInativos,
        ordensServico,
        pagamentos,
        movimentacoes
    ] = await Promise.all([
        prisma.cliente.count({ where: { ativo: true } }),
        prisma.cliente.count({ where: { ativo: false } }),
        prisma.ordemServico.groupBy({
            by: ["status"],
            where: { ativo: true },
            _count: { id: true }
        }),
        prisma.pagamento.findMany({ where: { status: "PAGO" }, select: { valor: true } }),
        prisma.movimentacaoCaixa.findMany({ select: { tipo: true, valor: true } })
    ]);

    const faturamentoOS = pagamentos.reduce(
        (total, pagamento) => total.add(pagamento.valor),
        new Prisma.Decimal(0)
    );

    const totalEntradasCaixa = movimentacoes
        .filter((m) => m.tipo === "ENTRADA")
        .reduce((total, m) => total.add(m.valor), new Prisma.Decimal(0));

    const totalSaidasCaixa = movimentacoes
        .filter((m) => m.tipo === "SAIDA")
        .reduce((total, m) => total.add(m.valor), new Prisma.Decimal(0));

    const faturamento = faturamentoOS.add(totalEntradasCaixa);
    const saldoCaixa = faturamento.sub(totalSaidasCaixa);

    return {
        clientes: {
            ativos: clientesAtivos,
            inativos: clientesInativos
        },
        ordensServico,
        faturamento: Number(faturamento),
        faturamentoOS: Number(faturamentoOS),
        totalEntradasCaixa: Number(totalEntradasCaixa),
        totalSaidasCaixa: Number(totalSaidasCaixa),
        saldoCaixa: Number(saldoCaixa)
    };
}
