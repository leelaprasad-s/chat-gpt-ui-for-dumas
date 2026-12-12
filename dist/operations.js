const trades = Object.keys(categories).slice(2)
const workerPath = (k, n) =>
  [
    'Workforce',
    ...(trades.includes(k) ? ['Staff & vendors'] : []),
    k,
    ...(n ? [n] : []),
  ].join('/')
function directoryPath() {
  return (
    path.join('/') === 'Staff & vendors' ||
    Object.entries(categories).some(([k, names]) =>
      [null, ...names].some(
        (n) => workerPath(k, n) === ['Workforce', ...path].join('/'),
      ),
    )
  )
}
const workerData = (n) => [
  b.removed.includes(n)
    ? 'Unassigned'
    : workers.indexOf(n) % 2
      ? 'Available'
      : 'On duty',
  workers.indexOf(n) % 2 ? 'Contract' : 'Employee',
]
const eligible = (n, k) =>
  passes(
    n,
    k,
    ...workerData(n),
    siteName(),
    ...b.work.filter((w) => w[3] === n).flat(),
  )
function workforce() {
  const last = path.at(-1),
    k = path.at(-2)
  if (workers.includes(last)) {
    const [status, type] = workerData(last),
      jobs = b.work.filter((w) => w[3] === last),
      tab = tabName || 'Overview'
    return (
      head(
        last,
        k + ' · ' + type,
        permitted('assign')
          ? btn(
              status === 'Unassigned' ? 'Assign to site' : 'Remove from site',
              'placement:' + last,
            )
          : '',
      ) +
      tabs(
        [
          'Overview',
          'Responsibilities',
          'Assignments',
          'Schedule',
          'Service information',
          'Requests',
          'History',
        ],
        tab,
        'tab',
      ) +
      box(
        tab,
        tab === 'Overview'
          ? details([
              ['Name', last],
              ['Trade', k],
              ['Placement', status],
              ['Current jobs', jobs.length],
            ])
          : tab === 'Service information'
            ? details([
                ['Engagement', type],
                ['Assigned site', siteName()],
                ['Access', 'Common areas only'],
              ])
            : tab === 'Requests'
              ? b.requests
                  .filter(
                    (r) =>
                      scenarios[r[0]]?.[2] === last &&
                      ['Material request', 'Operational request'].includes(
                        r[1],
                      ),
                  )
                  .map((r) => details([[r[1], r[3]]]))
                  .join('') || empty('No outstanding operational requests.')
              : tab === 'Responsibilities'
                ? details([
                    ['Placement', status],
                    ['Designation', k],
                    [
                      'Duties',
                      status === 'Unassigned'
                        ? 'None'
                        : k === 'Electricians'
                          ? 'Common-area electrical maintenance'
                          : k + ' · assigned areas only',
                    ],
                    ['Site', siteName()],
                  ]) + info('Work assignments never grant private-home entry.')
                : tab === 'Assignments'
                  ? jobs
                      .map((j) =>
                        row(
                          j[0],
                          j[2],
                          'go:Work orders/' + b.work.indexOf(j),
                          'tool',
                        ),
                      )
                      .join('') || empty()
                  : tab === 'Schedule'
                    ? info(
                        status === 'Unassigned'
                          ? 'No active shift'
                          : '12 Dec · ' +
                              (status === 'Available'
                                ? 'Available after 16:00'
                                : '08:00 – 16:00'),
                      )
                    : info(
                        status === 'Unassigned'
                          ? 'Placement ended.'
                          : 'Verified placement · 1 November 2026',
                      ),
      )
    )
  }
  if (categories[last]) {
    const arr = categories[last].filter((n) => eligible(n, last))
    return (
      head(
        last,
        arr.length + ' matching workers',
        btn('Invite', 'go:Invitations'),
      ) +
      box(
        'Directory',
        arr
          .map((n) =>
            row(
              n,
              workerData(n)[1] + ' · ' + siteName(),
              'go:' + workerPath(last, n),
              'user',
              badge(workerData(n)[0]),
            ),
          )
          .join('') || empty('Try changing the filters.'),
      )
    )
  }
  const sets = last
    ? trades
    : ['Building Supervisors', 'Security Guards', 'Staff & vendors']
  return (
    head(
      last || 'Workforce',
      'Select a category to see duties and availability.',
      btn('Onboarding', 'go:Invitations'),
    ) +
    grid(
      ...sets
        .map((g) => {
          const n = (g === 'Staff & vendors' ? trades : [g]).flatMap((c) =>
            categories[c].filter((n) => eligible(n, c)),
          )
          return n.length
            ? tile(
                g,
                n.length +
                  ' listed · ' +
                  n.filter((x) => workerData(x)[0] === 'Available').length +
                  ' available',
                codeFor(g),
                'go:' + workerPath(g),
              )
            : ''
        })
        .filter(Boolean),
    ) +
    (query || filter.length
      ? box(
          'Matching people',
          Object.entries(categories)
            .flatMap(([k, ns]) =>
              ns
                .filter((n) => eligible(n, k) && (!last || trades.includes(k)))
                .map((n) => row(n, k, 'go:' + workerPath(k, n), 'user')),
            )
            .join('') || empty(),
        )
      : '')
  )
}
function units() {
  let data = Array.from({ length: b.units }, (_, i) => [
    i < b.units / 2 ? 'A' : 'B',
    Math.floor((i % (b.units / 2)) / 4) + 1,
    (i % 4) + 1,
    [1, 15, 32, 43]
      .slice(0, b.vacant)
      .map((j) => j % b.units)
      .includes(i)
      ? 'Vacant'
      : 'Occupied',
  ])
  data = data
    .map(([a, f, u, s]) => [
      a + '-' + f + '0' + u,
      'Block ' + a,
      'Floor ' + f,
      s,
    ])
    .filter((r) => passes(...r))
  if (!sortAsc) data.reverse()
  return (
    head(
      page,
      b.units + ' units · ' + b.vacant + ' vacant',
      btn(icon('filter') + ' Filters', 'filter'),
    ) +
    box(
      'Unit directory',
      `<div class="table"><table><thead><tr><th>${btn('Unit ' + (sortAsc ? '↑' : '↓'), 'sort', 'plain')}</th><th>Block</th><th>Floor</th><th>Status</th></tr></thead><tbody>${data
        .slice(offset, offset + 8)
        .map(
          ([u, a, f, s]) =>
            `<tr><td>${btn(u, 'unit:' + u + ':' + s, 'plain')}</td><td>${a}</td><td>${f}</td><td>${badge(s)}</td></tr>`,
        )
        .join('')}</tbody></table></div>` +
        (data.length
          ? flex(
              offset ? btn('Previous', 'paginate:-8') : '',
              info(
                offset +
                  1 +
                  '–' +
                  Math.min(offset + 8, data.length) +
                  ' of ' +
                  data.length,
              ),
              offset + 8 < data.length ? btn('Next', 'paginate:8') : '',
            )
          : empty()),
    )
  )
}
const myJobs = () =>
  b.work.map((w, i) => i).filter((i) => role !== 5 || b.work[i][3] === nameOf())
