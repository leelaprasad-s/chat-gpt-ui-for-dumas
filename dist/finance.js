const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
function series() {
  const personal = is('tenant'),
    total = personal ? 30000 : b.billed
  return months.map((m, i) => [
    m,
    total,
    i === 11
      ? personal
        ? b.paid
        : b.verified
      : personal
        ? 30000
        : total -
          [
            9200, 13000, 29000, 7600, 12000, 22500, 13000, 27500, 15400, 23200,
            19100,
          ][i],
  ])
}
function chart() {
  const data = series().slice(-range),
    max = Math.max(...data.map((a) => a[1])) * 1.1
  const show = (i) =>
    activeSeries === 'Both' || activeSeries === ['', 'Billed', 'Verified'][i]
  const bars =
    chartType === 'Table'
      ? `<div class="table"><table><tr><th>Month</th><th>Billed</th><th>Verified</th><th>Due</th></tr>${data.map(([m, t, v]) => `<tr><td>${btn(m, 'monthDetail:' + m, 'plain')}</td><td>${money(t)}</td><td>${money(v)}</td><td>${money(t - v)}</td></tr>`).join('')}</table></div>`
      : `<div class="chart">${data.map(([m, t, v]) => btn(`<span>${range > 6 ? m[0] : m}</span>` + (chartType === 'Bar' ? [t, v].map((x, i) => `<i style="height:${(100 * x) / max}%;visibility:${show(i + 1) ? 'visible' : 'hidden'}"></i>`).join('') : ''), 'monthDetail:' + m, '', m + ' · Billed ' + money(t) + ' · Verified ' + money(v))).join('')}${chartType === 'Line' ? '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + [1, 2].map((i) => (show(i) ? `<polyline points="${data.map((r, j) => ((j + 0.5) * 100) / data.length + ',' + (99 - (98 * r[i]) / max)).join(' ')}" fill="none" stroke="${i === 1 ? '#9485c5' : 'var(--accent)'}" stroke-width="4" vector-effect="non-scaling-stroke"/>` : '')).join('') + '</svg>' : ''}</div>`
  return box(
    is('tenant') ? 'Monthly bills' : 'Collection trends',
    flex(
      tabs(['Bar', 'Line', 'Table'], chartType, 'chartType'),
      chartType === 'Table'
        ? ''
        : flex(
            ...['Billed', 'Verified'].map((x, i) =>
              btn(
                `<i class="legend" style="background:${i ? 'var(--accent)' : '#9485c5'};opacity:${show(i + 1) ? 1 : 0.35}"></i>${x}`,
                'series:' + x,
                'plain',
              ),
            ),
          ),
    ) +
      bars +
      info(
        '2026 · Verified ' +
          money(data.reduce((a, r) => a + r[2], 0)) +
          ' of ' +
          money(data.reduce((a, r) => a + r[1], 0)),
      ),
    tabs(['3M', '6M', '1Y'], range === 12 ? '1Y' : range + 'M', 'range'),
  )
}
function billCard() {
  let amount = 30000 - b.paid
  return box(
    'December bill',
    badge(
      b.evidence
        ? 'Pending verification'
        : amount
          ? b.rejected
            ? 'Evidence rejected'
            : 'Outstanding'
          : 'Paid',
    ) +
      '<div class="metric">' +
      money(amount) +
      '</div>' +
      details([
        ['Rent', '₹27,000'],
        ['Maintenance', '₹3,000'],
        ['Verified', money(b.paid)],
        ['Awaiting review', money(b.evidence)],
      ]) +
      flex(
        is('tenant') && amount && !b.evidence
          ? primary('Submit evidence', 'evidence')
          : canVerify()
            ? primary('Review evidence', 'reviewPay')
            : '',
        btn('Timeline', 'billHistory'),
      ),
    badge('A-304'),
  )
}
function financeView() {
  if (page === 'Collections' || page === 'Reports')
    return (
      head(page, 'Sample ledger · 2026', btn('Report preview', 'report')) +
      split(
        chart(),
        box(
          'December balance',
          details(
            is('tenant')
              ? [
                  ['Billed', money(30000)],
                  ['Verified', money(b.paid)],
                  ['Pending review', money(b.evidence)],
                  ['Outstanding', money(30000 - b.paid)],
                ]
              : [
                  ['Billed', money(b.billed)],
                  ['Verified', money(b.verified)],
                  ['Pending review', money(b.evidence)],
                  ['Outstanding', money(b.billed - b.verified)],
                  ['Change vs November', money(b.verified - series()[10][2])],
                ],
          ) +
            info('Only verified amounts reduce the balance.') +
            btn('View bills', 'go:Bills & payments'),
        ),
      )
    )
  if (page === 'Bills & payments')
    return (
      head(
        page,
        'December 2026 · Essential mode',
        btn('Payment modes', 'modes'),
      ) +
      split(
        billCard(),
        box(
          'Receipts',
          b.receipts
            .map((r, i) =>
              row(
                'December · #D0' + (i + 1),
                money(r),
                'receipt:' + i,
                'receipt',
              ),
            )
            .join('') +
            row('November · #N01', '₹30,000', 'receipt:-1', 'receipt') +
            (is('tenant')
              ? btn('Raise a dispute', 'request:Bill dispute', 'plain')
              : ''),
        ),
      ) +
      (is('tenant')
        ? ''
        : box(
            'Building ledger',
            details([
              ['Other units billed', money(b.billed - 30000)],
              ['Other units verified', money(b.verified - b.paid)],
              ['Total billed', money(b.billed)],
              ['Total verified', money(b.verified)],
            ]),
          ))
    )
  if (page === 'Approval center')
    return (
      head(page, 'Authorized expenditure requests') +
      box(
        'Review queue',
        b.approvals
          .map(([t, m, s], i) =>
            row(
              t,
              money(m),
              'approval:' + i,
              'receipt',
              badge(s || 'Pending review'),
            ),
          )
          .join(''),
      )
    )
  if (page === 'Reconciliation')
    return (
      head(page) +
      box(
        'December allocation',
        details([
          ['Ledger', money(b.verified)],
          ['Allocated to bills', money(b.verified)],
          ['Unallocated', money(0)],
          ['Unverified evidence', money(b.evidence)],
        ]) + btn('View report', 'report'),
      )
    )
  if (page === 'Deposit')
    return (
      head('Security deposit') +
      split(
        box(
          'Balance',
          details([
            ['Held', '₹60,000'],
            ['Proposed deduction', '₹1,500'],
            ['Approved deduction', '₹0'],
            ['Refund approved', '₹0'],
            ['Refund paid', '₹0'],
          ]),
        ),
        box(
          'Condition review',
          info(
            'Wall repairs · move-out estimate only. The balance has not changed.',
          ) +
            flex(
              btn('Review condition', 'go:Home condition'),
              btn('Dispute', 'request:Deposit dispute'),
            ),
        ),
      )
    )
  if (page === 'Management team') {
    if (path.length) {
      const i = people.findIndex(([n]) => n === path[0])
      return (
        head(
          path[0],
          people[i][1],
          primary('Permission Builder', 'permissions:' + i),
        ) +
        box(
          'Responsibilities',
          details([
            ['Property', siteName()],
            [
              'Status',
              b.revoked.includes(adminKeys[i]) ? 'Revoked' : 'Appointed',
            ],
            [
              'Assignment',
              i === 1
                ? 'Collections and review'
                : i === 0
                  ? 'Workforce and operations'
                  : 'Building operations',
            ],
          ]) + btn('Review appointment', 'appointment:' + i),
        )
      )
    }
    return (
      head(
        page,
        'Collaborative management',
        primary('+ Appoint administrator', 'appoint'),
      ) +
      box(
        'Administrators',
        people
          .map(([n, d], i) =>
            row(
              n,
              d,
              'go:Management team/' + n,
              'user',
              badge(b.revoked.includes(adminKeys[i]) ? 'Revoked' : 'Appointed'),
            ),
          )
          .join('') +
          (b.invite
            ? row(
                b.invite,
                'Verification required',
                'detail:Pending invitation:Acceptance and verification are required before activation.',
                'clock',
                badge('Pending'),
              )
            : ''),
      )
    )
  }
  if (page === 'Permission Builder') return permissions()
  if (page === 'Ownership transfer' || page === 'Transition review')
    return transfer()
  if (page === 'Audit history')
    return (
      head(page) +
      box(
        'Management history',
        b.log
          .filter(([n]) => [...people.map((r) => r[0]), nameOf()].includes(n))
          .map(([n, t]) => details([[n, t]]))
          .join('') || empty('No management changes this session.'),
      )
    )
}
let person = 0
const adminKeys = ['admin', 'finance', 'ops']
function permissions() {
  const key = adminKeys[person],
    g = b.grants[key]
  const options =
    key === 'finance'
      ? { approve: 'Verify payment evidence and review expenses' }
      : {
          workforce: 'View workforce directory and shifts',
          assign: 'Assign and remove eligible workers',
          announcements: 'Create official announcements',
        }
  return (
    head(
      page,
      'Choose one complete grant. Designations alone confer no rights.',
      btn('Preview resource scope', 'scopeStudy'),
    ) +
    tabs(
      people.map((x) => x[0]),
      people[person][0],
      'person',
    ) +
    (b.revoked.includes(key)
      ? box(
          'Appointment revoked',
          info(
            'Access is closed. A fresh appointment and independent review are required.',
          ),
        )
      : split(
          box(
            'Access for ' + people[person][0],
            form(
              'grant',
              select('Property', 'site', [siteName()]) +
                field(
                  'Search permissions',
                  'q',
                  '',
                  'search',
                  'oninput="findPermission(this)"',
                ) +
                '<details open><summary>Actions</summary>' +
                Object.entries(options)
                  .map(([k, l]) => check(l, k, g[k]))
                  .join('') +
                '</details>' +
                (key === 'finance'
                  ? field(
                      'Per-decision limit · ₹',
                      'limit',
                      g.limit,
                      'number',
                      'min="1" max="50000" required',
                    )
                  : '') +
                select('Validity from confirmation', 'term', [
                  '30 days',
                  '24 hours',
                  '1 hour',
                ]) +
                '<details><summary>Scope & exclusions</summary>' +
                info(
                  'Whole building · Blocks A and B, eligible common areas only. Unit-specific grants require separate review. No private files, self-approval, onward grants, ownership or unrestricted export.',
                ) +
                '</details>',
              'Review changes',
            ),
          ),
          box(
            'Current grant',
            details([
              ['Status', !g.end || Date.now() < g.end ? 'Active' : 'Expired'],
              ...Object.entries(options).map(([k, l]) => [
                l,
                g[k] ? 'Allowed' : 'Off',
              ]),
            ]) +
              info(
                'Changes affect this property’s sample administrator. Revocation also applies to pending work.',
              ),
          ),
        ))
  )
}
function findPermission(x) {
  x.form
    .querySelectorAll('.check')
    .forEach((l) => (l.hidden = !match(l.textContent, x.value)))
}
function transfer() {
  const status = b.transfer
  return (
    head('Ownership transfer', 'Transfer center · illustrative timeline') +
    split(
      box(
        'Block B',
        badge(status) +
          details([
            ['Seated owner', 'Ananya Sharma'],
            ['Proposed recipient', 'Kiran Das'],
            ['Excluded', 'Block A and independent titles'],
            ['Community', 'No private group access'],
          ]) +
          info(
            'Seated authority stays in place until verified atomic finalization. Conflicting scopes cannot proceed.',
          ) +
          (status === 'Scope review'
            ? primary('Review consent', 'consent')
            : status === 'Protected'
              ? btn('Raise dispute', 'transfer:Disputed')
              : status === 'Disputed'
                ? flex(
                    btn('Simulate mutual clearance', 'transfer:Reverification'),
                    btn('Simulate deadline', 'transfer:Closed'),
                  )
                : status === 'Reverification'
                  ? primary('Simulate fresh verification', 'transfer:Protected')
                  : btn('New request', 'transfer:Scope review')),
      ),
      box(
        'Protection timeline',
        details([
          [
            'Scope and consent',
            status === 'Scope review' ? 'Pending' : 'Recorded in simulation',
          ],
          [
            'Standard protection',
            status === 'Protected'
              ? '24h · full period'
              : status === 'Disputed'
                ? 'Paused'
                : 'Inactive',
          ],
          [
            'Separate dispute deadline',
            status === 'Disputed' ? '24h · active' : 'Inactive',
          ],
        ]) +
          info(
            'Timely mutual clearance requires fresh verification and a new full 24 hours. An unresolved dispute closes this attempt without a transfer.',
          ),
      ),
    )
  )
}
Object.assign(actions, {
  range: (x) => {
    range = x === '1Y' ? 12 : parseInt(x)
    draw()
  },
  chartType: (x) => {
    chartType = x
    draw()
  },
  series: (x) => {
    activeSeries = activeSeries === x ? 'Both' : x
    draw()
  },
  monthDetail: (m) => {
    let [, t, v] = series()[months.indexOf(m)]
    pop(
      m + ' 2026',
      details([
        ['Billed', money(t)],
        ['Verified', money(v)],
        ['Outstanding', money(t - v)],
      ]) + (m === 'Dec' ? btn('View records', 'go:Bills & payments') : ''),
    )
  },
  report: () =>
    pop(
      'Report preview · 2026',
      info('Verified collections · Last ' + range + ' months') +
        details(
          series()
            .slice(-range)
            .map(([m, t, v]) => [m, money(v) + ' of ' + money(t)]),
        ) +
        info('Read-only sample. Export requires separate permission.'),
    ),
  evidence: () =>
    pop(
      'Submit payment evidence',
      info(
        'Sample reference only. Partial submissions are supported. Your balance changes after independent review.',
      ) +
        form(
          'payment',
          field(
            'Amount · ₹',
            'amount',
            30000 - b.paid,
            'number',
            'min="1" max="' + (30000 - b.paid) + '" required',
          ) +
            field(
              'Sample reference',
              'ref',
              'DEMO-304',
              'text',
              'required pattern="DEMO-[0-9]{3,8}" title="Use DEMO- and 3 to 8 digits"',
            ),
          'Review',
        ),
    ),
  submitPay: (a, ref) => {
    if (!is('tenant') || b.evidence || +a > 30000 - b.paid) return
    b.evidence = +a
    b.ref = ref
    b.rejected = false
    log('Submitted for verification')
  },
  reviewPay: () =>
    pop(
      'Evidence review',
      details([
        ['Sample reference', b.ref],
        ['Unit', 'A-304'],
        ['Submitted', money(b.evidence)],
        ['Balance after verification', money(30000 - b.paid - b.evidence)],
      ]) + flex(primary('Verify sample', 'verify'), btn('Reject', 'rejectPay')),
    ),
  verify: () => {
    if (!canVerify()) return update('Review unavailable')
    b.verified += b.evidence
    b.paid += b.evidence
    b.receipts.push(b.evidence)
    ;(b.used ??= []).push(b.ref)
    b.evidence = 0
    log('Sample receipt issued')
  },
  rejectPay: () => {
    if (canVerify()) {
      b.evidence = 0
      b.rejected = true
      log('Evidence rejected')
    }
  },
  billHistory: () =>
    pop(
      'Payment timeline',
      details([
        ['1 Dec', 'Bill issued'],
        ...b.receipts.map((m) => ['Verified', money(m)]),
        [
          'Current status',
          b.evidence
            ? 'Awaiting independent review'
            : b.rejected
              ? 'Rejected · submit again'
              : b.paid === 30000
                ? 'Paid'
                : 'Balance outstanding',
        ],
      ]),
    ),
  receipt: (i) =>
    pop(
      'Sample receipt',
      details([
        ['Unit', 'A-304'],
        ['Month', i < 0 ? 'November' : 'December'],
        ['Verified', money(i < 0 ? 30000 : b.receipts[i])],
        ['Allocated to', 'Monthly bill'],
      ]),
    ),
  modes: () =>
    pop(
      'Payment modes',
      info(
        'Essential · record a direct payment and submit evidence for independent review.',
      ) +
        info(
          'Smart · optional gateway preview. Fees, provider and settlement arrangements remain open. No funds move here.',
        ),
    ),
  approval: (i) => {
    const [t, m, s] = b.approvals[i]
    pop(
      t,
      details([
        ['Estimate', money(m)],
        ['Requester', 'Operations'],
        ['Status', s || 'Awaiting decision'],
      ]) +
        info('Approval records a decision only. No payment is made.') +
        (s
          ? ''
          : is('owner') || (permitted('approve') && m <= grant().limit)
            ? flex(
                primary('Approve', 'decide:' + i + ':Approved'),
                btn('Reject', 'decide:' + i + ':Rejected'),
              )
            : badge('Read-only')),
    )
  },
  decide: (i, s) => {
    if (
      !b.approvals[i][2] &&
      (is('owner') ||
        (permitted('approve') && b.approvals[i][1] <= grant().limit))
    ) {
      b.approvals[i][2] = s
      log(b.approvals[i][0] + ' · ' + s)
    }
  },
  appoint: () =>
    pop(
      'Administrator appointment',
      form(
        'appoint',
        select('Eligible candidate', 'person', ['Sneha Shah', 'Manu Rao']) +
          select('Designation', 'title', [
            'General',
            'Finance',
            'Operations',
            'Maintenance',
            'Community',
            'Leasing',
            'Custom',
          ]) +
          check(
            'Review scope and independent eligibility',
            'review',
            false,
            'required',
          ) +
          info(
            'The invitation requires separate acceptance and verification. No grant is active.',
          ),
        'Create demo invitation',
      ),
    ),
  revoke: (i) =>
    ask(
      'Revoke appointment?',
      people[i][0] +
        ' will lose access to ' +
        siteName() +
        '. Pending reviews require reassignment. Private groups and other appointments remain separate. This lasts until you reload the demo.',
      'revokeNow:' + i,
      'Revoke access',
    ),
  revokeNow: (i) => {
    if (!is('owner')) return
    const k = adminKeys[i]
    b.revoked.push(k)
    for (const a of Object.keys(b.grants[k])) b.grants[k][a] = false
    log('Appointment revoked · ' + people[i][0])
  },
  appointment: (i) =>
    pop(
      'Appointment review',
      info(
        people[i][0] +
          ' · Changes to delegated actions are available in the builder. Full revocation requires a continuity review.',
      ) +
        (b.revoked.includes(adminKeys[i])
          ? badge('Revoked')
          : flex(
              btn('Modify access', 'permissions:' + i),
              btn('Revoke appointment', 'revoke:' + i),
            )),
    ),
  permissions: (i) => {
    person = +i
    go('Permission Builder')
  },
  person: (n) => {
    person = people.findIndex((r) => r[0] === n)
    draw()
  },
  applyGrant: () => {
    if (!is('owner') || !grantDraft) return
    b.grants[adminKeys[person]] = grantDraft
    grantDraft = null
    log('Grant updated for ' + people[person][0])
  },
  consent: () =>
    ask(
      'Confirm Block B only',
      'Simulate both parties consenting to this exact scope, completing verification and acknowledging loss of authority at finalization. No title changes in this prototype.',
      'transfer:Protected',
      'Start protection',
    ),
  transfer: (s) => {
    if (is('owner')) {
      b.transfer = s
      log('Block B · ' + s)
    }
  },
})
Object.assign(forms, {
  payment: (v) => {
    if (b.used?.includes(v.ref))
      return 'Use a new sample reference for another payment.'
    ask(
      'Check amount',
      money(+v.amount) +
        ' against A-304 · ' +
        esc(v.ref) +
        '<br>Remaining after verification · ' +
        money(30000 - b.paid - v.amount),
      'submitPay:' + v.amount + ':' + v.ref,
      'Submit evidence',
    )
  },
  appoint: (v) => {
    if (is('owner')) {
      b.invite = v.person + ' · ' + v.title
      log('Invitation pending')
    }
  },
  grant: (v) => {
    if (v.assign && !v.workforce)
      return 'Enable workforce viewing before worker assignment.'
    const g = b.grants[adminKeys[person]]
    grantDraft = {
      ...Object.fromEntries(
        Object.keys(g)
          .filter((k) => !['limit', 'end'].includes(k))
          .map((k) => [k, !!v[k]]),
      ),
      end:
        Date.now() +
        { '1 hour': 1, '24 hours': 24, '30 days': 720 }[v.term] * 3600000,
    }
    if (v.limit) grantDraft.limit = +v.limit
    pop(
      'Review access',
      info(people[person][0] + ' · ' + siteName() + ' · ' + v.term) +
        details(
          Object.entries(grantDraft)
            .filter(([k]) => k !== 'end')
            .map(([k, x]) => [k, String(g[k]) + ' → ' + String(x)]),
        ) +
        info(
          'Removed permissions stop applying immediately. Independent privileges remain separate.',
        ) +
        flex(btn('Back', 'close'), primary('Confirm changes', 'applyGrant')),
    )
  },
})
