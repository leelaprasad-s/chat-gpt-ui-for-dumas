// Browser-only sample memberships and per-identity preferences.
const groupsByProperty = new WeakMap(),
  socialByUser = {}
const privacyPresets = ['Private / Quiet', 'Social Neighbor', 'Open & Friendly']
const socialId = () => scopeKey()
const young = () => is('occupant')
const groupActor = () =>
  young() ? 'Member' : socialByUser[socialId()]?.profile.display || nameOf()
const viewer = () =>
  (socialByUser[socialId()] ??= {
    profile: {
      display: groupActor(),
      bio: 'Learning to grow herbs and sharing good reads.',
      interests: 'Gardening, books, badminton',
      preset: privacyPresets[0],
    },
    preferences: {
      requests: 'Eligible connections',
      invites: 'Ask first',
      previews: false,
      presence: false,
      reads: false,
      media: 'Preview on tap',
      quiet: false,
    },
    blocked: [],
    connections: [],
    hidden: [],
    saved: [],
    read: {},
    muted: {},
    archived: {},
    pinned: {},
    threads: {},
    drafts: {},
    notes: [],
    offline: false,
    fail: false,
    responses: {},
    starred: [],
    submitted: [],
    left: {},
    reviewed: {},
    groupMute: {},
    hub: 'My communities',
    inbox: 'All',
  })
const avatarIndex = {
  tenant: 0,
  joint: 1,
  community: 2,
  guard: 3,
  admin: 4,
  owner: 5,
  staff: 6,
  ops: 7,
  supervisor: 8,
}
const avatar = (n = 0, size = 42) =>
  `<img class="portrait" alt="" src="assets/avatar${n % 9}.webp" width="${size}" height="${size}">`
const scenePhoto = (i, cls = 'cover') =>
  `<img class="${cls}" src="assets/scene${i}.webp" alt="">`
