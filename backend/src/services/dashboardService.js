import prisma from "../database.js";

/**
 * Métricas gerais do dashboard
 */
export async function obterResumoDashboard() {
    const totalClientes = await prisma.cliente.count({
        where: { ativo: true }
    });

    const osAbertas = await prisma.ordemServico.count({
        where: { status: "ABERTA" }
    });

    const osEmManutencao = await prisma.ordemServico.count({
        where: { status: "EM_MANUTENCAO" }
    });

    const osConcluidas = await prisma.ordemServico.count({
        where: { status: "CONCLUIDA" }
    });

    const pagamentos = await prisma.pagamento.findMany({
        where: { status: "PAGO" },
        select: { valor: true }
    });

    const faturamento = pagamentos.reduce(
        (total, pagamento) => total + Number(pagamento.valor),
        0
    );

    return {
        totalClientes,
        osAbertas,
        osEmManutencao,
        osConcluidas,
        faturamento
    };
}

/**
 * Informações detalhadas do dashboard
 */
export async function obterInformacoesDetalhadas() {
    const clientesAtivos = await prisma.cliente.count({
        where: { ativo: true }
    });

    const clientesInativos = await prisma.cliente.count({
        where: { ativo: false }
    });

    const ordensServico = await prisma.ordemServico.groupBy({
        by: ["status"],
        _count: { id: true }
    });

    const pagamentos = await prisma.pagamento.findMany({
        where: { status: "PAGO" },
        select: { valor: true }
    });

    const faturamento = pagamentos.reduce(
        (total, pagamento) => total + Number(pagamento.valor),
        0
    );

    return {
        clientes: {
            ativos: clientesAtivos,
            inativos: clientesInativos
        },
        ordensServico,
        faturamento
    };
}
