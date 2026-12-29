(function () {
  var phonePersona = 'storage';
  var phoneGateOpening = false;
  var phoneRentPaid = false;
  var phoneCoiUploaded = false;
  var conciergeTab = 'ai';
  var conciergeReply = 'Ask me anything about PropSignal 2.0 — or click "Human <90s" for an instant live specialist callback.';
  var callbackRequested = false;
  var moveInPreselect = '';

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

  function toast(msg, tone) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast' + (tone ? ' toast-' + tone : '');
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function updateSidebarBadges(state) {
    var d = state.data;
    var openTasks = d.tasks.filter(function (t) { return !t.done; }).length;
    var lockedUnits = d.storageUnits.filter(function (u) { return u.status === 'auto-locked'; }).length;
    var turns = d.unitTurns.filter(function (t) { return t.stageIndex < 3; }).length;
    var coiIssues = d.commercialSuites.filter(function (s) { return s.coiStatus === 'expired' || s.coiStatus === 'expiring'; }).length;
    var fraudOpen = d.applicants.filter(function (a) { return a.riskLevel === 'high' && a.status === 'pending'; }).length;
    var openMaint = d.workOrders.filter(function (w) { return w.status !== 'Completed'; }).length;
    var ocrPending = d.ocrInvoices.filter(function (i) { return !i.posted; }).length;

    function setB(id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = String(val);
    }
    setB('badge-tasks', openTasks);
    setB('badge-storage', lockedUnits);
    setB('badge-turns', turns);
    setB('badge-coi', coiIssues);
    setB('badge-fraud', fraudOpen);
    setB('badge-maint', openMaint);
    setB('badge-ocr', ocrPending);
  }

  function updateTopbarAndOffline(state) {
    var ef = document.getElementById('entity-filter');
    if (ef && ef.value !== state.entityFilter) ef.value = state.entityFilter;

    var btn = document.getElementById('offline-toggle-btn');
    var dot = document.getElementById('offline-dot');
    var lbl = document.getElementById('offline-label');
    var qPill = document.getElementById('offline-queue-pill');
    var banner = document.getElementById('offline-banner');
    var bCount = document.getElementById('offline-banner-count');

    if (state.offlineMode) {
      btn.classList.add('is-offline');
      dot.className = 'status-dot dot-amber';
      lbl.textContent = 'Offline Mode';
      banner.classList.remove('hidden');
    } else {
      btn.classList.remove('is-offline');
      dot.className = 'status-dot dot-green';
      lbl.textContent = 'Online';
      banner.classList.add('hidden');
    }

    if (state.offlineQueue.length > 0) {
      qPill.textContent = String(state.offlineQueue.length);
      qPill.classList.remove('hidden');
    } else {
      qPill.classList.add('hidden');
    }
    if (bCount) bCount.textContent = state.offlineQueue.length + ' queued item(s)';
  }

  function render() {
    var state = window.PropSignalState.get();
    var main = document.getElementById('main-content');
    if (!main) return;

    // Highlight active sidebar tab
    var navItems = document.querySelectorAll('.nav-item[data-tab]');
    navItems.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === state.activeTab);
    });

    updateSidebarBadges(state);
    updateTopbarAndOffline(state);

    var tab = state.activeTab;
    if (tab === 'dashboard') main.innerHTML = window.PropSignalViewsCore.renderDashboard(state);
    else if (tab === 'ai-hub') main.innerHTML = window.PropSignalViewsCore.renderAiHub(state);
    else if (tab === 'calendar') main.innerHTML = window.PropSignalViewsCore.renderCalendar(state);
    else if (tab === 'compare') main.innerHTML = window.PropSignalViewsCore.renderCompare(state);
    else if (tab === 'storage') main.innerHTML = window.PropSignalViewsAssets.renderStorage(state);
    else if (tab === 'residential') main.innerHTML = window.PropSignalViewsAssets.renderResidential(state);
    else if (tab === 'commercial') main.innerHTML = window.PropSignalViewsAssets.renderCommercial(state);
    else if (tab === 'leasing') main.innerHTML = window.PropSignalViewsOps.renderLeasing(state);
    else if (tab === 'maintenance') main.innerHTML = window.PropSignalViewsOps.renderMaintenance(state);
    else if (tab === 'accounting') main.innerHTML = window.PropSignalViewsFinance.renderAccounting(state);
    else if (tab === 'reports') main.innerHTML = window.PropSignalViewsFinance.renderReports(state);
    else main.innerHTML = window.PropSignalViewsCore.renderDashboard(state);
  }

  function closeSidebarMobile() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
  }

  function openModal(modalId) {
    document.getElementById('modal-overlay').classList.remove('hidden');
    ['cmd-modal', 'tenant-modal', 'movein-modal'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', id !== modalId);
    });
  }

  function closeModals() {
    document.getElementById('modal-overlay').classList.add('hidden');
    ['cmd-modal', 'tenant-modal', 'movein-modal'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  }

  // Ask Your Portfolio Natural-Language Engine
  function executeCommandQuery(rawQuery) {
    var q = (rawQuery || '').trim();
    var lower = q.toLowerCase();
    var state = window.PropSignalState.get();
    var d = state.data;
    var resultsEl = document.getElementById('cmd-results');
    if (!resultsEl) return;

    // Live command: Unlock / Lock storage unit
    var gateMatch = lower.match(/(unlock|lock)\s+([abc]-?\d{3})/i);
    if (gateMatch) {
      var cmdAction = gateMatch[1].toLowerCase();
      var rawCode = gateMatch[2].toUpperCase();
      if (rawCode.indexOf('-') === -1) rawCode = rawCode.slice(0, 1) + '-' + rawCode.slice(1);
      var unit = d.storageUnits.find(function (u) { return u.id === rawCode; });
      if (!unit) {
        resultsEl.innerHTML = '<div class="cmd-answer-card">Could not find unit <strong>' + esc(rawCode) + '</strong>. Try A-104, B-204, or C-302.</div>';
        return;
      }
      if (unit.status === 'vacant') {
        resultsEl.innerHTML = '<div class="cmd-answer-card">Unit <strong>' + esc(unit.id) + '</strong> is currently vacant — use the 90-Second Move-In flow to rent it first.</div>';
        return;
      }
      if ((cmdAction === 'unlock' && unit.status === 'auto-locked') || (cmdAction === 'lock' && unit.status !== 'auto-locked')) {
        window.PropSignalState.toggleGate(unit.id);
      }
      window.PropSignalState.selectStorageUnit(unit.id);
      render();
      resultsEl.innerHTML = '<div class="cmd-answer-card">' +
        '<strong>Cloud Gate Command Executed</strong><br/>' +
        'Unit <strong>' + esc(unit.id) + '</strong> (' + esc(unit.tenant) + ') is now <strong>' + (unit.status === 'auto-locked' ? 'LOCKED' : 'UNLOCKED') + '</strong>. Event logged on the Facility Map.<br/>' +
        '<button class="btn btn-sm btn-emerald mt-12" type="button" data-action="cmd-jump" data-tab="storage">Open Facility Map</button>' +
      '</div>';
      toast('Gate ' + (unit.status === 'auto-locked' ? 'LOCKED' : 'UNLOCKED') + ' on ' + unit.id, 'indigo');
      return;
    }

    if (lower.indexOf('late') !== -1 || lower.indexOf('delinq') !== -1 || lower.indexOf('owe') !== -1 || lower.indexOf('past due') !== -1) {
      var stLate = d.storageUnits.filter(function (u) { return u.balance > 0; });
      var resLate = d.residentialProperties.filter(function (p) { return p.balance > 0; });
      var total = stLate.reduce(function (s, u) { return s + u.balance; }, 0) + resLate.reduce(function (s, p) { return s + p.balance; }, 0);
      var lines = stLate.map(function (u) { return '• Storage <strong>' + u.id + '</strong> (' + esc(u.tenant) + '): ' + fmt(u.balance) + ' — ' + (u.status === 'auto-locked' ? 'Gate Locked' : 'Unlocked'); })
        .concat(resLate.map(function (p) { return '• Residential <strong>' + esc(p.name) + '</strong> (' + esc(p.tenant) + '): ' + fmt(p.balance); }));
      resultsEl.innerHTML = '<div class="cmd-answer-card"><strong>Total Past-Due Balance: ' + fmt(total) + '</strong><div class="mt-12" style="font-size:12.5px;">' + lines.join('<br/>') + '</div>' +
        '<button class="btn btn-sm btn-indigo mt-12" type="button" data-action="cmd-jump" data-tab="storage">Open Lien &amp; Gate Tracker</button></div>';
      return;
    }

    if (lower.indexOf('coi') !== -1 || lower.indexOf('insurance') !== -1 || lower.indexOf('expire') !== -1) {
      var bad = d.commercialSuites.filter(function (s) { return s.coiStatus === 'expired' || s.coiStatus === 'expiring'; });
      resultsEl.innerHTML = '<div class="cmd-answer-card"><strong>' + bad.length + ' Commercial COI Alert(s)</strong><div class="mt-12" style="font-size:12.5px;">' +
        (bad.length ? bad.map(function (s) { return '• <strong>' + esc(s.label) + '</strong> (' + esc(s.tenant) + ') — ' + s.coiStatus.toUpperCase() + ' (' + esc(s.coiExpiry) + ')'; }).join('<br/>') : 'All commercial tenants are COI compliant!') +
        '</div><button class="btn btn-sm btn-indigo mt-12" type="button" data-action="cmd-jump" data-tab="commercial">Open Commercial Stack Plan</button></div>';
      return;
    }

    if (lower.indexOf('vacan') !== -1 || lower.indexOf('loss') !== -1 || lower.indexOf('burn') !== -1) {
      var stLoss = d.storageUnits.filter(function (u) { return u.status === 'vacant' || u.status === 'maintenance'; }).reduce(function (s, u) { return s + u.rate / 30; }, 0);
      var resLoss = d.residentialProperties.filter(function (p) { return p.status !== 'occupied'; }).reduce(function (s, p) { return s + p.rent / 30; }, 0);
      var comLoss = d.commercialSuites.filter(function (c) { return !c.leased; }).reduce(function (s, c) { return s + (c.baseRent + c.nnnEscrow) / 30; }, 0);
      resultsEl.innerHTML = '<div class="cmd-answer-card"><strong>Portfolio Daily Vacancy Burn: -' + fmt(stLoss + resLoss + comLoss) + '/day</strong><div class="mt-12" style="font-size:12.5px;">' +
        '• Self-Storage: -' + fmt(stLoss) + '/day<br/>• Residential: -' + fmt(resLoss) + '/day<br/>• Commercial Suite 202: -' + fmt(comLoss) + '/day</div>' +
        '<button class="btn btn-sm btn-emerald mt-12" type="button" data-action="cmd-jump" data-tab="leasing">Boost All Vacancies</button></div>';
      return;
    }

    if (lower.indexOf('noi') !== -1 || lower.indexOf('compare') !== -1 || lower.indexOf('profit') !== -1 || lower.indexOf('cash') !== -1) {
      var dec = d.monthlyFinancials[d.monthlyFinancials.length - 1];
      resultsEl.innerHTML = '<div class="cmd-answer-card"><strong>December Net Operating Income by Asset Class</strong><div class="mt-12" style="font-size:12.5px;">' +
        '• Main Street Plaza LP (Commercial): <strong>' + fmt(dec.commercial.income - dec.commercial.expense) + '</strong><br/>' +
        '• Tanna Homes LLC (Residential): <strong>' + fmt(dec.residential.income - dec.residential.expense) + '</strong><br/>' +
        '• Tanna Storage LLC (Self-Storage): <strong>' + fmt(dec.storage.income - dec.storage.expense) + '</strong></div>' +
        '<button class="btn btn-sm btn-indigo mt-12" type="button" data-action="cmd-jump" data-tab="reports">Open Owner Packet</button></div>';
      return;
    }

    if (lower.indexOf('fraud') !== -1 || lower.indexOf('screen') !== -1 || lower.indexOf('marcus') !== -1) {
      resultsEl.innerHTML = '<div class="cmd-answer-card"><strong>AI Fraud Shield Alert</strong><div class="mt-12" style="font-size:12.5px;">' +
        '<strong>Marcus Vance</strong> (818 Cedar Ln · Unit B) scored <strong>91/100 Fraud Risk</strong> due to Canva-edited paystub PDF metadata, 11-day-old employer domain &amp; VoIP burner number.</div>' +
        '<button class="btn btn-sm btn-rose mt-12" type="button" data-action="cmd-jump" data-tab="leasing">Review Forensic Report</button></div>';
      return;
    }

    resultsEl.innerHTML = '<div class="cmd-answer-card"><strong>Instant Portfolio Summary</strong><div class="mt-12" style="font-size:12.5px;">' +
      'I understand questions about <em>late rent</em>, <em>COI expirations</em>, <em>daily vacancy loss</em>, <em>NOI by asset class</em>, <em>fraud alerts</em>, and direct commands like <strong>"Unlock B-204"</strong> or <strong>"Lock A-104"</strong>.' +
      '</div></div>';
  }

  // Tenant & Renter Mobile App Preview
  function renderPhoneScreen() {
    var screen = document.getElementById('phone-screen');
    if (!screen) return;
    document.querySelectorAll('.phone-tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-persona') === phonePersona);
    });

    if (phonePersona === 'storage') {
      screen.innerHTML = '' +
        '<div style="font-size:11px;font-weight:700;color:#059669;text-transform:uppercase;">Oak Creek Self-Storage</div>' +
        '<div style="font-size:17px;font-weight:800;">Hi, Hannah Reyes</div>' +
        '<div class="inspector-box" style="background:#fff;">' +
          '<div class="row-between"><strong>Unit A-101 · 5x10 Climate</strong><span class="badge badge-emerald">Active</span></div>' +
          '<div class="text-muted" style="font-size:11.5px;margin-top:4px;">Temp: 68°F · Humidity: 44%</div>' +
          '<div style="margin-top:6px;font-size:12px;">Keypad PIN: <strong class="font-mono">482913</strong></div>' +
        '</div>' +
        '<button class="phone-gate-btn ' + (phoneGateOpening ? 'opening' : '') + '" type="button" data-action="phone-open-gate">' +
          (phoneGateOpening ? '&#10003; Main Gate Opening… (8s)' : '&#128275; Tap to Open Main Gate') +
        '</button>' +
        '<div class="inspector-box" style="background:#fff;">' +
          '<div class="row-between"><span style="font-size:12px;">Next Autopay</span><strong>$95.00 · Jan 1</strong></div>' +
          '<div style="font-size:11px;color:#059669;margin-top:2px;">$0 ACH Processing Fee</div>' +
        '</div>';
    } else if (phonePersona === 'residential') {
      screen.innerHTML = '' +
        '<div style="font-size:11px;font-weight:700;color:#4f46e5;text-transform:uppercase;">Tanna Homes Resident</div>' +
        '<div style="font-size:17px;font-weight:800;">Hi, Jordan &amp; Maya</div>' +
        '<div class="inspector-box" style="background:#fff;">' +
          '<div style="font-size:12px;color:#64748b;">412 Maple Ridge Dr</div>' +
          '<div style="font-size:24px;font-weight:800;margin:4px 0;">' + (phoneRentPaid ? '$0.00' : '$2,250.00') + '</div>' +
          '<span class="badge badge-emerald">$0.00 ACH Fee Forever</span>' +
        '</div>' +
        '<button class="btn ' + (phoneRentPaid ? 'btn-emerald' : 'btn-indigo') + '" style="width:100%;height:42px;" type="button" data-action="phone-pay-rent">' +
          (phoneRentPaid ? '&#10003; Paid via $0 ACH — Receipt Sent' : '1-Tap Pay Rent ($0 Fee)') +
        '</button>' +
        '<div class="inspector-box" style="background:#fff;">' +
          '<div style="font-weight:700;font-size:12.5px;">Snap-to-Fix Maintenance</div>' +
          '<div class="text-muted" style="font-size:11.5px;margin-top:2px;">Upload a photo — AI diagnoses &amp; books your preferred vendor automatically.</div>' +
          '<button class="btn btn-sm mt-12" style="width:100%;" type="button" data-action="phone-fake-toast">Attach Repair Photo</button>' +
        '</div>';
    } else {
      screen.innerHTML = '' +
        '<div style="font-size:11px;font-weight:700;color:#0f172a;text-transform:uppercase;">Main Street Plaza LP</div>' +
        '<div style="font-size:17px;font-weight:800;">Verde Kitchen · Ste 102</div>' +
        '<div class="inspector-box" style="background:#fff;">' +
          '<div class="row-between"><span style="font-size:12px;">Base Rent</span><strong>$4,950/mo</strong></div>' +
          '<div class="row-between" style="margin-top:4px;"><span style="font-size:12px;">NNN/CAM Escrow</span><strong>$1,645/mo</strong></div>' +
          '<div class="row-between" style="margin-top:6px;padding-top:6px;border-top:1px solid #e2e8f0;"><span style="font-size:12px;font-weight:700;">Total Monthly</span><strong>$6,595/mo</strong></div>' +
        '</div>' +
        '<div class="inspector-box" style="background:' + (phoneCoiUploaded ? '#ecfdf5' : '#fffbeb') + ';border-color:' + (phoneCoiUploaded ? '#6ee7b7' : '#fcd34d') + ';">' +
          '<div class="row-between"><strong>Insurance COI</strong><span class="badge ' + (phoneCoiUploaded ? 'badge-emerald' : 'badge-amber') + '">' + (phoneCoiUploaded ? 'Verified' : 'Expiring Soon') + '</span></div>' +
          '<div style="font-size:11.5px;margin-top:4px;">' + (phoneCoiUploaded ? 'Renewed through Dec 2027.' : 'Current certificate expires Jan 12, 2027.') + '</div>' +
          '<button class="btn btn-sm ' + (phoneCoiUploaded ? 'btn-emerald' : 'btn-amber') + ' mt-12" style="width:100%;" type="button" data-action="phone-upload-coi">' + (phoneCoiUploaded ? '&#10003; COI Uploaded &amp; Verified' : '1-Tap Upload New COI PDF') + '</button>' +
        '</div>';
    }
  }

  // 90-Second Self-Serve Storage Move-In Modal
  function renderMoveInModal() {
    var body = document.getElementById('movein-body');
    if (!body) return;
    var state = window.PropSignalState.get();
    var vacant = state.data.storageUnits.filter(function (u) { return u.status === 'vacant'; });
    if (vacant.length === 0) {
      body.innerHTML = '<div class="inspector-box">All 20 Oak Creek Self-Storage units are currently occupied! Reset demo to test move-in again.</div>';
      return;
    }
    var opts = vacant.map(function (u) {
      var sel = moveInPreselect === u.id ? ' selected' : '';
      return '<option value="' + esc(u.id) + '"' + sel + '>Unit ' + esc(u.id) + ' · ' + esc(u.size) + ' (' + esc(u.building.split(' · ')[1]) + ') — $' + u.rate + '/mo</option>';
    }).join('');

    body.innerHTML = '' +
      '<form id="movein-form" class="stack-sm">' +
        '<div class="field-group"><label class="field-label">1. Pick Vacant Unit</label><select class="select" name="unitId">' + opts + '</select></div>' +
        '<div class="field-group"><label class="field-label">2. Renter Full Name</label><input class="input" name="tenantName" placeholder="e.g. Samantha Carter" required /></div>' +
        '<div class="field-group"><label class="field-label">3. Email for Receipt &amp; Gate PIN</label><input class="input" type="email" name="email" placeholder="samantha@example.com" required /></div>' +
        '<div class="inspector-box" style="background:#ecfdf5;border-color:#6ee7b7;font-size:12px;">' +
          '<strong>Instant Provisioning:</strong> Completing this flow signs the e-lease, posts first month\'s rent via <strong>$0 ACH</strong>, pushes a fresh 6-digit gate PIN, and flips the unit <strong>ACTIVE (Green)</strong> on the Facility Map.' +
        '</div>' +
        '<button class="btn btn-emerald" type="submit" style="height:40px;">Complete Move-In &amp; Push Gate PIN</button>' +
      '</form>';
  }

  // Concierge Support Widget
  function renderConcierge() {
    var body = document.getElementById('concierge-body');
    if (!body) return;
    document.querySelectorAll('.concierge-tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-ctab') === conciergeTab);
    });

    if (conciergeTab === 'ai') {
      body.innerHTML = '' +
        '<div class="inspector-box" style="background:#eef2ff;border-color:#c7d2fe;font-size:12.5px;margin-bottom:10px;">' + esc(conciergeReply) + '</div>' +
        '<div class="row-wrap" style="margin-bottom:8px;">' +
          '<button class="chip" type="button" data-action="concierge-q" data-q="gates">How do cloud gates sync?</button>' +
          '<button class="chip" type="button" data-action="concierge-q" data-q="cam">How does NNN CAM work?</button>' +
        '</div>' +
        '<form id="concierge-ai-form" class="row-between" style="gap:6px;">' +
          '<input class="input" name="msg" style="flex:1;" placeholder="Ask support anything..." required />' +
          '<button class="btn btn-sm btn-indigo" type="submit">Ask</button>' +
        '</form>';
    } else if (conciergeTab === 'human') {
      body.innerHTML = callbackRequested
        ? '<div class="inspector-box" style="background:#ecfdf5;border-color:#6ee7b7;font-size:12.5px;"><strong>&#10003; Specialist Callback Queued!</strong><div class="mt-12">Direct phone ring arriving in <strong>~45 seconds</strong> — zero ticket loops or waiting days like AppFolio.</div></div>'
        : '<div class="stack-sm">' +
            '<div style="font-size:12.5px;color:#334155;">Tired of slow ticket-only support? Request a live property-ops specialist callback in under 90 seconds.</div>' +
            '<input class="input" id="callback-phone" placeholder="Your mobile number" value="(512) 555-0194" />' +
            '<button class="btn btn-emerald" type="button" data-action="request-callback">Call Me Back (&lt; 90 sec)</button>' +
          '</div>';
    } else {
      body.innerHTML = '' +
        '<form id="concierge-idea-form" class="stack-sm">' +
          '<div style="font-size:12.5px;color:#334155;">Tell us what would make Aunt Tanna\'s day easier across Storage, Houses, or Commercial:</div>' +
          '<textarea class="textarea" name="idea" rows="3" placeholder="e.g. Add boat trailer license plate OCR at Lot C gate..." required></textarea>' +
          '<button class="btn btn-indigo" type="submit">Send Feature Idea</button>' +
        '</form>';
    }
  }

  // Event Listeners
  document.addEventListener('click', function (e) {
    var tabBtn = e.target.closest('[data-tab]');
    if (tabBtn && tabBtn.getAttribute('data-action') !== 'cmd-jump') {
      var nextTab = tabBtn.getAttribute('data-tab');
      window.PropSignalState.setTab(nextTab);
      closeSidebarMobile();
      render();
      window.scrollTo(0, 0);
      return;
    }

    var actionEl = e.target.closest('[data-action]');
    if (!actionEl) {
      if (e.target.id === 'modal-overlay') closeModals();
      return;
    }

    var action = actionEl.getAttribute('data-action');
    var id = actionEl.getAttribute('data-id');

    if (action === 'close-modals') { closeModals(); return; }
    if (action === 'open-cmd') {
      openModal('cmd-modal');
      setTimeout(function () {
        var inp = document.getElementById('cmd-input');
        if (inp) inp.focus();
      }, 40);
      return;
    }
    if (action === 'run-cmd') {
      executeCommandQuery(document.getElementById('cmd-input').value);
      return;
    }
    if (action === 'cmd-preset') {
      var q = actionEl.getAttribute('data-query');
      document.getElementById('cmd-input').value = q;
      executeCommandQuery(q);
      return;
    }
    if (action === 'cmd-jump') {
      window.PropSignalState.setTab(actionEl.getAttribute('data-tab'));
      closeModals();
      render();
      return;
    }
    if (action === 'open-movein') {
      moveInPreselect = actionEl.getAttribute('data-unit') || '';
      renderMoveInModal();
      openModal('movein-modal');
      return;
    }
    if (action === 'switch-phone-tab') {
      phonePersona = actionEl.getAttribute('data-persona');
      renderPhoneScreen();
      return;
    }
    if (action === 'phone-open-gate') {
      phoneGateOpening = true;
      renderPhoneScreen();
      toast('Main Gate signaled — opening for 8 seconds', 'emerald');
      setTimeout(function () { phoneGateOpening = false; renderPhoneScreen(); }, 2500);
      return;
    }
    if (action === 'phone-pay-rent') {
      phoneRentPaid = true;
      renderPhoneScreen();
      toast('Rent paid via $0 ACH — zero tenant fee!', 'emerald');
      return;
    }
    if (action === 'phone-upload-coi') {
      phoneCoiUploaded = true;
      window.PropSignalState.chaseCoi('STE-102');
      renderPhoneScreen();
      render();
      toast('Commercial COI verified & synced to Stack Plan', 'emerald');
      return;
    }
    if (action === 'phone-fake-toast') {
      toast('Photo attached & queued for AI Maintenance Triage', 'indigo');
      return;
    }
    if (action === 'toggle-concierge') {
      var panel = document.getElementById('concierge-panel');
      panel.classList.toggle('hidden');
      if (!panel.classList.contains('hidden')) renderConcierge();
      return;
    }
    if (action === 'switch-concierge-tab') {
      conciergeTab = actionEl.getAttribute('data-ctab');
      renderConcierge();
      return;
    }
    if (action === 'concierge-q') {
      var topic = actionEl.getAttribute('data-q');
      conciergeReply = topic === 'gates'
        ? 'PropSignal integrates directly with PTI, SpiderDoor, Janus & Nokē cloud gate controllers. Delinquent units auto-lock on schedule and unlock seconds after payment.'
        : 'Every commercial suite stores its square footage & pro-rata %. Editing annual Tax, Insurance, or CAM pools updates true-up statements live.';
      renderConcierge();
      return;
    }
    if (action === 'request-callback') {
      callbackRequested = true;
      renderConcierge();
      toast('Live specialist callback queued (< 90 seconds)', 'emerald');
      return;
    }

    // Domain Actions
    if (action === 'select-unit') { window.PropSignalState.selectStorageUnit(id); render(); }
    else if (action === 'toggle-gate') {
      var u = window.PropSignalState.toggleGate(id);
      if (u) toast('Unit ' + u.id + ' gate ' + (u.status === 'auto-locked' ? 'LOCKED' : 'UNLOCKED'), u.status === 'auto-locked' ? 'rose' : 'emerald');
      render();
    }
    else if (action === 'regen-pin') {
      var np = window.PropSignalState.regenPin(id);
      if (np) toast('New Gate PIN ' + np + ' pushed to controller', 'indigo');
      render();
    }
    else if (action === 'advance-lien') {
      var lc = window.PropSignalState.advanceLienStep(id);
      if (lc) toast('Advanced TX Ch. 59 lien stage for ' + id, 'amber');
      render();
    }
    else if (action === 'apply-dynamic-rates') {
      window.PropSignalState.applyDynamicRates();
      toast('AI Dynamic Street Rates applied to vacant units', 'emerald');
      render();
    }
    else if (action === 'advance-turn') {
      var t = window.PropSignalState.advanceTurnStage(id);
      if (t) toast('Turn moved forward: ' + t.unit, 'emerald');
      render();
    }
    else if (action === 'send-renewal') {
      window.PropSignalState.sendRenewalOffer(id);
      toast('AI renewal offer sent with e-sign link', 'indigo');
      render();
    }
    else if (action === 'select-suite') { window.PropSignalState.selectCommercialSuite(id); render(); }
    else if (action === 'chase-coi') {
      window.PropSignalState.chaseCoi(id);
      toast('COI renewal verified & updated on Stack Plan', 'emerald');
      render();
    }
    else if (action === 'apply-escalation') {
      var su = window.PropSignalState.applyEscalation(id);
      if (su) toast('Applied CPI escalation — new base rent ' + fmt(su.baseRent) + '/mo', 'emerald');
      render();
    }
    else if (action === 'generate-nnn') {
      window.PropSignalState.generateNnnTrueUp();
      toast('NNN/CAM true-up statements generated for all suites', 'emerald');
      render();
    }
    else if (action === 'boost-vacancies') {
      window.PropSignalState.boostAllVacancies();
      toast('All vacancies pushed to Google Maps, Zillow, SpareFoot, LoopNet & ChatGPT Search', 'indigo');
      render();
    }
    else if (action === 'approve-app') {
      window.PropSignalState.approveApplicant(id);
      toast('Applicant approved & e-sign lease dispatched', 'emerald');
      render();
    }
    else if (action === 'reject-app') {
      window.PropSignalState.rejectApplicant(id);
      toast('Applicant blocked by Fraud Shield', 'rose');
      render();
    }
    else if (action === 'dispatch-wo') {
      window.PropSignalState.dispatchWorkOrder(id);
      toast('Vendor dispatched with AI triage notes', 'indigo');
      render();
    }
    else if (action === 'complete-wo') {
      window.PropSignalState.completeWorkOrder(id);
      toast('Work order marked Completed', 'emerald');
      render();
    }
    else if (action === 'toggle-offline') {
      var res = window.PropSignalState.toggleOfflineMode();
      if (res.offlineMode) toast('Offline Field Mode active — inspections save locally', 'amber');
      else toast(res.syncedCount > 0 ? 'Reconnected & synced ' + res.syncedCount + ' queued inspection(s)' : 'Back Online', 'emerald');
      render();
    }
    else if (action === 'sync-offline') {
      var cnt = window.PropSignalState.syncOfflineQueue();
      toast('Synced ' + cnt + ' offline inspection(s) to cloud', 'emerald');
      render();
    }
    else if (action === 'ocr-post') {
      var inv = window.PropSignalState.ocrPostInvoice(id);
      if (inv) toast('Posted OCR bill & auto-split across LLCs: ' + inv.vendor, 'indigo');
      render();
    }
    else if (action === 'reconcile-tx') {
      window.PropSignalState.reconcileBankItem(id);
      toast('Bank transaction matched to GL', 'emerald');
      render();
    }
    else if (action === 'reconcile-all') {
      var rc = window.PropSignalState.reconcileAllBank();
      toast('Auto-reconciled ' + rc + ' bank feed transaction(s)', 'emerald');
      render();
    }
    else if (action === 'export-1099') {
      window.PropSignalState.export1099Package();
      toast('CPA-ready 1099-NEC Tax Package exported', 'emerald');
      render();
    }
    else if (action === 'send-packet') {
      window.PropSignalState.sendOwnerPacket();
      toast('Q4 Owner Executive Packet distributed', 'emerald');
      render();
    }
    else if (action === 'print-packet') {
      window.print();
    }
    else if (action === 'sim-ai') {
      window.PropSignalState.runAiSimulation(id);
      toast('AI Performer simulation executed', 'indigo');
      render();
    }
    else if (action === 'toggle-task') {
      window.PropSignalState.toggleTaskDone(id);
      render();
    }
    else if (action === 'filter-calendar') {
      window.PropSignalState.setCalendarFilter(actionEl.getAttribute('data-filter'));
      render();
    }
    else if (action === 'filter-compare') {
      window.PropSignalState.setCompareFilter(actionEl.getAttribute('data-filter'));
      render();
    }
  });

  document.addEventListener('change', function (e) {
    var target = e.target;
    if (target.id === 'entity-filter') {
      window.PropSignalState.setEntityFilter(target.value);
      render();
      return;
    }
    var action = target.getAttribute('data-action');
    if (action === 'toggle-syndication') {
      window.PropSignalState.toggleSyndication(target.getAttribute('data-id'));
      render();
    } else if (action === 'toggle-ai') {
      window.PropSignalState.toggleAiPerformer(target.getAttribute('data-id'));
      render();
    } else if (action === 'toggle-packet') {
      window.PropSignalState.togglePacketSection(target.getAttribute('data-key'));
      render();
    }
  });

  document.addEventListener('input', function (e) {
    var camField = e.target.getAttribute('data-cam-field');
    if (!camField) return;
    window.PropSignalState.updateCamPool(camField, e.target.value);
    var activeVal = e.target.value;
    render();
    var ref = document.querySelector('[data-cam-field="' + camField + '"]');
    if (ref) {
      ref.value = activeVal;
      ref.focus();
      try { ref.setSelectionRange(activeVal.length, activeVal.length); } catch (err) {}
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form.id === 'inspection-form') {
      e.preventDefault();
      var fd = new FormData(form);
      window.PropSignalState.addFieldInspection({
        entity: fd.get('entity'),
        location: fd.get('location'),
        result: fd.get('result'),
        notes: fd.get('notes')
      });
      var isOff = window.PropSignalState.get().offlineMode;
      toast(isOff ? 'Saved to Offline Queue — ready to sync when online' : 'Field inspection saved & synced', isOff ? 'amber' : 'emerald');
      render();
    } else if (form.id === 'movein-form') {
      e.preventDefault();
      var mfd = new FormData(form);
      var unit = window.PropSignalState.completeSelfMoveIn(mfd.get('unitId'), mfd.get('tenantName'), mfd.get('email'));
      closeModals();
      window.PropSignalState.setTab('storage');
      render();
      if (unit) toast('Move-in live! Unit ' + unit.id + ' assigned · Gate PIN ' + unit.pin, 'emerald');
    } else if (form.id === 'concierge-ai-form') {
      e.preventDefault();
      var msg = new FormData(form).get('msg');
      conciergeReply = 'Got it ("' + msg + '"). All 3 asset classes share one ledger, gate controller sync, and offline field queue — want a quick specialist callback?';
      renderConcierge();
    } else if (form.id === 'concierge-idea-form') {
      e.preventDefault();
      form.reset();
      toast('Feature suggestion logged to Tanna Properties roadmap!', 'indigo');
      document.getElementById('concierge-panel').classList.add('hidden');
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openModal('cmd-modal');
      setTimeout(function () {
        var inp = document.getElementById('cmd-input');
        if (inp) inp.focus();
      }, 40);
    } else if (e.key === 'Escape') {
      closeModals();
    } else if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'cmd-input') {
      e.preventDefault();
      executeCommandQuery(document.activeElement.value);
    }
  });

  // Topbar Static Buttons
  document.getElementById('cmd-trigger-btn').addEventListener('click', function () {
    openModal('cmd-modal');
    setTimeout(function () {
      var inp = document.getElementById('cmd-input');
      if (inp) inp.focus();
    }, 40);
  });

  document.getElementById('tenant-preview-btn').addEventListener('click', function () {
    renderPhoneScreen();
    openModal('tenant-modal');
  });

  document.getElementById('offline-toggle-btn').addEventListener('click', function () {
    var res = window.PropSignalState.toggleOfflineMode();
    if (res.offlineMode) toast('Offline Field Mode ON — inspections queue locally', 'amber');
    else toast(res.syncedCount > 0 ? 'Reconnected & synced ' + res.syncedCount + ' inspection(s)' : 'Back Online', 'emerald');
    render();
  });

  document.getElementById('reset-demo-btn').addEventListener('click', function () {
    window.PropSignalState.resetDemo();
    phoneRentPaid = false;
    phoneCoiUploaded = false;
    callbackRequested = false;
    toast('PropSignal 2.0 demo data reset', 'slate');
    render();
  });

  document.getElementById('sidebar-open-btn').addEventListener('click', function () {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebar-backdrop').classList.add('open');
  });
  document.getElementById('sidebar-close-btn').addEventListener('click', closeSidebarMobile);
  document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebarMobile);

  // Initial Render
  render();
})();