const channelNames = {
  home: 'Community home',
  rules: 'Rules & guidelines',
  news: 'Announcements',
  general: 'General discussion',
  upkeep: 'Maintenance discussion',
  chat: 'Activities chat',
  feed: 'Posts & feed',
  events: 'Events',
  polls: 'Polls',
  lend: 'Ask & lend',
  market: 'Marketplace',
  kudos: 'Kudos',
  projects: 'Development suggestions',
  members: 'Members',
  invites: 'Invitations',
  reports: 'Moderation',
  settings: 'Group settings',
  appeals: 'My reports & appeals',
  history: 'Administration history',
  resources: 'Resources',
}
const channelIcons = {
  home: 'home',
  rules: 'BookOpen01',
  news: 'megaphone',
  general: 'Chat01',
  upkeep: 'Tools',
  chat: 'MessageMultiple01',
  feed: 'News01',
  events: 'CalendarAdd01',
  polls: 'ChartBarLine',
  lend: 'GiveBlood',
  market: 'ShoppingBag01',
  kudos: 'Star',
  projects: 'PresentationBarChart01',
  members: 'UserGroup',
  invites: 'Mail01',
  reports: 'Flag01',
  settings: 'Settings01',
  appeals: 'HelpCircle',
  history: 'WorkHistory',
  resources: 'FolderLibrary',
}
const audiences = [
  'Official building',
  'Official block',
  'Independent',
  'Cross-building',
  'Owners only',
]
const templates = [
  [
    'cedar',
    'Cedar Heights',
    0,
    3,
    'Building updates, shared spaces and neighbourhood discussions.',
    'upkeep chat events polls lend kudos projects',
    'tenant joint occupant owner admin ops',
    'admin ops',
    'Courtyard festival',
  ],
  [
    'block',
    'Block A',
    1,
    0,
    'Local updates for verified Block A neighbours.',
    'upkeep polls events',
    'tenant joint occupant admin ops',
    'admin ops',
    'Balcony planting',
  ],
  [
    'green',
    'Green Circle',
    3,
    0,
    'Share plants and gardening knowledge across neighbourhoods.',
    'chat events polls projects lend kudos market',
    'community tenant joint',
    'community',
    'Sunday seed swap',
  ],
  [
    'books',
    'Book Club',
    2,
    1,
    'Read together and pass your favourite books along.',
    'events polls lend kudos',
    'tenant owner staff',
    'tenant',
    'December book exchange',
  ],
  [
    'court',
    'Badminton Club',
    2,
    2,
    'Friendly doubles and court meetups for eligible residents.',
    'chat events polls',
    'joint',
    '',
    'Weekend doubles',
  ],
  [
    'arts',
    'Cultural Collective',
    3,
    3,
    'A cross-building group for music, photography and art.',
    'events chat market kudos',
    'supervisor',
    '',
    'Courtyard photo walk',
  ],
  [
    'owners',
    'Owners’ Forum',
    4,
    1,
    'Exchange experiences across properties. Building authority stays separate.',
    'projects polls events',
    'owner',
    '',
    'Owners’ roundtable',
  ],
  [
    'lake',
    'Lakeview Residents',
    0,
    2,
    'Updates for verified Lakeview members.',
    'events projects polls',
    'owner',
    '',
    'Lakeside meet',
  ],
]
function createGroup([
  id,
  title,
  type,
  pic,
  purpose,
  features,
  people,
  managers,
  event,
]) {
  const leader =
    type < 2
      ? 'Building team'
      : id === 'green'
        ? 'Mira Paul'
        : id === 'books'
          ? 'Asha Nair'
          : 'Group host'
  const start =
    id === 'green' ? 13 : 13 + templates.findIndex((x) => x[0] === id)
  return {
    id,
    title,
    type,
    pic,
    purpose,
    features: features.split(' '),
    people: people.split(' '),
    managers: managers.split(' '),
    leader,
    removed: [],
    options: {
      visibility: type < 2 ? 'Verified only' : 'By invitation',
      posting: 'Members',
      events: 'Managers',
      polls: 'Managers',
      announcements: 'Managers',
      reports: 'Managers',
      talk: true,
    },
    posts: [
      {
        id: 1,
        author: leader,
        pic: 2,
        kind: 'Events',
        text:
          event +
          ' · ' +
          start +
          ' December at 10:00. Open Events to let us know if you’re coming.',
        comments: [],
        likes: [],
      },
      {
        id: 2,
        author: 'Diya Sen',
        pic: 4,
        kind: 'Discussions',
        text: [
          'The courtyard is ready for the weekend. What could we add to make it easier for everyone to use?',
          'I have a few basil seedlings to share after our next meet.',
          'Which book shall we read in January?',
          'Let’s collect ideas for the next community evening.',
        ][[1, 2, 3, 0][pic]],
        photo: pic,
        comments: [['Kabir Roy', 'Count me in for Sunday.']],
        likes: [],
      },
      {
        id: 3,
        author: leader,
        pic: 2,
        kind: 'Announcements',
        text:
          type === 0
            ? 'Water tank cleaning · 16 December, 10:00–12:00. Please plan ahead.'
            : type === 1
              ? 'Block A lobby maintenance is scheduled for Monday morning.'
              : 'Welcome to ' +
                title +
                '. Please review our guidelines before posting.',
        comments: [],
        likes: [],
      },
    ],
    events: [
      {
        title: event,
        date: '2026-12-' + start,
        time: '10:00',
        venue: ['Terrace garden', 'Reading lounge', 'Court one', 'Courtyard'][
          pic
        ],
        host: leader,
        notes: [],
        cancelled: false,
      },
    ],
    polls: [
      {
        title: 'When should we meet?',
        choices: ['Saturday', 'Sunday'],
        votes: [5, 8],
        by: {},
        end: '18 Dec 2026',
        multi: false,
      },
      {
        title: 'Which activities interest you?',
        choices: ['Workshops', 'Outdoor meetups', 'Volunteering'],
        votes: [4, 6, 3],
        by: {},
        end: '20 Dec 2026',
        multi: true,
      },
      {
        title: 'Which time worked best last month?',
        choices: ['Morning', 'Evening'],
        votes: [7, 5],
        by: {},
        end: '30 Nov 2026',
        closed: true,
      },
    ],
    projects: [
      {
        name: 'Add bicycle parking',
        detail: 'Create more space for bikes near the courtyard.',
        votes: [],
        notes: [],
        stage: 'Under discussion',
      },
      {
        name: 'More shade for the play area',
        detail: 'Explore native shade trees and covered seating.',
        votes: [],
        notes: [],
        stage: 'Gathering feedback',
      },
    ],
    lend: [
      {
        name: 'Gardening gloves',
        detail: 'A spare pair for Sunday planting',
        category: 'Gardening',
        state: 'Available',
        responses: [],
      },
      {
        name: 'Beginner’s plant guide',
        detail: 'Looking to borrow a copy for the weekend',
        category: 'Books',
        state: 'Requested',
        responses: [],
      },
    ],
    thanks: [['Diya Sen', 'Thank you for organising our weekend meet.']],
    reports: [
      {
        category: 'Privacy',
        text: 'Sample listing with identifying details withheld',
        state: 'Pending',
        notes: [],
        reviewer: 'Group reviewer',
      },
    ],
    history: [],
    invites: [],
    roles: {},
    threads: {},
    pending: [],
    joinStatus: 'Pending',
  }
}
function allGroups() {
  if (!groupsByProperty.has(b))
    groupsByProperty.set(
      b,
      templates
        .filter((x) =>
          site === 1 ? ['lake', 'owners'].includes(x[0]) : x[0] !== 'lake',
        )
        .map(createGroup),
    )
  return groupsByProperty.get(b)
}
const groupBy = (id) => allGroups().find((g) => g.id === id)
const inGroup = (g) =>
  !!g &&
  g.people.includes(scene) &&
  !g.removed.includes(scene) &&
  !viewer().left[g.id]
