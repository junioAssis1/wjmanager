import * as clienteService from "../services/clienteService.js";
import isEmail from "validator/lib/isEmail.js";
import { cpf, cnpj } from "cpf-cnpj-validator";

export async function criarCliente(req, res) {
    try {
        const {
            nome,
            cpf_cnpj,
            telefone,
            email,
            endereco,
            observacoes
        } = req.body;

        if (
            typeof nome !== "string" ||
            !nome.trim() ||
            typeof telefone !== "string" ||
            !telefone.trim()
        ) {
            return res.status(400).json({
                mensagem: "Nome e telefone são obrigatórios"
            });
        }

        if (email !== undefined && email !== null && (typeof email !== "string" || !isEmail(email))) {
            return res.status(400).json({
                mensagem: "Digite um email válido"
            });
        }

        if (
            cpf_cnpj &&
            !cpf.isValid(cpf_cnpj) &&
            !cnpj.isValid(cpf_cnpj)
        ) {
            return res.status(400).json({
                mensagem: "CPF ou CNPJ inválido"
            });
        }

        const cliente = await clienteService.cadastrarCliente({
            nome,
            cpf_cnpj,
            telefone,
            email,
            endereco,
            observacoes
        });

        return res.status(201).json(cliente);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao cadastrar cliente"
        });
    }
}

export async function listarClientes(req, res) {
    try {
        const clientes = req.query.ativo === "false"
            ? await clienteService.listarClientesInativos()
            : await clienteService.listarClientesAtivos();
        return res.status(200).json(clientes);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao buscar clientes"
        });
    }
}

export async function buscarCliente(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do cliente inválido"
            });
        }

        const cliente = await clienteService.buscarClienteAtivoPorId(id);
        return res.status(200).json(cliente);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao buscar cliente"
        });
    }
}

export async function atualizarCliente(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do cliente inválido"
            });
        }

        const {
            nome,
            cpf_cnpj,
            telefone,
            email,
            endereco,
            observacoes
        } = req.body;

        if (
            typeof nome !== "string" ||
            !nome.trim() ||
            typeof telefone !== "string" ||
            !telefone.trim()
        ) {
            return res.status(400).json({
                mensagem: "Nome e telefone são obrigatórios"
            });
        }

        if (
            email !== undefined &&
            email !== null &&
            (typeof email !== "string" || !isEmail(email))
        ) {
            return res.status(400).json({
                mensagem: "Digite um email válido"
            });
        }

        if (
            cpf_cnpj &&
            !cpf.isValid(cpf_cnpj) &&
            !cnpj.isValid(cpf_cnpj)
        ) {
            return res.status(400).json({
                mensagem: "CPF ou CNPJ inválido"
            });
        }

        const cliente = await clienteService.atualizarCliente(id, {
            nome,
            cpf_cnpj,
            telefone,
            email,
            endereco,
            observacoes
        });

        return res.status(200).json(cliente);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao atualizar cliente"
        });
    }
}

export async function deletarCliente(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do cliente inválido"
            });
        }

        await clienteService.desativarCliente(id);
        return res.status(200).json({
            mensagem: "Cliente desativado com sucesso"
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao desativar cliente"
        });
    }
}
