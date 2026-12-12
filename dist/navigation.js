const symbolMap = {
  Overview: 'DashboardSquare01',
  Profile: 'Settings01',
  Properties: 'Building03',
  'Buildings & units': 'Building06',
  'Create building': 'AddCircle',
  Occupancy: 'Key01',
  Management: 'UserAccount',
  'Management team': 'UserGroup',
  'Responsibility matrix': 'Layers01',
  Coordination: 'MeetingRoom',
  'Temporary coverage': 'Clock02',
  Finance: 'Wallet01',
  Collections: 'ChartLineData01',
  'Bills & payments': 'Invoice01',
  'Permission Builder': 'SecurityPassword',
  'Approval center': 'ShieldUser',
  Budgets: 'Bank',
  Expenditure: 'Money01',
  Procurement: 'ShoppingBag01',
  Development: 'PresentationBarChart01',
  Reconciliation: 'BalanceScale',
  Reports: 'ChartBarLine',
  Governance: 'Shield01',
  'Ownership transfer': 'Exchange01',
  'Transition review': 'DocumentValidation',
  'Audit history': 'TimeQuarterPass',
  Residents: 'UserMultiple',
  Tenants: 'UserGroup',
  Admission: 'UserCheck01',
  Agreements: 'Agreement01',
  'Document requests': 'FileAttachment',
  Workforce: 'Identification',
  'Building Supervisors': 'Clipboard',
  'Security Guards': 'SecurityCheck',
  'Staff & vendors': 'Briefcase01',
  Electricians: 'Flash',
  Gardeners: 'Leaf01',
  Housekeeping: 'Clean',
  Plumbers: 'Wrench01',
  Technicians: 'Tools',
  Carpenters: 'Hammer01',
  Invitations: 'Mail01',
  Operations: 'Layers01',
  'Work orders': 'Task01',
  Complaints: 'MessageQuestion',
  Inspections: 'CheckList',
  Facilities: 'Swimming',
  Parking: 'Car01',
  Visitors: 'UserAdd01',
  Incidents: 'Alert01',
  Inventory: 'Package',
  Handover: 'Exchange01',
  Requests: 'Inbox',
  Shifts: 'Calendar03',
  Coverage: 'UserCheck01',
  'Emergency contacts': 'Telephone',
  Departure: 'Logout01',
  'Official groups': 'Building03',
  Announcements: 'megaphone',
  'My operations': 'Layers01',
  'Team & schedules': 'Calendar03',
  'Requests & handover': 'Exchange01',
  'Return summary': 'FileVerified',
  'My Home': 'Home01',
  'My household': 'UserMultiple',
  'Private documents': 'Folder01',
  'Rental agreement': 'Agreement01',
  Storage: 'FolderLibrary',
  Deposit: 'Wallet01',
  'Move out': 'Logout01',
  'Former tenancy': 'TimeQuarterPass',
  'Privacy & permissions': 'LockKey',
  'Resident services': 'CustomerSupport',
  'Vehicles & parking': 'Car01',
  'My pets': 'Favourite',
  'Domestic help': 'Clean',
  'Home condition': 'Clipboard',
  Calendar: 'Calendar03',
  'Social profile': 'UserCircle',
  'Gate operations': 'Shield01',
  'Visitors & passes': 'UserAdd01',
  'My shift': 'Clock01',
  'Incidents & handover': 'Alert01',
  Attendance: 'Clock01',
  'Visit history': 'TimeQuarterPass',
  Deliveries: 'DeliveryTruck01',
  'Service visits': 'Wrench01',
  'Shift handover': 'Exchange01',
  'My work': 'Task01',
  'My schedule': 'Calendar03',
  'My requests': 'Inbox',
  'My service information': 'Identification',
  Availability: 'Clock02',
  Leave: 'CalendarAdd01',
  'Handover notes': 'File01',
  'Work history': 'WorkHistory',
  'Service information': 'Briefcase01',
  'Vendor invoices': 'Invoice01',
  'Salary statements': 'Invoice03',
  Reimbursements: 'Wallet01',
  Communities: 'UserGroup',
  Messages: 'BubbleChat',
  'Managed communities': 'UserGroup',
  Members: 'UserMultiple',
  'Community activities': 'CalendarAdd01',
  Moderation: 'Flag01',
  'Group rules': 'BookOpen01',
  Events: 'CalendarAdd01',
  Polls: 'ChartBarLine',
  Marketplace: 'ShoppingBag01',
  'Ask & lend': 'GiveBlood',
  Kudos: 'Star',
  Initiatives: 'Leaf01',
  Posts: 'News01',
  'Privacy & safety': 'Shield01',
  Appeals: 'HelpCircle',
  'Administration history': 'WorkHistory',
  'Messaging privacy': 'LockKey',
  Shortcuts: 'Bookmark01',
}
function codeFor(t) {
  return symbolMap[t] || fallbackSymbol(t)
}
const basePages = () => Object.values(menus()).flat()
const socialEligible = () => !is('receiver')
function folders() {
  const all = [
    {
      Properties: ['Buildings & units', 'Occupancy', 'Create building'],
      Management: [
        'Management team',
        'Permission Builder',
        'Responsibility matrix',
        'Coordination',
        'Temporary coverage',
        'Audit history',
      ],
      Finance: [
        'Collections',
        'Bills & payments',
        'Approval center',
        'Budgets',
        'Expenditure',
        'Procurement',
        'Reconciliation',
        'Reports',
      ],
      Development: [],
      Governance: ['Ownership transfer', 'Transition review', 'Audit history'],
    },
    {
      Properties: ['Buildings & units', 'Occupancy'],
      Residents: [
        'Tenants',
        'Admission',
        'Agreements',
        'Document requests',
        'Departure',
      ],
      Workforce: ['Invitations', 'Shifts', 'Coverage'],
      Operations: [
        'Work orders',
        'Complaints',
        'Inspections',
        'Facilities',
        'Parking',
        'Inventory',
        'Visitors',
        'Incidents',
        'Emergency contacts',
        'Requests',
        'Handover',
      ],
      Finance: [
        'Collections',
        'Bills & payments',
        'Approval center',
        'Reconciliation',
        'Reports',
      ],
    },
    {
      'My operations': [
        'Complaints',
        'Inspections',
        'Facilities',
        'Inventory',
        'Incidents',
        'Visitors',
        'Emergency contacts',
        'Reports',
      ],
      'Work orders': [],
      'Team & schedules': ['Shifts', 'Coverage'],
      'Requests & handover': ['Requests', 'Handover', 'Return summary'],
    },
    {
      'My Home': [
        'My household',
        'Rental agreement',
        'Private documents',
        'Storage',
        'Vehicles & parking',
        'My pets',
        'Domestic help',
        'Home condition',
        'Emergency contacts',
        'Privacy & permissions',
        'Move out',
      ],
      'Bills & payments': ['Deposit', 'Reports'],
      'Resident services': [
        'Complaints',
        'Facilities',
        'Vehicles & parking',
        'Visitors',
        'Calendar',
        'Emergency contacts',
      ],
    },
    {
      'Gate operations': ['Deliveries', 'Service visits', 'Emergency contacts'],
      'Visitors & passes': ['Visitors', 'Visit history'],
      'My shift': ['Shifts', 'Attendance'],
      'Incidents & handover': ['Incidents', 'Shift handover'],
    },
    {
      'My work': ['Work orders', 'Work history'],
      'My schedule': [
        'Shifts',
        'Attendance',
        'Availability',
        'Leave',
        'Handover notes',
      ],
      'My requests': ['Requests', 'Reimbursements'],
      'My service information': [
        'Service information',
        'Salary statements',
        'Vendor invoices',
      ],
    },
    {
      'Managed communities': [
        'Managed groups',
        'Group rules',
        'Invitations',
        'Privacy & safety',
      ],
      Members: [],
      'Community activities': [
        'Posts',
        'Events',
        'Polls',
        'Initiatives',
        'Ask & lend',
        'Marketplace',
        'Kudos',
      ],
      Moderation: ['Reports', 'Appeals', 'Administration history'],
    },
  ][role]
  const raw = basePages()
  if (is('receiver')) return { Handover: [] }
  if (is('former')) return { 'Former tenancy': [], 'Privacy & permissions': [] }
  const pairs = Object.entries(all)
    .map(([k, a]) => [k, a.filter((x) => raw.includes(x))])
    .filter(([k, a]) => a.length || raw.includes(k))
  return Object.fromEntries(pairs)
}
function destinations() {
  const extra = socialEligible()
    ? ['Messages', 'Messaging privacy', 'Social profile']
    : []
  if (hasHub()) extra.push('Communities')
  return [
    ...new Set([
      'Overview',
      ...basePages(),
      ...Object.keys(folders()),
      ...extra,
      'Profile',
      'Shortcuts',
    ]),
  ]
}
const displayName = (t) =>
  ({
    Management: 'Management team',
    Governance: 'Ownership & governance',
    'Work orders': role === 2 ? 'Tasks & work orders' : t,
    Overview: role === 3 ? 'Home' : t,
    'Management team': 'Administrator directory',
  })[t] || t
