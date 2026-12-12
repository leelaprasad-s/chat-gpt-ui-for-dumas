const docs = [
  ['Rental agreement', 'Agreement', 'v2', 'DOMUS'],
  ['November rent', 'Receipt', 'v1', 'Device'],
  ['Move-in report', 'Condition', 'v1', 'DOMUS'],
]
const docInfo = (i) => [
  ['Version', docs[i][2]],
  ['Storage', docs[i][3]],
  ['Availability', 'Sample preview'],
  ['Entitlement', 'Asha Nair · view'],
  ['Authenticity', 'Not assessed'],
  ['Safety', 'Fictional text only'],
]
function documentView() {
  if (!path.length)
    return (
      head(page, 'Your files for A-304', btn('Manage storage', 'go:Storage')) +
      split(
        box(
          'My files',
          docs
            .map(([n, c, v, s], i) =>
              passes(n, c, v, s)
                ? row(
                    n,
                    c + ' · ' + v,
                    'go:Private documents/' + n,
                    'receipt',
                    badge(s),
                  )
                : '',
            )
            .join('') || empty(),
        ),
        box(
          'Document requests',
          row(
            'Condition report',
            'Operations · version 1',
            'docRequest',
            'receipt',
            badge(b.docReply || 'Pending'),
          ) + btn('Processing controls', 'go:Privacy & permissions', 'plain'),
        ),
      )
    )
  const i = docs.findIndex(([n]) => n === path[0])
  if (path[1])
    return (
      head('Version history', path[0]) +
      box(
        'Versions',
        row(docs[i][2], 'Current', 'docPreview:' + i, 'receipt') +
          (i === 0
            ? row('v1', 'Previous · read only', 'docPreview:0:old', 'receipt')
            : ''),
      )
    )
  return (
    head(
      path[0],
      'Private document',
      btn('Versions', 'go:Private documents/' + path[0] + '/Versions'),
    ) +
    split(
      box(
        'File details',
        details(docInfo(i)) +
          flex(
            primary('Preview file', 'docPreview:' + i),
            i === 2 ? btn('Share', 'shareDoc') : badge('View only'),
          ),
      ),
      box(
        'Access history',
        (b.access || [])
          .filter((a) => a[0] === i)
          .map((a) => details([['This session', a[1]]]))
          .join('') || empty('No activity this session.'),
      ),
    )
  )
}
function noticeRows() {
  return b.notices
    .map((n, i) =>
      row(
        n,
        'Official · Cedar Heights',
        'notice:' + i,
        'megaphone',
        b.actions[scene + 'seen' + i] ? badge('Read') : '',
      ),
    )
    .join('')
}
function calendar() {
  const key = year + '-' + month
  let cells = Array.from(
    { length: new Date(year, month + 1, 0).getDate() },
    (_, i) => i + 1,
  )
  return box(
    months[month] + ' ' + year,
    `<div class="calendar">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((x) => '<small>' + x + '</small>').join('')}${'<span></span>'.repeat(new Date(year, month, 1).getDay())}${cells.map((x) => btn(x, 'date:' + x, key === '2026-11' && [13, 16].includes(x) ? 'event' : '')).join('')}</div>`,
    flex(
      ib('back', 'dateMove:-1', 'Previous month'),
      ib('arrow', 'dateMove:1', 'Next month'),
    ),
  )
}
function thread(key) {
  return (
    '<div class="messages">' +
    (b.chats[key] || [])
      .map(
        ([n, msg]) =>
          '<p class="statusline"><b>' + esc(n) + '</b><br>' + esc(msg) + '</p>',
      )
      .join('') +
    '</div>' +
    form('message:' + key, field('Message · this demo only', 'body'), 'Send')
  )
}
function historyView() {
  return box(
    'Former tenancy · B-201',
    details([
      ['Departure', '30 April 2026'],
      ['Access', 'Individual historical entitlement'],
    ]) +
      row(
        'Final statement',
        'April 2026 · Read only',
        'detail:Archived statement:Outstanding balance ₹0. Settlement closed. No current unit access.',
        'receipt',
      ),
  )
}
function postRows() {
  return b.posts
    .map((t, i) =>
      row(t, 'Green Circle · group only', 'postDetail:' + i, 'chat'),
    )
    .join('')
}
function residence() {
  switch (page) {
    case 'My Home':
      return (
        head(page, 'Your residential details') +
        banner(
          'Verified residence',
          'Cedar Heights',
          'Block A · Floor 3 · A-304 · Since 1 June 2026',
        ) +
        `<div class="homegrid">${homes.map((t, i) => (destinations().includes(t) ? tile(t, ['People in your home', 'Terms and renewal', 'Files and versions', 'Charges and receipts', 'Registrations and slots', 'Care and guidelines', 'Recurring visits', 'Inspection records', 'Get help', 'Consent and access'][i], codeFor(t)) : '')).join('')}</div>`
      )
    case 'My household':
      return (
        head(
          page,
          'Verified members · A-304',
          is('tenant')
            ? btn('Request addition', 'request:Household addition')
            : '',
        ) +
        box(
          'Residents',
          details([
            ['Asha Nair', 'Primary Tenant'],
            ['Rahul Das', 'Joint Tenant'],
            ['Sara Das', 'Restricted occupant'],
          ]) +
            info('Each adult has separate document and billing permissions.') +
            (is('tenant') ? btn('Propose capabilities', 'capabilities') : ''),
        )
      )
    case 'Private documents':
      return documentView()
    case 'Storage':
      return (
        head('Storage management') +
        split(
          box(
            'DOMUS storage',
            '<progress value="12" max="100"></progress>' +
              info('12 MB of 100 MB · sample allowance') +
              details([
                ['Agreement', '8 MB'],
                ['Condition report', '4 MB'],
                ['Monthly cost', 'No paid connection'],
              ]) +
              btn('Privacy controls', 'go:Privacy & permissions'),
          ),
          box(
            'Other locations',
            row(
              'Cloud storage',
              'Disconnected',
              'detail:Cloud storage:Concept only. Provider selection and authorization are pending.',
              'receipt',
            ) +
              row(
                'This device',
                '1 sample file',
                'detail:Device files:Import and export are concepts. No device files are read.',
                'receipt',
              ),
          ),
        )
      )
    case 'Privacy & permissions':
      return (
        head(page) +
        split(
          box(
            'Optional processing',
            form(
              'privacy',
              [
                'AI analysis',
                'OCR text recognition',
                'Search indexing',
                'External processing',
              ]
                .map((x, i) => check(x, i, b.prefs[scene + 'consent']?.[i]))
                .join('') +
                info(
                  'These choices demonstrate consent only. No processing runs.',
                ),
            ),
          ),
          box(
            'Your data',
            info(
              'Ask to review or correct your own records. Retention and deletion depend on review.',
            ) +
              btn('New privacy request', 'request:Privacy request') +
              requestsFor('Privacy request'),
          ),
        )
      )
    case 'Rental agreement':
      return (
        head(page) +
        split(
          box(
            'Agreement · v2',
            details([
              ['Unit', 'A-304'],
              ['Start', '1 June 2026'],
              ['Ends', '31 May 2027'],
              ['Rent', '₹27,000'],
            ]) + btn('View document', 'go:Private documents/Rental agreement'),
          ),
          box(
            'Renewal',
            form(
              'renew',
              select(
                'Reminder before expiry',
                'days',
                ['30 days', '60 days', '90 days'],
                b.renew,
              ),
              'Save reminder',
            ) +
              primary('Request renewal', 'request:Agreement renewal') +
              requestsFor('Agreement renewal'),
          ),
        )
      )
    case 'Move out':
      return (
        head('Move-out center') +
        split(
          box(
            'Departure impact',
            details([
              ['A-304', 'Tenancy access under review'],
              ['Private groups', 'Separate membership preserved'],
              ['Records', 'Only eligible history remains'],
            ]) +
              btn('Submit notice', 'request:Departure') +
              requestsFor('Departure'),
          ),
          box(
            'Settlement preview',
            details([
              ['Outstanding', money(30000 - b.paid)],
              ['Deposit held', '₹60,000'],
              ['Final refund', 'Pending review'],
            ]) + btn('Review deposit', 'go:Deposit'),
          ),
        )
      )
    case 'Former tenancy':
      return head(page) + historyView()
    case 'Facilities':
      return (
        head(page, 'Shared amenities') +
        grid(
          ...['Swimming pool', 'Clubhouse', 'Badminton court'].map((t, i) =>
            box(
              t,
              info(['06:00 – 20:00', '09:00 – 21:00', '07:00 – 21:00'][i]) +
                badge(i === 2 ? 'Maintenance' : 'Available') +
                info(
                  ['Block A · Level 1', 'Ground floor · East', 'Sports deck'][
                    i
                  ],
                ) +
                (i === 2
                  ? btn(
                      'Closure details',
                      'detail:Maintenance:Court resurfacing through 17 December. No bookings during closure.',
                    )
                  : is('occupant') &&
                      b.services &&
                      !b.services.includes('Request amenity reservations')
                    ? badge('View only')
                    : role === 3
                      ? btn('Reserve a slot', 'book:' + i)
                      : btn(
                          'Readiness',
                          'detail:Readiness:Inspection completed today. Closure requires separate authorization.',
                        )),
            ),
          ),
        ) +
        box(
          role === 3 ? 'My reservations' : 'Bookings',
          b.bookings
            .filter((r) => role !== 3 || r[0] === scene)
            .map((r) =>
              row(
                r[1],
                r[2],
                'booking:' + b.bookings.indexOf(r),
                'calendar',
                badge(r[3]),
              ),
            )
            .join('') || empty(),
        )
      )
    case 'Announcements':
      return (
        head(
          page,
          'Official building updates',
          role === 1 && permitted('announcements')
            ? primary('+ Announcement', 'announce')
            : '',
        ) + box('Noticeboard', noticeRows())
      )
    case 'Calendar':
      return head('Residential calendar') + calendar()
    case 'Messages':
      return (
        head(page) +
        box(
          role === 6
            ? 'Green Circle'
            : role === 5
              ? 'Assignment desk'
              : 'Building help',
          info(
            'Sample conversation · no external messages or encryption service.',
          ) + thread('direct' + scene),
        )
      )
    case 'Posts':
      return (
        head(
          page,
          'Independent group · proposed experience',
          primary('+ New post', 'post'),
        ) + box('Green Circle', postRows())
      )
    case 'Polls':
      return (
        head(page) +
        box(
          'When should we meet?',
          info(
            b.vote
              ? 'Your selection · ' + b.vote
              : 'Choose one time for the next seed swap.',
          ) + tabs(['Saturday', 'Sunday'], b.vote, 'vote'),
        )
      )
    case 'Managed groups':
      return (
        head(page) +
        box(
          'Green Circle',
          info(
            'Independent cross-building garden group. Invited outsiders have group access only.',
          ) +
            ['Members', 'Group rules', 'Posts', 'Reports']
              .map((x) => row(x, '', 'go:' + x, codeFor(x)))
              .join(''),
        )
      )
    case 'Members':
      return (
        head(page) +
        box(
          'Join requests',
          row(
            'Lea Roy',
            'External invitee',
            'member',
            'user',
            badge(b.member || 'Pending'),
          ) +
            details([
              ['Mira Paul', 'Community Administrator'],
              ['Sneha Sen', 'Member'],
            ]),
        )
      )
    case 'Social profile':
      return (
        head(page) +
        box(
          'Who can see my social details?',
          form(
            'social',
            select(
              'Visibility preset',
              'preset',
              ['Private / Quiet', 'Social Neighbor', 'Open & Friendly'],
              b.prefs[scene + 'social'],
            ) +
              info(
                'Private files, finances and home details are never shared by a social preset.',
              ),
            'Preview visibility',
          ),
        )
      )
  }
}
function requestsFor(t) {
  return b.requests
    .filter((r) => r[0] === scene && r[1] === t)
    .map((r) =>
      row(r[2], t, 'reqView:' + b.requests.indexOf(r), 'clock', badge(r[3])),
    )
    .join('')
}
const samples = {
  'Responsibility matrix': [
    'Shared coverage',
    'Riya and Isha coordinate operations. Dev handles finance. Shared queues do not extend authority.',
  ],
  Coordination: [
    'Management review',
    'Compare building coverage and resolve overlapping duties before assigning responsibilities.',
  ],
  'Temporary coverage': [
    'Finance desk',
    'No active substitute. Financial review requires a fresh independent grant.',
  ],
  Budgets: [
    'Annual maintenance',
    '₹6,00,000 budget · ₹2,40,000 committed · ₹3,60,000 remaining.',
  ],
  Expenditure: ['Pump service', '₹7,500 · November · verified invoice.'],
  Procurement: [
    'Lift maintenance',
    'Quotation received · independent review required.',
  ],
  Development: [
    'Courtyard landscaping',
    'Planning · compare supplier estimates before commitment.',
  ],
  Tenants: [
    'A-304 · Active',
    'Verified tenancy · 1 June 2026. Personal documents need separate permission.',
    'Review household',
  ],
  Admission: [
    'B-402 · Application',
    'Pending verification · identity, eligibility and unit assignment are separate checks.',
    'Admission review',
  ],
  Agreements: [
    'A-304 · Current',
    'Renewal window · May 2027. Manager access is limited to authorized fields.',
    'Renewal offer',
  ],
  'Document requests': [
    'A-304 · Condition report',
    'Version 1 · view only. Awaiting individual consent.',
    'Document request',
  ],
  Invitations: [
    'Onboarding',
    'Invitation, individual acceptance, verification and activation are separate steps.',
    'Invitation',
  ],
  Coverage: [
    'Main gate',
    'Amir Khan · 08:00 – 16:00. Leena Paul · 16:00 – 22:00.',
  ],
  Inspections: [
    'Clubhouse · daily check',
    'Ground floor · check cleanliness and readiness.',
    'Inspection note',
  ],
  Parking: [
    'P-24 · Block A',
    'Vehicle registration is separate from allocation.',
    'Allocation review',
  ],
  Inventory: [
    'LED lamps · 12 units',
    'Store A · reserved 3 · available 9.',
    'Material request',
  ],
  Requests: [
    'Materials and tools',
    'Estimates require separate approval. Submitting a request does not authorize spending.',
    'Operational request',
  ],
  Incidents: [
    'Incident log',
    'Use emergency services directly for immediate assistance.',
    'Incident report',
  ],
  'Emergency contacts': [
    'Emergency assistance',
    'India · 112 for emergency assistance. Sample building contacts are unavailable.',
  ],
  Departure: [
    'Continuity review',
    'Review pending jobs and end only the affected relationship.',
    'Handover review',
  ],
  'Official groups': [
    'Cedar Heights · Block A',
    'Automatic membership for eligible residents. Eligibility ends with the verified relationship.',
  ],
  'Vehicles & parking': [
    'KA •• 4132',
    'P-24 · Block A. Registration does not authorize entry.',
    'Parking request',
  ],
  'My pets': [
    'Pet records',
    'Optional household records. Follow building guidelines.',
    'Pet registration',
  ],
  'Domestic help': [
    'Home services',
    'Recurring visits still require valid gate authorization.',
    'Service schedule',
  ],
  'Home condition': [
    'Move-in inspection',
    '1 June · Living room wall scuff noted. Sample evidence only.',
    'Condition review',
  ],
  Attendance: [
    'Today’s shift',
    '08:00 – 16:00 · Attendance requires a separate review.',
    'Attendance entry',
  ],
  'Shift handover': [
    'Gate handover',
    'Report open visits and pending duties. No authority transfers with notes.',
    'Duty note',
  ],
  'Work history': [
    'Completed last week',
    'Common-area maintenance · reviewed 4 December.',
  ],
  Availability: [
    'Next week',
    'Morning shifts preferred.',
    'Availability change',
  ],
  Leave: [
    'Time off',
    'Leave and overtime require supervisor review.',
    'Leave or overtime',
  ],
  'Handover notes': [
    'Job continuity',
    'Record unfinished duties for review.',
    'Handover note',
  ],
  'Service information': [
    'My service record',
    'Verified placement · Cedar Heights · common areas only.',
  ],
  'Vendor invoices': [
    'Invoice V-12',
    '₹4,000 · awaiting independent review.',
    'Vendor invoice',
  ],
  'Salary statements': [
    'November statement',
    '₹28,000 gross · ₹1,000 deductions · ₹27,000 net.',
  ],
  Reimbursements: [
    'Travel and materials',
    'Expenses must be independently reviewed.',
    'Expense claim',
  ],
  'Group rules': [
    'Respect group privacy',
    'Ask before resharing photos. Keep home details and contact information private.',
    'Rule change',
  ],
  Events: [
    'Weekend garden meet',
    '13 December · 10:00 · Community garden.',
    'Event',
  ],
  Initiatives: [
    'Plant a tree',
    'Volunteer for the January garden project.',
    'Initiative',
  ],
  'Ask & lend': [
    'Bicycle pump needed',
    'Borrow for the weekend · arrange a public handoff.',
    'Group request',
  ],
  Marketplace: [
    'Planters available',
    'Two terracotta planters · local pickup.',
    'Listing',
  ],
  Kudos: [
    'Garden volunteers',
    'Thank you for keeping our shared space green.',
    'Thank-you note',
  ],
  Reports: [
    'Reported group post',
    'Personal details flagged for moderator review.',
    'Moderation note',
  ],
  Appeals: [
    'Moderation appeals',
    'Review the decision and record a reason.',
    'Appeal review',
  ],
  'Privacy & safety': [
    'Invitation only',
    'Only approved group members may see posts. External membership grants no building access.',
  ],
  'Administration history': [
    'Group created',
    'Mira Paul · management mandate verified for Green Circle only.',
  ],
}
function generic() {
  let [t, d, a] = samples[page] || [page, 'Concept preview']
  if (page === 'Invitations' && role === 6)
    [t, d, a] = [
      'External member',
      'Invitations apply to this group only.',
      'Group invitation',
    ]
  if (
    (role === 2 && workLevel === 'Monitor') ||
    (page === 'Invitations' && role === 1 && !permitted('assign'))
  )
    a = null
  return (
    head(
      page,
      role === 6
        ? 'Green Circle · proposed policy'
        : 'Concept preview · sample records',
      a ? primary('+ ' + a, 'request:' + a) : '',
    ) +
    box(
      t,
      info(esc(d)) +
        (a ? requestsFor(a) : '') +
        (page === 'Reports'
          ? btn('Review report', 'moderate') +
            info(b.moderation || 'Awaiting review')
          : '') +
        (page === 'Document requests' && b.docReply ? badge(b.docReply) : ''),
    )
  )
}
b.bookings.push(['tenant', 'Swimming pool', '13 Dec · 08:00', 'Booked'])
Object.assign(actions, {
  docPreview: (i, old) => {
    ;(b.access ??= []).push([+i, 'Viewed ' + (old ? 'v1' : docs[i][2])])
    draw()
    pop(
      docs[i][0] + ' · ' + (old ? 'v1' : docs[i][2]),
      badge('Fictional preview') +
        info(
          old
            ? 'Earlier terms · superseded.'
            : [
                'A-304 · June 2026 – May 2027 · ₹27,000 monthly rent.',
                '₹30,000 received for November 2026.',
                'Move-in inspection · wall scuff in living room.',
              ][i],
        ),
    )
  },
  shareDoc: () =>
    pop(
      'Controlled sharing',
      form(
        'share',
        select('Version', 'version', ['Move-in report · v1']) +
          select('Recipient', 'who', ['Riya Rao · General Administrator']) +
          select('Action', 'act', ['View only']) +
          check(
            'I agree to this version and recipient only',
            'agree',
            false,
            'required',
          ) +
          info(
            '24-hour sample permission. No download, resharing or processing.',
          ),
        'Record consent',
      ),
    ),
  docRequest: () =>
    pop(
      'Condition report',
      info(
        'Riya Rao requests view access to the move-in report, version 1, for condition review.',
      ) +
        flex(btn('Decline', 'decline'), primary('Review sharing', 'shareDoc')),
    ),
  decline: () => {
    b.docReply = 'Declined'
    update('Request declined')
  },
  capabilities: () =>
    pop(
      'Household capabilities',
      form(
        'cap',
        info(
          'Sara Das · request only. Administrator verification is required.',
        ) +
          check('Facility requests', 'facility', true) +
          check('Parking requests', 'parking') +
          info('Billing and private records stay separate.'),
        'Request review',
      ),
    ),
  notice: (i) => {
    let n = b.notices[i]
    b.actions[scene + 'seen' + i] = true
    draw()
    pop(
      n,
      info(
        b.actions['notice' + n] ||
          (n === 'Water tank cleaning'
            ? '16 December · Water supply paused between 10:00 and 12:00.'
            : '13 December · Meet at the east lawn at 10:00.'),
      ) + badge('Official notice'),
    )
  },
  announce: () =>
    pop(
      'Building announcement',
      form(
        'announce',
        field('Title', 'title') + field('Message', 'message'),
        'Post to demo board',
      ),
    ),
  dateMove: (x) => {
    let d = new Date(year, month + +x, 1)
    month = d.getMonth()
    year = d.getFullYear()
    draw()
  },
  date: (x) =>
    pop(
      x + ' ' + months[month],
      info(
        year === 2026 && month === 11 && [13, 16].includes(+x)
          ? x === '13'
            ? 'Garden meet · 10:00'
            : 'Water tank cleaning · 10:00'
          : 'No events for this date.',
      ),
    ),
  book: (i) =>
    pop(
      'Reserve a slot',
      form(
        'book',
        select('Space', 'space', [+i ? 'Clubhouse' : 'Swimming pool']) +
          select(
            'Available time',
            'slot',
            ['13 Dec · 08:00', '13 Dec · 11:00', '14 Dec · 15:00'].filter(
              (s) =>
                (!+i || !s.includes('08:00')) &&
                !b.bookings.some(
                  (r) =>
                    r[2] === s &&
                    r[1] === (+i ? 'Clubhouse' : 'Swimming pool') &&
                    r[3] !== 'Cancelled',
                ),
            ),
            null,
            'required',
          ),
        'Reserve in demo',
      ),
    ),
  booking: (i) => {
    const r = b.bookings[i]
    pop(
      r[1],
      info(r[2]) +
        (role === 3 && r[3] === 'Booked'
          ? btn('Cancel reservation', 'cancelBooking:' + i)
          : badge(r[3])),
    )
  },
  cancelBooking: (i) => {
    b.bookings[i][3] = 'Cancelled'
    update('Reservation cancelled')
  },
  request: (t) =>
    pop(
      t,
      form(
        'request:' + t,
        field('Fictional details', 'body') +
          (t === 'Operational request'
            ? field('Quantity', 'count', 1, 'number', 'min="1" required') +
              field(
                'Unit estimate · ₹',
                'cost',
                100,
                'number',
                'min="0" required',
              )
            : '') +
          info('Sample request only. No external action.'),
        'Submit request',
      ),
    ),
  reqView: (i) =>
    pop(
      b.requests[i][1],
      info(esc(b.requests[i][2])) +
        badge(b.requests[i][3]) +
        (role === 1 &&
        scene !== b.requests[i][0] &&
        b.requests[i][3] === 'Pending review'
          ? btn('Forward for review', 'forward:' + i)
          : ''),
    ),
  forward: (i) => {
    if (role === 1) {
      b.requests[i][3] = 'Forwarded'
      update('Forwarded · no spending approved')
    }
  },
  post: () =>
    pop(
      'New group post',
      form(
        'post',
        field('Message for Green Circle', 'body'),
        'Publish in demo',
      ),
    ),
  postDetail: (i) =>
    pop(
      b.posts[i],
      thread('post' + i) + btn('Report post', 'request:Report post'),
    ),
  member: () =>
    pop(
      'Lea Roy',
      info('Group-only eligibility · conceptual preview') +
        flex(
          btn('Decline', 'membership:Declined'),
          primary('Approve', 'membership:Approved'),
        ),
    ),
  membership: (x) => {
    b.member = x
    update('Join request · ' + x)
  },
  vote: (x) => {
    b.vote = x
    draw()
  },
  moderate: () =>
    pop(
      'Review flagged post',
      form(
        'moderate',
        select('Decision', 'action', ['Hide post', 'Keep visible']) +
          field('Reason', 'why'),
        'Record decision',
      ),
    ),
  social: (x) => {
    b.prefs[scene + 'social'] = x
    update('Social visibility saved')
  },
})
Object.assign(forms, {
  share: () => {
    b.docReply = 'Consent recorded'
    ;(b.access ??= []).push([2, 'v1 · Riya Rao · view only · 24h consent'])
    update('Consent recorded in demo')
  },
  cap: () => update('Pending administrator review'),
  privacy: (v) => {
    b.prefs[scene + 'consent'] = v
    update('Preferences saved')
  },
  renew: (v) => {
    b.renew = v.days
    update('Reminder saved')
  },
  announce: (v) => {
    if (permitted('announcements')) {
      b.notices.unshift(v.title)
      b.actions['notice' + v.title] = v.message
      update('Posted to sample building')
    }
  },
  book: (v) => {
    b.bookings.push([scene, v.space, v.slot, 'Booked'])
    update('Sample reservation added')
  },
  request: (v, t) => {
    if (t === 'Complaint')
      b.complaints.push([v.body, 'A-304', 'Under review', scene])
    else
      b.requests.push([
        scene,
        t,
        v.body +
          (v.count
            ? ' · ' + v.count + ' units · ' + money(v.cost * v.count)
            : ''),
        'Pending review',
      ])
    update('Submitted for review')
  },
  post: (v) => {
    b.posts.push(v.body)
    update('Posted in Green Circle')
  },
  message: (v, key) => {
    ;(b.chats[key] ??= []).push([nameOf(), v.body])
    if (key.startsWith('post')) actions.postDetail(key.slice(4))
    else if (key.startsWith('complaint')) actions.complaint(key.slice(9))
    else draw()
  },
  moderate: (v) => {
    b.moderation = v.action + ' · ' + esc(v.why)
    update('Decision saved')
  },
  social: (v) =>
    ask(
      'Social profile preview',
      v.preset +
        ' · ' +
        {
          'Private / Quiet': 'Only your chosen name.',
          'Social Neighbor': 'Name and interests for group members.',
          'Open & Friendly':
            'Name, interests and introduction for eligible neighbours.',
        }[v.preset],
      'social:' + v.preset,
    ),
})
