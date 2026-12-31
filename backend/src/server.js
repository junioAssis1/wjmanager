import "dotenv/config";
import express from "express";
import helmet from "helmet";
import prisma from "./database.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import equipamentoRoutes from "./routes/equipamentoRoutes.js";
import clienteRoutes from "./routes/clienteRoutes.js";
import ordemServicoRoutes from "./routes/ordemServicoRoutes.js";
import pecaRoutes from "./routes/pecaRoutes.js";
import pagamentoRoutes from "./routes/pagamentoRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import caixaRoutes from "./routes/caixaRoutes.js";

if (!process.env.JWT_SECRET) {
    console.error("ERRO FATAL: Variável de ambiente JWT_SECRET não está definida.");
    process.exit(1);
}

if (process.env.NODE_ENV === "production" && process.env.JWT_SECRET.length < 32) {
    console.error("ERRO FATAL: JWT_SECRET deve ter pelo menos 32 caracteres em produção.");
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === "production";

// Necessário atrás de proxy reverso (Render, Railway, Vercel) para rate-limit por IP real
app.set("trust proxy", 1);

// Cabeçalhos de segurança HTTP
app.use(helmet());

// Configuração estrita de CORS
const allowedOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

if (!isProd) {
    allowedOrigins.push("http://localhost:5173", "http://127.0.0.1:5173");
}

app.use((req, res, next) => {
    const origin = req.headers.origin;

    if (origin) {
        const normalizedOrigin = origin.replace(/\/+$/, "");
        if (allowedOrigins.includes(normalizedOrigin)) {
            res.header("Access-Control-Allow-Origin", origin);
            res.header("Vary", "Origin");
            res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
            res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
        } else if (isProd) {
            if (req.method === "OPTIONS") {
                return res.status(403).json({ mensagem: "Origem não autorizada pelo CORS" });
            }
            return res.status(403).json({ mensagem: "Origem não autorizada pelo CORS" });
        }
    }

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

app.use(express.json({ limit: "1mb" }));

app.use("/usuarios", usuarioRoutes);
app.use("/equipamentos", equipamentoRoutes);
app.use("/clientes", clienteRoutes);
app.use("/ordens-servico", ordemServicoRoutes);
app.use("/pecas", pecaRoutes);
app.use("/pagamentos", pagamentoRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/caixa", caixaRoutes);

let ultimaAquecidaDb = 0;

app.get("/health", async (req, res) => {
    if (req.query.warm === "1") {
        const agora = Date.now();
        // Limita a uma consulta de aquecimento a cada 30s para proteger o Neon
        if (agora - ultimaAquecidaDb > 30_000) {
            ultimaAquecidaDb = agora;
            try {
                await prisma.$queryRaw`SELECT 1`;
                return res.status(200).json({ status: "ok", db: "warm" });
            } catch {
                return res.status(200).json({ status: "ok", db: "warming" });
            }
        }
        return res.status(200).json({ status: "ok", db: "cached" });
    }
    res.status(200).json({ status: "ok" });
});

app.get("/", (req, res) => {
    res.json({
        mensagem: "WJ Manager API funcionando!"
    });
});

// Tratamento de JSON inválido e erros inesperados sem vazar stack trace
app.use((err, req, res, next) => {
    if (err?.type === "entity.parse.failed") {
        return res.status(400).json({ mensagem: "JSON inválido na requisição" });
    }
    if (err?.type === "entity.too.large") {
        return res.status(413).json({ mensagem: "Corpo da requisição excede o limite permitido" });
    }
    console.error(err);
    return res.status(500).json({ mensagem: "Erro interno do servidor" });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
