# 🔧 WJ Manager — Backend API

Backend para SaaS de Gestão de Assistência Técnica, desenvolvido em **Node.js**, **Express**, **Prisma ORM** e **PostgreSQL**.

O sistema gerencia todo o ciclo operacional de uma assistência técnica: autenticação, controle de clientes, equipamentos, abertura e fluxo de ordens de serviço (com máquina de estados finita e histórico imutável), estoque de peças com proteção de concorrência e transações financeiras com precisão decimal.

---

## 🏛️ Arquitetura

O projeto adota uma arquitetura limpa em camadas (3-Tier Layered Architecture):

```
HTTP Request
     ↓
[ Middlewares ]  → (Autenticação JWT & validações globais)
     ↓
  [ Routes ]     → (Mapeamento de rotas e verbos HTTP)
     ↓
[ Controllers ]  → (Validação de entrada HTTP, status codes e payloads)
     ↓
  [ Services ]   → (Regras de negócio, cálculos, transações atômicas e concorrência)
     ↓
   [ Prisma ]    → (Queries fortemente tipadas e migrations)
     ↓
 [ PostgreSQL ]  → (Persistência e integridade relacional)
```

### Estrutura de Diretórios

```
backend/
├── prisma/
│   ├── schema.prisma          # Modelagem relacional e enums
│   └── migrations/            # Histórico de migrações do banco
├── src/
│   ├── controllers/           # Camada de controle HTTP
│   │   ├── clienteController.js
│   │   ├── dashboardController.js
│   │   ├── equipamentoController.js
│   │   ├── ordemServicoController.js
│   │   ├── pagamentoController.js
│   │   ├── pecaController.js
│   │   └── usuarioController.js
│   ├── services/              # Camada de regras de negócio
│   │   ├── clienteService.js
│   │   ├── dashboardService.js
│   │   ├── equipamentoService.js
│   │   ├── ordemServicoService.js
│   │   ├── pagamentoService.js
│   │   ├── pecaService.js
│   │   └── usuarioService.js
│   ├── routes/                # Definição e roteamento de endpoints
│   ├── middlewares/           # authMiddleware (JWT)
│   ├── database.js            # Conexão com PostgreSQL via driver adapter
│   └── server.js              # Ponto de entrada da aplicação
├── tests/                     # Bateria de testes automatizados nativos
│   ├── auth.test.js
│   ├── cliente_equipamento.test.js
│   ├── estoque_financeiro.test.js
│   └── os_fluxo.test.js
├── .env.example               # Modelo de variáveis de ambiente
└── package.json
```

---

## ⚙️ Tecnologias Utilizadas

- **Runtime**: Node.js (ES Modules)
- **Framework Web**: Express 5.2
- **ORM**: Prisma 7.9 (com `@prisma/adapter-pg`)
- **Banco de Dados**: PostgreSQL
- **Segurança**: JSON Web Token (JWT) + BCrypt para hash de senhas
- **Validações de Domínio**: `cpf-cnpj-validator`, `validator`
- **Testes**: Node.js Native Test Runner (`node --test`)

---

## 🔒 Regras de Negócio e Mecanismos Críticos

### 1. Ciclo de Vida da Ordem de Serviço (Máquina de Estados)
As ordens de serviço seguem transições estritas. Transições inválidas (ex: pular direto de `EM_ANALISE` para `CONCLUIDA`) são rejeitadas com `400 Bad Request`.

```
ABERTA → EM_ANALISE → AGUARDANDO_APROVACAO → APROVADA → EM_MANUTENCAO → CONCLUIDA → ENTREGUE
   ↳ (Pode ser CANCELADA a partir de qualquer estado anterior a ENTREGUE)
```

Cada mudança de status é executada em **transação atômica** (`$transaction`), gravando simultaneamente a alteração da OS e o registro no histórico (`HistoricoOS`).

### 2. Proteção de Concorrência no Estoque
Na utilização de peças em uma OS, a baixa de estoque utiliza **atualização condicional atômica** no banco:
```javascript
await tx.peca.updateMany({
    where: {
        id: pecaId,
        quantidade: { gte: quantidade } // Garante que o estoque não fique negativo
    },
    data: {
        quantidade: { decrement: quantidade }
    }
});
```
Mesmo com requisições disparadas simultaneamente no mesmo milissegundo, o PostgreSQL bloqueia a concorrência e impede que o saldo fique negativo.

### 3. Integridade Financeira
- Pagamentos utilizam o tipo `Decimal` do Prisma para evitar imprecisões de ponto flutuante.
- É impossível registrar pagamentos que ultrapassem o valor total da Ordem de Serviço.
- OS canceladas ou entregues não aceitam novos pagamentos nem alterações de valores.

### 4. Exclusão Lógica (Soft Delete)
Clientes e Equipamentos utilizam o campo `ativo: Boolean`. A desativação preserva o histórico de ordens de serviço anteriores e impede novas OSs para cadastros inativos.

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js 18+ (recomendado Node 20 ou superior)
- PostgreSQL rodando localmente ou via container Docker

### 1. Clonar o repositório
```bash
git clone https://github.com/seu-usuario/wjmanager.git
cd wjmanager/backend
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar variáveis de ambiente
Crie um arquivo `.env` baseado no `.env.example`:
```bash
cp .env.example .env
```
Edite o `.env` com a URL do seu PostgreSQL e a sua chave secreta JWT:
```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/wj_manager"
JWT_SECRET="seu_segredo_jwt_super_seguro_aqui"
PORT=3000
```

### 4. Executar as migrações do banco
```bash
npx prisma migrate deploy
```

### 5. Iniciar o servidor
```bash
# Modo desenvolvimento (com auto-reload)
npm run dev

# Modo produção
npm start
```
O servidor estará acessível em `http://localhost:3000`.

---

## 🧪 Executando os Testes Automatizados

O projeto utiliza a suíte nativa de testes do Node.js:

```bash
npm test
```

Os testes cobrem:
- **Autenticação**: Registro, senhas com bcrypt, geração/validação de JWT, rejeição de credenciais inválidas.
- **Clientes e Equipamentos**: Validação de CPF/CNPJ, soft delete, bloqueios de vínculo inativo.
- **Ordens de Serviço**: Máquina de estados, diagnósticos, cancelamento e histórico imutável.
- **Estoque e Financeiro**: Utilização atômica de peças, detecção de estoque insuficiente, limites de pagamento e cálculo de faturamento.

---

## 📄 Licença

Este projeto está sob a licença ISC.
