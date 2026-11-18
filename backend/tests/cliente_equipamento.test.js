import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = "http://localhost:3000";
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEsIm5vbWUiOiJKb2FvIiwiaWF0IjoxNzk1MDA4MDEyLCJleHAiOjE3OTUwMzY4MTJ9.RR_EsBldxqa13vvkmUrcik2AIp2THcyBb3M54twVnNo";
const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
};

test("2. Clientes e Equipamentos — Integridade e Relacionamentos", async (t) => {
    let clienteId = null;
    let equipamentoId = null;
    const rand = Date.now();

    await t.test("deve cadastrar cliente com sucesso (201)", async () => {
        const res = await fetch(`${baseUrl}/clientes`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                nome: `Cliente Auto ${rand}`,
                telefone: "11988884444",
                email: `cli_${rand}@email.com`
            })
        });
        const data = await res.json();
        assert.equal(res.status, 201);
        assert.ok(data.id);
        clienteId = data.id;
    });

    await t.test("deve rejeitar cliente com CPF inválido (400)", async () => {
        const res = await fetch(`${baseUrl}/clientes`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                nome: "Cliente CPF Errado",
                telefone: "11999998888",
                cpf_cnpj: "00000000001"
            })
        });
        assert.equal(res.status, 400);
    });

    await t.test("deve cadastrar equipamento para o cliente ativo (201)", async () => {
        const res = await fetch(`${baseUrl}/equipamentos`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                clienteId,
                tipo: "Notebook",
                marca: "Lenovo",
                modelo: "ThinkPad T14",
                numeroSerie: `SN-${rand}`
            })
        });
        const data = await res.json();
        assert.equal(res.status, 201);
        assert.ok(data.id);
        equipamentoId = data.id;
    });

    await t.test("deve desativar cliente (soft delete) com sucesso (200)", async () => {
        const res = await fetch(`${baseUrl}/clientes/${clienteId}`, {
            method: "DELETE",
            headers
        });
        assert.equal(res.status, 200);
    });

    await t.test("deve retornar 404 ao consultar cliente desativado", async () => {
        const res = await fetch(`${baseUrl}/clientes/${clienteId}`, { headers });
        assert.equal(res.status, 404);
    });

    await t.test("deve bloquear cadastro de equipamento para cliente inativo (404)", async () => {
        const res = await fetch(`${baseUrl}/equipamentos`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                clienteId,
                tipo: "Impressora",
                marca: "HP",
                modelo: "LaserJet"
            })
        });
        assert.equal(res.status, 404);
    });

    await t.test("deve desativar equipamento (soft delete) com sucesso (200)", async () => {
        const res = await fetch(`${baseUrl}/equipamentos/${equipamentoId}`, {
            method: "DELETE",
            headers
        });
        assert.equal(res.status, 200);
    });

    await t.test("deve retornar 404 ao consultar equipamento desativado", async () => {
        const res = await fetch(`${baseUrl}/equipamentos/${equipamentoId}`, { headers });
        assert.equal(res.status, 404);
    });
});
