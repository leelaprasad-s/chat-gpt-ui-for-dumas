const roles = [
  'Owner',
  'Administrator',
  'Building Supervisor',
  'Tenant',
  'Security Guard',
  'Staff / Vendor',
  'Community Administrator',
]
const colors = [
  '#fbd46c',
  '#c7a8fa',
  '#ffc398',
  '#d8e79d',
  '#aadafb',
  '#f7afa0',
  '#f7bedf',
]
const scenarios = {
  owner: [0, 'Property owner', 'Ananya Sharma'],
  admin: [1, 'General Administrator', 'Riya Rao'],
  finance: [1, 'Finance Administrator', 'Dev Shah'],
  ops: [1, 'Operations Administrator', 'Isha Pai'],
  supervisor: [2, 'Maintenance Supervisor', 'Ravi Patel'],
  security: [2, 'Security Supervisor', 'Arun Menon'],
  tenant: [3, 'Primary Tenant', 'Asha Nair'],
  joint: [3, 'Joint Tenant', 'Rahul Das'],
  occupant: [3, 'Restricted occupant', 'Sara Das'],
  former: [3, 'Former tenancy', 'Ali Sen'],
  guard: [4, 'Security Guard', 'Amir Khan'],
  staff: [5, 'Electrician', 'Nikhil Rao'],
  vendor: [5, 'Plumbing vendor', 'Noor Ali'],
  community: [6, 'Community Administrator', 'Mira Paul'],
  receiver: [2, 'Temporary handover', 'Sonal Jain'],
}
const demos = [
  'owner',
  'admin',
  'supervisor',
  'tenant',
  'guard',
  'staff',
  'community',
]
const titles = [
  'Portfolio overview',
  'Building operations',
  'Today’s duties',
  'Welcome home, Asha',
  'Gate desk',
  'My workday',
  'Community hub',
]
const places = ['Cedar Heights', 'Lakeview Residences']
const homes = [
  'My household',
  'Rental agreement',
  'Private documents',
  'Bills & payments',
  'Vehicles & parking',
  'My pets',
  'Domestic help',
  'Home condition',
  'Emergency contacts',
  'Privacy & permissions',
]
const people = [
  ['Riya Rao', 'General Administrator'],
  ['Dev Shah', 'Finance Administrator'],
  ['Isha Pai', 'Operations Administrator'],
]
const categories = {
  'Building Supervisors': ['Ravi Patel', 'Sonal Jain', 'Arun Menon'],
  'Security Guards': ['Amir Khan', 'Leena Paul'],
  Electricians: ['Nikhil Rao', 'Veer Singh'],
  Plumbers: ['Noor Ali'],
  Housekeeping: ['Mary John'],
  Gardeners: ['Leo Roy'],
  Technicians: ['Deep Shah'],
}
const workers = Object.values(categories).flat()
const authority = {
  admin: { workforce: true, assign: true, approve: false, announcements: true },
  ops: { workforce: true, assign: false, approve: false, announcements: true },
  finance: { approve: true, limit: 50000 },
}
function building(i) {
  return {
    units: i ? 24 : 48,
    vacant: i ? 3 : 4,
    billed: i ? 112000 : 198000,
    verified: i ? 92000 : 168000,
    approvals: [
      ['Lift service', 14500],
      ['Courtyard planting', 8200],
    ],
    visits: [
      ['Meera Shah', 'A-304', 'Issued', 'Expected'],
      ['Fresh Basket', 'B-102', 'Expired', 'Inside'],
      ['Rohan Roy', 'B-301', 'Valid', 'Inside'],
      ['Urban Care', 'A-201', 'Invitation', 'Requested'],
    ],
    notices: ['Water tank cleaning', 'Weekend garden meet'],
    work: [
      ['Lobby lighting', 'Block A · Ground floor', 'In progress', 'Nikhil Rao'],
      ['Garden irrigation', 'East lawn', 'Assigned', 'Noor Ali'],
      ['Pump room inspection', 'Block B · Basement', 'Open', 'Unassigned'],
      ['Corridor lights', 'Block A · Floor 3', 'Assigned', 'Nikhil Rao'],
    ],
    complaints: [['Leaking tap', 'A-304', 'Under review', 'tenant']],
    requests: [],
    revoked: [],
    removed: [],
    grants: structuredClone(authority),
    pass: null,
    paid: 0,
    evidence: 0,
    receipts: [],
    chats: {},
    checks: {},
    reports: true,
    log: [],
    bookings: [],
    prefs: {},
    transfer: 'Scope review',
    posts: [
      'Sunday seed swap',
      'Looking for a bicycle pump',
      'Thank you to our garden volunteers',
    ],
    actions: {},
    vote: null,
  }
}
const db = [building(0), building(1)]
let scene = 'owner',
  site = 0,
  b = db[0],
  role = 0,
  page = '',
  path = [],
  theme = 'Light',
  rail = false,
  filter = [],
  query = '',
  sortAsc = true,
  offset = 0,
  month = 11,
  year = 2026,
  range = 6,
  chartType = 'Bar',
  activeSeries = 'Both',
  read = {},
  past = {},
  settings = {},
  grantDraft,
  passDraft,
  propDraft,
  tabName = '',
  workLevel = 'Coordinate'
const is = (...list) => list.includes(scene),
  nameOf = () => scenarios[scene][2],
  money = (x) => (x == null ? 'Unavailable' : '₹' + x.toLocaleString('en-IN')),
  siteName = () => (role === 6 ? 'Green Circle' : places[site]),
  scopeKey = () => site + '-' + scene
