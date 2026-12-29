(function () {
  function fmt(n) {
    return '$' + Math.round(n).toLocaleString();
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function computeMetrics(state) {
    var ef = state.entityFilter;
    var d = state.data;

    var storageOccupied = d.storageUnits.filter(function (u) { return u.status === 'active' || u.status === 'auto-locked'; }).length;
    var storageTotal = d.storageUnits.length;
    var storageVacantLoss = d.storageUnits.filter(function (u) { return u.status === 'vacant' || u.status === 'maintenance'; })
      .reduce(function (sum, u) { return sum + (u.rate / 30); }, 0);
    var storageDelinq = d.storageUnits.reduce(function (sum, u) { return sum + u.balance; }, 0);

    var resOccupied = d.residentialProperties.filter(function (p) { return p.status === 'occupied'; }).length;
    var resTotal = d.residentialProperties.length;
    var resVacantLoss = d.residentialProperties.filter(function (p) { return p.status !== 'occupied'; })
      .reduce(function (sum, p) { return sum + (p.rent / 30); }, 0);
    var resDelinq = d.residentialProperties.reduce(function (sum, p) { return sum + p.balance; }, 0);

    var comOccupied = d.commercialSuites.filter(function (s) { return s.leased; }).length;
    var comTotal = d.commercialSuites.length;
    var comVacantLoss = d.commercialSuites.filter(function (s) { return !s.leased; })
      .reduce(function (sum, s) { return sum + ((s.baseRent + s.nnnEscrow) / 30); }, 0);
    var coiIssues = d.commercialSuites.filter(function (s) { return s.coiStatus === 'expired' || s.coiStatus === 'expiring'; }).length;

    var latest = d.monthlyFinancials[d.monthlyFinancials.length - 1];
    var monthIncome = 0;
    var monthExpense = 0;
    var keys = ef === 'all' ? ['storage', 'residential', 'commercial'] : [ef];
    keys.forEach(function (k) {
      monthIncome += latest[k].income;
      monthExpense += latest[k].expense;
    });

    var occNum = ef === 'storage' ? storageOccupied : ef === 'residential' ? resOccupied : ef === 'commercial' ? comOccupied : (storageOccupied + resOccupied + comOccupied);
    var occDen = ef === 'storage' ? storageTotal : ef === 'residential' ? resTotal : ef === 'commercial' ? comTotal : (storageTotal + resTotal + comTotal);
    var dailyLoss = ef === 'storage' ? storageVacantLoss : ef === 'residential' ? resVacantLoss : ef === 'commercial' ? comVacantLoss : (storageVacantLoss + resVacantLoss + comVacantLoss);
    var delinquency = ef === 'storage' ? storageDelinq : ef === 'residential' ? resDelinq : ef === 'commercial' ? 0 : (storageDelinq + resDelinq);

    return {
      monthIncome: monthIncome,
      monthExpense: monthExpense,
      noi: monthIncome - monthExpense,
      occPct: occDen ? Math.round((occNum / occDen) * 100) : 0,
      occNum: occNum,
      occDen: occDen,
      dailyLoss: Math.round(dailyLoss),
      delinquency: delinquency,
      coiIssues: coiIssues,
      openMaint: d.workOrders.filter(function (w) { return w.status !== 'Completed'; }).length,
      storageLocked: d.storageUnits.filter(function (u) { return u.status === 'auto-locked'; }).length,
      fraudAlerts: d.applicants.filter(function (a) { return a.riskLevel === 'high' && a.status === 'pending'; }).length
    };
  }

  function renderIncomeExpenseChart(state) {
    var ef = state.entityFilter;
    var keys = ef === 'all' ? ['storage', 'residential', 'commercial'] : [ef];
    var series = state.data.monthlyFinancials.map(function (row) {
      var inc = 0;
      var exp = 0;
      keys.forEach(function (k) {
        inc += row[k].income;
        exp += row[k].expense;
      });
      return { month: row.month, income: inc, expense: exp };
    });

    var maxVal = Math.max.apply(null, series.map(function (s) { return s.income; }).concat([1000]));
    var ceilVal = Math.ceil(maxVal / 5000) * 5000;
    var w = 640;
    var h = 220;
    var padL = 48;
    var padR = 14;
    var padT = 16;
    var padB = 34;
    var chartW = w - padL - padR;
    var chartH = h - padT - padB;
    var slotW = chartW / series.length;

    var gridLines = '';
    for (var i = 0; i <= 4; i++) {
      var val = Math.round((ceilVal / 4) * i);
      var gy = padT + chartH - (chartH * i) / 4;
      var label = val >= 1000 ? '$' + Math.round(val / 1000) + 'k' : '$' + val;
      gridLines += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (w - padR) + '" y2="' + gy + '" stroke="#e2e8f0" stroke-dasharray="3,3" />';
      gridLines += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="#64748b">' + label + '</text>';
    }

    var bars = series.map(function (s, idx) {
      var cx = padL + idx * slotW + slotW / 2;
      var barW = 24;
      var incH = Math.max(4, (s.income / ceilVal) * chartH);
      var expH = Math.max(4, (s.expense / ceilVal) * chartH);
      var incY = padT + chartH - incH;
      var expY = padT + chartH - expH;
      return '' +
        '<rect x="' + (cx - barW - 2) + '" y="' + incY + '" width="' + barW + '" height="' + incH + '" rx="5" fill="#10b981"><title>' + s.month + ' Income: ' + fmt(s.income) + '</title></rect>' +
        '<rect x="' + (cx + 2) + '" y="' + expY + '" width="' + barW + '" height="' + expH + '" rx="5" fill="#6366f1"><title>' + s.month + ' Expense: ' + fmt(s.expense) + '</title></rect>' +
        '<text x="' + cx + '" y="' + (h - 10) + '" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">' + s.month + '</text>';
    }).join('');

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="220" role="img" aria-label="6-month income vs expense bar chart">' +
      gridLines + bars + '</svg>';
  }

  function renderDashboard(state) {
    var m = computeMetrics(state);
    var d = state.data;
    var efLabel = state.entityFilter === 'all' ? 'All 3 Asset Classes (Tanna Properties Group)' : d.entities[state.entityFilter].name + ' — ' + d.entities[state.entityFilter].property;

    var delinquentRows = '';
    d.storageUnits.filter(function (u) { return u.balance > 0; }).forEach(function (u) {
      delinquentRows += '<tr>' +
        '<td><strong>Unit ' + esc(u.id) + '</strong><div class="text-muted" style="font-size:11px">Oak Creek Storage</div></td>' +
        '<td>' + esc(u.tenant) + '</td>' +
        '<td><span class="badge ' + (u.status === 'auto-locked' ? 'badge-rose' : 'badge-amber') + '">' + (u.status === 'auto-locked' ? 'Gate Locked' : 'Unlocked') + '</span></td>' +
        '<td class="text-right"><strong>' + fmt(u.balance) + '</strong></td>' +
        '<td class="text-right"><button class="btn btn-xs" type="button" data-action="toggle-gate" data-id="' + esc(u.id) + '">' + (u.status === 'auto-locked' ? 'Unlock' : 'Lock') + '</button></td>' +
        '</tr>';
    });
    d.residentialProperties.filter(function (p) { return p.balance > 0; }).forEach(function (p) {
      delinquentRows += '<tr>' +
        '<td><strong>' + esc(p.name) + '</strong><div class="text-muted" style="font-size:11px">Residential Duplex</div></td>' +
        '<td>' + esc(p.tenant) + '</td>' +
        '<td><span class="badge badge-amber">$0 ACH Link Sent</span></td>' +
        '<td class="text-right"><strong>' + fmt(p.balance) + '</strong></td>' +
        '<td class="text-right"><button class="btn btn-xs" type="button" data-tab="residential">Open</button></td>' +
        '</tr>';
    });

    var upcomingTasks = d.tasks.filter(function (t) { return !t.done; }).slice(0, 5).map(function (t) {
      return '<div class="row-between" style="padding:8px 0;border-bottom:1px solid #e2e8f0;">' +
        '<div>' +
          '<div style="font-weight:600;font-size:12.5px;">' + esc(t.title) + '</div>' +
          '<div class="text-muted" style="font-size:11px;">Due ' + esc(t.due) + ' · ' + esc(t.category) + '</div>' +
        '</div>' +
        '<button class="btn btn-xs" type="button" data-action="toggle-task" data-id="' + esc(t.id) + '">Done</button>' +
        '</div>';
    }).join('');

    var activityHtml = state.activityLog.slice(0, 5).map(function (a) {
      return '<div style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:12px;">' +
        '<span class="badge badge-slate" style="margin-right:6px;">' + esc(a.time) + '</span>' +
        '<span>' + esc(a.text) + '</span></div>';
    }).join('');

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Portfolio Command Center</h1>' +
          '<p class="page-subtitle">' + esc(efLabel) + ' · Unified live operations without juggling multiple apps</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button class="btn" type="button" data-action="open-movein">+ 90s Storage Move-In</button>' +
          '<button class="btn btn-indigo" type="button" data-action="open-cmd">&#10022; Ask Portfolio</button>' +
          '<button class="btn btn-emerald" type="button" data-tab="reports">Build Owner Packet</button>' +
        '</div>' +
      '</div>' +

      '<!-- Shock Factor Rent-Loss & Vacancy Radar -->' +
      '<div class="radar-banner">' +
        '<div>' +
          '<div class="radar-title">&#10022; AI Rent-Loss &amp; Vacancy Radar <span class="badge ' + (state.vacanciesBoosted ? 'badge-emerald' : 'badge-indigo') + '">' + (state.vacanciesBoosted ? 'Syndicated Everywhere' : 'Action Ready') + '</span></div>' +
          '<p class="radar-desc">Real-time daily burn across vacant storage units, residential turns, and commercial Suite 202. Push optimized listings to Google Maps &amp; ChatGPT Search in one click.</p>' +
        '</div>' +
        '<div class="radar-metrics">' +
          '<div class="radar-stat"><strong>-' + fmt(m.dailyLoss) + '/day</strong><span>Current Vacancy Burn</span></div>' +
          '<div class="radar-stat ' + (m.fraudAlerts ? '' : 'ok') + '"><strong>' + m.fraudAlerts + ' Alert</strong><span>Fraud Shield Flag</span></div>' +
          '<button class="btn btn-emerald" type="button" data-action="boost-vacancies" ' + (state.vacanciesBoosted ? 'disabled' : '') + '>' + (state.vacanciesBoosted ? '&#10003; Live on Maps &amp; AI Search' : '&#10022; 1-Click Boost All Vacancies') + '</button>' +
        '</div>' +
      '</div>' +

      '<!-- 5 KPI Summary Cards -->' +
      '<div class="grid-kpi">' +
        '<div class="kpi-card">' +
          '<span class="kpi-label">Dec Collected Income</span>' +
          '<span class="kpi-value text-emerald">' + fmt(m.monthIncome) + '</span>' +
          '<span class="kpi-foot"><span class="badge badge-emerald">$0 Tenant ACH</span> Live trust flow</span>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<span class="kpi-label">Net Operating Income</span>' +
          '<span class="kpi-value">' + fmt(m.noi) + '</span>' +
          '<span class="kpi-foot">Expenses: ' + fmt(m.monthExpense) + '</span>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<span class="kpi-label">Blended Occupancy</span>' +
          '<span class="kpi-value text-indigo">' + m.occPct + '%</span>' +
          '<span class="kpi-foot">' + m.occNum + ' of ' + m.occDen + ' spaces leased</span>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<span class="kpi-label">Past-Due Balance</span>' +
          '<span class="kpi-value text-rose">' + fmt(m.delinquency) + '</span>' +
          '<span class="kpi-foot">' + m.storageLocked + ' storage gate(s) auto-locked</span>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<span class="kpi-label">Compliance &amp; Repairs</span>' +
          '<span class="kpi-value text-amber">' + (m.openMaint + m.coiIssues) + '</span>' +
          '<span class="kpi-foot">' + m.openMaint + ' open WOs · ' + m.coiIssues + ' COI alerts</span>' +
        '</div>' +
      '</div>' +

      '<!-- Main Chart + Asset Snapshots -->' +
      '<div class="grid-main-side mb-16">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<div>' +
              '<h3 class="card-title">Income vs. Expense (6-Month Cash Flow)</h3>' +
              '<p class="card-sub">Matches AppFolio core financial snapshot — live filtered by LLC selector above</p>' +
            '</div>' +
            '<div class="chart-legend">' +
              '<span><span class="legend-dot" style="background:#10b981;"></span>Income</span>' +
              '<span><span class="legend-dot" style="background:#6366f1;"></span>Expenses</span>' +
            '</div>' +
          '</div>' +
          '<div class="chart-wrap">' + renderIncomeExpenseChart(state) + '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header">' +
            '<div>' +
              '<h3 class="card-title">Asset Class Quick Pulse</h3>' +
              '<p class="card-sub">Click any asset hub to jump directly in</p>' +
            '</div>' +
          '</div>' +
          '<div class="stack-sm">' +
            '<button class="inspector-box" style="text-align:left;cursor:pointer;width:100%;" type="button" data-tab="storage">' +
              '<div class="row-between"><strong>Self-Storage &amp; RV/Boat</strong><span class="badge badge-amber">' + m.storageLocked + ' Locked</span></div>' +
              '<div class="text-muted" style="font-size:12px;margin-top:3px;">20 interactive units · Cloud Gate Sync · 3 TX Ch. 59 Lien Timelines</div>' +
            '</button>' +
            '<button class="inspector-box" style="text-align:left;cursor:pointer;width:100%;" type="button" data-tab="residential">' +
              '<div class="row-between"><strong>Residential Houses &amp; Duplexes</strong><span class="badge badge-indigo">4 Turns</span></div>' +
              '<div class="text-muted" style="font-size:12px;margin-top:3px;">6 doors · Make-Ready Turn Kanban · AI Renewal Suggestions</div>' +
            '</button>' +
            '<button class="inspector-box" style="text-align:left;cursor:pointer;width:100%;" type="button" data-tab="commercial">' +
              '<div class="row-between"><strong>Commercial Buildings &amp; NNN</strong><span class="badge badge-rose">' + m.coiIssues + ' COI Alert</span></div>' +
              '<div class="text-muted" style="font-size:12px;margin-top:3px;">12,400 sq ft Stack Plan · Live CAM Calculator · CPI Escalations</div>' +
            '</button>' +
            '<button class="inspector-box" style="text-align:left;cursor:pointer;width:100%;" type="button" data-tab="accounting">' +
              '<div class="row-between"><strong>Accounting &amp; Bill OCR</strong><span class="badge badge-emerald">' + d.ocrInvoices.filter(function (i) { return !i.posted; }).length + ' Bills Ready</span></div>' +
              '<div class="text-muted" style="font-size:12px;margin-top:3px;">Multi-LLC Smart Split · Bank Auto-Reconcile · 1099-NEC Export</div>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<!-- Delinquency Table + Deadlines / Activity -->' +
      '<div class="grid-main-side">' +
        '<div class="card card-flush">' +
          '<div class="card-header" style="padding:14px 16px 8px;">' +
            '<div>' +
              '<h3 class="card-title">Delinquencies &amp; Gate-Lock Watchlist</h3>' +
              '<p class="card-sub">Live storage gate status tied directly to account balances</p>' +
            '</div>' +
            '<button class="btn btn-sm" type="button" data-tab="storage">Open Lien Tracker</button>' +
          '</div>' +
          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>Space</th><th>Tenant</th><th>Access Status</th><th class="text-right">Balance</th><th class="text-right">Action</th></tr></thead>' +
              '<tbody>' + (delinquentRows || '<tr><td colspan="5" class="text-muted">Zero overdue accounts!</td></tr>') + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="stack-md">' +
          '<div class="card">' +
            '<div class="card-header">' +
              '<h3 class="card-title">Upcoming Action Deadlines</h3>' +
              '<button class="btn btn-xs" type="button" data-tab="calendar">View All</button>' +
            '</div>' +
            upcomingTasks +
          '</div>' +
          '<div class="card">' +
            '<div class="card-header"><h3 class="card-title">Live Autonomous Feed</h3><span class="badge badge-emerald">AI Active</span></div>' +
            activityHtml +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderAiHub(state) {
    var d = state.data;
    var cards = d.aiPerformers.map(function (p) {
      var simOut = state.aiLastSim[p.id];
      return '<div class="card">' +
        '<div class="row-between" style="align-items:flex-start;">' +
          '<div>' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<h3 class="card-title">' + esc(p.name) + '</h3>' +
              '<span class="badge ' + (p.active ? 'badge-emerald' : 'badge-slate') + '">' + (p.active ? 'Unlocked & ON' : 'Paused') + '</span>' +
            '</div>' +
            '<p class="card-sub">' + esc(p.scope) + '</p>' +
          '</div>' +
          '<label class="switch" title="Toggle performer">' +
            '<input type="checkbox" data-action="toggle-ai" data-id="' + esc(p.id) + '" ' + (p.active ? 'checked' : '') + ' />' +
            '<span class="slider"></span>' +
          '</label>' +
        '</div>' +
        '<div class="row-between mt-12">' +
          '<div class="text-muted" style="font-size:12px;"><strong>' + p.handled + '</strong> actions completed · Last run: ' + esc(p.lastRun) + '</div>' +
          '<button class="btn btn-sm btn-indigo" type="button" data-action="sim-ai" data-id="' + esc(p.id) + '">&#9654; Run Live Simulation</button>' +
        '</div>' +
        (simOut ? '<div class="ai-terminal mt-12">' + esc(simOut) + '</div>' : '') +
      '</div>';
    }).join('');

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">AI Performers Hub</h1>' +
          '<p class="page-subtitle">All 5 autonomous AI Performers unlocked together — no gated add-on walls across Leasing, Maintenance, Accounting, Liens &amp; Local Search</p>' +
        '</div>' +
        '<span class="badge badge-emerald" style="font-size:12px;padding:6px 12px;">5 of 5 Performers Unlocked</span>' +
      '</div>' +
      '<div class="grid-2 mb-16">' + cards + '</div>' +
      '<div class="card">' +
        '<div class="card-header"><h3 class="card-title">Complete Autonomous Action Log</h3><span class="badge badge-indigo">Real-Time</span></div>' +
        state.activityLog.map(function (a) {
          return '<div style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:12.5px;"><span class="badge badge-slate" style="margin-right:8px;">' + esc(a.time) + '</span>' + esc(a.text) + '</div>';
        }).join('') +
      '</div>';
  }

  function renderCalendar(state) {
    var cf = state.calendarFilter;
    var items = state.data.tasks.filter(function (t) {
      if (cf === 'open') return !t.done;
      if (cf === 'done') return t.done;
      return true;
    });

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Calendar &amp; Operational Tasks</h1>' +
          '<p class="page-subtitle">Unified deadlines for TX Ch. 59 storage liens, commercial COI renewals, residential leases, and month-end accounting</p>' +
        '</div>' +
        '<div class="row-wrap">' +
          '<button class="chip ' + (cf === 'all' ? 'active' : '') + '" type="button" data-action="filter-calendar" data-filter="all">All (' + state.data.tasks.length + ')</button>' +
          '<button class="chip ' + (cf === 'open' ? 'active' : '') + '" type="button" data-action="filter-calendar" data-filter="open">Open</button>' +
          '<button class="chip ' + (cf === 'done' ? 'active' : '') + '" type="button" data-action="filter-calendar" data-filter="done">Completed</button>' +
        '</div>' +
      '</div>' +
      '<div class="card card-flush">' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Due</th><th>Milestone</th><th>Category</th><th>Entity</th><th class="text-right">Status</th></tr></thead>' +
            '<tbody>' + items.map(function (t) {
              return '<tr style="' + (t.done ? 'opacity:0.55;' : '') + '">' +
                '<td><strong>' + esc(t.due) + '</strong></td>' +
                '<td style="' + (t.done ? 'text-decoration:line-through;' : 'font-weight:600;') + '">' + esc(t.title) + '</td>' +
                '<td><span class="badge badge-indigo">' + esc(t.category) + '</span></td>' +
                '<td>' + esc(t.entity === 'all' ? 'All 3 LLCs' : state.data.entities[t.entity].name) + '</td>' +
                '<td class="text-right"><button class="btn btn-xs ' + (t.done ? '' : 'btn-emerald') + '" type="button" data-action="toggle-task" data-id="' + esc(t.id) + '">' + (t.done ? 'Reopen' : 'Mark Done') + '</button></td>' +
              '</tr>';
            }).join('') + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  }

  function renderCompare(state) {
    var cf = state.compareFilter;
    var rows = state.data.compareMatrix.filter(function (r) {
      if (cf === 'all') return true;
      return r.group === cf;
    });

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">PropSignal 2.0 vs. AppFolio — Capability Audit</h1>' +
          '<p class="page-subtitle">Feature-by-feature comparison focused strictly on daily operations, automation, and mixed-portfolio capability</p>' +
        '</div>' +
      '</div>' +
      '<div class="score-hero">' +
        '<div>' +
          '<h2 style="font-size:22px;font-weight:800;">Zero Operational Wins for AppFolio</h2>' +
          '<p style="color:#d1fae5;margin-top:4px;font-size:13px;">Matches every core AppFolio strength while eliminating its blindspots across Self-Storage, Commercial NNN, Fraud Defense &amp; Offline Field Inspections.</p>' +
        '</div>' +
        '<div class="score-pill-box">' +
          '<div class="score-num"><strong>14</strong><span>PropSignal Wins</span></div>' +
          '<div class="score-num" style="background:rgba(15,23,42,0.35);"><strong>0</strong><span>AppFolio Wins</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="row-wrap mb-12">' +
        '<button class="chip ' + (cf === 'all' ? 'active' : '') + '" type="button" data-action="filter-compare" data-filter="all">All 14 Categories</button>' +
        '<button class="chip ' + (cf === 'beat' ? 'active' : '') + '" type="button" data-action="filter-compare" data-filter="beat">AppFolio Blindspots</button>' +
        '<button class="chip ' + (cf === 'shock' ? 'active' : '') + '" type="button" data-action="filter-compare" data-filter="shock">Shock Factor Exclusives</button>' +
        '<button class="chip ' + (cf === 'parity' ? 'active' : '') + '" type="button" data-action="filter-compare" data-filter="parity">Parity + Stronger</button>' +
      '</div>' +
      '<div class="card card-flush">' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Capability</th><th>AppFolio</th><th>PropSignal 2.0</th><th>Edge</th></tr></thead>' +
            '<tbody>' + rows.map(function (r) {
              var bClass = r.group === 'shock' ? 'badge-indigo' : r.group === 'beat' ? 'badge-emerald' : 'badge-sky';
              return '<tr>' +
                '<td><strong>' + esc(r.cat) + '</strong></td>' +
                '<td class="text-muted">' + esc(r.appfolio) + '</td>' +
                '<td><strong>' + esc(r.propsignal) + '</strong></td>' +
                '<td><span class="badge ' + bClass + '">' + esc(r.badge) + '</span></td>' +
              '</tr>';
            }).join('') + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  }

  window.PropSignalViewsCore = {
    renderDashboard: renderDashboard,
    renderAiHub: renderAiHub,
    renderCalendar: renderCalendar,
    renderCompare: renderCompare
  };
})();
