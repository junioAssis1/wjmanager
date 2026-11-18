import * as usuarioService from "../services/usuarioService.js";
import isEmail from "validator/lib/isEmail.js";

export async function criarUsuario(req, res) {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({ mensagem: "Digite um usuário válido" });
        }

        if (!isEmail(email)) {
            return res.status(400).json({ mensagem: "Digite um email válido" });
        }

        const usuario = await usuarioService.cadastrarUsuario({ nome, email, senha });
        return res.status(201).json(usuario);
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({ mensagem: "E-mail já cadastrado no sistema" });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao criar usuário" });
    }
}

export async function listarUsuarios(req, res) {
    try {
        const usuarios = await usuarioService.listarUsuarios();
        return res.status(200).json(usuarios);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao buscar usuários" });
    }
}

export async function buscarUsuario(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID do usuário inválido" });
        }

        const usuario = await usuarioService.buscarUsuarioPorId(id);
        return res.status(200).json(usuario);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao buscar usuário" });
    }
}

export async function atualizarUsuario(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID do usuário inválido" });
        }

        const { nome, email, senha } = req.body;
        if (!nome || !email || !senha) {
            return res.status(400).json({ mensagem: "Digite dados válidos" });
        }

        if (!isEmail(email)) {
            return res.status(400).json({ mensagem: "Digite um email válido" });
        }

        const usuario = await usuarioService.atualizarUsuario(id, { nome, email, senha });
        return res.status(200).json(usuario);
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({ mensagem: "E-mail já cadastrado no sistema" });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao atualizar usuário" });
    }
}

export async function deletarUsuario(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID do usuário inválido" });
        }

        await usuarioService.excluirUsuario(id);
        return res.status(200).json({ mensagem: "Usuário deletado com sucesso" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao deletar usuário" });
    }
}

export async function login(req, res) {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({ mensagem: "E-mail e senha são obrigatórios" });
        }

        const authResult = await usuarioService.autenticarUsuario(email, senha);
        return res.status(200).json({
            mensagem: "Login realizado com sucesso",
            token: authResult.token
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro interno ao realizar login" });
    }
}