const myGroups = () => allGroups().filter(inGroup)
const hasHub = () =>
  socialEligible() &&
  (myGroups().length ||
    is(
      'tenant',
      'joint',
      'community',
      'owner',
      'former',
      'admin',
      'ops',
      'supervisor',
      'staff',
    ))
const manages = (g) =>
  inGroup(g) &&
  g.managers.includes(scene) &&
  (g.type > 1 || (role === 1 && permitted('announcements')))
const moderator = (g) =>
  inGroup(g) && g.roles[scene] === 'Moderator' && g.type > 1
const allowedIn = (g, key) =>
  inGroup(g) &&
  (manages(g) ||
    (key === 'posting' && !young() && g.options.posting === 'Members') ||
    (g.type > 1 &&
      (g.options[key] === 'Members' ||
        (moderator(g) && g.options[key] === 'Moderators'))))
const channels = (g) =>
  !inGroup(g)
    ? []
    : [
        'home',
        'rules',
        'news',
        'feed',
        'resources',
        'appeals',
        ...(g.options.talk ? ['general'] : []),
        ...g.features.filter(
          (k) =>
            (!young() || !['lend', 'market'].includes(k)) &&
            (g.options.talk || !['chat', 'upkeep'].includes(k)),
        ),
        ...(manages(g) ? ['members', 'invites', 'settings', 'history'] : []),
        ...(allowedIn(g, 'reports') ? ['reports'] : []),
      ]
const validGroupPath = () =>
  path.length <= 2 && channels(groupBy(path[0])).includes(path[1] || 'home')
const gLink = (g, k = 'home') =>
  'go:Communities/' + g.id + (k === 'home' ? '' : '/' + k)
const gBadge = (g) => badge(audiences[g.type])
const myPicture = () => avatar(avatarIndex[scene] ?? 7)
let hubFilter = '',
  feedFilter = 'Latest',
  marketFilter = '',
  marketCat = 'All',
  inboxQuery = '',
  chatQuery = ''
function resetPanels() {
  hubFilter = inboxQuery = chatQuery = marketFilter = ''
  marketCat = 'All'
  feedFilter = 'Latest'
  if (modal.open) modal.close()
  modal.innerHTML = ''
}
const groupCards = (gs) =>
  '<div class="groupCards">' +
  gs
    .map((g) =>
      btn(
        scenePhoto(g.pic) +
          `<span class="groupInfo"><span class="between"><b>${esc(g.title)}</b>${icon('up', 17)}</span><small>${audiences[g.type]}</small></span>`,
        gLink(g),
        'groupCard',
      ),
    )
    .join('') +
  '</div>'
