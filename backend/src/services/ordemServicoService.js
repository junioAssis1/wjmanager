import prisma from "../database.js";
import { Prisma } from "../generated/prisma/index.js";

const TRANSICOES_STATUS = {
    ABERTA: ["EM_ANALISE", "CANCELADA"],
    EM_ANALISE: ["AGUARDANDO_APROVACAO", "CANCELADA"],
    AGUARDANDO_APROVACAO: ["APROVADA", "CANCELADA"],
    APROVADA: ["EM_MANUTENCAO", "CANCELADA"],
    EM_MANUTENCAO: ["CONCLUIDA", "CANCELADA"],
    CONCLUIDA: ["ENTREGUE", "CANCELADA"],
    ENTREGUE: [],
    CANCELADA: []
};

/**
 * Criação de nova Ordem de Serviço
 */
export async function cadastrarOrdemServico(dados) {
    const { numero, clienteId, equipamentoId, problema } = dados;

    // Verificar cliente
    const clienteExistente = await prisma.cliente.findUnique({
        where: { id: clienteId }
    });

    if (!clienteExistente || !clienteExistente.ativo) {
        const erro = new Error("Cliente não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    // Verificar equipamento
    const equipamentoExistente = await prisma.equipamento.findUnique({
        where: { id: equipamentoId }
    });

    if (!equipamentoExistente || !equipamentoExistente.ativo) {
        const erro = new Error("Equipamento não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    if (equipamentoExistente.clienteId !== clienteId) {
        const erro = new Error("Equipamento não pertence ao cliente");
        erro.statusCode = 400;
        throw erro;
    }

    // Verificar duplicidade de número
    const osExistente = await prisma.ordemServico.findUnique({
        where: { numero }
    });

    if (osExistente) {
        const erro = new Error("Número da ordem de serviço já existe");
        erro.statusCode = 400;
        throw erro;
    }

    return await prisma.ordemServico.create({
        data: {
            numero,
            clienteId,
            equipamentoId,
            problema,
            status: "ABERTA"
        }
    });
}

/**
 * Listagem de Ordens de Serviço ativas
 */
export async function listarOrdensServico() {
    return await prisma.ordemServico.findMany({
        where: { ativo: true }
    });
}

/**
 * Obter OS por ID
 */
export async function obterOrdemServico(id) {
    const os = await prisma.ordemServico.findFirst({
        where: { id, ativo: true }
    });

    if (!os) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    return os;
}

/**
 * Atualizar dados da OS
 */
export async function editarOrdemServico(id, dados) {
    const osExistente = await prisma.ordemServico.findFirst({
        where: { id, ativo: true }
    });

    if (!osExistente) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    const { clienteId, equipamentoId, problema, diagnostico, servico } = dados;

    const clienteExistente = await prisma.cliente.findUnique({
        where: { id: clienteId }
    });

    if (!clienteExistente || !clienteExistente.ativo) {
        const erro = new Error("Cliente não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    const equipamentoExistente = await prisma.equipamento.findUnique({
        where: { id: equipamentoId }
    });

    if (!equipamentoExistente || !equipamentoExistente.ativo) {
        const erro = new Error("Equipamento não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    if (equipamentoExistente.clienteId !== clienteId) {
        const erro = new Error("Equipamento não pertence ao cliente");
        erro.statusCode = 400;
        throw erro;
    }

    return await prisma.ordemServico.update({
        where: { id },
        data: {
            clienteId,
            equipamentoId,
            problema,
            diagnostico,
            servico
        }
    });
}

/**
 * Soft delete de OS
 */
export async function desativarOrdemServico(id) {
    const osExistente = await prisma.ordemServico.findFirst({
        where: { id, ativo: true }
    });

    if (!osExistente) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.ordemServico.update({
        where: { id },
        data: { ativo: false }
    });
}

/**
 * Registra diagnóstico
 */
export async function atualizarDiagnostico(id, diagnostico) {
    const osExistente = await prisma.ordemServico.findFirst({
        where: { id, ativo: true }
    });

    if (!osExistente) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.ordemServico.update({
        where: { id },
        data: { diagnostico }
    });
}

/**
 * Registra serviço
 */
export async function atualizarServico(id, servico) {
    const osExistente = await prisma.ordemServico.findFirst({
        where: { id, ativo: true }
    });

    if (!osExistente) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.ordemServico.update({
        where: { id },
        data: { servico }
    });
}

/**
 * Altera status com máquina de estados e histórico em transação atômica
 */
export async function mudarStatus(id, novoStatus, usuarioId) {
    const osExistente = await prisma.ordemServico.findFirst({
        where: { id, ativo: true }
    });

    if (!osExistente) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    const proximosStatus = TRANSICOES_STATUS[osExistente.status] || [];

    if (!proximosStatus.includes(novoStatus)) {
        const erro = new Error("Transição de status não permitida");
        erro.statusCode = 400;
        throw erro;
    }

    return await prisma.$transaction(async (tx) => {
        const osAtualizada = await tx.ordemServico.update({
            where: { id },
            data: { status: novoStatus }
        });

        await tx.historicoOS.create({
            data: {
                ordemServicoId: id,
                usuarioId,
                statusAnterior: osExistente.status,
                statusNovo: novoStatus,
                observacao: `Status alterado de ${osExistente.status} para ${novoStatus}`
            }
        });

        return osAtualizada;
    });
}

/**
 * Atualiza valor de mão de obra e recalcula totais
 */
export async function definirValores(id, valorMaoObra) {
    const osExistente = await prisma.ordemServico.findUnique({
        where: { id, ativo: true }
    });

    if (!osExistente) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    if (osExistente.status === "CANCELADA" || osExistente.status === "ENTREGUE") {
        const erro = new Error("Não é possível alterar os valores de uma ordem de serviço cancelada ou entregue");
        erro.statusCode = 400;
        throw erro;
    }

    const pecasUtilizadas = await prisma.ordemServicoPeca.findMany({
        where: { ordemServicoId: id }
    });

    const valorPecas = pecasUtilizadas.reduce((total, peca) => {
        return total.add(new Prisma.Decimal(peca.quantidade).mul(peca.valorUnitario));
    }, new Prisma.Decimal(0));

    const total = new Prisma.Decimal(valorMaoObra).add(valorPecas);

    return await prisma.ordemServico.update({
        where: { id },
        data: {
            valorMaoObra,
            valorPecas,
            valorTotal: total
        }
    });
}

/**
 * Cancela OS e registra no histórico
 */
export async function cancelar(id, usuarioId) {
    const osExistente = await prisma.ordemServico.findFirst({
        where: { id, ativo: true }
    });

    if (!osExistente) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    if (osExistente.status === "ENTREGUE") {
        const erro = new Error("Não é possível cancelar uma ordem de serviço entregue");
        erro.statusCode = 400;
        throw erro;
    }

    if (osExistente.status === "CANCELADA") {
        const erro = new Error("A ordem de serviço já está cancelada");
        erro.statusCode = 400;
        throw erro;
    }

    return await prisma.$transaction(async (tx) => {
        const osAtualizada = await tx.ordemServico.update({
            where: { id },
            data: { status: "CANCELADA" }
        });

        await tx.historicoOS.create({
            data: {
                ordemServicoId: id,
                usuarioId,
                statusAnterior: osExistente.status,
                statusNovo: "CANCELADA",
                observacao: `Status alterado de ${osExistente.status} para CANCELADA`
            }
        });

        return osAtualizada;
    });
}

/**
 * Finaliza OS (conclusão da manutenção)
 */
export async function finalizar(id, usuarioId) {
    const osExistente = await prisma.ordemServico.findUnique({
        where: { id, ativo: true }
    });

    if (!osExistente) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    if (osExistente.status === "CANCELADA") {
        const erro = new Error("Não é possível finalizar uma ordem de serviço cancelada");
        erro.statusCode = 400;
        throw erro;
    }

    if (osExistente.status === "ENTREGUE") {
        const erro = new Error("A ordem de serviço já foi entregue");
        erro.statusCode = 400;
        throw erro;
    }

    if (osExistente.status !== "EM_MANUTENCAO") {
        const erro = new Error("A ordem de serviço precisa estar em manutenção para ser finalizada");
        erro.statusCode = 400;
        throw erro;
    }

    return await prisma.$transaction(async (tx) => {
        const osAtualizada = await tx.ordemServico.update({
            where: { id },
            data: { status: "CONCLUIDA" }
        });

        await tx.historicoOS.create({
            data: {
                ordemServicoId: id,
                usuarioId,
                statusAnterior: osExistente.status,
                statusNovo: "CONCLUIDA",
                observacao: `Status alterado de ${osExistente.status} para CONCLUIDA`
            }
        });

        return osAtualizada;
    });
}

/**
 * Consulta histórico de alterações de status
 */
export async function obterHistorico(id) {
    const os = await prisma.ordemServico.findUnique({
        where: { id }
    });

    if (!os) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.historicoOS.findMany({
        where: { ordemServicoId: id },
        orderBy: { createdAt: "asc" }
    });
}

/**
 * Consulta valores financeiros da OS
 */
export async function obterValores(id) {
    const os = await prisma.ordemServico.findUnique({
        where: { id },
        select: {
            id: true,
            numero: true,
            valorMaoObra: true,
            valorPecas: true,
            valorTotal: true
        }
    });

    if (!os) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    return os;
}

/**
 * Dados completos da OS para geração de comprovante / impressão / PDF
 */
export async function obterComprovanteOS(id) {
    const os = await prisma.ordemServico.findFirst({
        where: { id, ativo: true },
        include: {
            cliente: true,
            equipamento: true,
            pecas: {
                orderBy: { createdAt: "asc" },
                include: {
                    peca: {
                        select: { id: true, codigo: true, nome: true }
                    }
                }
            },
            pagamentos: {
                orderBy: { createdAt: "asc" }
            }
        }
    });

    if (!os) {
        const erro = new Error("Ordem de serviço não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    const totalPago = os.pagamentos
        .filter((p) => p.status === "PAGO")
        .reduce((acc, p) => acc.add(p.valor), new Prisma.Decimal(0));

    const saldoRestante = new Prisma.Decimal(os.valorTotal).sub(totalPago);

    return {
        ...os,
        totalPago,
        saldoRestante
    };
}
