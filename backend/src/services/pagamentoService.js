import prisma from "../database.js";
import { Prisma } from "../generated/prisma/index.js";

/**
 * Registra um novo pagamento para uma Ordem de Serviço
 */
export async function cadastrarPagamento(dados) {
    const { ordemServicoId, valor, metodo, status = "PENDENTE", dataPagamento } = dados;

    const ordemServico = await prisma.ordemServico.findFirst({
        where: { id: ordemServicoId, ativo: true }
    });

    if (!ordemServico) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    if (ordemServico.status === "CANCELADA" || ordemServico.status === "ENTREGUE") {
        const erro = new Error("Não é possível registrar pagamento para uma ordem de serviço cancelada ou entregue");
        erro.statusCode = 400;
        throw erro;
    }

    if (status === "PAGO") {
        const pagamentosPagos = await prisma.pagamento.findMany({
            where: {
                ordemServicoId,
                status: "PAGO"
            }
        });

        const totalPago = pagamentosPagos.reduce(
            (total, pagamento) => total.add(pagamento.valor),
            new Prisma.Decimal(0)
        );

        const novoPagamento = new Prisma.Decimal(valor);
        const totalAposPagamento = totalPago.add(novoPagamento);

        if (totalAposPagamento.gt(ordemServico.valorTotal)) {
            const erro = new Error("O pagamento ultrapassa o valor restante da ordem de serviço");
            erro.statusCode = 400;
            throw erro;
        }
    }

    return await prisma.pagamento.create({
        data: {
            ordemServicoId,
            valor: Number(valor),
            metodo,
            status,
            dataPagamento: dataPagamento ? new Date(dataPagamento) : null
        }
    });
}

/**
 * Consulta pagamentos e calcula saldos da OS
 */
export async function obterPagamentosPorOS(ordemServicoId) {
    const ordemServico = await prisma.ordemServico.findUnique({
        where: { id: ordemServicoId }
    });

    if (!ordemServico) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    const pagamentos = await prisma.pagamento.findMany({
        where: { ordemServicoId },
        orderBy: { createdAt: "asc" }
    });

    const totalPago = pagamentos
        .filter(pagamento => pagamento.status === "PAGO")
        .reduce((total, pagamento) => total.add(pagamento.valor), new Prisma.Decimal(0));

    const saldoRestante = new Prisma.Decimal(ordemServico.valorTotal).sub(totalPago);

    return {
        valorTotal: ordemServico.valorTotal,
        totalPago,
        saldoRestante,
        pagamentos
    };
}

/**
 * Consulta faturamento geral acumulado de pagamentos PAGO
 */
export async function calcularFaturamentoGeral() {
    const pagamentos = await prisma.pagamento.findMany({
        where: { status: "PAGO" },
        orderBy: { dataPagamento: "asc" }
    });

    const faturamento = pagamentos.reduce(
        (total, pagamento) => total.add(pagamento.valor),
        new Prisma.Decimal(0)
    );

    return {
        faturamento,
        quantidadePagamentos: pagamentos.length
    };
}

/**
 * Lista todos os pagamentos com dados básicos da OS e do cliente
 */
export async function listarTodosPagamentos() {
    return await prisma.pagamento.findMany({
        orderBy: [{ dataPagamento: "desc" }, { createdAt: "desc" }],
        include: {
            ordemServico: {
                select: {
                    id: true,
                    numero: true,
                    status: true,
                    valorTotal: true,
                    cliente: {
                        select: { id: true, nome: true }
                    }
                }
            }
        }
    });
}

/**
 * Exclui um pagamento (útil para remover lançamentos de teste ou incorretos)
 */
export async function excluirPagamento(id) {
    const existente = await prisma.pagamento.findUnique({ where: { id } });

    if (!existente) {
        const erro = new Error("Pagamento não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.pagamento.delete({ where: { id } });
}
