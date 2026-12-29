(function () {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderLeasing(state) {
    var d = state.data;

    var channelCards = d.syndicationChannels.map(function (ch) {
      var isAi = ch.id === 'gmb' || ch.id === 'chatgpt';
      return '<div class="inspector-box" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
        '<div>' +
          '<div style="font-weight:700;font-size:13px;">' + esc(ch.name) + ' ' + (isAi ? '<span class="badge badge-indigo">AI Discovery</span>' : '') + '</div>' +
          '<div class="text-muted" style="font-size:11.5px;">' + esc(ch.scope) + ' · ' + ch.leads + ' leads (30d)</div>' +
        '</div>' +
        '<label class="switch"><input type="checkbox" data-action="toggle-syndication" data-id="' + esc(ch.id) + '" ' + (ch.active ? 'checked' : '') + ' /><span class="slider"></span></label>' +
      '</div>';
    }).join('');

    var appCards = d.applicants.map(function (a) {
      var flagged = a.riskLevel === 'high';
      var statusBadge = a.status === 'approved' ? '<span class="badge badge-emerald">Approved &amp; E-Sign Sent</span>' :
        a.status === 'rejected' ? '<span class="badge badge-rose">Blocked / Rejected</span>' :
        flagged ? '<span class="badge badge-rose">Fraud Risk ' + a.fraudScore + '/100</span>' :
        '<span class="badge badge-emerald">Risk Score ' + a.fraudScore + '/100</span>';

      return '<div class="fraud-card ' + (flagged && a.status === 'pending' ? 'flagged' : '') + '">' +
        '<div class="row-between" style="align-items:flex-start;flex-wrap:wrap;gap:8px;">' +
          '<div>' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<h3 class="card-title">' + esc(a.name) + '</h3>' +
              statusBadge +
            '</div>' +
            '<div class="text-muted" style="font-size:12px;margin-top:2px;">Applying for: <strong>' + esc(a.target) + '</strong> · Income: ' + esc(a.income) + ' · Credit: ' + a.credit + '</div>' +
          '</div>' +
          '<div class="row-wrap">' +
            (a.status === 'pending'
              ? (flagged
                ? '<button class="btn btn-sm btn-rose" type="button" data-action="reject-app" data-id="' + esc(a.id) + '">Block Fraudster</button>' +
                  '<button class="btn btn-sm" type="button" data-action="approve-app" data-id="' + esc(a.id) + '">Override &amp; Approve</button>'
                : '<button class="btn btn-sm btn-emerald" type="button" data-action="approve-app" data-id="' + esc(a.id) + '">Approve &amp; Send E-Sign</button>' +
                  '<button class="btn btn-sm" type="button" data-action="reject-app" data-id="' + esc(a.id) + '">Decline</button>')
              : '') +
          '</div>' +
        '</div>' +
        '<div style="margin-top:9px;font-size:12.5px;font-weight:700;color:' + (flagged ? '#b91c1c' : '#065f46') + ';">' + esc(a.verdict) + '</div>' +
        '<ul class="forensic-list">' + a.findings.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '</div>';
    }).join('');

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Leasing, AI Search Syndication &amp; Fraud Shield</h1>' +
          '<p class="page-subtitle">Goes far beyond basic FolioScreen credit checks — catches AI-forged paystubs &amp; syndicates straight to Google Maps &amp; ChatGPT</p>' +
        '</div>' +
        '<button class="btn btn-indigo" type="button" data-action="boost-vacancies" ' + (state.vacanciesBoosted ? 'disabled' : '') + '>' +
          (state.vacanciesBoosted ? '&#10003; All 6 Channels Active' : '&#10022; 1-Click Activate All Channels') +
        '</button>' +
      '</div>' +

      '<div class="card mb-16">' +
        '<div class="card-header">' +
          '<div><h3 class="card-title">Multi-Asset Vacancy Syndication &amp; Local AI Discovery</h3><p class="card-sub">Push storage, residential, and commercial openings to portals plus Google Maps &amp; AI assistants</p></div>' +
        '</div>' +
        '<div class="grid-3">' + channelCards + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header">' +
          '<div><h3 class="card-title">AI Ghost-Tenant &amp; Paystub Fraud Shield</h3><p class="card-sub">Forensic PDF metadata, employer domain age, bank deposit matching &amp; VoIP screening</p></div>' +
          '<span class="badge badge-rose">1 High-Risk Flag Caught</span>' +
        '</div>' +
        '<div class="stack-md">' + appCards + '</div>' +
      '</div>';
  }

  function renderMaintenance(state) {
    var d = state.data;

    var woRows = d.workOrders.map(function (w) {
      var pBadge = w.priority === 'High' ? 'badge-rose' : w.priority === 'Normal' ? 'badge-amber' : 'badge-slate';
      var sBadge = w.status === 'Completed' ? 'badge-emerald' : w.status === 'Dispatched' ? 'badge-indigo' : 'badge-amber';
      return '<tr>' +
        '<td><strong>' + esc(w.id) + '</strong><div class="text-muted" style="font-size:11px;">' + esc(w.unit) + '</div></td>' +
        '<td><div style="font-weight:600;">' + esc(w.issue) + '</div><div class="text-muted" style="font-size:11.5px;margin-top:2px;">&#10022; AI Triage: ' + esc(w.aiTriage) + '</div></td>' +
        '<td><span class="badge ' + pBadge + '">' + esc(w.priority) + '</span></td>' +
        '<td>' + esc(w.vendor) + '<div class="text-muted" style="font-size:11px;">NTE $' + w.nte + '</div></td>' +
        '<td><span class="badge ' + sBadge + '">' + esc(w.status) + '</span></td>' +
        '<td class="text-right">' +
          (w.status === 'Open' ? '<button class="btn btn-xs btn-indigo" type="button" data-action="dispatch-wo" data-id="' + esc(w.id) + '">Dispatch</button>' :
           w.status === 'Dispatched' ? '<button class="btn btn-xs btn-emerald" type="button" data-action="complete-wo" data-id="' + esc(w.id) + '">Complete</button>' :
           '<span class="text-muted" style="font-size:11px;">Closed</span>') +
        '</td>' +
      '</tr>';
    }).join('');

    var queuedHtml = state.offlineQueue.map(function (q) {
      return '<div class="inspector-box" style="border-color:#fcd34d;background:#fffbeb;">' +
        '<div class="row-between"><strong>' + esc(q.location) + '</strong><span class="badge badge-amber">Queued Offline</span></div>' +
        '<div style="font-size:12px;margin-top:3px;">' + esc(q.result) + ' — ' + esc(q.notes) + '</div>' +
        '<div class="text-muted" style="font-size:11px;margin-top:2px;">' + esc(q.timestamp) + '</div>' +
      '</div>';
    }).join('');

    var syncedHtml = d.inspections.slice(0, 6).map(function (i) {
      return '<div class="inspector-box">' +
        '<div class="row-between"><strong>' + esc(i.location) + '</strong><span class="badge badge-emerald">Synced</span></div>' +
        '<div style="font-size:12px;margin-top:3px;">' + esc(i.result) + ' — ' + esc(i.notes) + '</div>' +
        '<div class="text-muted" style="font-size:11px;margin-top:2px;">' + esc(i.timestamp) + '</div>' +
      '</div>';
    }).join('');

    return '' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Maintenance, AI Triage &amp; Offline Field Inspections</h1>' +
          '<p class="page-subtitle">Fix AppFolio\'s basement/garage dead-zone failures — toggle Offline Mode below, log an inspection, then sync cleanly</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button class="btn ' + (state.offlineMode ? 'btn-amber' : '') + '" type="button" data-action="toggle-offline">' +
            (state.offlineMode ? '&#9888; Offline Mode ON (Click to Reconnect)' : 'Simulate Dead-Zone Offline Mode') +
          '</button>' +
          (state.offlineQueue.length > 0 ? '<button class="btn btn-emerald" type="button" data-action="sync-offline">Sync ' + state.offlineQueue.length + ' Queued Item(s)</button>' : '') +
        '</div>' +
      '</div>' +

      '<div class="card card-flush mb-16">' +
        '<div class="card-header" style="padding:14px 16px 8px;">' +
          '<div><h3 class="card-title">Active Work Orders with AI Photo Triage</h3><p class="card-sub">Diagnoses likely part/repair before sending a truck</p></div>' +
        '</div>' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Ticket</th><th>Issue &amp; AI Diagnosis</th><th>Priority</th><th>Vendor</th><th>Status</th><th class="text-right">Action</th></tr></thead>' +
            '<tbody>' + woRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="grid-main-side">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<div><h3 class="card-title">Offline-First Field Inspection Studio</h3><p class="card-sub">Walk concrete storage halls or basements with zero cell bars — logs save locally first</p></div>' +
            '<span class="badge ' + (state.offlineMode ? 'badge-amber' : 'badge-emerald') + '">' + (state.offlineMode ? 'Saving Locally' : 'Cloud Connected') + '</span>' +
          '</div>' +
          '<form id="inspection-form" class="stack-sm">' +
            '<div class="grid-2">' +
              '<div class="field-group"><label class="field-label">Asset Entity</label><select class="select" name="entity"><option value="storage">Tanna Storage LLC</option><option value="residential">Tanna Homes LLC</option><option value="commercial">Main Street Plaza LP</option></select></div>' +
              '<div class="field-group"><label class="field-label">Result</label><select class="select" name="result"><option value="Pass · Clean">Pass · Clean</option><option value="Action Needed">Action Needed</option><option value="Door/Latch Repair">Door/Latch Repair</option></select></div>' +
            '</div>' +
            '<div class="field-group"><label class="field-label">Unit / Location</label><input class="input" name="location" placeholder="e.g. Building A · Unit A-103 or Basement Duplex" required /></div>' +
            '<div class="field-group"><label class="field-label">Field Notes</label><textarea class="textarea" name="notes" rows="2" placeholder="Door seals intact, humidity 45%, photos attached locally..." required></textarea></div>' +
            '<button class="btn ' + (state.offlineMode ? 'btn-amber' : 'btn-emerald') + '" type="submit">' + (state.offlineMode ? 'Save to Offline Queue' : 'Save &amp; Sync Inspection') + '</button>' +
          '</form>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><h3 class="card-title">Inspection Log &amp; Local Queue</h3><span class="badge badge-slate">' + state.offlineQueue.length + ' Queued</span></div>' +
          '<div class="stack-sm">' + queuedHtml + syncedHtml + '</div>' +
        '</div>' +
      '</div>';
  }

  window.PropSignalViewsOps = {
    renderLeasing: renderLeasing,
    renderMaintenance: renderMaintenance
  };
})();