const workRows = () =>
  myJobs()
    .filter((i) => passes(...b.work[i]))
    .map((i) => {
      const [t, l, s, n] = b.work[i]
      return row(t, l + ' · ' + n, 'go:Work orders/' + i, 'tool', badge(s))
    })
    .join('') || empty('No matching assignments.')
const canRoute = () =>
  (is('admin', 'ops') && permitted('assign')) ||
  (is('supervisor') &&
    workLevel !== 'Monitor' &&
    !(activePass() && b.pass.mode === 'Takeover'))
function orders() {
  if (!path.length)
    return (
      head(
        page,
        'Common areas only',
        canRoute() ? primary('+ Work order', 'newJob') : '',
      ) + box('Assignments', workRows())
    )
  const j = +path[0],
    [t, l, s, n] = b.work[j],
    checks = b.checks[j] || {},
    tab = tabName || 'Checklist'
  return (
    head(t, l, badge(s)) +
    split(
      box(
        'Smart assignment',
        details([
          ['Assigned to', n],
          ['Due', '12 Dec · 16:00'],
          ['Contact', 'Operations desk'],
          ['Access', 'Common area only'],
        ]) +
          info(
            'Inspect the issue, document progress and report any blockers. No private entry authorized.',
          ) +
          flex(
            canRoute() && s !== 'Complete' && s !== 'Submitted'
              ? btn('Route job', 'routeJob:' + j)
              : '',
            role === 5 && !['Submitted', 'Complete'].includes(s)
              ? flex(
                  primary('Submit evidence', 'proof:' + j),
                  btn('Report blocker', 'jobStatus:' + j + ':Blocked'),
                )
              : '',
            s === 'Submitted' && is('admin', 'ops')
              ? primary('Review work', 'inspect:' + j)
              : '',
          ),
      ),
      box(
        '',
        tabs(['Checklist', 'Evidence', 'Conversation'], tab, 'tab') +
          (tab === 'Checklist'
            ? [
                'Review instructions',
                'Record site condition',
                'Finish assigned work',
              ]
                .map((x, i) =>
                  check(
                    x,
                    'task',
                    checks[i],
                    role === 5 && !['Submitted', 'Complete'].includes(s)
                      ? `onchange="taskCheck(${j},${i},this.checked)"`
                      : 'disabled',
                  ),
                )
                .join('')
            : tab === 'Evidence'
              ? info(esc(checks.note || 'Awaiting a completion note.'))
              : thread('order' + j)),
      ),
    )
  )
}
function taskCheck(j, i, val) {
  ;(b.checks[j] ??= {})[i] = val
}
const complaintRows = () =>
  b.complaints
    .filter((c) => (role !== 3 || c[3] === scene) && passes(...c.slice(0, 3)))
    .map((c) =>
      row(
        c[0],
        c[1],
        'complaint:' + b.complaints.indexOf(c),
        'tool',
        badge(c[2]),
      ),
    )
    .join('') || empty()
