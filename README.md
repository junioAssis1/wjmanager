# 🔧 WJ Manager — Fullstack SaaS de Gestão de Assistência Técnica

Sistema completo para gestão operacional e financeira de assistências técnicas, oficinas e centros de reparo, composto por **Backend API RESTful** e **Frontend Web SPA Moderno**.

---

## 🏗️ Arquitetura do Projeto

O projeto é estruturado em monorepo com separação estrita de responsabilidades:

```
wjmanager/
├── backend/               # API REST em Node.js, Express, Prisma e PostgreSQL
│   ├── src/
│   │   ├── routes/        # Mapeamento de rotas e proteção JWT
│   │   ├── controllers/   # Validação de entradas HTTP
│   │   ├── services/      # Lógica de negócio, transações e concorrência
│   │   ├── middlewares/   # Autenticação e CORS
│   │   └── database.js    # Conexão PostgreSQL via driver adapter
│   ├── prisma/            # Modelos relacionais e migrations
│   └── tests/             # Bateria de testes automatizados (32 testes nativos)
│
├── frontend/              # SPA em React 18, Vite, Tailwind CSS e Lucide Icons
│   ├── src/
│   │   ├── pages/         # Telas (Dashboard, Clientes, Equipamentos, OS, Estoque, Financeiro, Login)
│   │   ├── components/    # Componentes reutilizáveis (Sidebar, Navbar, Modal)
│   │   ├── services/      # Cliente HTTP e integração com a API
│   │   └── context/       # Gerenciamento de estado de autenticação (JWT)
│   ├── index.html
│   └── vite.config.js
│
├── .gitignore             # Ignora credenciais, .env, builds e node_modules
└── README.md
```

---

## 💻 Módulos do Sistema

1. **Autenticação & Controle de Acesso**:
   - Login seguro com hash BCrypt e emissão de tokens JWT (validade de 8 horas).
   - Sessão persistida e expiração controlada com redirecionamento automático.

2. **Dashboard Operacional & Gerencial**:
   - KPIs em tempo real: Clientes Ativos, Ordens Abertas, Em Manutenção, Concluídas e Faturamento Total.
   - Distribuição de Ordens de Serviço por status.

3. **Gestão de Clientes**:
   - Cadastro com validação de CPF/CNPJ e formatação de telefones.
   - Busca instantânea e exclusão lógica (*soft delete*) preservando histórico.

4. **Gestão de Equipamentos**:
   - Vínculo direto ao cliente proprietário.
   - Tipo, marca, modelo, número de série e histórico de avarias.

5. **Ordens de Serviço (Coração do Sistema)**:
   - Máquina de estados finita com transições estritas:
     `ABERTA` → `EM_ANALISE` → `AGUARDANDO_APROVACAO` → `APROVADA` → `EM_MANUTENCAO` → `CONCLUIDA` → `ENTREGUE` (ou `CANCELADA`).
   - Apontamento de diagnóstico técnico e descrição do serviço executado.
   - Baixa e associação de peças de reposição diretamente do estoque.
   - Linha do tempo de histórico de auditoria imutável (`HistoricoOS`).

6. **Estoque de Peças com Proteção de Concorrência**:
   - Controle de quantidade e alertas visuais de estoque mínimo.
   - Movimentações manuais de entrada e saída.
   - **Lock otimista / atualização condicional no PostgreSQL**: impede que duas requisições simultâneas causem *race condition* ou deixem o estoque negativo.

7. **Financeiro e Pagamentos**:
   - Registro de pagamentos parciais e integrais (PIX, Cartão, Dinheiro, Outro).
   - Cálculos em precisão monetária `Decimal` do Prisma.
   - Bloqueio inteligente impedindo pagamentos superiores ao saldo devedor da OS.
   - Apuração de faturamento geral consolidado.

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos
- Node.js 18+ (recomendado Node 20+)
- PostgreSQL rodando localmente ou via Docker

### 1. Clonar o Repositório
```bash
git clone https://github.com/seu-usuario/wjmanager.git
cd wjmanager
```

### 2. Configurar e Iniciar o Backend
```bash
cd backend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com sua URL de conexão PostgreSQL e segredo JWT

# Executar migrações do banco de dados
npx prisma migrate deploy

# Iniciar o servidor em desenvolvimento
npm run dev
```
O backend estará rodando em `http://localhost:3000`.

### 3. Iniciar o Frontend
Em outro terminal:
```bash
cd frontend

# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento
npm run dev
```
O frontend estará acessível em `http://localhost:5173`.

---

## 🧪 Bateria de Testes Automatizados

O backend possui uma suíte completa de **32 testes automatizados** utilizando o *Node.js Native Test Runner*:

```bash
cd backend
npm test
```

---

## 📄 Licença
Distribuído sob a licença ISC. Desenvolvido para gestão profissional de assistência técnica.