const parentPage = (t) =>
  Object.keys(folders()).find((x) => folders()[x].includes(t)) ||
  (['Messaging privacy'].includes(t)
    ? 'Messages'
    : ['Announcements', 'Official groups'].includes(t)
      ? 'Communities'
      : null)
const bookmarks = {},
  recent = {}
const fullPage = () => [page, ...path].join('/')
function remember() {
  if (
    !page ||
    ['Overview', 'Shortcuts'].includes(page) ||
    (path.length && ['Messages', 'Communities'].includes(page))
  )
    return
  const k = scopeKey()
  recent[k] = [
    fullPage(),
    ...(recent[k] || []).filter((x) => x !== fullPage()),
  ].slice(0, 7)
}
function savedNavigation() {
  const pinned = bookmarks[scopeKey()] || []
  const links = (list) =>
    list
      .filter(
        (x) =>
          destinations().includes(x.split('/')[0]) &&
          (!x.startsWith('Work orders/') ||
            myJobs().includes(Number(x.split('/')[1]))),
      )
      .map((x) =>
        row(
          x.split('/').at(-1),
          x.includes('/') ? x.split('/')[0] : '',
          'go:' + x,
          codeFor(x.split('/')[0]),
        ),
      )
      .join('')
  return (
    head('Shortcuts', 'Saved in this demo workspace') +
    split(
      box(
        'Favorites',
        links(pinned) || empty('Select the star on a page to save it here.'),
      ),
      box('Recently opened', links(recent[scopeKey()] || []) || empty()),
    ) +
    box('Quick actions', quickRows())
  )
}
function toolsFor(title, list) {
  return (
    '<div class="folderlinks">' +
    list
      .map((x) =>
        btn(icon(codeFor(x), 18) + displayName(x), 'go:' + x, 'miniLink'),
      )
      .join('') +
    '</div>'
  )
}
function modulePage() {
  if (page === 'Shortcuts') return savedNavigation()
  const pages = folders()[page]
  if (!pages || basePages().includes(page)) return ''
  const subsets = {
    Operations: [
      [
        'Maintenance',
        ['Work orders', 'Complaints', 'Inspections', 'Inventory'],
      ],
      [
        'Building services',
        [
          'Facilities',
          'Parking',
          'Visitors',
          'Incidents',
          'Emergency contacts',
        ],
      ],
      ['Coordination', ['Requests', 'Handover']],
    ],
    Management: [
      [
        'People & appointments',
        ['Management team', 'Responsibility matrix', 'Permission Builder'],
      ],
      ['Continuity', ['Coordination', 'Temporary coverage', 'Audit history']],
    ],
    Finance: [
      ['Payments', ['Collections', 'Bills & payments', 'Reconciliation']],
      [
        'Planning & oversight',
        ['Approval center', 'Budgets', 'Expenditure', 'Procurement', 'Reports'],
      ],
    ],
    'Resident services': [
      [
        'Everyday services',
        ['Complaints', 'Facilities', 'Vehicles & parking', 'Visitors'],
      ],
      ['Plan & get help', ['Calendar', 'Emergency contacts']],
    ],
  }
  const descriptions = {
    'Management team': 'Review appointments and invite an administrator',
    'Work orders': 'Route and review assigned work',
    Complaints: 'Open a service request or check progress',
    Facilities: 'View availability and reservations',
    Visitors: 'Review passes and visit records',
    Handover: 'Manage time-bound cover',
    Tenants: 'Tenancies and household requests',
    Collections: 'Compare monthly collections',
    'Bills & payments': 'Statements, evidence and receipts',
    Calendar: 'Upcoming dates and reminders',
  }
  return (
    head(
      displayName(page),
      '',
      page === 'Management'
        ? primary('+ Appoint administrator', 'appoint')
        : '',
    ) +
    (subsets[page] || [['', pages]])
      .map(([t, a]) => {
        const list = a.filter((x) => pages.includes(x))
        return list.length
          ? (t ? '<h2>' + t + '</h2>' : '') +
              grid(
                ...list.map((x) =>
                  tile(
                    displayName(x),
                    descriptions[x] || '',
                    codeFor(x),
                    'go:' + x,
                  ),
                ),
              )
          : ''
      })
      .join('')
  )
}
function side() {
  const active = Object.hasOwn(folders(), page)
    ? page
    : parentPage(page) || page
  const link = (x, label = displayName(x)) =>
    btn(
      icon(codeFor(x), 20) +
        '<span>' +
        label +
        '</span>' +
        (x === 'Messages' && unreadCount()
          ? '<i class="unread">' + unreadCount() + '</i>'
          : ''),
      'go:' + x,
      x === active ? 'selected' : '',
      label,
    )
  const shared = [
    ...(hasHub() ? ['Communities'] : []),
    ...(socialEligible() ? ['Messages'] : []),
  ]
  return `<div class="side">${logo()}${btn(art(role) + '<span class="grow"><small>Demo workspace</small>' + roles[role] + '</span>' + icon('swap'), 'roles', 'switch', 'Change demo role')}<nav aria-label="Workspace">${link('Overview')}${Object.keys(
    folders(),
  )
    .map((t) => link(t))
    .join(
      '',
    )}${shared.length ? '<div class="navLabel">Connect</div>' + shared.map((x) => link(x)).join('') : ''}</nav><div class="foot">${link('Shortcuts')}${btn(icon('home') + '<span>Public site</span>', 'public:home', '', 'Public site')}${btn(icon('rail') + '<span>Collapse sidebar</span>', 'rail', 'desktop', rail ? 'Expand sidebar' : 'Collapse sidebar')}</div></div>`
}
function dock() {
  let a = [
    'Overview',
    Object.keys(folders())[0],
    ...(hasHub() ? ['Communities'] : []),
    ...(socialEligible() ? ['Messages'] : []),
    'Profile',
  ]
  return (
    '<nav class="dock" aria-label="Mobile destinations">' +
    a
      .filter(Boolean)
      .map((x) =>
        btn(
          icon(codeFor(x), 21) +
            '<span>' +
            ({
              Overview: 'Home',
              Communities: 'Groups',
              'Managed communities': 'Manage',
              'Gate operations': 'Gate',
              'My operations': 'Duties',
              'Former tenancy': 'History',
            }[x] || x) +
            '</span>',
          'go:' + x,
          page === x ? 'selected' : '',
        ),
      )
      .join('') +
    '</nav>'
  )
}
function crumbsUI() {
  const p = parentPage(page)
  const parts = [
    ['Overview', roles[role]],
    ...(p && destinations().includes(p) ? [[p, displayName(p)]] : []),
    [page, displayName(page)],
    ...path.map((x, i) => [
      [page, ...path.slice(0, i + 1)].join('/'),
      page === 'Communities'
        ? i === 0
          ? groupBy(x).title
          : channelNames[x]
        : page === 'Messages'
          ? 'Conversation'
          : page === 'Work orders'
            ? b.work[x]?.[0]
            : x,
    ]),
  ]
  return `<div class="trail">${parts.map(([url, label]) => btn(esc(label), 'go:' + url, 'crumb', label)).join(icon('chevron', 13))}</div>`
}
const canFavorite = () =>
  !['Overview', 'Shortcuts'].includes(page) &&
  !(path.length && ['Communities', 'Messages'].includes(page))
function favoriteButton() {
  return canFavorite()
    ? btn(
        icon('Star', 17),
        'favorite',
        'ib ' + (bookmarks[scopeKey()]?.includes(fullPage()) ? 'filled' : ''),
        'Toggle favorite',
      )
    : ''
}
actions.favorite = () => {
  const k = scopeKey(),
    a = bookmarks[k] || [],
    t = fullPage()
  bookmarks[k] = a.includes(t) ? a.filter((x) => x !== t) : [t, ...a]
  update(a.includes(t) ? 'Removed from shortcuts' : 'Saved to shortcuts')
}
actions.backPage = () => {
  if (history.state?.previous && history.state?.scope === scopeKey())
    history.back()
  else
    go(
      path.length
        ? [page, ...path.slice(0, -1)].join('/')
        : parentPage(page) || 'Overview',
    )
}
document.addEventListener('keydown', (e) => {
  if (page && !modal.open && (e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    actions.search()
  }
})