function visitorRows() {
  const rows = b.visits.filter(
    (v) =>
      passes(...v) &&
      (role !== 3 || (is('tenant') && v[1] === 'A-304')) &&
      (page === 'Visit history' ? v[3] === 'Departed' : v[3] !== 'Departed') &&
      (page !== 'Deliveries' ||
        v[4] === 'Delivery' ||
        v[0] === 'Fresh Basket') &&
      (page !== 'Service visits' ||
        v[4] === 'Service' ||
        v[0] === 'Urban Care'),
  )
  return (
    rows
      .map((v) =>
        row(
          v[0],
          v[1] + ' · ' + v[2],
          'visitor:' + b.visits.indexOf(v),
          'user',
          badge(v[3]),
        ),
      )
      .join('') || empty('No matching visits.')
  )
}
function visitor(i) {
  const [n, u, p, s] = b.visits[i]
  let c = ''
  if (is('guard'))
    c =
      s === 'Inside'
        ? primary('Check out', 'presence:' + i + ':Departed')
        : s === 'Expected' && p === 'Valid'
          ? primary('Check in', 'presence:' + i + ':Inside')
          : p === 'Issued'
            ? primary('Verify sample pass', 'issue:' + i)
            : ''
  if (is('tenant') && u === 'A-304' && s === 'Requested')
    c = primary('Approve visit', 'allow:' + i)
  pop(
    n,
    details([
      ['Destination', u],
      ['Pass', p],
      ['Presence', s],
      ['Reference', 'C' + (101 + +i)],
    ]) +
      info(
        s === 'Inside'
          ? 'Checkout is available regardless of pass expiry.'
          : s === 'Requested'
            ? 'Waiting for an authorized resident. No entry yet.'
            : 'An invitation alone does not record entry.',
      ) +
      c,
  )
}
const stamp = (t) =>
  new Date(t).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }) + ' IST'
