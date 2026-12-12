// Proposed, non-authoritative design studies for the reference prototype.
const previewStates = {
  Loading: [
    'Retrieving the latest version',
    'Wait for a current record before continuing.',
  ],
  Empty: ['No matching records', 'Try a different filter or period.'],
  Successful: ['Request saved', 'Review the activity log for the record.'],
  Pending: ['In the queue', 'Check the existing request before trying again.'],
  'Pending verification': [
    'Evidence submitted',
    'The balance stays unchanged until independent review.',
  ],
  'Pending approval': [
    'Awaiting a decision',
    'Nothing has been paid or transferred.',
  ],
  Rejected: [
    'Changes needed',
    'Correct the sample reference before submitting again.',
  ],
  'Read-only': ['Viewing history', 'Changes require a current grant.'],
  Restricted: [
    'Limited access',
    'Only the fields shared with this role are available.',
  ],
  Unauthorized: ['Access unavailable', 'Choose an eligible workspace.'],
  Expired: ['Temporary access ended', 'Any unfinished duties need a review.'],
  Revoked: ['Access removed', 'Your other memberships are unchanged.'],
  Offline: ['You’re offline', 'Reconnect before submitting changes.'],
  'Stale data': ['Updates available', 'Refresh and review the latest version.'],
  'Network error': [
    'Couldn’t confirm the result',
    'Check the status before trying again to avoid a duplicate.',
  ],
  'Validation error': [
    'Check the amount',
    'Enter a positive amount within the outstanding balance.',
  ],
  'Version conflict': [
    'The record changed',
    'Review both versions before saving.',
  ],
  'Service unavailable': [
    'Service paused',
    'Try again later. No changes are confirmed.',
  ],
  Maintenance: [
    'Maintenance in progress',
    'Check again after the service window.',
  ],
}
function statePreview(label = 'Loading') {
  const [t, d] = previewStates[label]
  pop(
    'Interface state preview',
    select(
      'Example',
      'state',
      Object.keys(previewStates),
      label,
      'onchange="statePreview(this.value)"',
    ) +
      '<div class="statusline">' +
      badge(label) +
      '<h2>' +
      t +
      '</h2>' +
      info(d) +
      (label === 'Loading' ? '<div class="skeleton"></div>' : '') +
      '</div>' +
      btn('Back to workspace', 'close'),
  )
}
function scopeStudy() {
  const tools = [
    'View',
    'Create',
    'Edit',
    'Request',
    'Assign',
    'Verify',
    'Approve',
    'Download',
    'Export',
    'Revoke',
  ]
  pop(
    'Resource scope preview',
    info(
      'Concept only · examine one complete grant without changing live demo access.',
    ) +
      form(
        'scopeStudy',
        select('Building', 'property', [siteName()]) +
          select('Block', 'block', ['A', 'B']) +
          select('Floor', 'floor', ['1', '2', '3']) +
          select('Unit', 'unit', ['01', '02', '03', '04']) +
          select('Resource', 'resource', [
            'Work order',
            'Payment evidence',
            'Personal document',
          ]) +
          select('Field set', 'fields', ['Status', 'Amount', 'Full record']) +
          select('Action', 'action', tools) +
          select('Expiry', 'expiry', ['1 hour', '24 hours']) +
          check('Exclude this unit', 'excluded') +
          check('Independent reviewer verified', 'independent'),
        'Preview impact',
      ),
    true,
  )
}
forms.scopeStudy = (v) => {
  const ok =
    !v.excluded &&
    ((person === 1 &&
      v.resource === 'Payment evidence' &&
      ['View', 'Verify'].includes(v.action) &&
      v.fields === 'Amount' &&
      v.independent) ||
      (person !== 1 &&
        v.resource === 'Work order' &&
        v.fields === 'Status' &&
        ['View', 'Request'].includes(v.action)))
  pop(
    'Impact preview',
    badge(ok ? 'Eligible for review' : 'Restricted') +
      details([
        ['Candidate', people[person][0]],
        ['Scope', siteName() + ' · ' + v.block + '-' + v.floor + v.unit],
        ['Permission', v.action + ' · ' + v.fields],
        ['Validity', v.expiry],
      ]) +
      info(
        ok
          ? 'Requires fresh authorization. No privilege has been added.'
          : 'The complete grant is missing or excluded. A designation cannot override protected actions. No change.',
      ) +
      btn('Edit preview', 'scopeStudy'),
  )
}
const optionList = [
  'Request amenity reservations',
  'Request parking',
  'Receive service updates',
]
function manageHousehold() {
  return box(
    'Household capabilities',
    info('A-304 · Sara Das · restricted occupant') +
      (b.household
        ? details([
            [
              'Requested',
              b.household.options.join(', ') || 'No optional access',
            ],
            ['Review', b.household.state],
          ]) +
          (b.household.state === 'Pending'
            ? flex(
                primary('Review changes', 'reviewHouse'),
                btn('Decline', 'house:Declined'),
              )
            : '')
        : info('No pending capability requests.')) +
      info('Document, account and finance rights are outside this request.'),
  )
}
function activity() {
  let entries = []
  if (role === 0)
    entries.push([
      'Management team',
      'Review responsibilities',
      'Management team',
    ])
  if (is('tenant'))
    entries.push(
      [
        'December bill',
        b.evidence
          ? 'Pending verification'
          : b.paid === 30000
            ? 'Paid'
            : money(30000 - b.paid) + ' due',
        'Bills & payments',
      ],
      ['Document request', b.docReply || 'Pending', 'Private documents'],
    )
  if (is('admin'))
    entries.push([
      'Household review',
      b.household?.state || 'No pending request',
      'Tenants',
    ])
  if (canVerify())
    entries.push(['Review payment', money(b.evidence), 'Bills & payments'])
  if (destinations().includes('Handover') && b.pass)
    entries.push([
      'Temporary coverage',
      Date.now() >= b.pass.end ? 'Expired' : b.pass.status,
      'Handover',
    ])
  if (destinations().includes('Work orders'))
    myJobs()
      .filter((i) => b.work[i][2] !== 'Complete')
      .forEach((i) =>
        entries.push([b.work[i][0], b.work[i][2], 'Work orders/' + i]),
      )
  if (is('guard'))
    b.visits.forEach(([n, u, p, s], i) => {
      if (s !== 'Departed') entries.push([n, s, 'visitor:' + i])
    })
  if (is('community'))
    entries.push(['Join request', b.member || 'Pending', 'Members'])
  if (destinations().includes('Approval center'))
    b.approvals.forEach(([t, m, s]) => {
      if (!s) entries.push([t, money(m) + ' · review', 'Approval center'])
    })
  return (
    entries
      .map(([t, d, target]) =>
        row(
          t,
          d,
          target.startsWith('visitor:') ? target : 'go:' + target,
          codeFor(target),
        ),
      )
      .join('') || empty('You’re caught up.')
  )
}
function extraView() {
  if (page === 'Tenants')
    return (
      head('Tenant management', 'Verified tenancies · Cedar Heights') +
      split(
        box(
          'Flat A-304',
          details([
            ['Primary Tenant', 'Asha Nair'],
            ['Joint Tenant', 'Rahul Das'],
            ['Additional occupant', 'Sara Das'],
            ['Active since', '1 June 2026'],
          ]) + btn('Admission queue', 'go:Admission'),
        ),
        manageHousehold(),
      )
    )
  if (page === 'Responsibility matrix')
    return (
      head(page, 'Current individual grants · ' + siteName()) +
      box(
        'Management team',
        '<div class="table"><table><tr><th>Name</th><th>Directory</th><th>Assign workers</th><th>Review payments</th><th>Post notices</th></tr>' +
          people
            .map(([n], i) => {
              let g = b.grants[adminKeys[i]]
              return (
                '<tr><td>' +
                btn(n, 'permissions:' + i, 'plain') +
                '</td>' +
                ['workforce', 'assign', 'approve', 'announcements']
                  .map(
                    (k) =>
                      '<td>' +
                      badge(
                        (!g.end || g.end > Date.now()) && g[k]
                          ? 'Active'
                          : 'Off',
                      ) +
                      '</td>',
                  )
                  .join('') +
                '</tr>'
              )
            })
            .join('') +
          '</table></div>' +
          info('Select a name to review dependencies and edit the grant.'),
      )
    )
  if (page === 'Coordination')
    return (
      head('Management coordination') +
      split(
        box(
          'Coverage',
          people
            .map(([n, t]) => row(n, t, 'go:Management team/' + n, 'team'))
            .join(''),
        ),
        box('Shared queue', activity()),
      )
    )
  if (page === 'Temporary coverage')
    return (
      head(page) +
      box(
        'Short-term permissions',
        info(
          'Choose a current administrator and set a one-hour or 24-hour grant. Expiry removes the temporary rights. No ownership or private document access is delegated.',
        ) +
          people
            .map(([n, t], i) => row(n, t, 'permissions:' + i, 'clock'))
            .join(''),
      )
    )
  if (['Budgets', 'Expenditure', 'Procurement', 'Development'].includes(page)) {
    const project = page === 'Development',
      total = project ? 120000 : 600000,
      allocated = project ? 28000 : 240000
    const approved = b.approvals
      .filter((r) => r[2] === 'Approved')
      .reduce((sum, r) => sum + r[1], 0)
    return (
      head(page, 'December 2026 · sample plan') +
      split(
        box(
          project ? 'Courtyard improvements' : 'Annual maintenance',
          '<div class="metric">' +
            money(total) +
            '</div><progress max="' +
            total +
            '" value="' +
            (allocated + (project ? 0 : approved)) +
            '"></progress>' +
            details([
              ['Committed', money(allocated)],
              ['New approvals', money(project ? 0 : approved)],
              [
                'Available',
                money(total - allocated - (project ? 0 : approved)),
              ],
            ]) +
            info(
              'Approval reserves budget. A separate record is required for payment.',
            ),
        ),
        box(
          'Proposals',
          b.approvals
            .map(([t, m, s], i) =>
              row(
                t,
                money(m),
                'approval:' + i,
                'receipt',
                badge(s || 'Pending'),
              ),
            )
            .join('') + btn('Approval center', 'go:Approval center'),
        ),
      )
    )
  }
  if (page === 'Requests') {
    const entries = b.requests.filter(
      (r) =>
        r[0] === scene ||
        (role === 1 &&
          ['Operational request', 'Material request'].includes(r[1])),
    )
    return (
      head(
        'Request center',
        'Estimates do not authorize spending.',
        primary('New request', 'request:Operational request'),
      ) +
      box(
        'My queue',
        entries
          .map((r) =>
            row(
              r[1],
              r[2],
              'reqView:' + b.requests.indexOf(r),
              'receipt',
              badge(r[3]),
            ),
          )
          .join('') || empty('No requests in your queue.'),
      )
    )
  }
  if (page === 'Inventory')
    return (
      head(
        'Store A',
        'Stock and reservations',
        btn('Request materials', 'request:Material request'),
      ) +
      box(
        'Materials',
        [
          [12, 3, 10, 'LED lamps'],
          [25, 6, 10, 'Seal kits'],
          [15, 5, 6, 'Door stops'],
        ]
          .map(([n, res, min, t]) =>
            row(
              t,
              n - res + ' available · ' + res + ' reserved',
              'detail:' +
                t +
                ':Stock ' +
                n +
                ' · minimum ' +
                min +
                ' · ' +
                res +
                ' reserved. Reordering requires separate authorization.',
              'tool',
              badge(n - res < min ? 'Review stock' : 'Available'),
            ),
          )
          .join('') + requestsFor('Material request'),
      )
    )
  if (page === 'Official groups')
    return (
      head(page, 'Membership follows verified property eligibility.') +
      box(
        'Building and block channels',
        ['Cedar Heights', 'Block A', 'Block B']
          .map((n) =>
            row(
              n,
              'Official announcements only',
              'go:Announcements',
              'megaphone',
            ),
          )
          .join('') +
          info(
            'Eligibility changes remove access to the affected channel. Independent groups stay separate.',
          ),
      )
    )
  if (page === 'Incidents')
    return (
      head(
        page,
        'Immediate assistance in India · 112',
        primary('Record incident', 'incident'),
      ) + box('My reports', requestsFor('Incident report') || empty())
    )
  if (page === 'Coverage')
    return (
      head('Coverage planner') +
      grid(
        ...[
          ['Main gate', 'Amir Khan', 'Leena Paul'],
          ...(is('security')
            ? []
            : [['Maintenance', 'Ravi Patel', 'Sonal Jain']]),
        ].map(([t, n, back]) =>
          box(
            t,
            details([
              ['Primary', n],
              ['Backup', back],
              ['Shift', '08:00 – 16:00'],
            ]) + btn('Duty roster', 'go:Shifts'),
          ),
        ),
      )
    )
  if (page === 'Attendance')
    return (
      head(page, 'Personal attendance') +
      box(
        'Today · 08:00 – 16:00',
        details([
          ['Arrival', b.actions[scene + 'in'] || 'Not recorded'],
          ['Departure', b.actions[scene + 'out'] || 'Not recorded'],
        ]) +
          (b.actions[scene + 'out']
            ? badge('Pending review')
            : primary(
                b.actions[scene + 'in'] ? 'End duty' : 'Start duty',
                'punch',
              )),
      )
    )
}
Object.assign(actions, {
  statePreview,
  scopeStudy,
  center: () =>
    pop('Action Center', activity() + '<h3>Shortcuts</h3>' + quickRows(), true),
  capabilities: () =>
    pop(
      'Household capabilities',
      form(
        'cap',
        info(
          'Sara Das · request only. Administrator verification is required.',
        ) +
          optionList
            .map((t, i) =>
              check(t, i, b.household?.options.includes(t) ?? i === 0),
            )
            .join('') +
          info('Billing and private records stay separate.'),
        'Request review',
      ),
    ),
  reviewHouse: () =>
    ask(
      'Verify household request',
      'Simulate a verified adult relationship and eligibility check for these services only. This does not grant contract or account access.',
      'house:Approved',
      'Confirm eligibility',
    ),
  house: (x) => {
    if (role !== 1 || !b.household) return
    b.household.state = x
    if (x === 'Approved') b.services = b.household.options
    update('Request ' + x.toLowerCase())
  },
  incident: () =>
    pop(
      'Incident report',
      form(
        'incident',
        select('Category', 'type', ['Equipment', 'Building access', 'Other']) +
          field('Common area', 'area', 'Main gate') +
          field('Sample report', 'text') +
          select('Priority', 'priority', ['Standard', 'Urgent']) +
          info('No emergency dispatch. Seek immediate assistance directly.'),
        'Record report',
      ),
    ),
  punch: () => {
    const k = scene + (b.actions[scene + 'in'] ? 'out' : 'in')
    b.actions[k] = stamp(Date.now())
    update('Duty record saved')
  },
  approveChange: () => {
    const p = b.pass
    if (!is('admin') || !p.change || !activePass()) return update('Unavailable')
    if (p.change.startsWith('Extend')) p.end += 1800000
    else p.control = 'Update status'
    p.history.push(
      'Revision authorized · ' + p.change + ' · ' + stamp(Date.now()),
    )
    p.change = ''
    log('Pass updated')
  },
  denyChange: () => {
    if (is('admin') && activePass()) {
      b.pass.history.push('Revision declined')
      b.pass.change = ''
      log('No change to pass')
    }
  },
})
forms.cap = (v) => {
  b.household = { options: optionList.filter((_, i) => v[i]), state: 'Pending' }
  update('Pending administrator review')
}
forms.incident = (v) =>
  forms.request(
    { body: [v.type, v.area, v.priority, v.text].join(' · ') },
    'Incident report',
  )
