import prisma from "../database.js";

/**
 * Criação de cliente
 */
export async function cadastrarCliente(dados) {
    const { nome, cpf_cnpj, telefone, email, endereco, observacoes } = dados;

    return await prisma.cliente.create({
        data: {
            nome,
            cpf_cnpj,
            telefone,
            email,
            endereco,
            observacoes
        }
    });
}

/**
 * Listagem de clientes ativos
 */
export async function listarClientesAtivos() {
    return await prisma.cliente.findMany({
        where: { ativo: true },
        orderBy: { nome: "asc" }
    });
}

/**
 * Listagem de clientes desativados
 */
export async function listarClientesInativos() {
    return await prisma.cliente.findMany({
        where: { ativo: false },
        orderBy: { nome: "asc" }
    });
}

/**
 * Busca de cliente ativo por ID
 */
export async function buscarClienteAtivoPorId(id) {
    const cliente = await prisma.cliente.findUnique({
        where: { id }
    });

    if (!cliente || !cliente.ativo) {
        const erro = new Error("Cliente não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    return cliente;
}

/**
 * Atualização cadastral de cliente
 */
export async function atualizarCliente(id, dados) {
    const clienteExistente = await prisma.cliente.findUnique({
        where: { id }
    });

    if (!clienteExistente || !clienteExistente.ativo) {
        const erro = new Error("Cliente não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    const { nome, cpf_cnpj, telefone, email, endereco, observacoes } = dados;

    return await prisma.cliente.update({
        where: { id },
        data: {
            nome,
            cpf_cnpj,
            telefone,
            email,
            endereco,
            observacoes
        }
    });
}

/**
 * Exclusão lógica (soft delete)
 */
export async function desativarCliente(id) {
    const clienteExistente = await prisma.cliente.findUnique({
        where: { id }
    });

    if (!clienteExistente || !clienteExistente.ativo) {
        const erro = new Error("Cliente não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.cliente.update({
        where: { id },
        data: { ativo: false }
    });
}