const ist = (t) => new Date(t + 19800000).toISOString().slice(0, 16)
function passInfo(p) {
  return details([
    ['From', p.from],
    ['To', 'Sonal Jain'],
    ['Location', 'Block A · common areas'],
    ['Responsibility', p.duty],
    ['Mode', p.mode],
    ['Control', p.control],
    ['Start', stamp(p.start)],
    ['End', stamp(p.end)],
    ['Package', p.note],
  ])
}
function handover() {
  const p = b.pass,
    recipient = is('receiver'),
    manager = role === 1
  const allowed = manager || recipient || is('supervisor')
  const create = is('supervisor') && workLevel !== 'Monitor'
  if (b.removed.includes('Sonal Jain'))
    return box(
      'Coverage unavailable',
      info(
        'No eligible recipient. Ask an authorized administrator to review coverage.',
      ),
    )
  if (!allowed)
    return box(
      'Shift coverage',
      info('This monitoring grant cannot create or authorize a pass.'),
    )
  if (!p)
    return box(
      'Operational handover',
      info(
        'No pass yet. A maintenance supervisor can propose a time-bound handover to Sonal Jain. A General Administrator reviews it before takeover.',
      ) +
        (create
          ? primary('Create pass', 'createPass')
          : btn('Demo as maintenance supervisor', 'enter:supervisor:Handover')),
    )
  const ended =
      Date.now() >= p.end ||
      ['Recalled', 'Returned', 'Rejected'].includes(p.status),
    state =
      ended &&
      p.status !== 'Recalled' &&
      p.status !== 'Returned' &&
      p.status !== 'Rejected'
        ? 'Expired'
        : activePass()
          ? 'Active'
          : p.status === 'Accepted'
            ? 'Scheduled'
            : p.status
  return split(
    box(
      'Handover pass',
      badge(state) +
        passInfo(p) +
        info('No onward delegation, appointment or financial rights.'),
    ),
    box(
      ended
        ? 'Smart return summary'
        : recipient
          ? 'Receiving workspace'
          : 'Coverage timeline',
      p.history
        .map((event) => '<p class="statusline">' + esc(event) + '</p>')
        .join('') +
        (ended
          ? details([
              ['Duty', p.done ? 'Completed' : 'Pending reassignment review'],
              ['Temporary authority', 'Ended'],
              ['Evidence', p.done ? 'Duty update recorded' : 'None'],
              ['Reconciliation', 'Management review required'],
            ])
          : flex(
              is('admin') && p.status === 'Proposed'
                ? flex(
                    primary('Authorize pass', 'pass:Authorized'),
                    btn('Reject', 'pass:Rejected'),
                  )
                : '',
              recipient && p.status === 'Authorized'
                ? primary('Accept duty', 'pass:Accepted')
                : '',
              recipient && activePass()
                ? flex(
                    p.done
                      ? badge('Completed')
                      : p.control === 'Update status'
                        ? primary('Complete duty', 'pass:Complete')
                        : badge('View only'),
                    btn('Request change', 'passChange'),
                    btn('Hand back', 'pass:Returned'),
                  )
                : '',
              !recipient && (is('admin') || create)
                ? btn('Recall early', 'pass:Recalled')
                : '',
              p.status === 'Proposed' && !manager
                ? btn('Demo as authorizer', 'enter:admin:Handover')
                : '',
              p.status === 'Authorized' && !recipient
                ? btn('Demo as recipient', 'enter:receiver:Handover')
                : '',
              p.change
                ? info(esc(p.change) + ' · pending fresh authorization') +
                    (is('admin')
                      ? flex(
                          btn('Decline', 'denyChange'),
                          primary('Authorize revision', 'approveChange'),
                        )
                      : '')
                : '',
            )) +
        (ended && create ? btn('New pass', 'createPass') : ''),
    ),
  )
}
function operations() {
  switch (page) {
    case 'Buildings & units':
    case 'Occupancy':
      return units()
    case 'Create building':
      return (
        head(page, 'Configuration preview') +
        (b.draft
          ? box(
              'Saved building draft',
              details([
                ['Name', b.draft.name],
                ['Optional reports', b.draft.reports ? 'Enabled' : 'Off'],
              ]),
            )
          : '') +
        box(
          '1 · Property and reporting',
          form(
            'building',
            field('Building name', 'name', 'Oak Residency') +
              field(
                'Blocks',
                'blocks',
                2,
                'number',
                'min="1" max="12" required',
              ) +
              select('Management', 'management', [
                'Individual',
                'Collaborative',
              ]) +
              check(
                'Offer monthly financial reports to eligible tenants',
                'reports',
              ) +
              info(
                'Essential bills, balances and receipts remain available. Default and later modification policy are open.',
              ),
            'Review setup',
          ),
        )
      )
    case 'Workforce':
      return workforce()
    case 'Work orders':
      return orders()
    case 'Complaints':
      return (
        head(
          page,
          'Service requests',
          role === 3 ? primary('+ Report issue', 'request:Complaint') : '',
        ) + box('Maintenance queue', complaintRows())
      )
    case 'Visitors':
    case 'Visit history':
    case 'Deliveries':
    case 'Service visits':
      return (
        head(
          page,
          'Visit records',
          is('guard')
            ? flex(
                btn('Manual reference', 'manual'),
                primary('+ Walk-in', 'walk'),
              )
            : is('tenant')
              ? primary('+ Invite visitor', 'walk')
              : '',
        ) + box('Visit list', visitorRows())
      )
    case 'Handover':
    case 'Return summary':
      return head(page, 'Temporary duties · all times in India') + handover()
    case 'Shifts':
      return (
        head(
          page,
          '12 December · India',
          (is('supervisor') && workLevel === 'Delegated scheduling') ||
            is('admin')
            ? btn('Plan shift', 'request:Shift plan')
            : '',
        ) +
        box(
          'Duty roster',
          details(
            (role === 4 || role === 5
              ? [nameOf()]
              : is('security')
                ? categories['Security Guards']
                : ['Ravi Patel', 'Nikhil Rao', 'Sonal Jain']
            ).map((n, i) => [n, i === 2 ? '16:00 – 22:00' : '08:00 – 16:00']),
          ),
        )
      )
  }
}
Object.assign(actions, {
  sort: () => {
    sortAsc = !sortAsc
    draw()
  },
  paginate: (i) => {
    offset += +i
    draw()
  },
  unit: (u, s) =>
    pop(
      u,
      details([
        ['Property', siteName()],
        ['Status', s],
      ]) + info('No access to personal household records.'),
    ),
  placement: (n) => {
    if (
      (['Sonal Jain', 'Ravi Patel'].includes(n) && activePass()) ||
      b.work.some((w) => w[3] === n && w[2] !== 'Complete')
    )
      return pop(
        'Active assignments',
        info('Reassign pending work before removing this worker.') +
          btn('Review work', 'go:Work orders'),
      )
    ask(
      'Review placement',
      n +
        ' · ' +
        siteName() +
        '<br>Simulate eligibility and schedule checks. No extra pay or property permissions.',
      'place:' + n,
    )
  },
  place: (n) => {
    if (role !== 1 || !permitted('assign')) return
    b.removed = b.removed.includes(n)
      ? b.removed.filter((x) => x !== n)
      : [...b.removed, n]
    log('Placement updated · ' + n)
  },
  newJob: () =>
    pop(
      'New work order',
      form(
        'newJob',
        field('Job title', 'job') +
          select('Common area', 'loc', ['Block A · Lobby', 'Block B · Garden']),
        'Create work order',
      ),
    ),
  routeJob: (j) =>
    pop(
      'Route work',
      form(
        'route:' + j,
        select(
          'Eligible worker',
          'who',
          (/light/i.test(b.work[j][0])
            ? categories.Electricians
            : trades.flatMap((t) => categories[t])
          ).filter((n) => !b.removed.includes(n)),
          null,
          'required',
        ) +
          info(
            'This routes one job to an existing worker. It does not change site membership.',
          ),
        'Assign job',
      ),
    ),
  proof: (j) =>
    pop(
      'Completion evidence',
      form(
        'proof:' + j,
        field('Sample work note', 'note') +
          info(
            'Complete all checklist items first. A separate reviewer closes the work.',
          ),
        'Submit for review',
      ),
    ),
  jobStatus: (j, s) => {
    if (
      (role === 5 && myJobs().includes(+j) && s === 'Blocked') ||
      (role === 1 && s === 'Complete' && b.work[j][2] === 'Submitted')
    ) {
      b.work[j][2] = s
      log('Work ' + s.toLowerCase())
    }
  },
  inspect: (j) =>
    ask(
      'Review evidence',
      esc(b.checks[j].note),
      'jobStatus:' + j + ':Complete',
      'Mark complete',
    ),
  complaint: (i) => {
    const [t, l, s] = b.complaints[i]
    pop(
      t,
      details([
        ['Location', l],
        ['12 Dec', 'Reported'],
        ['Status', s],
      ]) +
        thread('complaint' + i) +
        (role === 1 && s !== 'Resolved'
          ? btn('Mark resolved', 'resolve:' + i)
          : ''),
      true,
    )
  },
  resolve: (i) => {
    if (role === 1) {
      b.complaints[i][2] = 'Resolved'
      log('Issue resolved')
    }
  },
  visitor,
  walk: () =>
    pop(
      role === 3 ? 'Invite a visitor' : 'Walk-in request',
      form(
        'walk',
        field('Sample visitor name', 'n') +
          select('Visit type', 'type', ['Guest', 'Delivery', 'Service']) +
          select(
            'Destination',
            'unit',
            role === 3 ? ['A-304'] : ['A-304', 'B-102'],
          ),
        'Create request',
      ),
    ),
  manual: () =>
    pop(
      'Pass lookup',
      form('manual', field('Sample reference', 'ref', 'C101'), 'Find visit'),
    ),
  issue: (i) => {
    if (is('guard') && b.visits[i][2] === 'Issued') {
      b.visits[i][2] = 'Valid'
      visitor(i)
      draw()
    }
  },
  allow: (i) => {
    if (is('tenant') && b.visits[i][1] === 'A-304') {
      b.visits[i][2] = 'Issued'
      b.visits[i][3] = 'Expected'
      update('Pass issued')
    }
  },
  presence: (i, s) => {
    let v = b.visits[i]
    if (
      is('guard') &&
      ((s === 'Inside' && v[2] === 'Valid' && v[3] === 'Expected') ||
        (s === 'Departed' && v[3] === 'Inside'))
    ) {
      v[3] = s
      log('Visit updated · ' + s)
    }
  },
  createPass: () =>
    pop(
      'Create handover pass',
      form(
        'pass',
        select('Eligible recipient', 'to', ['Sonal Jain']) +
          select('Responsibility', 'duty', [
            'Lobby inspection',
            'Facility readiness',
          ]) +
          select('Temporary privilege', 'control', [
            'View only',
            'Update status',
          ]) +
          select('Coverage', 'mode', ['Collaborative', 'Takeover']) +
          field(
            'Effective from · IST',
            'start',
            ist(Date.now()),
            'datetime-local',
          ) +
          field(
            'Expires · IST',
            'end',
            ist(Date.now() + 3600000),
            'datetime-local',
          ) +
          field('Information package', 'note', 'Morning checklist · Block A'),
        'Check authority',
      ),
      true,
    ),
  propose: () => {
    if (is('supervisor') && passDraft) {
      b.pass = passDraft
      passDraft = null
      log('Pass proposed')
    }
  },
  pass: (s) => {
    let p = b.pass
    if (!p || Date.now() >= p.end) return update('Pass expired')
    if (
      !(
        (is('admin') &&
          ['Authorized', 'Rejected'].includes(s) &&
          p.status === 'Proposed') ||
        (is('receiver') &&
          ((s === 'Accepted' && p.status === 'Authorized') ||
            (activePass() &&
              (s === 'Returned' ||
                (s === 'Complete' && p.control === 'Update status'))))) ||
        (is('admin', 'supervisor') && s === 'Recalled')
      )
    )
      return
    if (s === 'Complete') p.done = true
    else p.status = s
    p.history.push(s + ' · ' + nameOf() + ' · ' + stamp(Date.now()))
    log('Handover · ' + s)
  },
  passChange: () =>
    pop(
      'Request modification',
      form(
        'modify',
        select('Change', 'change', [
          'Extend by 30 minutes',
          'Add status updates',
        ]) + field('Reason', 'why'),
        'Submit request',
      ),
    ),
})
Object.assign(forms, {
  route: (v, j) => {
    if (canRoute()) {
      b.work[j][3] = v.who
      b.work[j][2] = 'Assigned'
      b.checks[j] = {}
      log('Assigned to ' + v.who)
    }
  },
  newJob: (v) => {
    if (canRoute()) {
      b.work.push([v.job, v.loc, 'Open', 'Unassigned'])
      log('Order created')
    }
  },
  proof: (v, j) => {
    if (!myJobs().includes(+j) || role !== 5) return
    if (![0, 1, 2].every((i) => b.checks[j]?.[i]))
      return 'Finish the checklist before submitting.'
    b.checks[j].note = v.note
    b.work[j][2] = 'Submitted'
    log('Submitted for review')
  },
  walk: (v) => {
    b.visits.push([
      v.n,
      v.unit,
      is('tenant') ? 'Issued' : 'Invitation',
      is('tenant') ? 'Expected' : 'Requested',
      v.type,
    ])
    log('Visit recorded')
  },
  manual: (v) => {
    let i = b.visits.findIndex(
      (_, k) => 'C' + (101 + k) === v.ref.toUpperCase(),
    )
    if (i < 0) return 'No matching reference. Check the code.'
    visitor(i)
  },
  building: (v) => {
    propDraft = v
    pop(
      '2 · Review setup',
      details([
        ['Building', v.name],
        ['Blocks', v.blocks],
        ['Management', v.management],
        ['Optional reports', v.reports ? 'On' : 'Off'],
      ]) +
        info('Draft only. Ownership must be independently verified.') +
        primary('Save sample draft', 'saveBuilding'),
    )
  },
  pass: (v) => {
    let start = Date.parse(v.start + ':00+05:30'),
      end = Date.parse(v.end + ':00+05:30')
    if (end <= start || end <= Date.now())
      return 'Choose a future expiry after the start.'
    passDraft = {
      ...v,
      start,
      end,
      from: nameOf(),
      status: 'Proposed',
      history: ['Proposed · ' + nameOf()],
    }
    pop(
      'Review handover',
      passInfo(passDraft) +
        info(
          'Within common-area scope. Administrator authorization and recipient acceptance required. No access until activation.',
        ) +
        primary('Propose pass', 'propose'),
    )
  },
  modify: (v) => {
    if (!activePass()) return 'Pass expired.'
    b.pass.change = v.change + ' · ' + v.why
    log('Change requested · no new rights')
  },
})
actions.saveBuilding = () => {
  b.draft = propDraft
  log('Draft saved · ' + b.draft.name)
}
setInterval(() => {
  let p = b.pass
  if (p && !p.exhausted && Date.now() >= p.end) {
    p.exhausted = true
    if (
      ['Handover', 'Return summary', 'Overview', 'Work orders'].includes(
        page,
      ) &&
      [1, 2].includes(role)
    )
      update('Pass expired')
  } else if (p?.status === 'Accepted' && activePass() && !p.shown) {
    p.shown = true
    if (page === 'Handover') draw()
  }
}, 1000)
