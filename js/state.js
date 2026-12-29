(function () {
  var STORAGE_KEY = 'propsignal_v2_state';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createInitialState() {
    var base = clone(window.PropSignalData);
    return {
      activeTab: 'dashboard',
      entityFilter: 'all',
      compareFilter: 'all',
      calendarFilter: 'all',
      selectedUnitId: 'A-104',
      selectedSuiteId: 'STE-103',
      offlineMode: false,
      offlineQueue: [],
      dynamicRatesApplied: false,
      nnnGenerated: false,
      vacanciesBoosted: false,
      taxExported: false,
      packetSentAt: null,
      packetSections: {
        summary: true,
        pnl: true,
        delinquency: true,
        storage: true,
        commercial: true,
        maintenance: true
      },
      aiLastSim: {},
      activityLog: [
        { time: '9:12 AM', text: 'AI Fraud Shield flagged Marcus Vance paystub PDF metadata (818 Cedar B).' },
        { time: '8:00 AM', text: 'Cloud Gate Controller synced 20 units at Oak Creek Self-Storage.' },
        { time: '7:00 AM', text: 'Delinquency Autopilot verified gate auto-locks on A-104, B-204 & C-302.' }
      ],
      data: base
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.data || !parsed.data.storageUnits) {
        return createInitialState();
      }
      return parsed;
    } catch (err) {
      return createInitialState();
    }
  }

  var state = loadState();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors in restricted file:// contexts
    }
  }

  function logActivity(text) {
    var now = new Date();
    var time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    state.activityLog.unshift({ time: time, text: text });
    if (state.activityLog.length > 20) state.activityLog.pop();
  }

  window.PropSignalState = {
    get: function () {
      return state;
    },

    resetDemo: function () {
      state = createInitialState();
      save();
    },

    setTab: function (tab) {
      state.activeTab = tab;
      save();
    },

    setEntityFilter: function (entity) {
      state.entityFilter = entity;
      save();
    },

    setCompareFilter: function (filter) {
      state.compareFilter = filter;
      save();
    },

    setCalendarFilter: function (filter) {
      state.calendarFilter = filter;
      save();
    },

    selectStorageUnit: function (unitId) {
      state.selectedUnitId = unitId;
      save();
    },

    selectCommercialSuite: function (suiteId) {
      state.selectedSuiteId = suiteId;
      save();
    },

    toggleGate: function (unitId) {
      var unit = state.data.storageUnits.find(function (u) { return u.id === unitId; });
      if (!unit || unit.status === 'vacant') return null;
      var stamp = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      if (unit.status === 'auto-locked') {
        unit.status = 'active';
        unit.lastAccess = 'Unlocked manually · ' + stamp;
        unit.gateLog.unshift('Today ' + stamp + ' · Gate Unlocked (Command Center)');
        logActivity('Cloud Gate UNLOCKED on Storage Unit ' + unit.id + '.');
      } else {
        unit.status = 'auto-locked';
        unit.lastAccess = 'Locked manually · ' + stamp;
        unit.gateLog.unshift('Today ' + stamp + ' · Gate Locked (Cloud Override)');
        logActivity('Cloud Gate LOCKED on Storage Unit ' + unit.id + '.');
      }
      save();
      return unit;
    },

    regenPin: function (unitId) {
      var unit = state.data.storageUnits.find(function (u) { return u.id === unitId; });
      if (!unit || unit.status === 'vacant') return null;
      var nextPin = String(Math.floor(100000 + Math.random() * 899999));
      unit.pin = nextPin;
      unit.gateLog.unshift('Just now · New Gate PIN pushed to controller');
      logActivity('Generated fresh keypad PIN for Unit ' + unit.id + ' & synced to gate.');
      save();
      return nextPin;
    },

    advanceLienStep: function (unitId) {
      var lc = state.data.lienCases.find(function (c) { return c.unitId === unitId; });
      if (!lc) return null;
      var maxIdx = state.data.lienStages.length - 1;
      if (lc.stageIndex < maxIdx) {
        lc.stageIndex += 1;
        lc.nextAction = lc.stageIndex === maxIdx ? 'Auction scheduled — ready to publish' : 'Proceed to ' + state.data.lienStages[lc.stageIndex + 1];
        logActivity('Advanced TX Ch. 59 lien stage for ' + unitId + ' to ' + state.data.lienStages[lc.stageIndex] + '.');
        save();
      }
      return lc;
    },

    applyDynamicRates: function () {
      state.data.storageUnits.forEach(function (u) {
        if (u.status === 'vacant') {
          u.rate = u.suggestedRate;
        }
      });
      state.dynamicRatesApplied = true;
      logActivity('Applied AI Dynamic Street Rates across all vacant Oak Creek storage units.');
      save();
    },

    completeSelfMoveIn: function (unitId, tenantName, email) {
      var unit = state.data.storageUnits.find(function (u) { return u.id === unitId; });
      if (!unit) return null;
      var pin = String(Math.floor(100000 + Math.random() * 899999));
      unit.tenant = tenantName.trim();
      unit.email = (email || 'new.renter@example.com').trim();
      unit.status = 'active';
      unit.balance = 0;
      unit.pin = pin;
      unit.lastAccess = 'Just moved in (Online 90s Flow)';
      unit.gateLog.unshift('Just now · Self-serve move-in completed · PIN pushed');
      state.selectedUnitId = unit.id;
      state.data.ledgerEntries.unshift({
        id: 'GL-' + (state.data.ledgerEntries.length + 10),
        date: '2026-12-28',
        entity: 'storage',
        desc: 'Online 90s Move-In — Unit ' + unit.id + ' (' + unit.tenant + ')',
        gl: '4110 · Storage Rent',
        amount: unit.rate,
        type: 'credit',
        method: '$0 ACH'
      });
      logActivity('90-Second Self-Serve Move-In completed for Unit ' + unit.id + ' (' + unit.tenant + ').');
      save();
      return unit;
    },

    advanceTurnStage: function (turnId) {
      var turn = state.data.unitTurns.find(function (t) { return t.id === turnId; });
      if (!turn) return null;
      if (turn.stageIndex < state.data.turnStages.length - 1) {
        turn.stageIndex += 1;
        logActivity('Moved turn "' + turn.unit + '" to ' + state.data.turnStages[turn.stageIndex] + '.');
        save();
      }
      return turn;
    },

    sendRenewalOffer: function (propId) {
      var prop = state.data.residentialProperties.find(function (p) { return p.id === propId; });
      if (!prop) return null;
      prop.renewalSent = true;
      logActivity('Sent AI renewal offer ($' + prop.aiRenewal + '/mo) for ' + prop.name + '.');
      save();
      return prop;
    },

    updateCamPool: function (field, value) {
      var num = parseFloat(value);
      if (isNaN(num) || num < 0) num = 0;
      state.data.commercialCamPool[field] = Math.round(num);
      save();
    },

    generateNnnTrueUp: function () {
      state.nnnGenerated = true;
      logActivity('Generated NNN/CAM Pro-Rata Reconciliation True-Up Statements for Main Street Plaza LP.');
      save();
    },

    chaseCoi: function (suiteId) {
      var suite = state.data.commercialSuites.find(function (s) { return s.id === suiteId; });
      if (!suite) return null;
      suite.coiStatus = 'valid';
      suite.coiExpiry = '2027-12-31';
      logActivity('Automated COI demand sent — updated insurance binder verified for ' + suite.label + '.');
      save();
      return suite;
    },

    applyEscalation: function (suiteId) {
      var suite = state.data.commercialSuites.find(function (s) { return s.id === suiteId; });
      if (!suite || !suite.leased) return null;
      var nextRent = Math.round(suite.baseRent * (1 + suite.escalationPct / 100));
      suite.baseRent = nextRent;
      suite.escalationDate = '2028-01-01';
      logActivity('Applied ' + suite.escalationPct + '% CPI escalation to ' + suite.label + ' (new base rent $' + nextRent.toLocaleString() + '/mo).');
      save();
      return suite;
    },

    toggleSyndication: function (channelId) {
      var ch = state.data.syndicationChannels.find(function (c) { return c.id === channelId; });
      if (!ch) return null;
      ch.active = !ch.active;
      logActivity((ch.active ? 'Enabled' : 'Paused') + ' vacancy syndication on ' + ch.name + '.');
      save();
      return ch;
    },

    boostAllVacancies: function () {
      state.data.syndicationChannels.forEach(function (c) { c.active = true; });
      state.vacanciesBoosted = true;
      logActivity('1-Click AI Boost pushed all vacant units to Zillow, SpareFoot, LoopNet, Google Maps & ChatGPT Search.');
      save();
    },

    approveApplicant: function (appId) {
      var app = state.data.applicants.find(function (a) { return a.id === appId; });
      if (!app) return null;
      app.status = 'approved';
      logActivity('Approved ' + app.name + ' & sent digital e-sign lease packet.');
      save();
      return app;
    },

    rejectApplicant: function (appId) {
      var app = state.data.applicants.find(function (a) { return a.id === appId; });
      if (!app) return null;
      app.status = 'rejected';
      logActivity('Blocked/rejected applicant ' + app.name + ' (Fraud Shield protection).');
      save();
      return app;
    },

    dispatchWorkOrder: function (woId) {
      var wo = state.data.workOrders.find(function (w) { return w.id === woId; });
      if (!wo) return null;
      wo.status = 'Dispatched';
      logActivity('Dispatched ' + wo.vendor + ' to ' + wo.unit + ' (' + wo.id + ').');
      save();
      return wo;
    },

    completeWorkOrder: function (woId) {
      var wo = state.data.workOrders.find(function (w) { return w.id === woId; });
      if (!wo) return null;
      wo.status = 'Completed';
      logActivity('Marked work order ' + wo.id + ' (' + wo.unit + ') Completed.');
      save();
      return wo;
    },

    toggleOfflineMode: function () {
      state.offlineMode = !state.offlineMode;
      var syncedCount = 0;
      if (!state.offlineMode && state.offlineQueue.length > 0) {
        syncedCount = state.offlineQueue.length;
        state.offlineQueue.forEach(function (item) {
          item.synced = true;
          state.data.inspections.unshift(item);
        });
        state.offlineQueue = [];
        logActivity('Reconnected online & auto-synced ' + syncedCount + ' queued offline field inspection(s).');
      }
      save();
      return { offlineMode: state.offlineMode, syncedCount: syncedCount };
    },

    addFieldInspection: function (payload) {
      var record = {
        id: 'INS-' + Math.floor(100 + Math.random() * 899),
        entity: payload.entity || 'storage',
        location: payload.location.trim(),
        result: payload.result,
        notes: payload.notes.trim(),
        timestamp: 'Just now · ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        synced: !state.offlineMode
      };
      if (state.offlineMode) {
        state.offlineQueue.unshift(record);
      } else {
        state.data.inspections.unshift(record);
        logActivity('Logged live field inspection at ' + record.location + '.');
      }
      save();
      return record;
    },

    syncOfflineQueue: function () {
      var count = state.offlineQueue.length;
      if (!count) return 0;
      state.offlineMode = false;
      state.offlineQueue.forEach(function (item) {
        item.synced = true;
        state.data.inspections.unshift(item);
      });
      state.offlineQueue = [];
      logActivity('Batch-synced ' + count + ' offline inspection(s) to cloud.');
      save();
      return count;
    },

    ocrPostInvoice: function (invId) {
      var inv = state.data.ocrInvoices.find(function (i) { return i.id === invId; });
      if (!inv || inv.posted) return null;
      inv.posted = true;
      inv.splits.forEach(function (sp, idx) {
        state.data.ledgerEntries.unshift({
          id: 'GL-' + (state.data.ledgerEntries.length + 1 + idx),
          date: inv.date,
          entity: sp.entity,
          desc: 'OCR Bill: ' + inv.vendor + ' (' + inv.id + ')',
          gl: inv.glCode,
          amount: -sp.amount,
          type: 'debit',
          method: 'Smart OCR Split'
        });
      });
      logActivity('AI OCR posted ' + inv.vendor + ' ($' + inv.amount.toLocaleString() + ') — ' + inv.splitLabel + '.');
      save();
      return inv;
    },

    reconcileBankItem: function (txId) {
      var tx = state.data.bankFeed.find(function (t) { return t.id === txId; });
      if (!tx) return null;
      tx.reconciled = true;
      logActivity('Auto-reconciled bank transaction ' + tx.id + ' (' + tx.desc + ').');
      save();
      return tx;
    },

    reconcileAllBank: function () {
      var count = 0;
      state.data.bankFeed.forEach(function (tx) {
        if (!tx.reconciled) {
          tx.reconciled = true;
          count += 1;
        }
      });
      if (count > 0) logActivity('Auto-reconciled ' + count + ' Chase bank feed transactions.');
      save();
      return count;
    },

    export1099Package: function () {
      state.taxExported = true;
      logActivity('Generated CPA-ready 1099-NEC & Multi-LLC Tax Package export.');
      save();
    },

    togglePacketSection: function (key) {
      state.packetSections[key] = !state.packetSections[key];
      save();
    },

    sendOwnerPacket: function () {
      state.packetSentAt = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      logActivity('Distributed Q4 Owner Executive Packet to all LLC stakeholders.');
      save();
    },

    toggleAiPerformer: function (id) {
      var p = state.data.aiPerformers.find(function (item) { return item.id === id; });
      if (!p) return null;
      p.active = !p.active;
      logActivity((p.active ? 'Activated ' : 'Paused ') + p.name + '.');
      save();
      return p;
    },

    runAiSimulation: function (id) {
      var p = state.data.aiPerformers.find(function (item) { return item.id === id; });
      if (!p) return null;
      p.handled += 1;
      p.lastRun = 'Just now';
      state.aiLastSim[id] = p.simOutput;
      logActivity('Ran live simulation on ' + p.name + '.');
      save();
      return p;
    },

    toggleTaskDone: function (taskId) {
      var t = state.data.tasks.find(function (item) { return item.id === taskId; });
      if (!t) return null;
      t.done = !t.done;
      save();
      return t;
    }
  };
})();
