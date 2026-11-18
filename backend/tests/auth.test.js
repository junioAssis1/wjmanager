import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = "http://localhost:3000";

let tokenValido = "";
let usuarioId = null;
const rand = Date.now();
const email = `test_aut_${rand}@empresa.com`;

test("1. Autenticação — Cadastro e Login", async (t) => {
    await t.test("deve cadastrar um novo usuário com sucesso (201)", async () => {
        const res = await fetch(`${baseUrl}/usuarios`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome: "Usuario Teste Automatizado",
                email,
                senha: "senhaSegura123"
            })
        });
        const data = await res.json();
        assert.equal(res.status, 201);
        assert.ok(data.id);
        assert.equal(data.email, email);
        assert.equal(data.senha, undefined, "Senha nunca deve ser retornada");
        usuarioId = data.id;
    });

    await t.test("deve rejeitar cadastro com e-mail duplicado (409)", async () => {
        const res = await fetch(`${baseUrl}/usuarios`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome: "Usuario Repetido",
                email,
                senha: "outraSenha123"
            })
        });
        assert.equal(res.status, 409);
    });

    await t.test("deve rejeitar e-mail com formato inválido (400)", async () => {
        const res = await fetch(`${baseUrl}/usuarios`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome: "Formato Errado",
                email: "invalido-sem-arroba",
                senha: "123"
            })
        });
        assert.equal(res.status, 400);
    });

    await t.test("deve autenticar usuário com credenciais corretas e retornar JWT (200)", async () => {
        const res = await fetch(`${baseUrl}/usuarios/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email,
                senha: "senhaSegura123"
            })
        });
        const data = await res.json();
        assert.equal(res.status, 200);
        assert.ok(data.token);
        tokenValido = data.token;
    });

    await t.test("deve rejeitar login com senha incorreta (401)", async () => {
        const res = await fetch(`${baseUrl}/usuarios/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email,
                senha: "senhaIncorretaErrada"
            })
        });
        assert.equal(res.status, 401);
    });

    await t.test("deve rejeitar acesso a rota protegida sem token (401)", async () => {
        const res = await fetch(`${baseUrl}/usuarios`);
        assert.equal(res.status, 401);
    });
});
