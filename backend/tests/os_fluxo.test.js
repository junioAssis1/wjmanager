import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = "http://localhost:3000";
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEsIm5vbWUiOiJKb2FvIiwiaWF0IjoxNzk1MDA4MDEyLCJleHAiOjE3OTUwMzY4MTJ9.RR_EsBldxqa13vvkmUrcik2AIp2THcyBb3M54twVnNo";
const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
};

test("3. Ordens de Serviço — Ciclo de Vida e Regras de Negócio", async (t) => {
    let osId = null;
    const num = Math.floor(Math.random() * 800000) + 100000;

    await t.test("deve abrir nova OS com status ABERTA (201)", async () => {
        const res = await fetch(`${baseUrl}/ordens-servico`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                numero: num,
                clienteId: 28,
                equipamentoId: 1,
                problema: "Aparelho não liga"
            })
        });
        const data = await res.json();
        assert.equal(res.status, 201);
        assert.equal(data.status, "ABERTA");
        osId = data.id;
    });

    await t.test("deve registrar diagnóstico (200)", async () => {
        const res = await fetch(`${baseUrl}/ordens-servico/${osId}/diagnostico`, {
            method: "PATCH",
            headers,
            body: JSON.stringify({ diagnostico: "Curto na placa principal" })
        });
        const data = await res.json();
        assert.equal(res.status, 200);
        assert.equal(data.diagnostico, "Curto na placa principal");
    });

    await t.test("deve transicionar status ABERTA -> EM_ANALISE (200)", async () => {
        const res = await fetch(`${baseUrl}/ordens-servico/${osId}/status`, {
            method: "PATCH",
            headers,
            body: JSON.stringify({ status: "EM_ANALISE" })
        });
        const data = await res.json();
        assert.equal(res.status, 200);
        assert.equal(data.status, "EM_ANALISE");
    });

    await t.test("deve rejeitar transição inválida EM_ANALISE -> CONCLUIDA (400)", async () => {
        const res = await fetch(`${baseUrl}/ordens-servico/${osId}/status`, {
            method: "PATCH",
            headers,
            body: JSON.stringify({ status: "CONCLUIDA" })
        });
        assert.equal(res.status, 400);
    });

    await t.test("deve registrar valor de mão de obra (200)", async () => {
        const res = await fetch(`${baseUrl}/ordens-servico/${osId}/valor`, {
            method: "PATCH",
            headers,
            body: JSON.stringify({ valorMaoObra: 180.0 })
        });
        const data = await res.json();
        assert.equal(res.status, 200);
        assert.equal(Number(data.valorMaoObra), 180.0);
    });

    await t.test("deve cancelar OS e impedir novas alterações financeiras (200/400)", async () => {
        const resCanc = await fetch(`${baseUrl}/ordens-servico/${osId}/cancelar`, {
            method: "PATCH",
            headers
        });
        assert.equal(resCanc.status, 200);

        // Tentativa de alterar valor em OS cancelada deve falhar
        const resVal = await fetch(`${baseUrl}/ordens-servico/${osId}/valor`, {
            method: "PATCH",
            headers,
            body: JSON.stringify({ valorMaoObra: 250.0 })
        });
        assert.equal(resVal.status, 400);
    });

    await t.test("deve consultar histórico com registros de transição", async () => {
        const res = await fetch(`${baseUrl}/ordens-servico/${osId}/historico`, { headers });
        const data = await res.json();
        assert.equal(res.status, 200);
        assert.ok(data.length >= 2, "Deve conter histórico de EM_ANALISE e CANCELADA");
    });
});