function discovery() {
  if (
    young() ||
    !is('tenant', 'joint', 'owner', 'supervisor', 'staff') ||
    site === 1
  )
    return []
  return allGroups().filter(
    (g) =>
      ['court', 'arts'].includes(g.id) &&
      !g.people.includes(scene) &&
      !g.removed.includes(scene),
  )
}
function hubBody() {
  const v = viewer(),
    all = myGroups(),
    gs = all.filter(
      (g) =>
        match(g.title, hubFilter) &&
        (v.hub === 'Official'
          ? g.type < 2
          : v.hub === 'Independent'
            ? g.type > 1
            : true),
    )
  if (v.hub === 'Discover')
    return box(
      'Eligible groups',
      discovery()
        .filter((g) => match(g.title, hubFilter))
        .map((g) =>
          row(
            g.title,
            g.purpose,
            'discover:' + g.id,
            channelIcons.events,
            badge(g.pending.includes(scene) ? 'Requested' : 'Review rules'),
          ),
        )
        .join('') || empty('There are no more eligible groups to discover.'),
    )
  if (v.hub === 'Saved')
    return (
      all
        .flatMap((g) =>
          g.posts
            .filter((p) => v.saved.includes(g.id + p.id) && !p.hidden)
            .map((p) => row(g.title, p.text, gLink(g, 'feed'), 'Bookmark01')),
        )
        .join('') || empty('Save a post from a community feed to find it here.')
    )
  return gs.length ? groupCards(gs) : empty('No matching communities.')
}
function preferencesCard(v, gs, events) {
  const schedule = v.preferences.schedule || 'Off',
    active = gs.filter((g) => !v.groupMute[g.id])
  const available = events.filter(([g]) => active.includes(g)).length
  const alerts = active.reduce(
    (n, g) =>
      n + g.posts.filter((p) => !p.hidden && p.kind === 'Announcements').length,
    0,
  )
  const invite =
    is('tenant') &&
    discovery().some((g) => g.id === 'court' && !g.pending.includes(scene)) &&
    v.preferences.invites !== 'Nobody' &&
    approvedPeople().some((x) => x[0] === 'arjun')
  return (
    box(
      'Your digest',
      (schedule === 'Off'
        ? info('Choose when to see optional community updates.')
        : badge(schedule + ' · preview only') +
          info(
            available +
              ' upcoming events and ' +
              alerts +
              ' announcements in unmuted groups.',
          )) + btn(icon('Notification01') + ' Preferences', 'digest'),
    ) +
    (invite
      ? box(
          'Group invitation',
          row(
            'Badminton Club',
            'From Arjun Rao · review rules',
            'discover:court',
            'Mail01',
          ),
        )
      : '')
  )
}
function profileHighlights() {
  const v = viewer()
  return (
    box(
      'Shared communities',
      myGroups()
        .map((g) =>
          row(
            g.title,
            manages(g) ? 'Group manager' : 'Member',
            gLink(g),
            'UserGroup',
          ),
        )
        .join('') || empty('No active groups.'),
    ) +
    box(
      'Connections',
      info(
        young()
          ? 'Discovery is disabled for this protected profile.'
          : 'Only approved connections are shown here.',
      ) + (young() ? '' : contactList('')),
    )
  )
}
function hub() {
  const gs = myGroups(),
    v = viewer(),
    events = gs
      .flatMap((g) =>
        channels(g).includes('events')
          ? g.events.filter((ev) => !ev.cancelled).map((ev) => [g, ev])
          : [],
      )
      .sort((a, b) => a[1].date.localeCompare(b[1].date))
  const posts = gs
    .flatMap((g) => g.posts.filter((p) => !p.hidden).map((p) => [g, p]))
    .sort((a, b) => (b[1].created || 0) - (a[1].created || 0))
  const recentPosts = posts
    .filter(([, p]) => p.kind === 'Discussions')
    .slice(0, 3)
  const notices = posts
    .filter(([, p]) => p.kind === 'Announcements')
    .slice(0, 2)
  const opts = [
    'My communities',
    'Official',
    'Independent',
    ...(discovery().length ? ['Discover'] : []),
    'Saved',
  ]
  if (!opts.includes(v.hub)) v.hub = opts[0]
  return (
    head(
      'Communities',
      '',
      flex(
        btn(myPicture() + ' Social profile', 'go:Social profile', 'socialMini'),
        is('tenant', 'joint')
          ? primary(icon('plus', 16) + ' Create group', 'newGroup')
          : '',
      ),
    ) +
    '<div class="communityLayout"><div class="stack">' +
    flex(
      tabs(opts, v.hub, 'hubTab'),
      ib('search', 'hubFind', 'Search groups'),
    ) +
    '<div id="hubRows">' +
    hubBody() +
    '</div>' +
    box(
      'Recent activity',
      recentPosts
        .map(([g, p]) =>
          btn(
            avatar(p.pic) +
              '<span class="grow"><b>' +
              esc(p.author) +
              '</b><small>' +
              esc(g.title) +
              ' · Discussion</small><span class="excerpt">' +
              esc(p.text) +
              '</span></span>' +
              (p.photo != null ? scenePhoto(p.photo, 'thumb') : '') +
              icon('chevron', 16),
            gLink(g, 'feed'),
            'row socialRow',
          ),
        )
        .join('') || empty('Join an eligible group to see activity.'),
    ) +
    (gs.length
      ? box(
          'Memberships',
          gs
            .map((g) =>
              row(
                g.title,
                g.type < 2
                  ? 'Automatic · verified eligibility'
                  : manages(g)
                    ? 'Group manager'
                    : 'Independent membership',
                'membershipInfo:' + g.id,
                'UserGroup',
              ),
            )
            .join(''),
        )
      : '') +
    '</div><div class="stack">' +
    box(
      'Upcoming events',
      events
        .slice(0, 3)
        .map(([g, ev]) => eventRow(g, ev))
        .join('') || empty('No upcoming events.'),
      ib('Calendar03', 'eventsCalendar', 'Community calendar'),
    ) +
    box(
      'Important updates',
      notices
        .map(([g, p]) => row(g.title, p.text, gLink(g, 'news'), 'megaphone'))
        .join('') || empty('No announcements.'),
      destinations().includes('Announcements')
        ? ib('megaphone', 'go:Announcements', 'Building notices')
        : '',
    ) +
    preferencesCard(v, gs, events) +
    '</div></div>'
  )
}
function profilePage() {
  const v = viewer(),
    p = v.profile
  return (
    head(
      'Social profile',
      'Only your social details appear here.',
      btn('Visibility preview', 'profilePreview'),
    ) +
    split(
      box(
        '',
        `<div class="profileCover">${avatar(avatarIndex[scene] ?? 7, 94)}<h2>${esc(p.display)}</h2><p>@${young() ? 'member' : scene + '.garden'}</p></div>` +
          info(esc(p.bio)) +
          flex(...p.interests.split(',').map((x) => badge(x.trim()))) +
          info(
            young()
              ? 'Protected profile · discovery disabled'
              : 'Shared groups appear only for eligible members.',
          ) +
          toolsFor('', ['Messaging privacy']),
      ),
      box(
        'Edit profile',
        form(
          'editProfile',
          field('Display name', 'display', p.display) +
            field('Short bio', 'bio', p.bio) +
            field('Interests', 'interests', p.interests) +
            select(
              'Who can see your profile?',
              'preset',
              young() ? [privacyPresets[0]] : privacyPresets,
              p.preset,
            ) +
            info(
              'Use fictional details. Home, contact and financial records always stay separate.',
            ),
          'Save profile',
        ),
      ),
    ) +
    box(
      'My community posts',
      myGroups()
        .flatMap((g) =>
          g.posts
            .filter((p) => p.by === scene && !p.hidden)
            .map((p) => row(g.title, p.text, gLink(g, 'feed'), 'News01')),
        )
        .join('') || empty('Your permitted posts will appear here.'),
    ) +
    split(profileHighlights())
  )
}
function socialView() {
  if (page === 'Messages') return inbox()
  if (page === 'Social profile') return profilePage()
  if (page === 'Messaging privacy') return messagingSettings()
  if (page === 'Communities')
    return path.length
      ? communityPage(groupBy(path[0]), path[1] || 'home')
      : hub()
  if (page === 'Official groups')
    return head(page) + groupCards(myGroups().filter((g) => g.type < 2))
  if (role === 6) {
    const section = {
      Members: 'members',
      Invitations: 'invites',
      'Group rules': 'rules',
      Posts: 'feed',
      Events: 'events',
      Polls: 'polls',
      Initiatives: 'projects',
      'Ask & lend': 'lend',
      Marketplace: 'market',
      Kudos: 'kudos',
      Reports: 'reports',
      Appeals: 'appeals',
      'Privacy & safety': 'settings',
      'Administration history': 'history',
    }[page]
    if (page === 'Managed groups')
      return (
        head('Managed communities') + groupCards(myGroups().filter(manages))
      )
    if (section) return communityPage(groupBy('green'), section)
  }
  return ''
}
const postLabel = (g, p) =>
  p.by === scene ? viewer().profile.display : p.author
