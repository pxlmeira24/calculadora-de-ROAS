const g = id => parseFloat(document.getElementById(id).value) || 0;
const el = id => document.getElementById(id);
const fR = v => 'R$ ' + Math.abs(v).toFixed(2);
const fP = v => v.toFixed(1) + '%';
let tabOpen = false;

function togTab() {
  tabOpen = !tabOpen;
  el('tab-wrap').style.display = tabOpen ? 'block' : 'none';
  el('tog-btn').textContent = tabOpen ? '▴ ocultar detalhamento' : '▾ mostrar detalhamento';
}

function calc() {
  const ticket = g('ticket');
  const mkp = g('mkp');
  const imp = g('imp');
  const gtw = g('gtw');
  const op = g('op');
  const lucroD = g('lucroD');

  if (!ticket || ticket <= 0 || !mkp || mkp <= 0) return;

  const custoMedio = ticket / mkp;
  const mb = (1 - 1 / mkp) * 100;

  el('custo-out').value = 'R$ ' + custoMedio.toFixed(2);
  el('mb-out').value = mb.toFixed(2) + '%';

  const outros = imp + gtw + op;
  const sobra = mb - outros;
  const sobraM = sobra - lucroD;
  const emp = sobra > 0 ? 100 / sobra : -1;
  const alvo = sobraM > 0 ? 100 / sobraM : -1;
  const midia = alvo > 0 ? ticket / alvo : 0;

  el('c-sobra').textContent = sobraM > 0 ? fP(sobraM) : '—';
  el('c-emp').textContent = emp > 0 ? emp.toFixed(2) : '⚠';
  el('c-alvo').textContent = alvo > 0 ? alvo.toFixed(2) : '⚠';
  el('c-midia').textContent = midia > 0 ? fR(midia) : '—';

  const alvoStr = alvo > 0 ? alvo.toFixed(2) : '⚠';
  const midiaStr = midia > 0 ? fR(midia) : '—';
  const dot = el('dot');
  const semStatus = el('sem-status');
  const semDetails = el('sem-details');
  const semDesc = el('sem-desc');

  if (sobra <= 0) {
    dot.style.background = '#ef4444';
    semStatus.textContent = '🔴 Arriscado';
    semStatus.style.color = '#ef4444';
    semDetails.textContent = '';
    semDesc.textContent = 'Custos superam a margem bruta. Pouca ou nenhuma sobra para mídia.';
  } else if (sobraM <= 0) {
    dot.style.background = '#ef4444';
    semStatus.textContent = '🔴 Arriscado';
    semStatus.style.color = '#ef4444';
    semDetails.textContent = '';
    semDesc.textContent = 'Não sobra margem para mídia mantendo o lucro desejado. Reduza custos ou ajuste o lucro alvo.';
  } else if (alvo < 4) {
    dot.style.background = '#3b82f6';
    semStatus.textContent = '🔵 Muito confortável';
    semStatus.style.color = '#60a5fa';
    semDetails.textContent = 'ROAS alvo ' + alvoStr + ' | Teto CPA ' + midiaStr;
    semDesc.textContent = 'ROAS alvo baixo. A venda comporta mídia com boa folga.';
  } else if (alvo < 6) {
    dot.style.background = '#22c55e';
    semStatus.textContent = '🟢 Saudável';
    semStatus.style.color = '#4ade80';
    semDetails.textContent = 'ROAS alvo ' + alvoStr + ' | Teto CPA ' + midiaStr;
    semDesc.textContent = 'ROAS alvo dentro de uma faixa boa para tráfego pago.';
  } else if (alvo < 8) {
    dot.style.background = '#f59e0b';
    semStatus.textContent = '🟡 Exigente';
    semStatus.style.color = '#fbbf24';
    semDetails.textContent = 'ROAS alvo ' + alvoStr + ' | Teto CPA ' + midiaStr;
    semDesc.textContent = 'ROAS alvo mais alto. Precisa de campanha eficiente e boa conversão.';
  } else {
    dot.style.background = '#ef4444';
    semStatus.textContent = '🔴 Arriscado';
    semStatus.style.color = '#ef4444';
    semDetails.textContent = 'ROAS alvo ' + alvoStr + ' | Teto CPA ' + midiaStr;
    semDesc.textContent = 'ROAS alvo muito alto. Pouca sobra para mídia mantendo o lucro desejado.';
  }

  const rows = [
    { l: 'Ticket médio do pedido',   v: ticket,             p: 100,              bold: false },
    { l: 'Custo médio dos produtos', v: -custoMedio,        p: -(100 - mb),      bold: false },
    { l: 'Margem bruta média',       v: ticket * mb / 100,  p: mb,               bold: true  },
    { l: 'Impostos',                 v: -ticket*imp/100,    p: -imp,             bold: false },
    { l: 'Taxa / gateway',           v: -ticket*gtw/100,    p: -gtw,             bold: false },
    { l: 'Custos operacionais',      v: -ticket*op/100,     p: -op,              bold: false },
    { l: 'Sobra p/ mídia + lucro',   v: ticket*sobra/100,   p: sobra,            bold: true  },
    { l: 'Lucro desejado',           v: ticket*lucroD/100,  p: lucroD,           bold: false },
    { l: 'Mídia máxima por pedido',  v: midia,              p: midia/ticket*100, bold: true  },
  ];

  el('tbody').innerHTML = rows.map((r, i) => {
    const zClass = i % 2 === 0 ? 'z' : '';
    const bClass = r.bold ? 'b' : '';
    const colClass = r.v < 0 ? 'neg' : 'pos';
    return `<tr class="${zClass} ${bClass}">
      <td>${r.l}</td>
      <td class="${colClass}">${fR(r.v)}</td>
      <td style="color:#5a5a5a;">${fP(r.p)}</td>
    </tr>`;
  }).join('');
}

calc();