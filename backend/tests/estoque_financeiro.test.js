import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = "http://localhost:3000";
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEsIm5vbWUiOiJKb2FvIiwiaWF0IjoxNzk1MDA4MDEyLCJleHAiOjE3OTUwMzY4MTJ9.RR_EsBldxqa13vvkmUrcik2AIp2THcyBb3M54twVnNo";
const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
};

test("4. Estoque e Financeiro — Transações e Precisão Decimal", async (t) => {
    let pecaId = null;
    let osId = null;
    const rand = Date.now();

    // Setup: criar peça com estoque controlado
    await t.test("deve cadastrar peça para testes de estoque (201)", async () => {
        const res = await fetch(`${baseUrl}/pecas`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                codigo: `EST_${rand}`,
                nome: "Bateria de Lítio",
                precoCusto: 50.0,
                precoVenda: 100.0,
                quantidade: 5,
                estoqueMinimo: 1
            })
        });
        const data = await res.json();
        assert.equal(res.status, 201);
        pecaId = data.id;
    });

    // Setup: criar OS ativa para vincular peça e pagamentos
    await t.test("deve criar OS para testes de utilização e pagamentos (201)", async () => {
        const num = Math.floor(Math.random() * 800000) + 100000;
        const res = await fetch(`${baseUrl}/ordens-servico`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                numero: num,
                clienteId: 28,
                equipamentoId: 1,
                problema: "Troca de bateria"
            })
        });
        const data = await res.json();
        assert.equal(res.status, 201);
        osId = data.id;
    });

    await t.test("deve utilizar 2 unidades da peça na OS com sucesso (201)", async () => {
        const res = await fetch(`${baseUrl}/pecas/utilizar-os`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                ordemServicoId: osId,
                pecaId,
                quantidade: 2
            })
        });
        const data = await res.json();
        assert.equal(res.status, 201);
        assert.equal(Number(data.ordemServico.valorPecas), 200.0);
    });

    await t.test("deve bloquear tentativa de utilizar quantidade superior ao estoque (400)", async () => {
        // Restam 3 em estoque. Tentativa de retirar 4:
        const res = await fetch(`${baseUrl}/pecas/utilizar-os`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                ordemServicoId: osId,
                pecaId,
                quantidade: 4
            })
        });
        assert.equal(res.status, 400);
    });

    await t.test("deve registrar pagamento parcial PAGO (201)", async () => {
        const res = await fetch(`${baseUrl}/pagamentos`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                ordemServicoId: osId,
                valor: 120.0,
                metodo: "CARTAO",
                status: "PAGO",
                dataPagamento: new Date().toISOString()
            })
        });
        assert.equal(res.status, 201);
    });

    await t.test("deve bloquear pagamento excedente acima do valor total da OS (400)", async () => {
        // Valor total da OS é 200, já pago 120. Tentar pagar mais 100 ultrapassa:
        const res = await fetch(`${baseUrl}/pagamentos`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                ordemServicoId: osId,
                valor: 100.0,
                metodo: "PIX",
                status: "PAGO"
            })
        });
        assert.equal(res.status, 400);
    });

    await t.test("deve consultar saldo restante da OS corretamente", async () => {
        const res = await fetch(`${baseUrl}/pagamentos/${osId}`, { headers });
        const data = await res.json();
        assert.equal(res.status, 200);
        assert.equal(Number(data.totalPago), 120.0);
        assert.equal(Number(data.saldoRestante), 80.0);
    });
});