Object.assign(actions, {
  hubTab: (t) => {
    viewer().hub = t
    hubFilter = ''
    draw()
  },
  hubFind: () => {
    pop(
      'Find a community',
      field('Search this list', 's', hubFilter, 'search', 'id="gSearch"') +
        '<div id="matches">' +
        hubBody() +
        '</div>',
    )
    const el = $('#gSearch')
    el.focus()
    el.oninput = () => {
      hubFilter = el.value
      $('#matches').innerHTML = hubBody()
    }
    modal.onclose = () => {
      hubFilter = ''
      modal.onclose = null
    }
  },
  profilePreview: () => {
    const p = viewer().profile
    pop(
      'Eligible viewer preview',
      myPicture() +
        '<h3>' +
        esc(p.display) +
        '</h3>' +
        info(
          p.preset === 'Private / Quiet' || young()
            ? 'Name only in a permitted group.'
            : (p.preset === 'Open & Friendly' ? esc(p.bio) + ' · ' : '') +
                esc(p.interests) +
                ' · Shared communities only',
        ) +
        badge(p.preset),
    )
  },
  discover: (id) => {
    const g = discovery().find((x) => x.id === id)
    if (g)
      pop(
        g.title,
        ruleList(g) +
          (g.pending.includes(scene)
            ? badge('Request pending')
            : form(
                'joinGroup:' + id,
                check(
                  'I reviewed the sample guidelines',
                  'rules',
                  false,
                  'required',
                ),
                'Request membership',
              )),
        true,
      )
  },
  digest: () =>
    pop(
      'Community preferences',
      form(
        'digest',
        select(
          'Optional digest',
          'schedule',
          ['Off', 'Daily', 'Weekly'],
          viewer().preferences.schedule,
        ) +
          check(
            'Quiet hours · 21:00 – 07:00',
            'quiet',
            viewer().preferences.quiet,
          ) +
          info(
            'Sample preferences only. Essential duty and safety notices remain separate.',
          ),
      ),
    ),
  newGroup: () =>
    pop(
      'Create independent group',
      form(
        'newGroup',
        field('Fictional group name', 'title') +
          field('Purpose', 'purpose') +
          check('Include events', 'events', true) +
          check('Include polls', 'polls', true) +
          info(
            'Proposed setup · invitation only. This adds no building authority.',
          ),
        'Create in demo',
      ),
    ),
  membershipInfo: (id) => {
    const g = groupBy(id)
    if (!inGroup(g)) return
    pop(
      g.title,
      gBadge(g) +
        info(esc(g.purpose)) +
        details([
          [
            'Membership',
            manages(g)
              ? 'Manager'
              : g.type < 2
                ? 'Verified · automatic'
                : 'Member',
          ],
          ['Access', 'This community only'],
        ]) +
        flex(
          btn('Guidelines', gLink(g, 'rules')),
          btn(
            viewer().groupMute[id] ? 'Unmute' : 'Mute updates',
            'groupMute:' + id,
          ),
        ) +
        (manages(g)
          ? info('Management changes require a separate review.')
          : btn(
              g.type < 2 ? 'Simulate eligibility loss' : 'Leave group',
              'leavePreview:' + id,
              'plain',
            )),
    )
  },
  groupMute: (id) => {
    viewer().groupMute[id] = !viewer().groupMute[id]
    update('Group preference updated')
  },
  leavePreview: (id) =>
    ask(
      'End this membership?',
      'Chats, group updates, media and future access for this group will close. Unrelated groups and personal connections remain separate. Historical access policy is open. Reload to reset the demo.',
      'leaveGroup:' + id,
      'End membership',
    ),
  leaveGroup: (id) => {
    const g = groupBy(id)
    if (!inGroup(g) || manages(g)) return
    viewer().left[id] = true
    dropGroup(id)
    go('Communities')
    toast('Membership ended · access revoked')
  },
})
Object.assign(forms, {
  editProfile: (v) => {
    if (/@|https?:|[0-9]/i.test(v.display + v.bio + v.interests))
      return 'Use sample words only, without links, numbers or contacts.'
    viewer().profile = { ...v, preset: young() ? privacyPresets[0] : v.preset }
    update('Social profile updated')
  },
  joinGroup: (_, id) => {
    const g = discovery().find((x) => x.id === id)
    if (g && !g.pending.includes(scene)) g.pending.push(scene)
    update('Request sent for sample review')
  },
  digest: (v) => {
    Object.assign(viewer().preferences, {
      schedule: v.schedule,
      quiet: !!v.quiet,
    })
    update('Preferences saved')
  },
  newGroup: (v) => {
    if (!is('tenant', 'joint')) return
    const id = 'club' + allGroups().length,
      g = createGroup([
        id,
        v.title,
        2,
        1,
        v.purpose,
        [v.events ? 'events' : '', v.polls ? 'polls' : '']
          .filter(Boolean)
          .join(' '),
        scene,
        scene,
        'Welcome session',
      ])
    g.features = g.features.filter(Boolean)
    g.posts = []
    g.events = []
    g.polls = []
    g.leader = nameOf()
    g.reports = []
    g.joinStatus = null
    allGroups().push(g)
    go('Communities/' + id)
  },
})
