(function () {
  window.PropSignalData = {
    entities: {
      storage: {
        id: 'storage',
        name: 'Tanna Storage LLC',
        property: 'Oak Creek Self-Storage',
        assetClass: 'Self-Storage & RV/Boat',
        address: '410 Oak Creek Pkwy, Austin, TX'
      },
      residential: {
        id: 'residential',
        name: 'Tanna Homes LLC',
        property: 'Residential Houses & Duplexes',
        assetClass: 'Single-Family & Duplex',
        address: 'Multiple Neighborhoods, Austin, TX'
      },
      commercial: {
        id: 'commercial',
        name: 'Main Street Plaza LP',
        property: 'Main Street Plaza & Flex',
        assetClass: 'Retail, Medical & Flex',
        address: '200 E Main St, Round Rock, TX'
      }
    },

    monthlyFinancials: [
      {
        month: 'Jul',
        storage: { income: 3420, expense: 1080 },
        residential: { income: 11850, expense: 3420 },
        commercial: { income: 18400, expense: 5210 }
      },
      {
        month: 'Aug',
        storage: { income: 3560, expense: 1120 },
        residential: { income: 11850, expense: 3190 },
        commercial: { income: 18400, expense: 4980 }
      },
      {
        month: 'Sep',
        storage: { income: 3610, expense: 990 },
        residential: { income: 12050, expense: 3860 },
        commercial: { income: 18750, expense: 5400 }
      },
      {
        month: 'Oct',
        storage: { income: 3695, expense: 1150 },
        residential: { income: 12050, expense: 3110 },
        commercial: { income: 18750, expense: 5150 }
      },
      {
        month: 'Nov',
        storage: { income: 3740, expense: 1040 },
        residential: { income: 11250, expense: 3920 },
        commercial: { income: 18900, expense: 5320 }
      },
      {
        month: 'Dec',
        storage: { income: 3885, expense: 1095 },
        residential: { income: 12350, expense: 3280 },
        commercial: { income: 19200, expense: 5040 }
      }
    ],

    storageUnits: [
      // Building A - Climate Controlled
      { id: 'A-101', building: 'Building A · Climate-Controlled', size: '5x10', rate: 95, suggestedRate: 104, tenant: 'Hannah Reyes', email: 'hannah.reyes@example.com', balance: 0, status: 'active', pin: '482913', tempF: 68, humidity: 44, lastAccess: 'Today 8:14 AM', gateLog: ['Today 8:14 AM · Gate Opened (Mobile App)', 'Dec 26 · Gate Opened (Keypad PIN)'] },
      { id: 'A-102', building: 'Building A · Climate-Controlled', size: '10x10', rate: 145, suggestedRate: 159, tenant: 'David Kim', email: 'dkim@example.com', balance: 0, status: 'active', pin: '739104', tempF: 68, humidity: 45, lastAccess: 'Yesterday 6:42 PM', gateLog: ['Yesterday 6:42 PM · Gate Opened (Keypad PIN)'] },
      { id: 'A-103', building: 'Building A · Climate-Controlled', size: '10x10', rate: 145, suggestedRate: 155, tenant: '', email: '', balance: 0, status: 'vacant', pin: '—', tempF: 69, humidity: 44, lastAccess: 'Vacant 11 days', gateLog: ['Dec 17 · Move-out inspection cleared'] },
      { id: 'A-104', building: 'Building A · Climate-Controlled', size: '10x15', rate: 189, suggestedRate: 199, tenant: 'Trevor Grant', email: 'tgrant@example.com', balance: 378, status: 'auto-locked', pin: '551908', tempF: 68, humidity: 46, lastAccess: 'Blocked (Past Due 34d)', gateLog: ['Dec 22 · Gate Auto-Locked (Delinquent 30d)', 'Nov 28 · Payment Failed (Card Expired)'] },
      { id: 'A-105', building: 'Building A · Climate-Controlled', size: '10x15', rate: 189, suggestedRate: 199, tenant: 'Priya Nair', email: 'priya.nair@example.com', balance: 0, status: 'active', pin: '204881', tempF: 68, humidity: 43, lastAccess: 'Dec 25 2:11 PM', gateLog: ['Dec 25 2:11 PM · Gate Opened (Mobile App)'] },
      { id: 'A-106', building: 'Building A · Climate-Controlled', size: '10x20', rate: 235, suggestedRate: 249, tenant: 'Oak Ridge Dental', email: 'office@oakridgedental.example', balance: 0, status: 'active', pin: '910334', tempF: 67, humidity: 44, lastAccess: 'Today 9:05 AM', gateLog: ['Today 9:05 AM · Gate Opened (Keypad PIN)'] },
      { id: 'A-107', building: 'Building A · Climate-Controlled', size: '5x10', rate: 95, suggestedRate: 102, tenant: 'Noah Brooks', email: 'nbrooks@example.com', balance: 0, status: 'active', pin: '317609', tempF: 68, humidity: 45, lastAccess: 'Dec 24 11:30 AM', gateLog: ['Dec 24 11:30 AM · Gate Opened (Keypad PIN)'] },
      { id: 'A-108', building: 'Building A · Climate-Controlled', size: '10x10', rate: 145, suggestedRate: 155, tenant: '', email: '', balance: 0, status: 'maintenance', pin: '—', tempF: 70, humidity: 48, lastAccess: 'Roll-up latch repair', gateLog: ['Dec 27 · Door spring flagged for tech'] },

      // Building B - Drive-Up Units
      { id: 'B-201', building: 'Building B · Drive-Up Access', size: '10x15', rate: 165, suggestedRate: 175, tenant: 'Caleb Ortiz', email: 'cortiz@example.com', balance: 0, status: 'active', pin: '662418', tempF: null, humidity: null, lastAccess: 'Today 7:55 AM', gateLog: ['Today 7:55 AM · Drive-Up Gate Opened'] },
      { id: 'B-202', building: 'Building B · Drive-Up Access', size: '10x20', rate: 205, suggestedRate: 219, tenant: 'Mason Electrical', email: 'dispatch@masonelec.example', balance: 0, status: 'active', pin: '809451', tempF: null, humidity: null, lastAccess: 'Today 6:48 AM', gateLog: ['Today 6:48 AM · Drive-Up Gate Opened'] },
      { id: 'B-203', building: 'Building B · Drive-Up Access', size: '10x20', rate: 205, suggestedRate: 219, tenant: '', email: '', balance: 0, status: 'vacant', pin: '—', tempF: null, humidity: null, lastAccess: 'Vacant 6 days', gateLog: ['Dec 22 · Swept & photographed'] },
      { id: 'B-204', building: 'Building B · Drive-Up Access', size: '10x15', rate: 165, suggestedRate: 175, tenant: 'Shane Walker', email: 'swalker@example.com', balance: 165, status: 'auto-locked', pin: '449201', tempF: null, humidity: null, lastAccess: 'Blocked (Past Due 16d)', gateLog: ['Dec 26 · Gate Auto-Locked (Past Due 14d)'] },
      { id: 'B-205', building: 'Building B · Drive-Up Access', size: '10x30', rate: 285, suggestedRate: 305, tenant: 'Hill Country Events', email: 'ops@hcevents.example', balance: 0, status: 'active', pin: '112987', tempF: null, humidity: null, lastAccess: 'Dec 27 4:15 PM', gateLog: ['Dec 27 4:15 PM · Gate Opened (Mobile App)'] },
      { id: 'B-206', building: 'Building B · Drive-Up Access', size: '10x10', rate: 129, suggestedRate: 139, tenant: 'Lauren Patel', email: 'lpatel@example.com', balance: 0, status: 'active', pin: '785320', tempF: null, humidity: null, lastAccess: 'Dec 26 1:09 PM', gateLog: ['Dec 26 1:09 PM · Gate Opened (Keypad PIN)'] },
      { id: 'B-207', building: 'Building B · Drive-Up Access', size: '10x15', rate: 165, suggestedRate: 175, tenant: 'Lucas Meyer', email: 'lmeyer@example.com', balance: 0, status: 'active', pin: '390844', tempF: null, humidity: null, lastAccess: 'Dec 27 10:22 AM', gateLog: ['Dec 27 10:22 AM · Gate Opened (Keypad PIN)'] },
      { id: 'B-208', building: 'Building B · Drive-Up Access', size: '10x20', rate: 205, suggestedRate: 215, tenant: '', email: '', balance: 0, status: 'vacant', pin: '—', tempF: null, humidity: null, lastAccess: 'Vacant 19 days', gateLog: ['Dec 9 · Ready for online self move-in'] },

      // Lot C - RV & Boat Parking
      { id: 'C-301', building: 'Lot C · Covered RV & Boat Parking', size: '12x35', rate: 175, suggestedRate: 189, tenant: 'Greg & Linda Shaw', email: 'gshaw@example.com', balance: 0, status: 'active', pin: '519034', tempF: null, humidity: null, lastAccess: 'Dec 23 3:44 PM', gateLog: ['Dec 23 3:44 PM · Lot C Gate Opened'] },
      { id: 'C-302', building: 'Lot C · Covered RV & Boat Parking', size: '12x40', rate: 195, suggestedRate: 210, tenant: 'Brett Holloway', email: 'bholloway@example.com', balance: 585, status: 'auto-locked', pin: '623199', tempF: null, humidity: null, lastAccess: 'Blocked (Past Due 52d)', gateLog: ['Dec 20 · Certified Lien Notice Sent'] },
      { id: 'C-303', building: 'Lot C · Covered RV & Boat Parking', size: '12x35', rate: 175, suggestedRate: 189, tenant: 'Claire Bennett', email: 'cbennett@example.com', balance: 0, status: 'active', pin: '884712', tempF: null, humidity: null, lastAccess: 'Dec 26 9:18 AM', gateLog: ['Dec 26 9:18 AM · Lot C Gate Opened'] },
      { id: 'C-304', building: 'Lot C · Covered RV & Boat Parking', size: '12x45', rate: 220, suggestedRate: 235, tenant: '', email: '', balance: 0, status: 'vacant', pin: '—', tempF: null, humidity: null, lastAccess: 'Vacant 8 days', gateLog: ['Dec 20 · Spot striped & listed online'] }
    ],

    lienStages: [
      'Day 5 · Courtesy Reminder',
      'Day 14 · Gate Auto-Lock',
      'Day 30 · Preliminary Lien Notice',
      'Day 45 · Certified Statutory Notice',
      'Day 60 · Auction Catalog Scheduled'
    ],

    lienCases: [
      { unitId: 'B-204', tenant: 'Shane Walker', daysLate: 16, balance: 165, stageIndex: 1, nextAction: 'Send Preliminary Lien Notice (Day 30)', state: 'TX Ch. 59' },
      { unitId: 'A-104', tenant: 'Trevor Grant', daysLate: 34, balance: 378, stageIndex: 2, nextAction: 'Send Certified Notice + SMS/Email', state: 'TX Ch. 59' },
      { unitId: 'C-302', tenant: 'Brett Holloway', daysLate: 52, balance: 585, stageIndex: 3, nextAction: 'Publish Statutory Auction Notice', state: 'TX Ch. 59' }
    ],

    residentialProperties: [
      { id: 'RES-1', name: '412 Maple Ridge Dr', type: '3BR/2BA House', tenant: 'Jordan & Maya Ellis', rent: 2250, leaseEnd: '2027-02-28', status: 'occupied', balance: 0, aiRenewal: 2340, renewalSent: false },
      { id: 'RES-2', name: '818 Cedar Ln · Unit A', type: '2BR/2BA Duplex', tenant: 'Rachel Torres', rent: 1750, leaseEnd: '2027-01-31', status: 'occupied', balance: 0, aiRenewal: 1825, renewalSent: false },
      { id: 'RES-3', name: '818 Cedar Ln · Unit B', type: '2BR/2BA Duplex', tenant: 'Vacant (Turn)', rent: 1750, leaseEnd: '—', status: 'turn', balance: 0, aiRenewal: 1825, renewalSent: false },
      { id: 'RES-4', name: '1104 Pecan Hollow Ct', type: '4BR/2.5BA House', tenant: 'Kevin & Sara Cho', rent: 2650, leaseEnd: '2027-08-31', status: 'occupied', balance: 0, aiRenewal: 2740, renewalSent: true },
      { id: 'RES-5', name: '309 Sycamore St · Unit A', type: '2BR/1.5BA Duplex', tenant: 'Ethan Gallagher', rent: 1625, leaseEnd: '2027-03-15', status: 'occupied', balance: 1625, aiRenewal: 1690, renewalSent: false },
      { id: 'RES-6', name: '309 Sycamore St · Unit B', type: '2BR/1.5BA Duplex', tenant: 'Naomi Foster', rent: 1650, leaseEnd: '2027-05-31', status: 'occupied', balance: 0, aiRenewal: 1715, renewalSent: false }
    ],

    turnStages: ['Notice Given', 'Inspection & Scope', 'Vendors Active', 'Market Ready'],

    unitTurns: [
      { id: 'TRN-1', unit: '818 Cedar Ln · Unit B', stageIndex: 2, daysVacant: 9, dailyLoss: 58, budget: 1450, spent: 890, task: 'LVP touch-up & interior paint', vendor: 'Lone Star Turn Pros' },
      { id: 'TRN-2', unit: '1104 Pecan (Move-out Pre-walk)', stageIndex: 0, daysVacant: 0, dailyLoss: 0, budget: 600, spent: 0, task: 'Pre-move-out walkthrough scheduled', vendor: 'AI Inspector Queue' },
      { id: 'TRN-3', unit: '309 Sycamore · Unit A', stageIndex: 1, daysVacant: 0, dailyLoss: 54, budget: 950, spent: 180, task: 'Carpet quote + dishwasher seal check', vendor: 'Pending Dispatch' },
      { id: 'TRN-4', unit: '412 Maple (Garage Conversion)', stageIndex: 3, daysVacant: 4, dailyLoss: 75, budget: 2200, spent: 2110, task: 'Final photos & AI listing live', vendor: 'Market Ready' }
    ],

    commercialCamPool: {
      propertyTaxes: 48200,
      insurance: 19400,
      landscaping: 11800,
      snowAndSweep: 8600,
      commonUtilities: 14200
    },

    commercialSuites: [
      { id: 'STE-101', floor: 1, label: 'Suite 101', type: 'Retail Corner', tenant: 'Main St. Roasters', sqft: 2800, baseRent: 5600, nnnEscrow: 1920, coiExpiry: '2027-06-15', coiStatus: 'valid', escalationPct: 3.0, escalationDate: '2027-04-01', leased: true },
      { id: 'STE-102', floor: 1, label: 'Suite 102', type: 'Fast-Casual Bistro', tenant: 'Verde Kitchen', sqft: 2400, baseRent: 4950, nnnEscrow: 1645, coiExpiry: '2027-01-12', coiStatus: 'expiring', escalationPct: 3.5, escalationDate: '2027-02-01', leased: true },
      { id: 'STE-103', floor: 1, label: 'Suite 103', type: 'Boutique Fitness', tenant: 'Pulse Pilates Co.', sqft: 1800, baseRent: 3450, nnnEscrow: 1210, coiExpiry: '2026-12-20', coiStatus: 'expired', escalationPct: 3.0, escalationDate: '2027-03-01', leased: true },
      { id: 'STE-201', floor: 2, label: 'Suite 201', type: 'Medical / Dental', tenant: 'Round Rock Spine & Rehab', sqft: 3400, baseRent: 6850, nnnEscrow: 2340, coiExpiry: '2027-09-30', coiStatus: 'valid', escalationPct: 2.8, escalationDate: '2027-06-01', leased: true },
      { id: 'STE-202', floor: 2, label: 'Suite 202', type: 'Flex Office', tenant: 'Vacant · Ready to Tour', sqft: 2000, baseRent: 3500, nnnEscrow: 1370, coiExpiry: '—', coiStatus: 'vacant', escalationPct: 3.0, escalationDate: '—', leased: false }
    ],

    syndicationChannels: [
      { id: 'zillow', name: 'Zillow Rental Manager', scope: 'Residential', active: true, leads: 14 },
      { id: 'apartments', name: 'Apartments.com', scope: 'Residential', active: true, leads: 9 },
      { id: 'sparefoot', name: 'SpareFoot Self-Storage', scope: 'Self-Storage', active: true, leads: 11 },
      { id: 'loopnet', name: 'LoopNet / Crexi', scope: 'Commercial', active: true, leads: 4 },
      { id: 'gmb', name: 'Google Maps Profile Sync', scope: 'All 3 Asset Classes', active: false, leads: 18 },
      { id: 'chatgpt', name: 'ChatGPT & AI Search Schema', scope: 'All 3 Asset Classes', active: false, leads: 7 }
    ],

    applicants: [
      {
        id: 'APP-1',
        name: 'Marcus Vance',
        target: '818 Cedar Ln · Unit B (Residential)',
        income: '$7,800/mo (Claimed)',
        credit: 694,
        riskLevel: 'high',
        fraudScore: 91,
        status: 'pending',
        verdict: 'AI Ghost-Tenant Alert — Likely Forged Documents',
        findings: [
          'Paystub PDF metadata shows "Edited in Canva/Illustrator" 19 minutes before upload.',
          'Employer domain "apexlogistics-payroll.co" registered 11 days ago (domain age mismatch).',
          'Bank statement ending balance font kerning differs from Chase official PDF template.',
          'Phone number linked to VoIP burner carrier; zero prior utility history.'
        ]
      },
      {
        id: 'APP-2',
        name: 'Sophia Delgado',
        target: '818 Cedar Ln · Unit B (Residential)',
        income: '$6,420/mo (Plaid Verified)',
        credit: 748,
        riskLevel: 'low',
        fraudScore: 4,
        status: 'pending',
        verdict: 'Verified Move-In Ready (98/100 Readiness)',
        findings: [
          'Payroll deposits matched directly via bank feed across last 6 months.',
          'Clean eviction, criminal, and prior landlord history (zero late payments).',
          'Government ID selfie-liveness match passed.'
        ]
      },
      {
        id: 'APP-3',
        name: 'BrightPath Tutoring LLC',
        target: 'Suite 202 · Main Street Plaza (Commercial)',
        income: '$410K Annual Revenue',
        credit: 762,
        riskLevel: 'low',
        fraudScore: 6,
        status: 'pending',
        verdict: 'Verified Commercial Tenant (EIN + Bank Verified)',
        findings: [
          'Texas Secretary of State active LLC standing confirmed since 2021.',
          '24 months operating reserve verified; clean business credit profile.'
        ]
      },
      {
        id: 'APP-4',
        name: 'Derek Lawson',
        target: 'Unit B-203 · Oak Creek Storage',
        income: 'Autopay Card Verified',
        credit: 712,
        riskLevel: 'low',
        fraudScore: 2,
        status: 'pending',
        verdict: 'Instant Move-In Approved',
        findings: [
          'Driver license verified; 3DSecure card match confirmed.',
          'Cloud gate PIN provisioned upon signature.'
        ]
      }
    ],

    workOrders: [
      { id: 'WO-104', entity: 'storage', unit: 'Unit A-108', issue: 'Roll-up door latch sticking halfway', priority: 'High', nte: 325, vendor: 'Metro Door & Gate', status: 'Open', aiTriage: 'Photo indicates worn torsion spring keeper. Recommended part: 14" keeper bracket (~$68).' },
      { id: 'WO-105', entity: 'residential', unit: '412 Maple Ridge Dr', issue: 'Slow drain in primary bathroom sink', priority: 'Normal', nte: 220, vendor: 'ClearFlow Plumbing', status: 'Dispatched', aiTriage: 'Likely P-trap buildup. Auto-sent tenant DIY plunger guide first; plumber dispatched after no resolution.' },
      { id: 'WO-106', entity: 'commercial', unit: 'Suite 102 · Verde Kitchen', issue: 'Rooftop AC whistling during peak hours', priority: 'High', nte: 550, vendor: 'Summit HVAC', status: 'Open', aiTriage: 'Audio clip points to frayed blower belt. NTE covers belt replacement + coil check.' },
      { id: 'WO-107', entity: 'storage', unit: 'Building A Hallway', issue: 'LED motion strip flickering near A-104', priority: 'Low', nte: 180, vendor: 'BrightLine Electric', status: 'Open', aiTriage: 'Faulty occupancy sensor relay; safe to bundle with next weekly site visit.' },
      { id: 'WO-108', entity: 'residential', unit: '309 Sycamore · Unit B', issue: 'GFCI outlet tripped behind washer', priority: 'Normal', nte: 150, vendor: 'BrightLine Electric', status: 'Completed', aiTriage: 'Reset guidance resolved remotely — zero vendor dispatch cost incurred.' }
    ],

    inspections: [
      { id: 'INS-1', entity: 'storage', location: 'Building A · Climate Hall', result: 'Pass (68°F / 44% RH)', notes: 'Dehumidifiers operating normally.', timestamp: 'Dec 27 · 9:15 AM', synced: true },
      { id: 'INS-2', entity: 'residential', location: '818 Cedar Ln · Unit B', result: 'Action Needed', notes: 'Minor baseboard scuff in hallway; touch-up added to turn scope.', timestamp: 'Dec 26 · 3:40 PM', synced: true }
    ],

    ocrInvoices: [
      {
        id: 'INV-881',
        vendor: 'Apex Landscaping Co.',
        amount: 1450,
        date: '2026-12-27',
        glCode: '6210 · Grounds & Landscaping',
        splitLabel: 'Auto-Split: 60% Storage ($870) / 40% Commercial ($580)',
        splits: [
          { entity: 'storage', amount: 870 },
          { entity: 'commercial', amount: 580 }
        ],
        confidence: 99,
        posted: false
      },
      {
        id: 'INV-882',
        vendor: 'ClearFlow Plumbing',
        amount: 215,
        date: '2026-12-26',
        glCode: '6420 · Plumbing Repairs',
        splitLabel: '100% Tanna Homes LLC (412 Maple Ridge Dr)',
        splits: [{ entity: 'residential', amount: 215 }],
        confidence: 97,
        posted: false
      },
      {
        id: 'INV-883',
        vendor: 'Austin Energy Commercial',
        amount: 842,
        date: '2026-12-25',
        glCode: '6110 · Common Area Electric',
        splitLabel: 'Auto-Split: 55% Commercial ($463) / 45% Storage ($379)',
        splits: [
          { entity: 'commercial', amount: 463 },
          { entity: 'storage', amount: 379 }
        ],
        confidence: 98,
        posted: false
      },
      {
        id: 'INV-884',
        vendor: 'ShieldPro Security & Gate',
        amount: 310,
        date: '2026-12-24',
        glCode: '6530 · Gate Cloud & Access',
        splitLabel: '100% Tanna Storage LLC (Oak Creek)',
        splits: [{ entity: 'storage', amount: 310 }],
        confidence: 99,
        posted: false
      }
    ],

    ledgerEntries: [
      { id: 'GL-1', date: '2026-12-28', entity: 'storage', desc: 'Autopay Batch — Oak Creek Units (15 active)', gl: '4110 · Storage Rent', amount: 2635, type: 'credit', method: '$0 ACH' },
      { id: 'GL-2', date: '2026-12-27', entity: 'commercial', desc: 'Main St. Roasters — Base Rent + NNN Escrow', gl: '4210 · Commercial Rent', amount: 7520, type: 'credit', method: '$0 ACH' },
      { id: 'GL-3', date: '2026-12-26', entity: 'residential', desc: '412 Maple Ridge Dr — December Rent', gl: '4010 · Residential Rent', amount: 2250, type: 'credit', method: '$0 ACH' },
      { id: 'GL-4', date: '2026-12-24', entity: 'residential', desc: 'Lone Star Turn Pros — Unit B Deposit', gl: '6450 · Make-Ready Turns', amount: -890, type: 'debit', method: 'ACH Vendor' },
      { id: 'GL-5', date: '2026-12-22', entity: 'commercial', desc: 'Summit HVAC — Quarterly Preventive Check', gl: '6410 · HVAC Maintenance', amount: -480, type: 'debit', method: 'ACH Vendor' }
    ],

    bankFeed: [
      { id: 'BNK-1', date: 'Dec 28', bank: 'Chase Trust ··4410', desc: 'STRIPE/ACH STORAGE BATCH #492', amount: 2635, match: 'Matches GL-1 (100%)', reconciled: false },
      { id: 'BNK-2', date: 'Dec 27', bank: 'Chase Trust ··4410', desc: 'MAIN ST ROASTERS LLC ACH', amount: 7520, match: 'Matches GL-2 (100%)', reconciled: false },
      { id: 'BNK-3', date: 'Dec 26', bank: 'Chase Trust ··4410', desc: 'ELLIS JORDAN & MAYA RENT', amount: 2250, match: 'Matches GL-3 (100%)', reconciled: false },
      { id: 'BNK-4', date: 'Dec 24', bank: 'Chase Operating ··9081', desc: 'LONE STAR TURN PROS', amount: -890, match: 'Matches GL-4 (100%)', reconciled: false },
      { id: 'BNK-5', date: 'Dec 22', bank: 'Chase Operating ··9081', desc: 'SUMMIT HVAC SERVICES', amount: -480, match: 'Matches GL-5 (100%)', reconciled: false }
    ],

    vendors1099: [
      { name: 'Apex Landscaping Co.', ytd: 11800, w9: 'Verified', form: '1099-NEC Ready' },
      { name: 'Lone Star Turn Pros', ytd: 8420, w9: 'Verified', form: '1099-NEC Ready' },
      { name: 'Summit HVAC', ytd: 6190, w9: 'Verified', form: '1099-NEC Ready' },
      { name: 'BrightLine Electric', ytd: 1840, w9: 'Missing W-9', form: 'Auto-Email Sent' }
    ],

    aiPerformers: [
      {
        id: 'ai-leasing',
        name: 'AI Leasing Concierge & Voice Responder',
        scope: '24/7 SMS, Web Chat, Tour Booking & 90s Move-In Follow-Up',
        active: true,
        handled: 48,
        lastRun: '6 min ago',
        simOutput: 'Inbound call transcribed (Unit B-203, 10x20 Drive-Up):\n• Caller asked for ceiling height & gate hours.\n• AI replied: "10ft clearance, 24/7 cloud gate PIN access."\n• Sent 90-second self-serve move-in link via SMS.\n• Status: Prospect opened link & verified driver license.'
      },
      {
        id: 'ai-maint',
        name: 'AI Maintenance Photo Triage & Dispatch',
        scope: 'Diagnoses repair photos, checks NTE limits & schedules vendors',
        active: true,
        handled: 31,
        lastRun: '22 min ago',
        simOutput: 'Work Order WO-104 (Unit A-108 Roll-Up Latch):\n• Vision confidence: 94% worn keeper bracket.\n• NTE limit check: $325 approved under storage threshold.\n• Drafted dispatch ticket to Metro Door & Gate (Preferred #1).'
      },
      {
        id: 'ai-ocr',
        name: 'AI Smart Bill OCR & Multi-LLC Splitter',
        scope: 'Reads vendor PDFs, assigns GL codes & splits bills across entities',
        active: true,
        handled: 26,
        lastRun: '1 hr ago',
        simOutput: 'Parsed Apex Landscaping Invoice #881 ($1,450.00):\n• GL Code: 6210 · Grounds & Landscaping\n• Detected shared service address rule:\n  → 60% Tanna Storage LLC ($870.00)\n  → 40% Main Street Plaza LP ($580.00)\n• Ready for 1-click ledger posting.'
      },
      {
        id: 'ai-lien',
        name: 'AI Delinquency & Cloud Gate Autopilot',
        scope: 'Polite reminders, auto-lock sync & statutory TX Ch. 59 lien alerts',
        active: true,
        handled: 19,
        lastRun: 'Today 7:00 AM',
        simOutput: 'Daily delinquency sweep complete:\n• 3 storage units flagged (B-204, A-104, C-302).\n• Cloud gate auto-lock verified active on all 3.\n• 1 residential late balance (309 Sycamore · Unit A) sent $0 ACH pay link.'
      },
      {
        id: 'ai-geo',
        name: 'AI Local Maps & ChatGPT Vacancy Booster',
        scope: 'Optimizes listings for Google Maps, Zillow, SpareFoot & AI Search',
        active: true,
        handled: 14,
        lastRun: '3 hrs ago',
        simOutput: 'Generated AI-Search Schema for 4 vacant storage units + Suite 202:\n• Updated Google Maps availability & Q&A entries.\n• Published JSON-LD structured data for ChatGPT/Gemini local answers.\n• Est. visibility lift on "climate storage near Oak Creek": +38%.'
      }
    ],

    tasks: [
      { id: 'T-1', due: 'Today', title: 'Review AI-flagged fraudster Marcus Vance (818 Cedar B)', entity: 'residential', category: 'Screening', done: false },
      { id: 'T-2', due: 'Dec 29', title: 'Send COI renewal demand to Pulse Pilates (Suite 103 EXPIRED)', entity: 'commercial', category: 'Compliance', done: false },
      { id: 'T-3', due: 'Dec 30', title: 'Advance TX Ch. 59 Lien Notice on Lot C-302 ($585 due)', entity: 'storage', category: 'Lien', done: false },
      { id: 'T-4', due: 'Dec 31', title: 'Post 4 OCR vendor bills & reconcile Chase bank feed', entity: 'all', category: 'Accounting', done: false },
      { id: 'T-5', due: 'Jan 02', title: 'Finalize & distribute Q4 Owner Executive Packet', entity: 'all', category: 'Reporting', done: false },
      { id: 'T-6', due: 'Jan 05', title: 'Send renewal offer for 818 Cedar Ln · Unit A ($1,825/mo)', entity: 'residential', category: 'Renewal', done: false },
      { id: 'T-7', due: 'Jan 12', title: 'Verde Kitchen COI expires (Suite 102)', entity: 'commercial', category: 'Compliance', done: false },
      { id: 'T-8', due: 'Jan 15', title: 'Collect missing W-9 from BrightLine Electric', entity: 'all', category: '1099 Tax', done: true }
    ],

    compareMatrix: [
      { cat: 'Command Center Dashboard', group: 'parity', appfolio: 'Strong KPIs, charts, delinquencies & calendar', propsignal: 'All AppFolio widgets + live LLC filter, daily rent-loss radar & gate-lock watchlist', badge: 'Parity + Stronger' },
      { cat: 'Self-Storage Visual Map & Gates', group: 'beat', appfolio: 'No native support — requires SiteLink/Storable', propsignal: 'Built-in 20-unit color-coded map, climate sensors, cloud gate lock/PIN & 90s self move-in', badge: 'AppFolio Blindspot' },
      { cat: 'State Lien & Auction Autopilot', group: 'beat', appfolio: 'None natively', propsignal: 'Automated TX Ch. 59 statutory stage tracker linked directly to gate lock status', badge: 'AppFolio Blindspot' },
      { cat: 'Commercial Stack Plan ("X-Ray")', group: 'shock', appfolio: 'Flat table lists only — hard to visualize floors', propsignal: 'Interactive proportional Floor/Suite Stack Plan with COI & vacancy heat overlays', badge: 'Shock Factor' },
      { cat: 'Live NNN/CAM Reconciliation', group: 'beat', appfolio: 'Manual spreadsheets & clunky workarounds', propsignal: 'Interactive editable Tax/Ins/CAM pool calculator with live pro-rata suite true-ups', badge: 'AppFolio Blindspot' },
      { cat: 'COI Expiration & CPI Escalations', group: 'beat', appfolio: 'Basic reminders, manual follow-up', propsignal: '1-click automated COI chasing & annual CPI rent escalation execution', badge: 'AppFolio Blindspot' },
      { cat: 'Residential Turns Kanban Board', group: 'parity', appfolio: 'Standard turn workflow lists', propsignal: 'Drag-free 4-column visual Make-Ready board with days-vacant burn counters', badge: 'Parity + Stronger' },
      { cat: 'Paystub & Bank Fraud Shield', group: 'shock', appfolio: 'Credit/criminal/eviction checks only', propsignal: 'AI forensic detection for Canva-forged paystubs, fake employer domains & VoIP burners', badge: 'Shock Factor' },
      { cat: 'Google Maps & ChatGPT Vacancy Boost', group: 'shock', appfolio: 'Syndicates only to traditional rental portals', propsignal: '1-click push to Zillow, SpareFoot, LoopNet, Google Maps & AI Search schema', badge: 'Shock Factor' },
      { cat: 'Offline-First Field Inspections', group: 'beat', appfolio: 'Fails or stalls in garages & concrete basements', propsignal: 'True offline local queue mode — inspect with zero signal & batch-sync online', badge: 'AppFolio Blindspot' },
      { cat: 'Multi-LLC Smart Bill OCR Splitting', group: 'shock', appfolio: 'Single-property invoice entry workflows', propsignal: '1-click AI OCR automatically splits shared bills (e.g. 60% Storage / 40% Commercial)', badge: 'Shock Factor' },
      { cat: 'Zero-Fee Tenant ACH Experience', group: 'beat', appfolio: 'Heavy tenant backlash over eCheck/ACH fees', propsignal: '$0 tenant ACH experience highlighted across residential, commercial & storage', badge: 'AppFolio Blindspot' },
      { cat: 'Ask Your Portfolio (Ctrl+K)', group: 'shock', appfolio: 'Traditional menu clicking & report hunting', propsignal: 'Plain-English Q&A + live commands (e.g. "Unlock B-204", "Who is late?")', badge: 'Shock Factor' },
      { cat: 'Instant Support & Live Callback', group: 'beat', appfolio: 'Slow ticket-only corporate support loops', propsignal: 'Instant AI Concierge + < 90s human specialist callback + idea inbox in-app', badge: 'AppFolio Blindspot' }
    ]
  };
})();
