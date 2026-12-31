import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcrypt";

async function perguntar(rl, texto) {
    const resposta = await rl.question(texto);
    return resposta.trim();
}

async function criarAdmin() {
    let databaseUrl = process.env.DATABASE_URL?.trim();
    let nome = process.env.ADMIN_NOME?.trim();
    let email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    let senha = process.env.ADMIN_SENHA;

    const precisaPerguntar = !databaseUrl || !nome || !email || !senha;
    const rl = precisaPerguntar ? readline.createInterface({ input, output }) : null;

    try {
        if (rl) {
            console.log("\n=== Criar Administrador — WJ Manager ===\n");
            if (!databaseUrl) {
                databaseUrl = await perguntar(rl, "Cole a URL direta do Neon (DATABASE_URL): ");
            }
            if (!nome) {
                nome = await perguntar(rl, "Nome do administrador: ");
            }
            if (!email) {
                email = (await perguntar(rl, "E-mail do administrador: ")).toLowerCase();
            }
            if (!senha) {
                senha = await perguntar(rl, "Senha (mínimo 8 caracteres): ");
            }
        }
    } finally {
        rl?.close();
    }

    if (!databaseUrl || !nome || !email || !senha) {
        console.error("Todos os campos são obrigatórios.");
        process.exit(1);
    }

    // Remove aspas caso tenham sido coladas junto com a URL
    databaseUrl = databaseUrl.replace(/^['"]|['"]$/g, "");

    let parsedUrl;
    try {
        parsedUrl = new URL(databaseUrl);
    } catch {
        console.error("DATABASE_URL inválida. Copie a URL completa começando com postgresql://");
        process.exit(1);
    }

    if (!parsedUrl.protocol.startsWith("postgres")) {
        console.error("DATABASE_URL deve começar com postgresql:// ou postgres://");
        process.exit(1);
    }

    if (senha.length < 8) {
        console.error("A senha do administrador deve ter pelo menos 8 caracteres.");
        process.exit(1);
    }

    // Define a URL antes de importar o Prisma/database.js
    process.env.DATABASE_URL = databaseUrl;
    console.log(`\nConectando em: ${parsedUrl.hostname} ...`);

    const { default: prisma } = await import("../database.js");

    try {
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

        console.log("\nAdministrador criado com sucesso:", usuario);
        console.log("Agora já pode acessar https://wjmanager.vercel.app e fazer login!\n");
    } finally {
        await prisma.$disconnect();
    }
}

criarAdmin().catch((error) => {
    console.error("Erro ao criar administrador:", error.message || error);
    process.exit(1);
});
