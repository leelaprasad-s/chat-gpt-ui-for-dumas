function quick() {
  if (is('receiver')) return ['Handover']
  if (is('former')) return ['Former tenancy', 'Privacy & permissions']
  if (is('finance')) return ['Bills & payments', 'Collections', 'Reports']
  if (is('security')) return ['Visitors', 'Incidents', 'Handover']
  return [
    ['Approval center', 'Management team', 'Ownership transfer'],
    ['Workforce', 'Work orders', 'Tenants', 'Complaints'],
    ['Work orders', 'Shifts', 'Handover'],
    ['My Home', 'Facilities', 'Complaints'],
    ['Visitors', 'Incidents', 'Shifts'],
    ['Work orders', 'Requests', 'Attendance'],
    ['Posts', 'Members', 'Events'],
  ][role].filter((x) => destinations().includes(x))
}
function notices() {
  if (is('receiver', 'former'))
    return [
      is('former')
        ? 'Only archived records are available.'
        : 'Check pass validity before taking over.',
    ]
  if (role === 6)
    return [
      'Garden meeting · Sunday',
      groupBy('green').joinStatus === 'Pending'
        ? 'New group membership request'
        : 'Membership review complete',
    ]
  if (role === 5)
    return ['Review your next assignment', 'Shift roster published']
  if (role === 4) return ['Check the visitor queue', 'Duty roster updated']
  return [
    ...(is('finance') && b.evidence
      ? ['New evidence awaiting verification']
      : []),
    ...b.notices,
  ]
}
const workspaceMenu = () => btn(icon('menu'), 'menu', 'ib mobile', 'Menu')
const workspaceScope = () =>
  btn(
    icon(role === 6 ? 'team' : 'building') +
      '<span>' + siteName() + '</span>' +
      icon('down', 14),
    'scope',
    'scope',
  )
const workspaceSearch = () =>
  btn(
    icon('search', 17) + '<span>Search</span><kbd>/</kbd>',
    'search',
    'search',
    'Search workspace',
  )
function workspaceFooter() {
  const initials = nameOf().split(' ').map((w) => w[0]).join('')
  const profile = btn(
    initials, 'profile', 'avatar',
    initials + ' · Profile and appearance',
  )
  const alerts = btn(
    icon('bell') + (read[scopeKey()] === notices().join() ? '' : '<i></i>'),
    'bell',
    'ib notify',
    'Notifications',
  )
  const center = ib('action', 'center', 'Action Center')
  return `<div class="portfolioFooter">${profile}${flex(alerts, center)}</div>`
}
function workspaceHeading(title, subtitle, action) {
  const back = page === 'Overview' ? '' : ib('ArrowLeft01', 'backPage', 'Back')
  const filters = supportsFilter() && !action.includes('data-do="filter"')
    ? ib('filter', 'filter', 'Filter records')
    : ''
  return `<div class="heading portfolioHeading">
    <div class="portfolioTitle">
      ${workspaceMenu()}${back}
      <div>
        <div class="titleRow"><h1>${esc(title)}</h1>${favoriteButton()}</div>
        ${subtitle ? '<p>' + esc(subtitle) + '</p>' : ''}
      </div>
    </div>
    <div class="portfolioTools">${workspaceScope()}${workspaceSearch()}${filters}${action}</div>
  </div>${chips()}`
}
function shell() {
  const current = activeChat()
  if (current) {
    viewer().unreadBoundary = isUnread(current) ? current.id : ''
    viewer().read[current.id] = Date.now()
  }
  return `<div class="shell ${rail ? 'compact' : ''}"><aside>${side()}</aside><section class="desk">
 <main tabindex="-1" id="main" class="stack">${view()}${page === 'Overview' && b.prefs[scene]?.shortcuts ? box('My shortcuts', quickRows()) : ''}</main></section>${dock()}</div>`
}
function draw() {
  document.documentElement.classList.toggle('dark', dark())
  document.documentElement.style.setProperty('--accent', colors[role])
  root.innerHTML = page ? shell() : publicSite(location.hash.slice(1) || 'home')
  document.title =
    (page ? page + ' · ' + roles[role] : 'Residential management') + ' | DOMUS'
}
function render(event) {
  resetPanels()
  modal.close()
  let a = location.hash.split('/')
  page = ''
  path = []
  query = ''
  filter = []
  offset = 0
  sortAsc = true
  tabName = ''
  if (a[0] === '#app') {
    try {
      ;[page, ...path] = a.slice(1).map(decodeURIComponent)
    } catch {}
    if (!destinations().includes(page) || !validPath()) {
      page = 'Overview'
      path = []
      history.replaceState({}, '', route(page))
      toast('That page is unavailable in this workspace.')
    }
  }
  const state =
    event?.type === 'popstate' && history.state?.scope === scopeKey()
      ? history.state
      : null
  if (state && page) {
    if (page === 'Messages' && !path.length) inboxQuery = state.inboxQuery || ''
    if (page === 'Communities') {
      feedFilter = state.feedFilter || 'Latest'
      marketCat = state.marketCat || 'All'
      marketFilter = state.marketFilter || ''
    }
    filter = state.filter || []
    query = state.query || ''
    offset = state.offset || 0
    sortAsc = state.sortAsc ?? true
    tabName = state.tabName || ''
  }
  remember()
  draw()
  const messages = $('.timeline')
  if (messages) messages.scrollTop = messages.scrollHeight
  scrollTo(0, state?.scroll || 0)
  $('#main').focus({ preventScroll: true })
}
function validPath() {
  if (!path.length) return true
  if (page === 'Communities') return validGroupPath()
  if (page === 'Messages') return path.length === 1 && !!getChat(path[0])
  if (page === 'Workforce') return directoryPath()
  if (page === 'Management team')
    return path.length === 1 && people.some(([n]) => n === path[0])
  if (page === 'Work orders')
    return path.length === 1 && myJobs().includes(+path[0])
  if (page === 'Private documents')
    return (
      path.length <= 2 &&
      docs.some(([t]) => t === path[0]) &&
      (!path[1] || path[1] === 'Versions')
    )
  return false
}
function banner(k, t, d, c, label, i = role) {
  return `<section class="banner"><div><b>${esc(k)}</b><h2>${esc(t)}</h2><p>${esc(d)}</p>${c ? primary(label + ' ' + icon('arrow', 16), c) : ''}</div>${art(i)}</section>`
}
const quickRows = () =>
  quick()
    .map((x) => row(x, '', 'go:' + x, codeFor(x)))
    .join('')