const grant = () => b.grants[scene] || {},
  validGrant = () => !grant().end || Date.now() < grant().end
const permitted = (k) => validGrant() && !!grant()[k]
const menus = () => {
  let m = {}
  if (role === 0)
    m = {
      Properties: ['Buildings & units', 'Create building', 'Occupancy'],
      Management: [
        'Management team',
        'Permission Builder',
        'Responsibility matrix',
        'Coordination',
        'Temporary coverage',
      ],
      Finance: [
        'Collections',
        'Approval center',
        'Bills & payments',
        'Budgets',
        'Expenditure',
        'Procurement',
        'Development',
        'Reconciliation',
        'Reports',
      ],
      Governance: ['Ownership transfer', 'Transition review', 'Audit history'],
    }
  if (role === 1) {
    if (!is('finance'))
      m = {
        Property: [
          'Buildings & units',
          'Tenants',
          'Admission',
          'Agreements',
          'Document requests',
          'Occupancy',
        ],
        Workforce: permitted('workforce')
          ? ['Workforce', 'Invitations', 'Shifts', 'Coverage', 'Handover']
          : [],
        Operations: [
          'Work orders',
          'Complaints',
          'Inspections',
          'Facilities',
          'Parking',
          'Visitors',
          'Inventory',
          'Requests',
          'Incidents',
          'Emergency contacts',
          'Departure',
        ],
        Communications: ['Official groups', 'Announcements'],
      }
    if (is('finance') || permitted('approve'))
      m.Finance = [
        'Collections',
        'Bills & payments',
        ...(permitted('approve') ? ['Approval center'] : []),
        'Reconciliation',
        'Reports',
      ]
  }
  if (role === 2)
    m = is('receiver')
      ? { 'Temporary access': ['Handover'] }
      : {
          Operations: is('security')
            ? [
                'Shifts',
                'Coverage',
                'Incidents',
                'Visitors',
                'Emergency contacts',
              ]
            : [
                'Work orders',
                'Complaints',
                'Inspections',
                'Facilities',
                'Requests',
                'Inventory',
                'Shifts',
                'Coverage',
                'Emergency contacts',
              ],
          Continuity: ['Handover', 'Return summary', 'Reports'],
        }
  if (role === 3)
    m = is('former')
      ? { History: ['Former tenancy', 'Privacy & permissions'] }
      : {
          Residence: [
            'My Home',
            ...(is('occupant')
              ? ['Emergency contacts', 'Privacy & permissions']
              : [
                  'My household',
                  ...(is('tenant')
                    ? [
                        'Rental agreement',
                        'Private documents',
                        'Storage',
                        'Bills & payments',
                        'Deposit',
                        ...(b.reports ? ['Reports'] : []),
                        'Move out',
                      ]
                    : []),
                  'Privacy & permissions',
                ]),
          ],
          Services: [
            'Complaints',
            'Facilities',
            ...(is('occupant')
              ? b.services?.includes('Request parking')
                ? ['Vehicles & parking']
                : []
              : [
                  ...(is('tenant') ? ['Visitors'] : []),
                  'Vehicles & parking',
                  'My pets',
                  'Domestic help',
                  'Home condition',
                  'Emergency contacts',
                ]),
          ],
          Connect: ['Announcements', 'Calendar', 'Messages', 'Social profile'],
        }
  if (role === 4)
    m = {
      'At the gate': [
        'Visitors',
        'Deliveries',
        'Service visits',
        'Visit history',
        'Incidents',
        'Emergency contacts',
      ],
      'My duty': ['Shifts', 'Attendance', 'Shift handover'],
    }
  if (role === 5)
    m = {
      Assignments: ['Work orders', 'Work history', 'Requests', 'Messages'],
      'My schedule': [
        'Shifts',
        'Attendance',
        'Availability',
        'Leave',
        'Handover notes',
      ],
      'My records': [
        'Service information',
        is('vendor') ? 'Vendor invoices' : 'Salary statements',
        'Reimbursements',
      ],
    }
  if (role === 6)
    m = {
      'Green Circle': [
        'Managed groups',
        'Members',
        'Invitations',
        'Group rules',
      ],
      Community: [
        'Posts',
        'Events',
        'Polls',
        'Initiatives',
        'Ask & lend',
        'Marketplace',
        'Kudos',
        'Messages',
      ],
      Moderation: [
        'Reports',
        'Appeals',
        'Privacy & safety',
        'Administration history',
      ],
    }
  return Object.fromEntries(Object.entries(m).filter(([, v]) => v.length))
}
const destinations = () => [
  'Overview',
  ...Object.values(menus()).flat(),
  'Profile',
]
const activePass = () =>
  b.pass?.status === 'Accepted' &&
  Date.now() >= b.pass.start &&
  Date.now() < b.pass.end
const canVerify = () =>
  is('finance') &&
  permitted('approve') &&
  b.evidence > 0 &&
  b.evidence <= grant().limit
function enter(key, where = 'Overview', index = 0) {
  if (!Object.hasOwn(scenarios, key)) return
  if (
    db[+index].revoked.includes(key) ||
    db[+index].removed.includes(scenarios[key][2])
  ) {
    pop(
      'Membership unavailable',
      info(
        'This appointment or placement has ended. No workspace access is available. Choose another demonstration identity.',
      ) + btn('Choose role', 'roles'),
    )
    return
  }
  toast('')
  scene = key
  role = scenarios[key][0]
  site = +index
  b = db[site]
  past = {}
  grantDraft = passDraft = propDraft = null
  workLevel = is('security') ? 'Monitor' : 'Coordinate'
  go(where)
}
