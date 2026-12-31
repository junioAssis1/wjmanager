import prisma from "../database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

/**
 * Criação de novo usuário com senha criptografada via BCrypt
 */
export async function cadastrarUsuario(dados) {
    const { nome, email, senha } = dados;

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);

    return await prisma.usuario.create({
        data: {
            nome,
            email,
            senha: senhaHash
        },
        select: {
            id: true,
            nome: true,
            email: true,
            createdAt: true
        }
    });
}

/**
 * Listagem de usuários (sem expor hash de senha)
 */
export async function listarUsuarios() {
    return await prisma.usuario.findMany({
        select: {
            id: true,
            nome: true,
            email: true,
            createdAt: true
        }
    });
}

/**
 * Busca de usuário por ID
 */
export async function buscarUsuarioPorId(id) {
    const usuario = await prisma.usuario.findUnique({
        where: { id },
        select: {
            id: true,
            nome: true,
            email: true,
            createdAt: true
        }
    });

    if (!usuario) {
        const erro = new Error("Usuário não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    return usuario;
}

/**
 * Atualização cadastral de usuário
 */
export async function atualizarUsuario(id, dados) {
    const { nome, email, senha } = dados;

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);

    return await prisma.usuario.update({
        where: { id },
        data: {
            nome,
            email,
            senha: senhaHash
        },
        select: {
            id: true,
            nome: true,
            email: true,
            createdAt: true
        }
    });
}

/**
 * Exclusão física de usuário
 */
export async function excluirUsuario(id) {
    return await prisma.usuario.delete({
        where: { id }
    });
}

/**
 * Autenticação e geração de JWT
 */
export async function autenticarUsuario(email, senha) {
    const usuario = await prisma.usuario.findUnique({
        where: { email },
        select: {
            id: true,
            nome: true,
            email: true,
            senha: true
        }
    });

    if (!usuario) {
        const erro = new Error("E-mail ou senha inválidos");
        erro.statusCode = 401;
        throw erro;
    }

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
    if (!senhaCorreta) {
        const erro = new Error("E-mail ou senha inválidos");
        erro.statusCode = 401;
        throw erro;
    }

    const token = jwt.sign(
        { id: usuario.id, nome: usuario.nome },
        process.env.JWT_SECRET,
        { expiresIn: "8h" }
    );

    return {
        usuario: {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email
        },
        token
    };
}