function overview() {
  let top = head(
    titles[role],
    scenarios[scene][1] + ' · 12 December 2026',
    btn(icon('filter', 16) + ' Customize', 'custom'),
  )
  if (is('former', 'receiver'))
    return (
      head(scenarios[scene][1]) + (is('former') ? historyView() : handover())
    )
  if (role === 0 || is('finance'))
    return (
      (role === 0
        ? head(
            titles[role],
            '12 December 2026 · ' + nameOf(),
            btn(icon('building', 17) + ' View properties', 'go:Buildings & units'),
          )
        : head(
            'Finance overview',
            '12 December 2026 · ' + nameOf(),
            btn(icon('building', 17) + ' Collections', 'go:Collections'),
          )) +
      split(
        banner(
          'Verified collections',
          money(b.verified),
          money(b.billed - b.verified) + ' outstanding for December',
          'go:Collections',
          'View finances',
        ),
        box(
          'Needs attention',
          row(
            'Payment review',
            b.evidence ? 'Evidence submitted' : 'December ledger',
            'go:Bills & payments',
            'receipt',
          ) +
            row(
              'Open approvals',
              b.approvals.filter((a) => !a[2]).length + ' requests',
              'go:' +
                (destinations().includes('Approval center')
                  ? 'Approval center'
                  : 'Reports'),
              'action',
            ) +
            row(
              role ? 'Reconciliation' : 'Management team',
              role ? 'Review ledger' : 'Roles and authority',
              role ? 'go:Reconciliation' : 'go:Management team',
              'team',
            ),
        ),
      ) +
      split(chart(), role === 0 ? occupancy() : box('Queue', quickRows()))
    )
  if (role === 1)
    return (
      top +
      split(
        banner(
          'Maintenance',
          b.work.filter((w) => w[2] !== 'Complete').length + ' work orders',
          'Review open jobs and follow team progress.',
          'go:Work orders',
          'View queue',
        ),
        box('Daily operations', quickRows()),
      ) +
      split(
        box('Recent requests', complaintRows()),
        box('Building updates', noticeRows()),
      )
    )
  if (role === 2)
    return (
      top +
      split(
        banner(
          'Duty level · ' + workLevel,
          is('security') ? 'Gate coverage' : 'Morning round',
          '08:00 – 16:00 · Block A',
          is('security') ? 'go:Coverage' : 'go:Work orders',
          'Review duties',
        ),
        box('Coordination', quickRows()),
      ) +
      box(
        'Delegation preview',
        info(
          'Sample grants from the Administrator. Monitoring allows review only. Coordination adds routing. Delegated scheduling adds shift planning.',
        ) +
          tabs(
            ['Monitor', 'Coordinate', 'Delegated scheduling'],
            workLevel,
            'level',
          ),
      )
    )
  if (role === 3)
    return (
      head(
        is('tenant') ? titles[3] : 'Welcome home, ' + nameOf().split(' ')[0],
        'Saturday, 12 December',
        btn(icon('filter', 16) + ' Customize', 'custom'),
      ) +
      split(
        banner(
          'Cedar Heights',
          'Flat A-304',
          'Block A · Third floor',
          'go:My Home',
          'Open My Home',
        ),
        is('tenant') ? billCard() : box('Resident services', quickRows()),
      ) +
      grid(
        ...['Facilities', 'Complaints', 'Calendar'].map((t) =>
          tile(
            t,
            {
              Facilities: 'Book a space',
              Complaints: 'Track a repair',
              Calendar: 'Upcoming dates',
            }[t],
            codeFor(t),
          ),
        ),
      ) +
      box('Noticeboard', noticeRows())
    )
  if (role === 4)
    return (
      head('Gate desk', 'Main gate · 08:00 – 16:00') +
      flex(
        primary(icon('plus') + ' Walk-in visitor', 'walk'),
        btn(icon('shield') + ' Verify pass', 'manual'),
        btn('Record incident', 'go:Incidents'),
      ) +
      split(
        box('At the gate', visitorRows()),
        banner(
          'Visitor presence',
          b.visits.filter((v) => v[3] === 'Inside').length + ' inside',
          'Check out visitors even after a pass expires.',
          'go:Visitors',
          'Visitor desk',
        ),
      )
    )
  if (role === 5)
    return (
      top +
      banner(
        'Today · ' + scenarios[scene][1],
        myJobs().length + ' assignments',
        'Check your tasks before heading to the site.',
        'go:Work orders',
        'Open my work',
      ) +
      split(box('Assigned to me', workRows()), box('My shortcuts', quickRows()))
    )
  return (
    top +
    banner(
      'Green Circle · Cross-building group',
      'Garden meet',
      'Sunday, 13 December · 10:00',
      'go:Events',
      'View events',
    ) +
    split(
      box(
        'Community board',
        groupBy('green')
          .posts.filter((p) => !p.hidden)
          .slice(0, 4)
          .map((p) =>
            row(p.text, p.kind, gLink(groupBy('green'), 'feed'), 'News01'),
          )
          .join('') || empty('No visible posts.'),
        primary('+ Post', 'post'),
      ),
      box(
        'Group tools',
        row('Join requests', 'Review pending members', 'go:Members', 'team') +
          row(
            'Weekend garden meet',
            '13 December · 10:00',
            'go:Events',
            'calendar',
          ) +
          row('Moderation', 'Review flagged posts', 'go:Reports', 'shield'),
      ),
    ) +
    info('Community tools are proposed pending policy review.')
  )
}
function occupancy() {
  const n = b.units - b.vacant
  return box(
    'Occupancy',
    `<div class="donut" style="--p:${(100 * n) / b.units}%"><strong>${Math.round((100 * n) / b.units)}%</strong></div>` +
      details([
        ['Occupied', n],
        ['Vacant', b.vacant],
      ]) +
      btn('View units', 'go:Buildings & units', 'plain'),
  )
}
function view() {
  if (page === 'Overview') return overview()
  const special = modulePage() || socialView()
  if (special) return special
  if (
    !path.length &&
    ['Workforce', 'My Home', 'Bills & payments'].includes(page)
  ) {
    let base = financeView() || operations() || residence()
    let more = (folders()[page] || []).filter(
      (x) => page !== 'My Home' || !homes.includes(x),
    )
    return (
      base + (more.length ? box('Related pages', toolsFor(page, more)) : '')
    )
  }
  if (page === 'Profile')
    return (
      head('Profile & settings') +
      split(
        box(
          nameOf(),
          details([
            ['Role', roles[role]],
            ['Scenario', scenarios[scene][1]],
            ['Workspace', siteName()],
          ]) + btn('Change scenario', 'roles'),
        ),
        box(
          'Appearance',
          tabs(['Light', 'Dark', 'System'], theme, 'theme') +
            check(
              'Larger reading text',
              'large',
              !!settings.large,
              'onchange="settings.large=this.checked;document.body.classList.toggle(\'large\',this.checked)"',
            ) +
            btn('Notification preferences', 'custom', 'plain'),
        ),
      )
    )
  if (page === 'Reports' && role === 2)
    return (
      head('Operations report') +
      box(
        'Duty summary',
        details(
          is('security')
            ? [['Gate visits', b.visits.length]]
            : [
                ['Work orders', b.work.length],
                [
                  'Unassigned',
                  b.work.filter((w) => w[3] === 'Unassigned').length,
                ],
                ['Complaints', b.complaints.length],
              ],
        ),
      )
    )
  return (
    extraView() || financeView() || operations() || residence() || generic()
  )
}
function supportsFilter() {
  return (
    [
      'Visitors',
      'Work orders',
      'Buildings & units',
      'Occupancy',
      'Workforce',
      'Complaints',
      'Private documents',
    ].includes(page) &&
    (!path.length || (page === 'Workforce' && categories[path.at(-1)]))
  )
}
function chips() {
  return filter.length || query
    ? flex(
        ...[...filter, ...(query ? [query] : [])].map((x, i) =>
          btn(esc(x) + icon('close', 14), 'remove:' + i),
        ),
        btn('Clear all', 'clear', 'plain'),
      )
    : ''
}
function passes(...fields) {
  let s = fields.join(' ')
  return (
    (!query || match(s, query)) &&
    filter.every((f) =>
      fields.some((field) => String(field).toLowerCase() === f.toLowerCase()),
    )
  )
}
function lookup(q) {
  const terms = destinations().map((t) => [t, 'go:' + t])
  if (destinations().includes('Workforce'))
    Object.entries(categories).forEach(([k, arr]) =>
      arr.forEach((n) => terms.push([n + ' · ' + k, 'go:' + workerPath(k, n)])),
    )
  if (destinations().includes('Private documents'))
    docs.forEach(([t]) => terms.push([t, 'go:Private documents/' + t]))
  if (destinations().includes('Work orders'))
    myJobs().forEach((j) => terms.push([b.work[j][0], 'go:Work orders/' + j]))
  if (hasHub())
    myGroups().forEach((g) => terms.push([g.title, 'go:Communities/' + g.id]))
  const found = terms.filter(([t]) => match(t, q))
  return (
    (!q && past[scopeKey()]
      ? row('Recent search', past[scopeKey()], 'recent', 'clock')
      : '') +
    (supportsFilter() && q
      ? row('Search in ' + page, q, 'within', 'search')
      : '') +
    (found
      .slice(0, 12)
      .map(([t, c]) => row(t, '', c, codeFor(t)))
      .join('') || empty('No matching pages or records.'))
  )
}
Object.assign(actions, {
  menu: () => pop('Navigation', side()),
  rail: () => {
    rail = !rail
    const toggle = $('aside .portfolioLogo')
    if (!toggle) return draw()
    $('.shell').classList.toggle('compact', rail)
    toggle.setAttribute('aria-expanded', String(!rail))
    toggle.title = rail ? 'Expand sidebar' : 'Collapse sidebar'
    toggle.setAttribute('aria-label', 'DOMUS · ' + toggle.title)
  },
  roles: () =>
    pop(
      'Demo workspaces',
      info('Fictional identities · switching changes access.') +
        roles
          .map(
            (r, i) =>
              `<details ${i === role ? 'open' : ''}><summary>${art(i)}${r}${icon('down', 16)}</summary>${Object.entries(
                scenarios,
              )
                .filter(([, s]) => s[0] === i)
                .map(([key, [, t, n]]) => row(t, n, 'enter:' + key, 'user'))
                .join('')}</details>`,
          )
          .join(''),
      true,
    ),
  scope: () =>
    pop(
      'Workspace',
      info('Available for ' + nameOf()) +
        (role === 0 ? places : [siteName()])
          .map((p, i) =>
            row(
              p,
              i === site ? 'Selected' : 'Verified property',
              'property:' + i,
              'building',
            ),
          )
          .join(''),
    ),
  property: (i) => enter(scene, 'Overview', +i),
  center: () => pop('Action Center', quickRows(), true),
  profile: () =>
    pop(
      nameOf(),
      info(scenarios[scene][1] + ' · Demo account') +
        row('Profile & settings', '', 'go:Profile', 'user') +
        (socialEligible()
          ? row('Social profile', '', 'go:Social profile', 'UserCircle') +
            row('Messaging privacy', '', 'go:Messaging privacy', 'LockKey')
          : '') +
        row('Switch workspaces', '', 'roles', 'swap') +
        row('Preview interface states', '', 'statePreview', 'grid') +
        row('Public website', '', 'public:home', 'home') +
        '<h3>Appearance</h3>' +
        tabs(['Light', 'Dark', 'System'], theme, 'theme'),
    ),
  bell: () => {
    read[scopeKey()] = notices().join()
    draw()
    pop(
      'Notifications',
      (unreadCount() && !quietNow()
        ? row(
            'Messages',
            viewer().preferences.previews
              ? unreadCount() + ' unread conversations'
              : 'Inbox activity',
            'go:Messages',
            'BubbleChat',
          )
        : '') +
        notices()
          .map((n, i) =>
            row(
              n,
              'Read',
              'go:' +
                (destinations().includes('Announcements')
                  ? 'Announcements'
                  : quick()[i % quick().length]),
              'bell',
            ),
          )
          .join(''),
      true,
    )
  },
  custom: () =>
    pop(
      'Personalize',
      form(
        'prefs',
        check(
          'Show shortcut panel on overview',
          'shortcuts',
          b.prefs[scene]?.shortcuts,
        ) +
          check('Weekly summary reminder', 'weekly', b.prefs[scene]?.weekly) +
          info(
            'Essential notices stay visible. Preferences apply to this demo profile.',
          ),
      ),
    ),
  search: () => {
    pop(
      'Search ' + siteName(),
      '<input type="search" id="find" aria-label="Search" placeholder="Find pages or records…"><div id="results">' +
        lookup('') +
        '</div>',
    )
    $('#find').focus()
    $('#find').oninput = (e) =>
      ($('#results').innerHTML = lookup(e.target.value.trim()))
    $('#find').onkeydown = (e) => {
      if (e.key === 'Enter') $('#results button')?.click()
      if (e.key === 'ArrowDown') {
        $('#results button')?.focus()
        e.preventDefault()
      }
    }
  },
  recent: () => {
    $('#find').value = past[scopeKey()]
    $('#results').innerHTML = lookup(past[scopeKey()])
    $('#find').focus()
  },
  within: () => {
    query = $('#find').value.trim()
    past[scopeKey()] = query
    offset = 0
    update()
  },
  filter: () => {
    const fields = {
      Occupancy: [
        ['Block A', 'Block B'],
        ['Occupied', 'Vacant'],
      ],
      'Buildings & units': [
        ['Block A', 'Block B'],
        ['Occupied', 'Vacant'],
      ],
      Workforce: [
        ['Available', 'On duty'],
        ['Employee', 'Contract'],
      ],
      Visitors: [
        ['Inside', 'Expected', 'Requested', 'Departed'],
        ['Expired', 'Issued', 'Valid'],
      ],
      Complaints: [['Under review', 'Resolved']],
      'Private documents': [['Agreement', 'Receipt', 'Condition']],
      'Work orders': [
        ['Open', 'Assigned', 'In progress', 'Submitted', 'Complete'],
      ],
    }[page]
    pop(
      'Filter ' + page,
      form(
        'filter',
        field('Search records', 'query', query, 'search', '') +
          fields
            .map((a, i) =>
              select(
                'Refine by',
                'f' + i,
                ['Any', ...a],
                filter.find((x) => a.includes(x)),
              ),
            )
            .join(''),
        'Show results',
      ) + btn('Clear all', 'clear', 'plain'),
    )
  },
  remove: (i) => {
    if (+i === filter.length) query = ''
    else filter.splice(+i, 1)
    offset = 0
    draw()
  },
  clear: () => {
    query = ''
    filter = []
    offset = 0
    update()
  },
  level: (x) => {
    workLevel = x
    draw()
  },
})
forms.prefs = (v) => {
  b.prefs[scene] = v
  update('Preferences saved')
}
forms.filter = (v) => {
  filter = [v.f0, v.f1].filter((x) => x && x !== 'Any')
  query = v.query.trim()
  offset = 0
  update()
}
window.onpopstate = render
