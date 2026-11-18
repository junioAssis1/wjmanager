import express from "express";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import equipamentoRoutes from "./routes/equipamentoRoutes.js";
import clienteRoutes from "./routes/clienteRoutes.js";
import ordemServicoRoutes from "./routes/ordemServicoRoutes.js";
import pecaRoutes from "./routes/pecaRoutes.js";
import pagamentoRoutes from "./routes/pagamentoRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json());

app.use("/usuarios", usuarioRoutes);
app.use("/equipamentos", equipamentoRoutes);
app.use("/clientes", clienteRoutes);
app.use("/ordens-servico", ordemServicoRoutes);
app.use("/pecas", pecaRoutes);
app.use("/pagamentos", pagamentoRoutes);
app.use("/dashboard", dashboardRoutes);


app.get("/", (req, res) => {
    res.json({
        mensagem: "WJ Manager API funcionando!"
    });
});
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});


