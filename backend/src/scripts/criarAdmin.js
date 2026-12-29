import "dotenv/config";
import prisma from "../database.js";
import bcrypt from "bcrypt";

async function criarAdmin() {
    const nome = process.env.ADMIN_NOME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const senha = process.env.ADMIN_SENHA;

    if (!nome || !email || !senha) {
        console.error("Defina ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA para criar o usuário administrador.");
        process.exit(1);
    }

    if (senha.length < 8) {
        console.error("A senha do administrador deve ter pelo menos 8 caracteres.");
        process.exit(1);
    }

    const existente = await prisma.usuario.findUnique({ where: { email } });
    if (existente) {
        console.log(`Usuário ${email} já existe (id: ${existente.id}). Nenhuma alteração realizada.`);
        return;
    }

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);

    const usuario = await prisma.usuario.create({
        data: { nome, email, senha: senhaHash },
        select: { id: true, nome: true, email: true, createdAt: true }
    });

    console.log("Administrador criado com sucesso:", usuario);
}

criarAdmin()
    .catch((error) => {
        console.error("Erro ao criar administrador:", error);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
