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

  function renderStorage(state) {
    var d = state.data;
    var units = d.storageUnits;
    var selected = units.find(function (u) { return u.id === state.selectedUnitId; }) || units[0];

    var buildings = ['Building A · Climate-Controlled', 'Building B · Drive-Up Access', 'Lot C · Covered RV & Boat Parking'];
    var mapHtml = buildings.map(function (bName) {
      var bUnits = units.filter(function (u) { return u.building === bName; });
      var occ = bUnits.filter(function (u) { return u.status === 'active' || u.status === 'auto-locked'; }).length;
      var tiles = bUnits.map(function (u) {
        var tag = u.status === 'auto-locked' ? 'LOCKED' : u.status === 'active' ? 'ACTIVE' : u.status === 'maintenance' ? 'MAINT' : 'VACANT';
        var selClass = u.id === selected.id ? ' selected' : '';
        return '<button type="button" class="unit-tile unit-' + u.status + selClass + '" data-action="select-unit" data-id="' + esc(u.id) + '">' +
          '<span class="unit-code">' + esc(u.id) + '</span>' +
          '<span class="unit-size">' + esc(u.size) + (u.tempF ? ' · ' + u.tempF + '°F' : '') + '</span>' +
          '<span class="unit-rate">' + fmt(u.rate) + '/mo</span>' +
          '<span class="unit-state-tag">' + tag + '</span>' +
        '</button>';
      }).join('');
      return '<div class="storage-building">' +
        '<div class="building-label"><span>' + esc(bName) + '</span><span class="badge badge-slate">' + occ + '/' + bUnits.length + ' occupied</span></div>' +
        '<div class="unit-grid">' + tiles + '</div>' +
      '</div>';
    }).join('');

    var statusBadge = selected.status === 'active' ? 'badge-emerald' :
      selected.status === 'auto-locked' ? 'badge-rose' :
      selected.status === 'maintenance' ? 'badge-amber' : 'badge-slate';

    var lienHtml = d.lienCases.map(function (lc) {
      var pct = Math.round(((lc.stageIndex + 1) / d.lienStages.length) * 100);
      var atMax = lc.stageIndex >= d.lienStages.length - 1;
      return '<div class="lien-item">' +
        '<div class="row-between">' +
          '<strong>Unit ' + esc(lc.unitId) + ' · ' + esc(lc.tenant) + '</strong>' +
          '<span class="badge badge-rose">' + lc.daysLate + 'd late · ' + fmt(lc.balance) + '</span>' +
        '</div>' +
        '<div class="text-muted" style="font-size:11.5px;margin-top:3px;">' + esc(lc.state) + ' · Stage ' + (lc.stageIndex + 1) + ' of ' + d.lienStages.length + ': <strong>' + esc(d.lienStages[lc.stageIndex]) + '</strong></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
        '<div class="row-between">' +
          '<span style="font-size:11.5px;color:#475569;">Next: ' + esc(lc.nextAction) + '</span>' +
          '<button class="btn btn-xs btn-slate" type="button" data-action="advance-lien" data-id="' + esc(lc.unitId) + '" ' + (atMax ? 'disabled' : '') + '>' + (atMax ? 'Ready for Auction' : 'Advance Stage →') + '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var vacantLift = units.filter(function (u) { return u.status === 'vacant'; })
      .reduce(function (s, u) { return s + (u.suggestedRate - u.rate); }, 0);

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Self-Storage Facility Map &amp; Cloud Gates</h1>' +
          '<p class="page-subtitle">Oak Creek Self-Storage (Tanna Storage LLC) — Native storage control that AppFolio lacks completely</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button class="btn btn-amber" type="button" data-action="apply-dynamic-rates" ' + (state.dynamicRatesApplied ? 'disabled' : '') + '>' +
            (state.dynamicRatesApplied ? '&#10003; Dynamic Rates Applied' : 'Apply AI Street Rates (+' + fmt(vacantLift) + '/mo)') +
          '</button>' +
          '<button class="btn btn-emerald" type="button" data-action="open-movein">+ 90s Self-Serve Move-In</button>' +
        '</div>' +
      '</div>' +

      '<div class="grid-main-side mb-16">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<div><h3 class="card-title">Interactive Facility Map (Click Any Unit)</h3><p class="card-sub">Live gate controller status + Building A climate telemetry</p></div>' +
            '<div class="storage-legend">' +
              '<span><span class="legend-dot" style="background:#10b981;"></span>Active</span>' +
              '<span><span class="legend-dot" style="background:#ef4444;"></span>Auto-Locked</span>' +
              '<span><span class="legend-dot" style="background:#cbd5e1;"></span>Vacant</span>' +
              '<span><span class="legend-dot" style="background:#f59e0b;"></span>Maint.</span>' +
            '</div>' +
          '</div>' +
          mapHtml +
        '</div>' +

        '<div class="stack-md">' +
          '<div class="card">' +
            '<div class="row-between">' +
              '<div><h3 class="card-title">Unit ' + esc(selected.id) + ' Inspector</h3><p class="card-sub">' + esc(selected.building) + '</p></div>' +
              '<span class="badge ' + statusBadge + '">' + esc(selected.status.toUpperCase()) + '</span>' +
            '</div>' +
            '<div class="kv-grid">' +
              '<div class="kv-item"><span>Tenant</span><strong>' + esc(selected.tenant || 'Vacant') + '</strong></div>' +
              '<div class="kv-item"><span>Unit Size</span><strong>' + esc(selected.size) + '</strong></div>' +
              '<div class="kv-item"><span>Street Rate</span><strong>' + fmt(selected.rate) + '/mo</strong></div>' +
              '<div class="kv-item"><span>Balance</span><strong style="color:' + (selected.balance > 0 ? '#b91c1c' : '#059669') + ';">' + fmt(selected.balance) + '</strong></div>' +
              '<div class="kv-item"><span>Cloud Gate PIN</span><strong class="font-mono">' + esc(selected.pin) + '</strong></div>' +
              '<div class="kv-item"><span>Last Access</span><strong style="font-size:12px;">' + esc(selected.lastAccess) + '</strong></div>' +
            '</div>' +
            (selected.tempF ? '<div class="inspector-box mt-12" style="display:flex;justify-content:space-between;font-size:12px;"><span>Climate Sensor</span><strong>' + selected.tempF + '°F · ' + selected.humidity + '% Humidity (Optimal)</strong></div>' : '') +
            '<div class="row-wrap mt-12">' +
              (selected.status === 'vacant'
                ? '<button class="btn btn-sm btn-emerald" style="flex:1;" type="button" data-action="open-movein" data-unit="' + esc(selected.id) + '">Rent This Unit (90s Flow)</button>'
                : '<button class="btn btn-sm ' + (selected.status === 'auto-locked' ? 'btn-emerald' : 'btn-rose') + '" style="flex:1;" type="button" data-action="toggle-gate" data-id="' + esc(selected.id) + '">' + (selected.status === 'auto-locked' ? 'Unlock Cloud Gate' : 'Lock Cloud Gate') + '</button>' +
                  '<button class="btn btn-sm" type="button" data-action="regen-pin" data-id="' + esc(selected.id) + '">New PIN</button>') +
            '</div>' +
            '<div class="mt-12">' +
              '<div class="field-label mb-12" style="margin-bottom:6px;">Recent Gate Activity</div>' +
              selected.gateLog.slice(0, 4).map(function (line) {
                return '<div style="font-size:11.5px;color:#475569;padding:4px 0;border-bottom:1px solid #f1f5f9;">' + esc(line) + '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div><h3 class="card-title">State Lien &amp; Auction Timeline Autopilot (Texas Ch. 59)</h3><p class="card-sub">Step-by-step statutory compliance synced with PTI / SpiderDoor / Nokē gate controllers</p></div>' +
          '<span class="badge badge-indigo">' + d.lienCases.length + ' Active Cases</span>' +
        '</div>' +
        '<div class="grid-3">' + lienHtml + '</div>' +
      '</div>';
  }

  function renderResidential(state) {
    var d = state.data;
    var rows = d.residentialProperties.map(function (p) {
      return '<tr>' +
        '<td><strong>' + esc(p.name) + '</strong><div class="text-muted" style="font-size:11px;">' + esc(p.type) + '</div></td>' +
        '<td>' + esc(p.tenant) + '</td>' +
        '<td><strong>' + fmt(p.rent) + '/mo</strong></td>' +
        '<td>' + esc(p.leaseEnd) + '</td>' +
        '<td><span class="badge ' + (p.balance > 0 ? 'badge-rose' : p.status === 'turn' ? 'badge-amber' : 'badge-emerald') + '">' + (p.balance > 0 ? 'Past Due ' + fmt(p.balance) : p.status === 'turn' ? 'In Turn' : 'Current') + '</span></td>' +
        '<td class="text-right">' +
          (p.status === 'occupied'
            ? '<button class="btn btn-xs ' + (p.renewalSent ? '' : 'btn-indigo') + '" type="button" data-action="send-renewal" data-id="' + esc(p.id) + '" ' + (p.renewalSent ? 'disabled' : '') + '>' + (p.renewalSent ? '&#10003; Offer Sent' : 'Send AI Renewal (' + fmt(p.aiRenewal) + ')') + '</button>'
            : '<button class="btn btn-xs" type="button" data-tab="leasing">View Applicants</button>') +
        '</td>' +
      '</tr>';
    }).join('');

    var cols = d.turnStages.map(function (stage, sIdx) {
      var cards = d.unitTurns.filter(function (t) { return t.stageIndex === sIdx; }).map(function (t) {
        var canAdv = sIdx < d.turnStages.length - 1;
        return '<div class="kanban-card">' +
          '<div style="font-weight:700;font-size:12.5px;">' + esc(t.unit) + '</div>' +
          '<div class="text-muted" style="font-size:11.5px;margin:3px 0 6px;">' + esc(t.task) + '</div>' +
          '<div class="row-between" style="font-size:11px;margin-bottom:8px;">' +
            '<span class="badge badge-slate">' + fmt(t.spent) + ' / ' + fmt(t.budget) + '</span>' +
            '<span style="color:' + (t.dailyLoss > 0 ? '#b91c1c' : '#64748b') + ';font-weight:700;">' + (t.dailyLoss > 0 ? '-' + fmt(t.dailyLoss) + '/d' : 'No Loss') + '</span>' +
          '</div>' +
          '<div class="row-between">' +
            '<span class="text-muted" style="font-size:10.5px;">' + esc(t.vendor) + '</span>' +
            (canAdv
              ? '<button class="btn btn-xs btn-emerald" type="button" data-action="advance-turn" data-id="' + esc(t.id) + '">Advance →</button>'
              : '<span class="badge badge-emerald">Listed Live</span>') +
          '</div>' +
        '</div>';
      }).join('');
      return '<div class="kanban-col">' +
        '<div class="kanban-head"><span>' + esc(stage) + '</span><span class="badge badge-slate">' + d.unitTurns.filter(function (t) { return t.stageIndex === sIdx; }).length + '</span></div>' +
        (cards || '<div class="text-muted" style="font-size:11.5px;padding:8px 0;">No units in stage</div>') +
      '</div>';
    }).join('');

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Residential Houses, Duplexes &amp; Unit Turns</h1>' +
          '<p class="page-subtitle">Tanna Homes LLC — Full rent roll, AI renewal recommendations &amp; visual Make-Ready Turn Kanban Board</p>' +
        '</div>' +
        '<button class="btn btn-emerald" type="button" data-tab="leasing">Review Screening &amp; Fraud Shield</button>' +
      '</div>' +

      '<div class="card card-flush mb-16">' +
        '<div class="card-header" style="padding:14px 16px 8px;">' +
          '<h3 class="card-title">Residential Rent Roll &amp; AI Renewal Engine</h3>' +
          '<span class="badge badge-emerald">$0 Tenant ACH Enabled</span>' +
        '</div>' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Property</th><th>Tenant</th><th>Current Rent</th><th>Lease End</th><th>Status</th><th class="text-right">AI Renewal</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div><h3 class="card-title">Make-Ready Unit Turn Kanban Board</h3><p class="card-sub">Track vendor budgets &amp; daily vacancy loss — click Advance to move units toward Market Ready</p></div>' +
        '</div>' +
        '<div class="kanban-grid">' + cols + '</div>' +
      '</div>';
  }

  function renderCommercial(state) {
    var d = state.data;
    var suites = d.commercialSuites;
    var selected = suites.find(function (s) { return s.id === state.selectedSuiteId; }) || suites[0];
    var totalSqft = suites.reduce(function (sum, s) { return sum + s.sqft; }, 0);
    var pool = d.commercialCamPool;
    var totalCam = pool.propertyTaxes + pool.insurance + pool.landscaping + pool.snowAndSweep + pool.commonUtilities;

    function buildFloor(floorNum) {
      var list = suites.filter(function (s) { return s.floor === floorNum; });
      var blocks = list.map(function (s) {
        var flex = Math.max(1, s.sqft / 1000);
        var cls = !s.leased ? 'suite-vacant' : s.coiStatus === 'expired' ? 'suite-alert' : s.coiStatus === 'expiring' ? 'suite-warn' : 'suite-ok';
        var selCls = s.id === selected.id ? ' selected' : '';
        var coiTag = !s.leased ? 'VACANT' : s.coiStatus === 'expired' ? 'COI EXPIRED' : s.coiStatus === 'expiring' ? 'COI SOON' : 'COI OK';
        return '<button type="button" class="suite-block ' + cls + selCls + '" style="flex:' + flex + ';" data-action="select-suite" data-id="' + esc(s.id) + '">' +
          '<div class="row-between"><strong>' + esc(s.label) + '</strong><span style="font-size:10.5px;font-weight:700;">' + coiTag + '</span></div>' +
          '<div style="font-size:12px;font-weight:600;">' + esc(s.tenant) + '</div>' +
          '<div style="font-size:11px;opacity:0.85;">' + s.sqft.toLocaleString() + ' sq ft · ' + fmt(s.baseRent) + ' base</div>' +
        '</button>';
      }).join('');
      return '<div class="stack-floor">' +
        '<div class="stack-floor-label">Floor ' + floorNum + ' · ' + list.reduce(function (a, b) { return a + b.sqft; }, 0).toLocaleString() + ' sq ft</div>' +
        '<div class="stack-row">' + blocks + '</div>' +
      '</div>';
    }

    var reconRows = suites.map(function (s) {
      var proRata = s.sqft / totalSqft;
      var annualShare = totalCam * proRata;
      var escrowPaidAnnual = s.nnnEscrow * 12;
      var trueUp = annualShare - escrowPaidAnnual;
      return '<tr>' +
        '<td><strong>' + esc(s.label) + '</strong><div class="text-muted" style="font-size:11px;">' + esc(s.tenant) + '</div></td>' +
        '<td class="text-right">' + (proRata * 100).toFixed(1) + '%</td>' +
        '<td class="text-right">' + fmt(annualShare) + '</td>' +
        '<td class="text-right">' + fmt(escrowPaidAnnual) + '</td>' +
        '<td class="text-right"><strong style="color:' + (trueUp > 0 ? '#b91c1c' : '#059669') + ';">' + (trueUp >= 0 ? '+' + fmt(trueUp) + ' due' : fmt(Math.abs(trueUp)) + ' credit') + '</strong></td>' +
        '<td class="text-right">' +
          (s.leased ? '<button class="btn btn-xs" type="button" data-action="apply-escalation" data-id="' + esc(s.id) + '">+' + s.escalationPct + '% CPI</button>' : '<span class="badge badge-indigo">Vacant</span>') +
        '</td>' +
      '</tr>';
    }).join('');

    var selCoiBadge = !selected.leased ? 'badge-indigo' : selected.coiStatus === 'expired' ? 'badge-rose' : selected.coiStatus === 'expiring' ? 'badge-amber' : 'badge-emerald';

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Commercial Stack Plan, NNN/CAM &amp; COI Autopilot</h1>' +
          '<p class="page-subtitle">Main Street Plaza LP (' + totalSqft.toLocaleString() + ' sq ft) — Interactive X-Ray floor view &amp; live CAM true-up calculator</p>' +
        '</div>' +
        '<button class="btn btn-emerald" type="button" data-action="generate-nnn" ' + (state.nnnGenerated ? 'disabled' : '') + '>' + (state.nnnGenerated ? '&#10003; True-Up Statements Sent' : 'Generate NNN True-Up Statements') + '</button>' +
      '</div>' +

      '<div class="grid-main-side mb-16">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<div><h3 class="card-title">Interactive Building Stack Plan ("X-Ray" View)</h3><p class="card-sub">Block width scales proportionally to square footage — click any suite to inspect</p></div>' +
            '<span class="badge badge-indigo">Shock Factor</span>' +
          '</div>' +
          buildFloor(2) +
          buildFloor(1) +
        '</div>' +

        '<div class="card">' +
          '<div class="row-between">' +
            '<div><h3 class="card-title">' + esc(selected.label) + '</h3><p class="card-sub">' + esc(selected.type) + '</p></div>' +
            '<span class="badge ' + selCoiBadge + '">' + esc(selected.coiStatus.toUpperCase()) + '</span>' +
          '</div>' +
          '<div class="kv-grid">' +
            '<div class="kv-item"><span>Tenant</span><strong>' + esc(selected.tenant) + '</strong></div>' +
            '<div class="kv-item"><span>Size / Pro-Rata</span><strong>' + selected.sqft.toLocaleString() + ' sf (' + ((selected.sqft / totalSqft) * 100).toFixed(1) + '%)</strong></div>' +
            '<div class="kv-item"><span>Base Rent</span><strong>' + fmt(selected.baseRent) + '/mo</strong></div>' +
            '<div class="kv-item"><span>NNN Escrow</span><strong>' + fmt(selected.nnnEscrow) + '/mo</strong></div>' +
            '<div class="kv-item"><span>COI Expiration</span><strong>' + esc(selected.coiExpiry) + '</strong></div>' +
            '<div class="kv-item"><span>Next Escalation</span><strong>' + (selected.leased ? selected.escalationPct + '% on ' + selected.escalationDate : '—') + '</strong></div>' +
          '</div>' +
          '<div class="row-wrap mt-12">' +
            (selected.leased && selected.coiStatus !== 'valid'
              ? '<button class="btn btn-sm btn-rose" style="flex:1;" type="button" data-action="chase-coi" data-id="' + esc(selected.id) + '">Auto-Chase &amp; Verify COI</button>'
              : selected.leased
              ? '<span class="badge badge-emerald">COI Compliant Through ' + esc(selected.coiExpiry) + '</span>'
              : '<button class="btn btn-sm btn-indigo" style="flex:1;" type="button" data-tab="leasing">View Commercial Applicant</button>') +
            (selected.leased ? '<button class="btn btn-sm" type="button" data-action="apply-escalation" data-id="' + esc(selected.id) + '">Apply ' + selected.escalationPct + '% CPI</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div><h3 class="card-title">Live Interactive NNN / CAM Pro-Rata Reconciliation Calculator</h3><p class="card-sub">Edit any annual expense pool below — every suite share and true-up balance recalculates instantly</p></div>' +
          '<span class="badge badge-slate" style="font-size:12px;">Total Annual Pool: <strong>' + fmt(totalCam) + '</strong></span>' +
        '</div>' +
        '<div class="grid-kpi" style="margin-bottom:14px;">' +
          '<div class="field-group"><label class="field-label">Property Taxes ($/yr)</label><input class="input" type="number" data-cam-field="propertyTaxes" value="' + pool.propertyTaxes + '" /></div>' +
          '<div class="field-group"><label class="field-label">Insurance ($/yr)</label><input class="input" type="number" data-cam-field="insurance" value="' + pool.insurance + '" /></div>' +
          '<div class="field-group"><label class="field-label">Landscaping ($/yr)</label><input class="input" type="number" data-cam-field="landscaping" value="' + pool.landscaping + '" /></div>' +
          '<div class="field-group"><label class="field-label">Sweep / Snow ($/yr)</label><input class="input" type="number" data-cam-field="snowAndSweep" value="' + pool.snowAndSweep + '" /></div>' +
          '<div class="field-group"><label class="field-label">Common Utilities ($/yr)</label><input class="input" type="number" data-cam-field="commonUtilities" value="' + pool.commonUtilities + '" /></div>' +
        '</div>' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Suite</th><th class="text-right">Pro-Rata %</th><th class="text-right">Annual Share</th><th class="text-right">Escrow Paid</th><th class="text-right">Year-End True-Up</th><th class="text-right">Escalation</th></tr></thead>' +
            '<tbody>' + reconRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  }

  window.PropSignalViewsAssets = {
    renderStorage: renderStorage,
    renderResidential: renderResidential,
    renderCommercial: renderCommercial
  };
})();
