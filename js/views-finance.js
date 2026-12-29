(function () {
  function fmt(n) {
    var sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(Math.round(n)).toLocaleString();
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAccounting(state) {
    var d = state.data;
    var ef = state.entityFilter;

    var ocrCards = d.ocrInvoices.map(function (inv) {
      return '<div class="inspector-box" style="' + (inv.posted ? 'opacity:0.62;' : 'border-color:#c7d2fe;background:#eef2ff;') + '">' +
        '<div class="row-between">' +
          '<strong>' + esc(inv.vendor) + ' · ' + fmt(inv.amount) + '</strong>' +
          '<span class="badge ' + (inv.posted ? 'badge-emerald' : 'badge-indigo') + '">' + (inv.posted ? 'Posted to GL' : inv.confidence + '% AI Match') + '</span>' +
        '</div>' +
        '<div style="font-size:12px;margin-top:4px;">GL: <strong>' + esc(inv.glCode) + '</strong></div>' +
        '<div class="text-muted" style="font-size:11.5px;margin-top:2px;">' + esc(inv.splitLabel) + '</div>' +
        '<div class="row-between mt-12" style="margin-top:8px;">' +
          '<span class="text-muted" style="font-size:11px;">Invoice ' + esc(inv.id) + ' · ' + esc(inv.date) + '</span>' +
          (inv.posted
            ? '<span class="badge badge-emerald">&#10003; Split Posted</span>'
            : '<button class="btn btn-xs btn-indigo" type="button" data-action="ocr-post" data-id="' + esc(inv.id) + '">1-Click Parse &amp; Post</button>') +
        '</div>' +
      '</div>';
    }).join('');

    var bankRows = d.bankFeed.map(function (tx) {
      return '<tr>' +
        '<td>' + esc(tx.date) + '<div class="text-muted" style="font-size:11px;">' + esc(tx.bank) + '</div></td>' +
        '<td><div style="font-weight:600;">' + esc(tx.desc) + '</div><div class="text-muted" style="font-size:11px;">' + esc(tx.match) + '</div></td>' +
        '<td class="text-right"><strong style="color:' + (tx.amount >= 0 ? '#059669' : '#0f172a') + ';">' + fmt(tx.amount) + '</strong></td>' +
        '<td class="text-right">' +
          (tx.reconciled
            ? '<span class="badge badge-emerald">&#10003; Matched</span>'
            : '<button class="btn btn-xs btn-emerald" type="button" data-action="reconcile-tx" data-id="' + esc(tx.id) + '">Match</button>') +
        '</td>' +
      '</tr>';
    }).join('');

    var filteredLedger = d.ledgerEntries.filter(function (e) {
      return ef === 'all' || e.entity === ef;
    });

    var ledgerRows = filteredLedger.slice(0, 12).map(function (e) {
      return '<tr>' +
        '<td>' + esc(e.date) + '</td>' +
        '<td><span class="badge badge-slate">' + esc(d.entities[e.entity] ? d.entities[e.entity].name : e.entity) + '</span></td>' +
        '<td><strong>' + esc(e.desc) + '</strong><div class="text-muted" style="font-size:11px;">' + esc(e.gl) + '</div></td>' +
        '<td><span class="badge ' + (e.method === '$0 ACH' ? 'badge-emerald' : 'badge-indigo') + '">' + esc(e.method) + '</span></td>' +
        '<td class="text-right"><strong style="color:' + (e.amount >= 0 ? '#059669' : '#b91c1c') + ';">' + fmt(e.amount) + '</strong></td>' +
      '</tr>';
    }).join('');

    var vendorRows = d.vendors1099.map(function (v) {
      return '<tr>' +
        '<td><strong>' + esc(v.name) + '</strong></td>' +
        '<td class="text-right">' + fmt(v.ytd) + '</td>' +
        '<td><span class="badge ' + (v.w9 === 'Verified' ? 'badge-emerald' : 'badge-amber') + '">' + esc(v.w9) + '</span></td>' +
        '<td class="text-right">' + esc(v.form) + '</td>' +
      '</tr>';
    }).join('');

    var pendingBank = d.bankFeed.filter(function (t) { return !t.reconciled; }).length;

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Accounting, Multi-LLC Smart Bill OCR &amp; Trust Ledger</h1>' +
          '<p class="page-subtitle">Double-entry accounting with $0 tenant ACH, automatic cross-LLC vendor splits, live bank feed matching &amp; 1099-NEC prep</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button class="btn" type="button" data-action="reconcile-all" ' + (pendingBank === 0 ? 'disabled' : '') + '>' + (pendingBank === 0 ? '&#10003; Bank Reconciled' : 'Auto-Reconcile All (' + pendingBank + ')') + '</button>' +
          '<button class="btn btn-emerald" type="button" data-action="export-1099" ' + (state.taxExported ? 'disabled' : '') + '>' + (state.taxExported ? '&#10003; CPA Package Ready' : 'Export 1099-NEC / CPA Pack') + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="card mb-16">' +
        '<div class="card-header">' +
          '<div><h3 class="card-title">&#10022; Smart Bill Entry — AI Invoice OCR &amp; Auto Multi-LLC Splitter</h3><p class="card-sub">Drops a single shared vendor bill straight into Storage + Commercial LLC ledgers with zero manual math</p></div>' +
          '<span class="badge badge-indigo">Shock Factor</span>' +
        '</div>' +
        '<div class="grid-2">' + ocrCards + '</div>' +
      '</div>' +

      '<div class="grid-main-side mb-16">' +
        '<div class="card card-flush">' +
          '<div class="card-header" style="padding:14px 16px 8px;">' +
            '<div><h3 class="card-title">Live Bank Feed Reconciliation</h3><p class="card-sub">Chase Trust &amp; Operating accounts matched to GL automatically</p></div>' +
          '</div>' +
          '<div class="table-wrap">' +
            '<table><thead><tr><th>Date</th><th>Description</th><th class="text-right">Amount</th><th class="text-right">Match</th></tr></thead><tbody>' + bankRows + '</tbody></table>' +
          '</div>' +
        '</div>' +

        '<div class="card card-flush">' +
          '<div class="card-header" style="padding:14px 16px 8px;">' +
            '<div><h3 class="card-title">1099-NEC &amp; W-9 Readiness</h3><p class="card-sub">Auto-chases missing W-9s before January deadline</p></div>' +
          '</div>' +
          '<div class="table-wrap">' +
            '<table><thead><tr><th>Vendor</th><th class="text-right">YTD</th><th>W-9</th><th class="text-right">Status</th></tr></thead><tbody>' + vendorRows + '</tbody></table>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card card-flush">' +
        '<div class="card-header" style="padding:14px 16px 8px;">' +
          '<div><h3 class="card-title">Unified Trust General Ledger</h3><p class="card-sub">Filterable live by top-bar Entity Selector · Includes OCR splits &amp; online move-ins</p></div>' +
          '<span class="badge badge-emerald">$0 Tenant ACH Rail</span>' +
        '</div>' +
        '<div class="table-wrap">' +
          '<table><thead><tr><th>Date</th><th>Entity</th><th>Description / GL Code</th><th>Method</th><th class="text-right">Amount</th></tr></thead><tbody>' + ledgerRows + '</tbody></table>' +
        '</div>' +
      '</div>';
  }

  function renderReports(state) {
    var d = state.data;
    var sec = state.packetSections;
    var dec = d.monthlyFinancials[d.monthlyFinancials.length - 1];
    var totalInc = dec.storage.income + dec.residential.income + dec.commercial.income;
    var totalExp = dec.storage.expense + dec.residential.expense + dec.commercial.expense;
    var noi = totalInc - totalExp;

    var stOcc = d.storageUnits.filter(function (u) { return u.status === 'active' || u.status === 'auto-locked'; }).length;
    var lockedCnt = d.storageUnits.filter(function (u) { return u.status === 'auto-locked'; }).length;
    var delinqTotal = d.storageUnits.reduce(function (s, u) { return s + u.balance; }, 0) +
      d.residentialProperties.reduce(function (s, p) { return s + p.balance; }, 0);
    var coiBad = d.commercialSuites.filter(function (s) { return s.coiStatus === 'expired' || s.coiStatus === 'expiring'; }).length;
    var openWo = d.workOrders.filter(function (w) { return w.status !== 'Completed'; }).length;

    function toggleBox(key, label) {
      return '<label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;padding:6px 0;">' +
        '<input type="checkbox" data-action="toggle-packet" data-key="' + key + '" ' + (sec[key] ? 'checked' : '') + ' />' +
        '<span>' + label + '</span></label>';
    }

    return '' +
      '<div class="page-header no-print">' +
        '<div>' +
          '<h1 class="page-title">1-Click Owner Packet Builder</h1>' +
          '<p class="page-subtitle">Instant executive reporting across Self-Storage, Residential &amp; Commercial — toggle sections, send, or print straight to PDF</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button class="btn" type="button" data-action="print-packet">Print / Save PDF</button>' +
          '<button class="btn btn-emerald" type="button" data-action="send-packet">' + (state.packetSentAt ? '&#10003; Sent at ' + esc(state.packetSentAt) : 'Send Packet to Owners') + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="grid-main-side">' +
        '<div class="packet-paper">' +
          '<div class="packet-head">' +
            '<div>' +
              '<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#059669;">Executive Owner Statement</div>' +
              '<h2 style="font-size:22px;font-weight:800;margin-top:2px;">Tanna Properties Group</h2>' +
              '<div class="text-muted" style="font-size:12px;">December 2026 · Consolidated 3-LLC Portfolio Packet</div>' +
            '</div>' +
            '<div style="text-align:right;font-size:12px;">' +
              '<strong>Prepared by PropSignal 2.0</strong>' +
              '<div class="text-muted">Generated Live · Print Ready</div>' +
            '</div>' +
          '</div>' +

          (sec.summary ? '<div class="packet-section">' +
            '<h3 class="card-title mb-12" style="margin-bottom:8px;">1. Portfolio Executive Snapshot</h3>' +
            '<div class="grid-3">' +
              '<div class="kv-item"><span>Gross Dec Income</span><strong style="color:#059669;font-size:18px;">' + fmt(totalInc) + '</strong></div>' +
              '<div class="kv-item"><span>Operating Expenses</span><strong style="font-size:18px;">' + fmt(totalExp) + '</strong></div>' +
              '<div class="kv-item"><span>Net Operating Income</span><strong style="color:#4f46e5;font-size:18px;">' + fmt(noi) + '</strong></div>' +
            '</div>' +
          '</div>' : '') +

          (sec.pnl ? '<div class="packet-section">' +
            '<h3 class="card-title" style="margin-bottom:8px;">2. Entity-Level P&amp;L Breakdown</h3>' +
            '<table><thead><tr><th>Entity / Asset Class</th><th class="text-right">Income</th><th class="text-right">Expenses</th><th class="text-right">NOI</th></tr></thead>' +
            '<tbody>' +
              '<tr><td><strong>Tanna Storage LLC</strong></td><td class="text-right">' + fmt(dec.storage.income) + '</td><td class="text-right">' + fmt(dec.storage.expense) + '</td><td class="text-right"><strong>' + fmt(dec.storage.income - dec.storage.expense) + '</strong></td></tr>' +
              '<tr><td><strong>Tanna Homes LLC</strong></td><td class="text-right">' + fmt(dec.residential.income) + '</td><td class="text-right">' + fmt(dec.residential.expense) + '</td><td class="text-right"><strong>' + fmt(dec.residential.income - dec.residential.expense) + '</strong></td></tr>' +
              '<tr><td><strong>Main Street Plaza LP</strong></td><td class="text-right">' + fmt(dec.commercial.income) + '</td><td class="text-right">' + fmt(dec.commercial.expense) + '</td><td class="text-right"><strong>' + fmt(dec.commercial.income - dec.commercial.expense) + '</strong></td></tr>' +
            '</tbody></table>' +
          '</div>' : '') +

          (sec.storage ? '<div class="packet-section">' +
            '<h3 class="card-title" style="margin-bottom:6px;">3. Self-Storage Operations &amp; Gate Status</h3>' +
            '<p style="font-size:12.5px;color:#334155;">Oak Creek Self-Storage currently has <strong>' + stOcc + ' of ' + d.storageUnits.length + ' units occupied</strong>, with <strong>' + lockedCnt + ' gate auto-locks active</strong> tied to Texas Ch. 59 lien workflows.</p>' +
          '</div>' : '') +

          (sec.commercial ? '<div class="packet-section">' +
            '<h3 class="card-title" style="margin-bottom:6px;">4. Commercial NNN &amp; COI Compliance</h3>' +
            '<p style="font-size:12.5px;color:#334155;">Main Street Plaza LP spans <strong>12,400 sq ft</strong> across 5 suites. Currently <strong>' + coiBad + ' suite(s)</strong> require updated insurance certificates; NNN/CAM pro-rata reconciliations are ready for year-end true-up distribution.</p>' +
          '</div>' : '') +

          (sec.delinquency ? '<div class="packet-section">' +
            '<h3 class="card-title" style="margin-bottom:6px;">5. Delinquency &amp; Risk Summary</h3>' +
            '<p style="font-size:12.5px;color:#334155;">Total past-due portfolio balance: <strong>' + fmt(delinqTotal) + '</strong>. AI Fraud Shield blocked <strong>1 high-risk forged paystub application</strong> prior to lease execution this cycle.</p>' +
          '</div>' : '') +

          (sec.maintenance ? '<div class="packet-section">' +
            '<h3 class="card-title" style="margin-bottom:6px;">6. Maintenance &amp; Capital Projects</h3>' +
            '<p style="font-size:12.5px;color:#334155;"><strong>' + openWo + ' active work order(s)</strong> across the portfolio under AI photo triage supervision. All offline field inspections synced cleanly to the cloud log.</p>' +
          '</div>' : '') +
        '</div>' +

        '<div class="card no-print">' +
          '<h3 class="card-title">Customize Packet Sections</h3>' +
          '<p class="card-sub mb-12">Changes update the live executive statement instantaneously</p>' +
          toggleBox('summary', 'Executive KPI Snapshot') +
          toggleBox('pnl', 'Multi-LLC P&amp;L Breakdown') +
          toggleBox('storage', 'Self-Storage &amp; Gate Summary') +
          toggleBox('commercial', 'Commercial NNN &amp; COI Status') +
          toggleBox('delinquency', 'Delinquency &amp; Fraud Defense') +
          toggleBox('maintenance', 'Maintenance &amp; Field Summary') +
          '<div class="inspector-box mt-16">' +
            '<div style="font-weight:700;font-size:12.5px;">Distribution Recipients</div>' +
            '<div class="text-muted" style="font-size:12px;margin-top:4px;">• Tanna (Managing Partner)<br>• Family Trust CPA Export<br>• Asset Ops Folder (Archive)</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  window.PropSignalViewsFinance = {
    renderAccounting: renderAccounting,
    renderReports: renderReports
  };
})();
