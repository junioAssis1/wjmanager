import prisma from "../database.js";

/**
 * Cadastra uma nova peça no estoque
 */
export async function cadastrarPeca(dados) {
    const {
        codigo,
        nome,
        descricao,
        quantidade = 0,
        estoqueMinimo = 0,
        precoCusto,
        precoVenda
    } = dados;

    const pecaExistente = await prisma.peca.findUnique({
        where: { codigo }
    });

    if (pecaExistente) {
        const erro = new Error("Já existe uma peça com este código");
        erro.statusCode = 400;
        throw erro;
    }

    return await prisma.peca.create({
        data: {
            codigo,
            nome,
            descricao,
            quantidade,
            estoqueMinimo,
            precoCusto,
            precoVenda
        }
    });
}

/**
 * Atualiza os dados de uma peça existente
 */
export async function editarPeca(id, dados) {
    const pecaExistente = await prisma.peca.findUnique({
        where: { id }
    });

    if (!pecaExistente) {
        const erro = new Error("Peça não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    if (dados.codigo !== undefined && dados.codigo !== pecaExistente.codigo) {
        const codigoExistente = await prisma.peca.findUnique({
            where: { codigo: dados.codigo }
        });

        if (codigoExistente) {
            const erro = new Error("Já existe outra peça com este código");
            erro.statusCode = 400;
            throw erro;
        }
    }

    return await prisma.peca.update({
        where: { id },
        data: {
            ...(dados.codigo !== undefined && { codigo: dados.codigo }),
            ...(dados.nome !== undefined && { nome: dados.nome }),
            ...(dados.descricao !== undefined && { descricao: dados.descricao }),
            ...(dados.estoqueMinimo !== undefined && { estoqueMinimo: dados.estoqueMinimo }),
            ...(dados.precoCusto !== undefined && { precoCusto: dados.precoCusto }),
            ...(dados.precoVenda !== undefined && { precoVenda: dados.precoVenda })
        }
    });
}

/**
 * Retorna lista de peças ordenadas alfabeticamente
 */
export async function obterEstoque() {
    return await prisma.peca.findMany({
        orderBy: { nome: "asc" }
    });
}

/**
 * Incrementa a quantidade de uma peça em estoque
 */
export async function adicionarEstoque(id, quantidade) {
    const pecaExistente = await prisma.peca.findUnique({
        where: { id }
    });

    if (!pecaExistente) {
        const erro = new Error("Peça não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    const novaQuantidade = pecaExistente.quantidade + Number(quantidade);

    return await prisma.peca.update({
        where: { id },
        data: { quantidade: novaQuantidade }
    });
}

/**
 * Decrementa a quantidade de uma peça em estoque (saída manual)
 */
export async function subtrairEstoque(id, quantidade) {
    const pecaExistente = await prisma.peca.findUnique({
        where: { id }
    });

    if (!pecaExistente) {
        const erro = new Error("Peça não encontrada");
        erro.statusCode = 404;
        throw erro;
    }

    if (Number(quantidade) > pecaExistente.quantidade) {
        const erro = new Error("Estoque insuficiente para realizar a saída");
        erro.statusCode = 400;
        throw erro;
    }

    const novaQuantidade = pecaExistente.quantidade - Number(quantidade);

    return await prisma.peca.update({
        where: { id },
        data: { quantidade: novaQuantidade }
    });
}

/**
 * Utiliza peça em uma Ordem de Serviço com transação atômica e proteção de concorrência
 */
export async function aplicarPecaEmOS(ordemServicoId, pecaId, quantidade) {
    return await prisma.$transaction(async (tx) => {
        // 1. Buscar a OS
        const ordemServico = await tx.ordemServico.findUnique({
            where: { id: ordemServicoId }
        });

        if (!ordemServico) {
            const erro = new Error("Ordem de serviço não encontrada");
            erro.statusCode = 404;
            throw erro;
        }

        // 2. Buscar a peça
        const peca = await tx.peca.findUnique({
            where: { id: pecaId }
        });

        if (!peca) {
            const erro = new Error("Peça não encontrada");
            erro.statusCode = 404;
            throw erro;
        }

        const valorUnitario = peca.precoVenda;

        // 3. Baixar estoque condicionalmente (lock atômico de concorrência)
        const pecaAtualizada = await tx.peca.updateMany({
            where: {
                id: pecaId,
                quantidade: {
                    gte: quantidade
                }
            },
            data: {
                quantidade: {
                    decrement: quantidade
                }
            }
        });

        if (pecaAtualizada.count === 0) {
            const erro = new Error("Estoque insuficiente para utilizar a peça na ordem de serviço");
            erro.statusCode = 400;
            throw erro;
        }

        // 4. Calcular novos valores da OS
        const valorUtilizado = Number(valorUnitario) * quantidade;
        const novoValorPecas = Number(ordemServico.valorPecas) + valorUtilizado;
        const novoValorTotal = Number(ordemServico.valorMaoObra) + novoValorPecas;

        // 5. Registrar item utilizado
        const utilizacao = await tx.ordemServicoPeca.create({
            data: {
                ordemServicoId,
                pecaId,
                quantidade,
                valorUnitario
            }
        });

        // 6. Atualizar valores na OS
        const ordemServicoAtualizada = await tx.ordemServico.update({
            where: { id: ordemServicoId },
            data: {
                valorPecas: novoValorPecas,
                valorTotal: novoValorTotal
            }
        });

        return {
            utilizacao,
            peca: pecaAtualizada,
            ordemServico: ordemServicoAtualizada
        };
    });
}
