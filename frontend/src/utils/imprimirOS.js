function escapeHtml(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function formatarDataHora(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('pt-BR');
}

function formatarData(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('pt-BR');
}

const STATUS_LABEL = {
  ABERTA: 'Aberta',
  EM_ANALISE: 'Em Análise',
  AGUARDANDO_APROVACAO: 'Aguardando Aprovação',
  APROVADA: 'Aprovada',
  EM_MANUTENCAO: 'Em Manutenção',
  CONCLUIDA: 'Concluída',
  ENTREGUE: 'Entregue',
  CANCELADA: 'Cancelada',
};

export function imprimirComprovanteOS(dados) {
  const janela = window.open('', '_blank', 'width=900,height=700');
  if (!janela) {
    alert('O navegador bloqueou a janela de impressão. Permita pop-ups para este site e tente novamente.');
    return;
  }

  const logoUrl = `${window.location.origin}/wj-logo.png`;
  const cliente = dados.cliente || {};
  const equipamento = dados.equipamento || {};
  const pecas = Array.isArray(dados.pecas) ? dados.pecas : [];
  const pagamentos = Array.isArray(dados.pagamentos) ? dados.pagamentos : [];
  const statusTexto = STATUS_LABEL[dados.status] || dados.status;

  const linhasPecas = pecas.length
    ? pecas
        .map((item) => {
          const subtotal = Number(item.quantidade) * Number(item.valorUnitario);
          return `
            <tr>
              <td>${escapeHtml(item.peca?.codigo || '—')}</td>
              <td>${escapeHtml(item.peca?.nome || 'Peça')}</td>
              <td class="num">${escapeHtml(item.quantidade)}</td>
              <td class="num">${formatarMoeda(item.valorUnitario)}</td>
              <td class="num"><strong>${formatarMoeda(subtotal)}</strong></td>
            </tr>
          `;
        })
        .join('')
    : `<tr><td colspan="5" class="vazio">Nenhuma peça utilizada nesta ordem de serviço.</td></tr>`;

  const linhasPagamentos = pagamentos.length
    ? pagamentos
        .map(
          (p) => `
            <tr>
              <td>#${escapeHtml(p.id)}</td>
              <td>${escapeHtml(p.metodo)}</td>
              <td>${escapeHtml(p.status)}</td>
              <td>${formatarData(p.dataPagamento || p.createdAt)}</td>
              <td class="num"><strong>${formatarMoeda(p.valor)}</strong></td>
            </tr>
          `
        )
        .join('')
    : `<tr><td colspan="5" class="vazio">Nenhum pagamento registrado até o momento.</td></tr>`;

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Comprovante OS #${escapeHtml(dados.numero)} — WJ Assistência Técnica</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #18181b;
      background: #f4f4f5;
      padding: 20px;
      font-size: 12.5px;
      line-height: 1.45;
    }
    .toolbar {
      max-width: 800px;
      margin: 0 auto 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      background: #0a0a0c;
      color: #fff;
      padding: 10px 16px;
      border-radius: 10px;
    }
    .toolbar button {
      background: linear-gradient(90deg, #ea580c, #f97316);
      color: #fff;
      border: 0;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 700;
      cursor: pointer;
      font-size: 13px;
    }
    .toolbar button.sec {
      background: #27272a;
      color: #e4e4e7;
    }
    .sheet {
      max-width: 800px;
      margin: 0 auto;
      background: #fff;
      padding: 28px;
      border-radius: 12px;
      border: 1px solid #e4e4e7;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3px solid #f97316;
      padding-bottom: 14px;
      margin-bottom: 18px;
      gap: 16px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand img {
      width: 96px;
      height: auto;
      object-fit: contain;
    }
    .brand h1 { font-size: 18px; font-weight: 800; color: #0a0a0c; }
    .brand p { font-size: 11px; color: #ea580c; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
    .os-box {
      text-align: right;
      background: #fff7ed;
      border: 1px solid #fed7aa;
      padding: 10px 14px;
      border-radius: 8px;
      min-width: 190px;
    }
    .os-box .num-os { font-size: 20px; font-weight: 800; color: #ea580c; }
    .os-box .meta { font-size: 11px; color: #52525b; margin-top: 2px; }
    .os-box .badge {
      display: inline-block;
      margin-top: 5px;
      padding: 2px 9px;
      border-radius: 99px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      background: #18181b;
      color: #fff;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-bottom: 14px;
    }
    .card {
      border: 1px solid #e4e4e7;
      border-radius: 8px;
      padding: 12px 14px;
    }
    .card h2 {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #ea580c;
      margin-bottom: 6px;
      border-bottom: 1px solid #f4f4f5;
      padding-bottom: 4px;
    }
    .field { margin-bottom: 3px; }
    .field strong { color: #3f3f46; }
    .section { margin-bottom: 14px; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-top: 4px;
    }
    th, td {
      border-bottom: 1px solid #e4e4e7;
      padding: 6px 8px;
      text-align: left;
    }
    th {
      background: #fafafa;
      font-size: 10.5px;
      text-transform: uppercase;
      color: #52525b;
      font-weight: 700;
    }
    .num { text-align: right; white-space: nowrap; }
    .vazio { text-align: center; color: #71717a; padding: 10px; font-style: italic; }
    .totais {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      margin-top: 12px;
    }
    .total-item {
      border: 1px solid #e4e4e7;
      border-radius: 8px;
      padding: 8px 10px;
      text-align: right;
    }
    .total-item span { display: block; font-size: 10px; color: #71717a; text-transform: uppercase; font-weight: 700; }
    .total-item strong { font-size: 13.5px; color: #18181b; }
    .total-item.destaque { background: #fff7ed; border-color: #fdba74; }
    .total-item.destaque strong { color: #c2410c; }
    .total-item.pago strong { color: #047857; }
    .termos {
      margin-top: 14px;
      padding: 10px 12px;
      background: #fafafa;
      border: 1px solid #e4e4e7;
      border-radius: 8px;
      font-size: 10.5px;
      color: #52525b;
    }
    .assinaturas {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 36px;
      margin-top: 34px;
      padding-top: 8px;
    }
    .assinatura {
      border-top: 1px solid #3f3f46;
      text-align: center;
      padding-top: 5px;
      font-size: 11px;
      color: #3f3f46;
    }
    .rodape {
      margin-top: 16px;
      text-align: center;
      font-size: 10px;
      color: #71717a;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { border: 0; border-radius: 0; padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>Comprovante da Ordem de Serviço #${escapeHtml(dados.numero)} — Use "Salvar como PDF" para enviar ao cliente</span>
    <div style="display:flex;gap:8px;">
      <button class="sec" onclick="window.close()">Fechar</button>
      <button onclick="window.print()">Imprimir / Salvar PDF</button>
    </div>
  </div>

  <div class="sheet">
    <div class="header">
      <div class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="WJ Assistência Técnica" />
        <div>
          <h1>WJ Assistência Técnica</h1>
          <p>Manutenção • Reparos • Soluções</p>
        </div>
      </div>
      <div class="os-box">
        <div class="num-os">OS #${escapeHtml(dados.numero)}</div>
        <div class="meta">Entrada: ${formatarDataHora(dados.createdAt)}</div>
        <div class="meta">Emissão: ${formatarDataHora(new Date())}</div>
        <span class="badge">${escapeHtml(statusTexto)}</span>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h2>Dados do Cliente</h2>
        <div class="field"><strong>Nome:</strong> ${escapeHtml(cliente.nome || '—')}</div>
        <div class="field"><strong>Telefone:</strong> ${escapeHtml(cliente.telefone || '—')}</div>
        <div class="field"><strong>CPF/CNPJ:</strong> ${escapeHtml(cliente.cpf_cnpj || '—')}</div>
        <div class="field"><strong>E-mail:</strong> ${escapeHtml(cliente.email || '—')}</div>
        <div class="field"><strong>Endereço:</strong> ${escapeHtml(cliente.endereco || '—')}</div>
      </div>
      <div class="card">
        <h2>Dados do Equipamento</h2>
        <div class="field"><strong>Tipo:</strong> ${escapeHtml(equipamento.tipo || '—')}</div>
        <div class="field"><strong>Marca:</strong> ${escapeHtml(equipamento.marca || '—')}</div>
        <div class="field"><strong>Modelo:</strong> ${escapeHtml(equipamento.modelo || '—')}</div>
        <div class="field"><strong>Nº de Série:</strong> ${escapeHtml(equipamento.numeroSerie || '—')}</div>
        <div class="field"><strong>Observações:</strong> ${escapeHtml(equipamento.descricao || '—')}</div>
      </div>
    </div>

    <div class="card section">
      <h2>Relato Técnico</h2>
      <div class="field"><strong>Problema relatado:</strong> ${escapeHtml(dados.problema || '—')}</div>
      <div class="field"><strong>Diagnóstico técnico:</strong> ${escapeHtml(dados.diagnostico || 'Aguardando diagnóstico')}</div>
      <div class="field"><strong>Serviço executado:</strong> ${escapeHtml(dados.servico || '—')}</div>
    </div>

    <div class="card section">
      <h2>Peças Utilizadas</h2>
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Descrição</th>
            <th class="num">Qtd.</th>
            <th class="num">Valor Unit.</th>
            <th class="num">Subtotal</th>
          </tr>
        </thead>
        <tbody>${linhasPecas}</tbody>
      </table>
    </div>

    <div class="card section">
      <h2>Pagamentos Registrados</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Método</th>
            <th>Status</th>
            <th>Data</th>
            <th class="num">Valor</th>
          </tr>
        </thead>
        <tbody>${linhasPagamentos}</tbody>
      </table>

      <div class="totais">
        <div class="total-item">
          <span>Mão de Obra</span>
          <strong>${formatarMoeda(dados.valorMaoObra)}</strong>
        </div>
        <div class="total-item">
          <span>Peças</span>
          <strong>${formatarMoeda(dados.valorPecas)}</strong>
        </div>
        <div class="total-item destaque">
          <span>Valor Total</span>
          <strong>${formatarMoeda(dados.valorTotal)}</strong>
        </div>
        <div class="total-item pago">
          <span>Total Pago</span>
          <strong>${formatarMoeda(dados.totalPago)}</strong>
        </div>
        <div class="total-item">
          <span>Saldo Restante</span>
          <strong>${formatarMoeda(dados.saldoRestante)}</strong>
        </div>
      </div>
    </div>

    <div class="termos">
      <strong>Observações e Garantia:</strong> Este comprovante confirma o registro da ordem de serviço acima junto à WJ Assistência Técnica. Serviços executados possuem garantia legal de 90 dias sobre o reparo efetuado, não cobrindo mau uso, quedas, líquidos ou violações do lacre de garantia.
    </div>

    <div class="assinaturas">
      <div class="assinatura">WJ Assistência Técnica — Responsável</div>
      <div class="assinatura">${escapeHtml(cliente.nome || 'Cliente')} — Assinatura do Cliente</div>
    </div>

    <div class="rodape">
      Documento gerado pelo WJ Manager em ${formatarDataHora(new Date())}.
    </div>
  </div>
</body>
</html>`;

  janela.document.open();
  janela.document.write(html);
  janela.document.close();
}
