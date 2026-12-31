import prisma from "../database.js";
import { Prisma } from "../generated/prisma/index.js";

/**
 * Lista todas as movimentações de caixa e calcula o resumo financeiro consolidado
 */
export async function listarMovimentacoes() {
    const [movimentacoes, pagamentosPagos] = await Promise.all([
        prisma.movimentacaoCaixa.findMany({
            orderBy: [{ data: "desc" }, { createdAt: "desc" }]
        }),
        prisma.pagamento.findMany({
            where: { status: "PAGO" },
            select: { valor: true }
        })
    ]);

    const totalPagamentosOS = pagamentosPagos.reduce(
        (acc, p) => acc.add(p.valor),
        new Prisma.Decimal(0)
    );

    const totalEntradasCaixa = movimentacoes
        .filter((m) => m.tipo === "ENTRADA")
        .reduce((acc, m) => acc.add(m.valor), new Prisma.Decimal(0));

    const totalSaidasCaixa = movimentacoes
        .filter((m) => m.tipo === "SAIDA")
        .reduce((acc, m) => acc.add(m.valor), new Prisma.Decimal(0));

    const totalEntradasGeral = totalPagamentosOS.add(totalEntradasCaixa);
    const saldoCaixa = totalEntradasGeral.sub(totalSaidasCaixa);

    return {
        movimentacoes,
        resumo: {
            totalPagamentosOS,
            totalEntradasCaixa,
            totalSaidasCaixa,
            totalEntradasGeral,
            saldoCaixa
        }
    };
}

/**
 * Registra uma nova entrada ou saída manual no caixa
 */
export async function registrarMovimentacao(dados) {
    const { tipo, descricao, categoria, valor, metodo, data, observacao } = dados;

    return await prisma.movimentacaoCaixa.create({
        data: {
            tipo,
            descricao: descricao.trim(),
            categoria: categoria?.trim() || null,
            valor: new Prisma.Decimal(valor),
            metodo,
            data: data ? new Date(data) : new Date(),
            observacao: observacao?.trim() || null
        }
    });
}

/**
 * Remove uma movimentação manual de caixa
 */
export async function excluirMovimentacao(id) {
    const existente = await prisma.movimentacaoCaixa.findUnique({ where: { id } });

    if (!existente) {
        const erro = new Error("Movimentação de caixa não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.movimentacaoCaixa.delete({ where: { id } });
}
