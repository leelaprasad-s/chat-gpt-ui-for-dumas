const sections = [
  ['Information', ['home', 'rules', 'news', 'resources']],
  ['Conversations', ['general', 'upkeep', 'chat']],
  [
    'Community life',
    [
      'feed',
      'events',
      'polls',
      'projects',
      'lend',
      'market',
      'kudos',
      'appeals',
    ],
  ],
  ['Management', ['members', 'invites', 'reports', 'settings', 'history']],
]
const activeGroup = () => groupBy(page === 'Communities' ? path[0] : 'green')
const groupTool = (g, k) =>
  btn(icon(channelIcons[k], 19) + channelNames[k], gLink(g, k), 'miniLink')
function channelMenu(g) {
  const keys = channels(g)
  return sections
    .map(([t, list], i) => {
      const a = list.filter((k) => keys.includes(k))
      return a.length
        ? `<details class="channelSet" ${i < 2 ? 'open' : ''}><summary>${t}${icon('down', 15)}</summary>${a.map((k) => row(channelNames[k], '', gLink(g, k), channelIcons[k])).join('')}</details>`
        : ''
    })
    .join('')
}
function groupHeading(g, title = 'Communities', subtitle, action) {
  const group = flex(
    btn(scenePhoto(g.pic, 'thumb') + esc(g.title), gLink(g), 'groupTitle'),
    gBadge(g),
  )
  const menu = flex(
    btn(icon('Layers01', 18) + ' Channels', 'channels:' + g.id),
    ib('InformationCircle', 'membershipInfo:' + g.id, 'Group information'),
  )
  return head(title, subtitle, action) + `<div class="between groupHeader">${group}${menu}</div>`
}
function communityPage(g, k) {
  if (!channels(g).includes(k))
    return head('Communities') + empty('Access to this channel is unavailable.')
  if (k === 'home')
    return (
      head('Communities') +
      `<div class="clubHero"><div>${gBadge(g)}<h2>${esc(g.title)}</h2><p>${esc(g.purpose)}</p>${flex(...['feed', 'general', 'rules', 'settings'].filter((c) => channels(g).includes(c)).map((c) => groupTool(g, c)), btn(icon('Layers01', 18) + ' Channels', 'channels:' + g.id, 'miniLink'), ib('InformationCircle', 'membershipInfo:' + g.id, 'Group information'))}</div>${scenePhoto(g.pic)}</div>` +
      '<div class="communityLayout"><div class="stack">' +
      feed(g, 'Latest', true) +
      '</div><div class="stack">' +
      box('Explore', channelMenu(g)) +
      (g.features.includes('events')
        ? box(
            'Upcoming',
            g.events.map((e) => eventRow(g, e)).join('') || empty(),
          )
        : '') +
      '</div></div>'
    )
  if (['general', 'chat', 'upkeep'].includes(k))
    return head(g.title) + groupChat(g, k)
  const pages = {
    rules: () =>
      groupHeading(g) +
      box(
        channelNames[k],
        ruleList(g) +
          btn(
            viewer().reviewed[g.id] ? 'Reviewed ✓' : 'Mark reviewed',
            'ack:' + g.id,
          ),
      ),
    news: () => feed(g, 'Announcements'),
    feed: () => feed(g, feedFilter),
    events: () => eventsPage(g),
    polls: () => pollPage(g),
    projects: () => ideas(g),
    lend: () => helpBoard(g),
    market: () => marketplace(g),
    kudos: () => appreciation(g),
    members: () => membersPage(g),
    invites: () => invitationPage(g),
    reports: () => reportQueue(g),
    appeals: () => reportQueue(g, true),
    settings: () => groupSettings(g),
    history: () =>
      groupHeading(g) +
      box(
        'Administration history',
        g.history.map((t) => info(esc(t))).join('') ||
          empty('No changes recorded yet.'),
      ),
    resources: () =>
      groupHeading(g) +
      box(
        'Community resources',
        row(
          'Group guidelines',
          'Review conduct and reporting',
          gLink(g, 'rules'),
          'BookOpen01',
        ) +
          row(
            'Report a concern',
            'Only submitted evidence is shared',
            gLink(g, 'appeals'),
            'Flag01',
          ) +
          row(
            'Welcome guide',
            'Your first steps',
            'detail:Welcome:Read the group rules and join a discussion. Use the information menu to mute updates.',
            'Folder01',
          ),
      ),
  }
  return pages[k]()
}
function ruleList(g) {
  const list = [
    [
      'Membership',
      g.type < 2
        ? 'Official membership follows verified eligibility.'
        : 'Entry requires an eligible group membership. Guest invitations apply only here.',
    ],
    [
      'Respect and consent',
      'No harassment, threats, impersonation or intimidation. Respect boundaries and constructive criticism.',
    ],
    [
      'Posts and privacy',
      'Protect minors and vulnerable people. Never share addresses, private documents or someone else’s personal information. Keep posts appropriate.',
    ],
    [
      'Spam and advertising',
      'No deceptive listings, spam or unsolicited promotion.',
    ],
    ...(g.features.includes('market')
      ? [
          [
            'Marketplace',
            'Safe sample items only. No real transactions or contact exchange.',
          ],
        ]
      : []),
    [
      'Reporting and moderation',
      'Use Report on the relevant item. Only submitted evidence goes to an eligible reviewer. Conflicts need an independent reviewer.',
    ],
    [
      'Appeals',
      'Open My reports & appeals to request another review. Legitimate disagreement is welcome.',
    ],
  ]
  return (
    info(esc(g.purpose)) +
    badge('Proposed · v1 · 12 Dec 2026') +
    list
      .map(
        ([t, d]) =>
          '<details><summary>' +
          t +
          ' ' +
          icon('down', 14) +
          '</summary>' +
          info(d) +
          '</details>',
      )
      .join('') +
    info(
      'Sample guidelines only. Final eligibility and acknowledgment rules remain open.',
    )
  )
}
function feed(g, f, short = false) {
  const list = g.posts.filter(
      (p) => !p.hidden && (f === 'Latest' || p.kind === f),
    ),
    canPost = allowedIn(g, 'posting')
  const tools =
    f === 'Announcements'
      ? allowedIn(g, 'announcements')
        ? primary('Announcement', 'composePost:news')
        : ''
      : canPost
        ? btn(
            myPicture() +
              '<span class="grow">Share with ' +
              esc(g.title) +
              '…</span>' +
              icon('Image01'),
            'composePost',
            'writePost',
          )
        : ''
  return (
    (short
      ? ''
      : groupHeading(g, f === 'Announcements' ? 'Announcements' : 'Group feed')) +
    '<div class="feed stack">' +
    tools +
    (!short && path[1] !== 'news'
      ? tabs(['Latest', 'Announcements', 'Events', 'Discussions'], f, 'feedTab')
      : '') +
    (list
      .slice(0, short ? 2 : list.length)
      .map((p) => postCard(g, p))
      .join('') || empty('No posts in this view.')) +
    (short ? btn('All posts ' + icon('arrow'), gLink(g, 'feed')) : '') +
    '</div>'
  )
}
function postCard(g, p) {
  const id = p.id,
    saved = viewer().saved.includes(g.id + id)
  return `<article class="card post"><div class="flex">${avatar(p.pic)}<div class="grow"><b>${esc(postLabel(g, p))}</b><small>${p.kind} · ${p.created ? 'Just now' : '12 Dec'} · ${audiences[g.type]}</small></div>${ib('Flag01', 'reportItem:post:' + id, 'Report post')}</div><p>${esc(p.text)}</p>${p.photo != null ? btn(scenePhoto(p.photo), 'picture:' + p.photo, 'postPic', 'Open sample photo') : ''}
 ${p.kind === 'Events' && channels(g).includes('events') ? btn('View events', gLink(g, 'events'), 'plain') : ''}
 <div class="postTools">${btn(icon('Favourite', 18) + (p.likes.includes(scene) ? 'Liked' : 'Like'), 'likePost:' + id, 'plain ' + (p.likes.includes(scene) ? 'filled' : ''))}${btn(icon('chat', 17) + 'Comments · ' + p.comments.length, 'comments:' + id, 'plain')}${btn(icon('Bookmark01', 18) + (saved ? 'Saved' : 'Save'), 'savePost:' + id, 'plain ' + (saved ? 'filled' : ''))}</div></article>`
}
const eventRow = (g, e) =>
  btn(
    `<span class="dateSquare">${+e.date.slice(-2)}<small>${months[+e.date.slice(5, 7) - 1]}</small></span><span class="grow"><b>${esc(e.title)}</b><small>${esc(g.title)} · ${e.cancelled ? 'Cancelled' : esc(e.time)}</small></span>${icon('chevron', 15)}`,
    'eventDetail:' + g.id + ':' + g.events.indexOf(e),
    'row',
  )
function eventsPage(g) {
  return (
    groupHeading(
      g,
      'Events',
      '',
      allowedIn(g, 'events') ? primary('+ Event', 'addEvent') : '',
    ) +
    box(
      'Community calendar',
      g.events.map((e) => eventRow(g, e)).join('') || empty(),
      ib('calendar', 'eventsCalendar', 'All group dates'),
    )
  )
}
function eventDetail(id, i) {
  const g = groupBy(id)
  if (!channels(g).includes('events')) return
  const e = g.events[i],
    key = g.id + i,
    answer = viewer().responses[key] || {}
  pop(
    e.title,
    scenePhoto(g.pic, 'eventPhoto') +
      details([
        ['Host', e.host],
        ['Date', e.date + ' · ' + e.time],
        ['Venue', e.venue],
      ]) +
      (e.cancelled
        ? badge('Cancelled')
        : form(
            'rsvp:' + id + ':' + i,
            select(
              'Private response',
              'going',
              ['Going', 'Maybe', 'Can’t make it'],
              answer.going,
            ) +
              check('Remind me one day before', 'remind', answer.remind) +
              check('Volunteer to help', 'volunteer', answer.volunteer),
            'Save response',
          ) +
          (answer.going ? info('Your reply · ' + esc(answer.going)) : '') +
          (manages(g)
            ? btn('Cancel event', 'cancelEvent:' + id + ':' + i, 'plain')
            : '') +
          discussion(e.notes, 'eventNote:' + id + ':' + i)),
    true,
  )
}
function discussion(notes, cmd) {
  return (
    '<h3>Discussion</h3>' +
    notes
      .map(
        ([n, t]) =>
          '<p class="statusline"><b>' + esc(n) + '</b><br>' + esc(t) + '</p>',
      )
      .join('') +
    form(cmd, field('Comment', 'text'), 'Add comment')
  )
}
function pollPage(g) {
  return (
    groupHeading(
      g,
      'Community polls',
      'Advisory only. Votes never approve spending or ownership changes.',
      allowedIn(g, 'polls') ? btn('+ Poll', 'addPoll') : '',
    ) +
      grid(
        ...g.polls.map((p, i) => {
          const mine = p.by[scene] || []
          const choices = p.choices
            .map((x, j) => {
              const n =
                p.votes[j] +
                Object.values(p.by).filter((arr) => arr.includes(x)).length
              return (
                '<div class="pollChoice">' +
                (p.closed ? esc(x) : check(esc(x), 'v' + j, mine.includes(x))) +
                '<b>' +
                n +
                '</b></div><progress value="' +
                n +
                '" max="' +
                (p.votes.reduce((a, c) => a + c, 0) +
                  Object.values(p.by).flat().length || 1) +
                '"></progress>'
              )
            })
            .join('')
          return box(
            esc(p.title),
            badge(p.closed ? 'Closed' : 'Members · until ' + p.end) +
              info(p.multi ? 'Select one or more' : 'Choose one') +
              (i === 0 &&
              !p.multi &&
              !p.closed &&
              p.choices[0] === 'Saturday' &&
              p.choices[1] === 'Sunday'
                ? tabs(p.choices, mine[0], 'vote') +
                  p.choices
                    .map((x, j) =>
                      details([
                        [
                          x,
                          p.votes[j] +
                            Object.values(p.by).filter((a) => a.includes(x))
                              .length,
                        ],
                      ]),
                    )
                    .join('')
                : p.closed
                  ? choices
                  : form('poll:' + i, choices, 'Submit vote')) +
              (mine.length
                ? info('Your selection · ' + esc(mine.join(', ')))
                : ''),
          )
        }),
      ) || empty()
  )
}
function ideas(g) {
  return (
    groupHeading(
      g,
      'Development suggestions',
      'Feedback only · project funding is separate.',
      btn('+ Suggest', 'newIdea'),
    ) +
    grid(
      ...g.projects.map((p, i) =>
        box(
          esc(p.name),
          badge(p.stage) +
            info(esc(p.detail)) +
            flex(
              btn(
                p.votes.includes(scene) ? 'Supported ✓' : 'Support',
                'support:' + i,
              ),
              btn('Discuss', 'idea:' + i),
            ),
        ),
      ),
    )
  )
}
function helpBoard(g) {
  return (
    groupHeading(
      g,
      'Ask & lend',
      'Coordinate within the group. Never share private addresses.',
      btn('+ New request', 'newHelp'),
    ) +
    box(
      'Help board',
      g.lend
        .map((a, i) =>
          a.hidden
            ? ''
            : row(
                a.name,
                a.category + ' · ' + a.detail,
                'helpItem:' + i,
                'GiveBlood',
                badge(a.state),
              ),
        )
        .join('') || empty('No open items.'),
    )
  )
}
const marketItems = [
  ['Ceramic planter', 'Garden', 'Like new', 250, 0],
  ['Reading collection', 'Books', 'Good', 450, 1],
  ['Badminton set', 'Sports', 'Good', 800, 2],
]
function marketList() {
  return (
    grid(
      ...marketItems
        .map(([t, k, c, p, i]) =>
          !activeGroup().hiddenListings?.includes(i) &&
          match(t, marketFilter) &&
          (marketCat === 'All' || marketCat === k)
            ? btn(
                scenePhoto(i) +
                  '<span><b>' +
                  t +
                  '</b><small>' +
                  money(p) +
                  ' · ' +
                  c +
                  '</small></span>',
                'item:' + i,
                'listing',
              )
            : '',
        )
        .filter(Boolean),
    ) + '<div class="noItems">No matching listings</div>'
  )
}
function marketplace(g) {
  return (
    groupHeading(g, 'Marketplace', 'Illustrative prices · fictional inquiries only') +
    flex(
      field(
        'Search listings',
        'listing',
        marketFilter,
        'search',
        'id="listingSearch" oninput="marketFilter=this.value;document.querySelector(\'#items\').innerHTML=marketList()"',
      ),
      tabs(['All', 'Garden', 'Books', 'Sports'], marketCat, 'marketCategory'),
    ) +
    '<div id="items">' +
    marketList() +
    '</div>'
  )
}
function appreciation(g) {
  return (
    groupHeading(
      g,
      'Kudos',
      'A little appreciation goes a long way.',
      btn(icon('Star') + ' Give thanks', 'thank'),
    ) +
    grid(
      ...g.thanks.map(([n, t]) =>
        box('Thank you, ' + esc(n), info(esc(t)), icon('Star', 24)),
      ),
    )
  )
}
const findPost = (id) =>
  activeGroup().posts.find((p) => p.id === +id && !p.hidden)
function publish(g, kind, text, photo) {
  g.posts.unshift({
    id: g.posts.length + 1,
    by: scene,
    author: groupActor(),
    pic: avatarIndex[scene] ?? 7,
    text,
    kind,
    photo,
    comments: [],
    likes: [],
    created: Date.now(),
  })
}
function postComposer(news = false) {
  const g = activeGroup()
  if (!inGroup(g)) return
  const kinds = [
    ...(allowedIn(g, 'posting') ? ['Discussions'] : []),
    ...(allowedIn(g, 'announcements') ? ['Announcements'] : []),
  ]
  if (!kinds.length) return
  pop(
    'New post',
    info('Audience · ' + esc(g.title) + ' · ' + audiences[g.type]) +
      form(
        'communityPost',
        select(
          'Post type',
          'kind',
          kinds,
          news ? 'Announcements' : 'Discussions',
        ) +
          field('Share an update', 'body') +
          select('Sample photo', 'photo', [
            'No photo',
            'Garden',
            'Books',
            'Sport',
            'Courtyard',
          ]),
        'Post to group',
      ),
  )
}
Object.assign(actions, {
  channels: (id) => {
    const g = groupBy(id)
    if (inGroup(g)) pop(g.title, channelMenu(g), true)
  },
  ack: (id) => {
    viewer().reviewed[id] = true
    draw()
  },
  feedTab: (f) => {
    feedFilter = f
    draw()
  },
  composePost: (x) => postComposer(x === 'news'),
  post: () => postComposer(),
  picture: (i) => pop('Sample image', scenePhoto(i, 'previewPhoto')),
  likePost: (id) => {
    const p = findPost(id)
    p.likes = p.likes.includes(scene)
      ? p.likes.filter((x) => x !== scene)
      : [...p.likes, scene]
    draw()
  },
  savePost: (id) => {
    const k = activeGroup().id + id,
      v = viewer()
    v.saved = v.saved.includes(k)
      ? v.saved.filter((x) => x !== k)
      : [...v.saved, k]
    draw()
  },
  comments: (id) => {
    const p = findPost(id)
    pop(
      'Comments',
      info(esc(p.text)) + discussion(p.comments, 'comment:' + id),
      true,
    )
  },
  eventsCalendar: () =>
    pop(
      'Community calendar',
      myGroups()
        .flatMap((g) =>
          g.features.includes('events') ? g.events.map((e) => [g, e]) : [],
        )
        .sort((a, b) => a[1].date.localeCompare(b[1].date))
        .map(([g, e]) => eventRow(g, e))
        .join('') || empty(),
    ),
  addEvent: () =>
    pop(
      'Plan an event',
      form(
        'event',
        field('Event name', 'title') +
          field(
            'Date',
            'date',
            '2026-12-22',
            'date',
            'min="2026-12-12" required',
          ) +
          field('Time', 'time', '10:30', 'time') +
          select('Venue', 'venue', [
            'Reading lounge',
            'Courtyard',
            'Terrace garden',
          ]),
        'Publish event',
      ),
    ),
  eventDetail,
  cancelEvent: (id, i) =>
    ask(
      'Cancel this event?',
      'Members will see a cancellation notice.',
      'cancelConfirmed:' + id + ':' + i,
    ),
  cancelConfirmed: (id, i) => {
    const g = groupBy(id)
    if (!manages(g)) return
    g.events[i].cancelled = true
    publish(g, 'Announcements', 'Cancelled · ' + g.events[i].title)
    update('Cancellation posted')
  },
  vote: (x) => {
    const p = activeGroup().polls[0]
    if (!p.closed) {
      p.by[scene] = [x]
      draw()
    }
  },
  addPoll: () =>
    pop(
      'New opinion poll',
      form(
        'pollAdd',
        field('Question', 'q') +
          field('First choice', 'a') +
          field('Second choice', 'b') +
          check('Allow multiple answers', 'multi') +
          info('Eligible members only · closes 20 December 2026.'),
        'Publish poll',
      ),
    ),
  newIdea: () =>
    pop(
      'Suggest an improvement',
      form(
        'idea',
        field('Title', 'title') + field('What would change?', 'detail'),
        'Share suggestion',
      ),
    ),
  support: (i) => {
    const p = activeGroup().projects[i]
    p.votes = p.votes.includes(scene)
      ? p.votes.filter((x) => x !== scene)
      : [...p.votes, scene]
    draw()
  },
  idea: (i) => {
    let p = activeGroup().projects[i]
    pop(p.name, info(esc(p.detail)) + discussion(p.notes, 'ideaNote:' + i))
  },
  newHelp: () =>
    pop(
      'Ask or offer',
      form(
        'help',
        select('Item', 'category', [
          'Books',
          'Study materials',
          'Gardening',
          'Neighbour assistance',
        ]) +
          select('Type', 'state', ['Requested', 'Available']) +
          field('Short title', 'name') +
          field('Fictional details', 'detail'),
        'Share',
      ),
    ),
  helpItem: (i) => {
    const a = activeGroup().lend[i]
    pop(
      a.name,
      info(esc(a.detail)) +
        badge(a.state) +
        (a.state === 'Complete'
          ? ''
          : a.by === scene || manages(activeGroup())
            ? info(a.responses.length + ' interested') +
              btn('Mark complete', 'helpDone:' + i)
            : btn(
                a.responses.includes(scene) ? 'Interested ✓' : 'I’m interested',
                'interest:' + i,
              )) +
        btn('Report', 'reportItem:help:' + i, 'plain'),
    )
  },
  helpDone: (i) => {
    activeGroup().lend[i].state = 'Complete'
    update('Marked complete')
  },
  interest: (i) => {
    const a = activeGroup().lend[i]
    a.responses = [...new Set([...a.responses, scene])]
    update('Interest recorded · no contact shared')
  },
  marketCategory: (x) => {
    marketCat = x
    draw()
  },
  item: (i) => {
    const [t, k, c, p] = marketItems[i]
    pop(
      t,
      scenePhoto(i, 'eventPhoto') +
        details([
          ['Category', k],
          ['Condition', c],
          ['Sample price', money(p)],
          ['Status', 'Available'],
        ]) +
        flex(
          btn('Report', 'reportItem:listing:' + i),
          primary('Simulate inquiry', 'inquire:' + i),
        ),
    )
  },
  inquire: (i) =>
    pop(
      'Sample inquiry',
      info('“Is this item still available?” · ' + marketItems[i][0]) +
        info('This preview cannot contact a seller or process a payment.'),
    ),
  thank: () =>
    pop(
      'Give kudos',
      form(
        'thank',
        select('Thank', 'person', [
          'Diya Sen',
          'Kabir Roy',
          'Group volunteers',
        ]) + field('Your message', 'text'),
        'Post appreciation',
      ),
    ),
})
Object.assign(forms, {
  communityPost: (v) => {
    const g = activeGroup()
    if (!allowedIn(g, v.kind === 'Announcements' ? 'announcements' : 'posting'))
      return 'Permission unavailable.'
    const i = ['Garden', 'Books', 'Sport', 'Courtyard'].indexOf(v.photo)
    publish(g, v.kind, v.body, i < 0 ? null : i)
    feedFilter = 'Latest'

    update('Posted to ' + g.title)
  },
  comment: (v, id) => {
    findPost(id).comments.push([groupActor(), v.text])
    draw()
    actions.comments(id)
  },
  event: (v) => {
    const g = activeGroup()
    if (!allowedIn(g, 'events')) return
    g.events.push({ ...v, host: groupActor(), notes: [] })
    publish(g, 'Events', v.title + ' · ' + v.date + ' at ' + v.time)
    update('Event published')
  },
  rsvp: (v, id, i) => {
    if (!inGroup(groupBy(id))) return
    viewer().responses[id + i] = v
    update('Response saved privately')
  },
  eventNote: (v, id, i) => {
    const g = groupBy(id)
    if (!inGroup(g)) return
    g.events[i].notes.push([groupActor(), v.text])
    eventDetail(id, i)
  },
  poll: (v, i) => {
    let p = activeGroup().polls[i],
      a = p.choices.filter((x, j) => v['v' + j])
    if (!a.length || (!p.multi && a.length !== 1))
      return p.multi ? 'Select at least one option.' : 'Choose one option.'
    if (!p.closed) p.by[scene] = a
    update('Opinion recorded')
  },
  pollAdd: (v) => {
    if (!allowedIn(activeGroup(), 'polls')) return
    if (v.a === v.b) return 'Use distinct answers.'
    activeGroup().polls.push({
      title: v.q,
      choices: [v.a, v.b],
      multi: !!v.multi,
      by: {},
      votes: [0, 0],
      end: '20 Dec 2026',
    })
    update('Poll published')
  },
  idea: (v) => {
    activeGroup().projects.push({
      name: v.title,
      detail: v.detail,
      votes: [],
      notes: [],
      stage: 'Submitted',
    })
    update('Shared for discussion')
  },
  ideaNote: (v, i) => {
    activeGroup().projects[i].notes.push([groupActor(), v.text])
    actions.idea(i)
  },
  help: (v) => {
    activeGroup().lend.push({ ...v, by: scene, responses: [] })
    update('Posted to help board')
  },
  thank: (v) => {
    activeGroup().thanks.unshift([v.person, v.text])
    update('Appreciation posted')
  },
})
function membersPage(g) {
  const records = g.people.filter(
    (k) =>
      !g.removed.includes(k) &&
      !socialByUser[site + '-' + k]?.left[g.id] &&
      k !== 'occupant',
  )
  return (
    groupHeading(
      g,
      'Members',
      g.type < 2
        ? 'Automatic verified membership · one entry per person'
        : 'Membership in this group only',
    ) +
    split(
      box(
        'Directory',
        records
          .map((k) =>
            row(
              scenarios[k][2],
              g.managers.includes(k) ? 'Manager' : g.roles[k] || 'Member',
              'memberDetail:' + k,
              'UserCircle',
            ),
          )
          .join(''),
      ),
      g.type < 2
        ? box(
            'Eligibility',
            info(
              'Verified membership is maintained separately at building and block levels. No manual guest additions.',
            ),
          )
        : box(
            'Join requests',
            g.joinStatus
              ? row(
                  'Lea Roy',
                  'External invitee',
                  'member',
                  'UserAdd01',
                  badge(g.joinStatus),
                ) + info('Invitations grant no personal messaging privileges.')
              : empty('No join requests.'),
          ),
    )
  )
}
function invitationPage(g) {
  return (
    groupHeading(
      g,
      'Invitations',
      'Guest limits, eligibility and verification rules remain open.',
    ) +
    box(
      'Group access',
      g.type < 2
        ? info('Only verified members are included automatically.')
        : info(
            'Only this community is included. Personal contacts, property records and other groups stay separate.',
          ) +
            btn('Invite guest', 'inviteGuest') +
            g.invites
              .map((x, i) => row(x.name, x.state, 'guestView:' + i, 'Mail01'))
              .join(''),
    )
  )
}
function groupSettings(g) {
  const o = g.options,
    permissions =
      g.type < 2 ? ['Managers'] : ['Managers', 'Moderators', 'Members']
  return (
    groupHeading(g, 'Group settings', 'Proposed permissions · this group only') +
    split(
      box(
        'Information',
        form(
          'groupPrefs',
          field('Purpose', 'purpose', g.purpose) +
            select(
              'Visibility',
              'visibility',
              g.type < 2
                ? ['Verified only']
                : ['By invitation', 'Members only'],
              o.visibility,
            ) +
            check('Show chat channels', 'talk', o.talk) +
            select(
              'Feed publishing',
              'posting',
              ['Members', 'Managers'],
              o.posting,
            ) +
            ['announcements', 'events', 'polls', 'reports']
              .map((k, i) =>
                select(
                  [
                    'Publish announcements',
                    'Manage events',
                    'Create polls',
                    'Review reports',
                  ][i],
                  k,
                  k === 'reports'
                    ? permissions.filter((p) => p !== 'Members')
                    : permissions,
                  o[k],
                ),
              )
              .join(''),
          'Review & save',
        ),
      ),
      box(
        'Permission boundaries',
        info(
          'Moderators receive only selected group duties. No building access or personal conversation history is included.',
        ) +
          row(
            'Members',
            'Review responsibilities',
            gLink(g, 'members'),
            'UserGroup',
          ) +
          row(
            'History',
            'Review changes',
            gLink(g, 'history'),
            'TimeQuarterPass',
          ),
      ),
    )
  )
}
const myReports = (g, own) =>
  g.reports
    .map((r, i) => [r, i])
    .filter(([r]) =>
      own ? r.by === scene || r.author === scene : allowedIn(g, 'reports'),
    )
function reportQueue(g, own = false) {
  return (
    groupHeading(
      g,
      own ? 'My reports & appeals' : 'Moderation center',
      'Proposed review process · reporter details withheld',
      own ? btn('Raise concern', 'reportItem:group:0') : '',
    ) +
    box(
      'Cases',
      myReports(g, own)
        .map(([r, i]) =>
          row(
            'Case ' + (i + 1) + ' · ' + r.category,
            r.reviewer,
            'caseView:' + i,
            'Flag01',
            badge(r.state),
          ),
        )
        .join('') || empty('No cases in this view.'),
    )
  )
}
function caseView(i) {
  const g = activeGroup(),
    r = g.reports[i],
    reviewer =
      allowedIn(g, 'reports') &&
      !r.conflict &&
      r.by !== scene &&
      r.author !== scene
  if (
    !r ||
    (!reviewer &&
      r.by !== scene &&
      r.author !== scene &&
      !allowedIn(g, 'reports'))
  )
    return
  pop(
    'Case ' + (+i + 1),
    badge(r.state) +
      details([
        ['Reason', r.category],
        ['Assigned to', r.reviewer],
        ['Evidence', r.conflict ? 'With independent reviewer' : r.text],
      ]) +
      r.notes.map((x) => info(esc(x))).join('') +
      (reviewer && r.state === 'Pending'
        ? form(
            'decision:' + i,
            select('Decision', 'decision', [
              'Keep visible',
              'Hide reported item',
              'Refer for independent review',
            ]) +
              field('Reason for member notice', 'reason') +
              info(
                'Disagreement with management is not a violation. Only submitted evidence is available.',
              ),
            'Record decision',
          )
        : (r.by === scene || r.author === scene) && r.state === 'Decided'
          ? form(
              'appeal:' + i,
              field('Why should this be reconsidered?', 'reason'),
              'Submit appeal',
            )
          : info(
              'Only an independent eligible reviewer can resolve a conflict or appeal.',
            )),
    true,
  )
}
function reportDialog(g, kind, i, text, author) {
  if (g && !inGroup(g)) return
  pop(
    'Report ' + kind,
    info(
      'Share only this sample item with ' +
        (g
          ? 'an eligible group reviewer.'
          : 'the separate safety review queue. No group manager receives it.'),
    ) +
      '<p class="statusline">' +
      esc(text) +
      '</p>' +
      form(
        'safety',
        select('Reason', 'category', [
          'Privacy',
          'Harassment',
          'Spam',
          'Inappropriate content',
          'Other',
        ]) +
          check('A regular reviewer is involved', 'conflict') +
          info('Exact review and appeal rules remain open.'),
        'Submit report',
      ),
  )
  forms.safety = (v) => {
    const conflict =
      !!v.conflict ||
      (!!g &&
        (g.managers.includes(author) ||
          author === 'host' ||
          g.roles[author] === 'Moderator'))
    const record = {
      by: scene,
      author,
      text,
      category: v.category,
      conflict,
      reviewer: conflict
        ? 'Independent reviewer'
        : g
          ? 'Group reviewer'
          : 'Safety team',
      kind,
      i,
      state: 'Pending',
      notes: [],
    }
    if (g) {
      if (!inGroup(g)) return
      g.reports.push(record)
    } else viewer().submitted.push(record)
    update('Report submitted for review')
  }
}
function dropGroup(id, v = viewer()) {
  if (!v) return
  v.notes = v.notes.filter((x) => !x.startsWith(id + '-'))
  for (const k of ['drafts', 'read', 'archived', 'pinned', 'muted'])
    for (const key in v[k]) if (key.startsWith(id + '-')) delete v[k][key]
  v.saved = v.saved.filter((x) => !x.startsWith(id))
  v.starred = v.starred.filter((x) => !x.startsWith(id + '-'))
  delete v.groupMute[id]
}
Object.assign(actions, {
  member: () => {
    const g = activeGroup()
    if (!manages(g)) return
    if (g.joinStatus !== 'Pending')
      return pop(
        'Lea Roy',
        badge(g.joinStatus) +
          row(
            'Invitations',
            'Review guest access',
            gLink(g, 'invites'),
            'Mail01',
          ),
      )
    pop(
      'Lea Roy',
      info(
        'External · group-only eligibility checked in this demonstration. Rules reviewed. No building or personal messaging access.',
      ) +
        flex(
          btn('Decline', 'membership:Declined'),
          primary('Approve', 'membership:Approved'),
        ),
    )
  },
  membership: (x) => {
    let g = activeGroup()
    if (!manages(g) || g.type < 2) return
    if (g.joinStatus !== 'Pending') return
    g.joinStatus = x
    g.history.unshift('Guest request · ' + x)
    if (x === 'Approved' && !g.invites.some((r) => r.name === 'Lea Roy'))
      g.invites.push({ name: 'Lea Roy', state: 'Approved' })
    update('Join request · ' + x)
  },
  memberDetail: (key) => {
    const g = activeGroup()
    if (!manages(g)) return
    pop(
      scenarios[key][2],
      info(esc(g.title) + ' · Group permissions only.') +
        (g.type < 2 || g.managers.includes(key)
          ? info('This verified relationship is reviewed separately.')
          : form(
              'memberRole:' + key,
              select(
                'Group designation',
                'designation',
                ['Member', 'Moderator'],
                g.roles[key],
              ),
              'Save designation',
            ) + btn('Remove from group', 'removePreview:' + key)),
    )
  },
  removePreview: (key) =>
    ask(
      'Revoke group membership?',
      'Only this group and its channels will close for the member.',
      'removeMember:' + key,
      'Remove',
    ),
  removeMember: (key) => {
    const g = activeGroup()
    if (manages(g) && g.type > 1 && !g.managers.includes(key)) {
      g.removed.push(key)
      dropGroup(g.id, socialByUser[site + '-' + key] || null)
      g.history.unshift('Member access revoked')
      update('Removed from this group only')
    }
  },
  inviteGuest: () =>
    pop(
      'Invite a guest',
      form(
        'inviteGroup',
        select('Fictional invitee', 'person', ['Noel Sen', 'Tara Roy']) +
          check('Sample eligibility verified', 'verified', false, 'required'),
        'Create invitation',
      ),
    ),
  guestView: (i) => {
    const g = activeGroup(),
      a = g.invites[i]
    pop(
      'Invitation · ' + a.name,
      badge(a.state) +
        info(
          'Scope · ' +
            esc(g.title) +
            ' only. No personal inbox, official groups or property records.',
        ) +
        (a.state === 'Pending'
          ? ruleList(g) +
            form(
              'guestAccept:' + i,
              check(
                'Simulate the guest reviewing these rules',
                'accept',
                false,
                'required',
              ),
              'Simulate acceptance',
            )
          : a.state === 'Approved'
            ? box(
                'Guest preview',
                g.posts
                  .filter((p) => !p.hidden)
                  .slice(0, 2)
                  .map((p) => info(esc(p.text)))
                  .join('') || empty(),
              ) + btn('Revoke access', 'revokeGuest:' + i)
            : info('Group content unavailable.')),
      true,
    )
  },
  revokeGuest: (i) => {
    const g = activeGroup()
    if (manages(g)) {
      g.invites[i].state = 'Revoked'
      if (g.invites[i].name === 'Lea Roy') g.joinStatus = 'Revoked'
      g.history.unshift('Guest access revoked')
      update('Guest membership revoked')
    }
  },
  reportItem: (kind, i) => {
    const g = activeGroup(),
      p = kind === 'post' ? findPost(i) : null
    reportDialog(
      g,
      kind,
      i,
      p?.text ||
        (kind === 'listing'
          ? marketItems[i][0]
          : kind === 'help'
            ? g.lend[i].name + ' · ' + g.lend[i].detail
            : g.title),
      kind === 'help'
        ? g.lend[i].by
        : p?.by || (p?.author === g.leader ? 'host' : undefined),
    )
  },
  caseView,
})
Object.assign(forms, {
  groupPrefs: (v) => {
    const g = activeGroup()
    if (!manages(g)) return
    g.purpose = v.purpose
    const { purpose, ...options } = v
    g.options = { ...options, talk: !!v.talk }
    g.history.unshift('Group permissions updated · ' + nameOf())
    update('Group settings saved')
  },
  memberRole: (v, key) => {
    const g = activeGroup()
    if (manages(g) && g.type > 1 && !g.managers.includes(key)) {
      g.roles[key] = v.designation
      g.history.unshift(v.designation + ' designation updated')
      update('Group duties saved')
    }
  },
  inviteGroup: (v) => {
    const g = activeGroup()
    if (!manages(g) || g.type < 2) return
    if (g.invites.some((x) => x.name === v.person && x.state !== 'Revoked'))
      return 'Already invited.'
    g.invites.push({ name: v.person, state: 'Pending' })
    g.history.unshift('Group invitation created')
    update('Demo invitation created')
  },
  guestAccept: (_, i) => {
    const g = activeGroup()
    if (!manages(g)) return
    g.invites[i].state = 'Approved'
    g.history.unshift('Guest admitted to this group only')
    update('Guest accepted')
  },
  decision: (v, i) => {
    const g = activeGroup(),
      r = g.reports[i]
    if (
      !allowedIn(g, 'reports') ||
      r.by === scene ||
      r.author === scene ||
      r.conflict
    )
      return
    r.notes.push('Member notice · ' + v.decision + ' · ' + v.reason)
    r.state = 'Decided'
    if (v.decision.startsWith('Refer')) {
      r.reviewer = 'Independent reviewer'
      r.conflict = true
      r.state = 'Referred'
    }
    if (v.decision.startsWith('Hide')) {
      if (r.kind === 'post') g.posts.find((p) => p.id === +r.i).hidden = true
      if (r.kind === 'message') {
        const [key, id] = r.i.split('/')
        const msg = g.threads[key]?.find((m) => m.id === +id)
        if (msg) msg.hidden = true
      }
      if (r.kind === 'help') g.lend[r.i].hidden = true
      if (r.kind === 'listing') (g.hiddenListings ??= []).push(+r.i)
    }
    g.history.unshift('Case ' + (+i + 1) + ' · ' + v.decision)
    update('Review recorded · sample notice available')
  },
  appeal: (v, i) => {
    const r = activeGroup().reports[i]
    if (![r.by, r.author].includes(scene)) return
    r.state = 'Appealed'
    r.conflict = true
    r.reviewer = 'Independent reviewer'
    r.notes.push('Appeal submitted · ' + v.reason)
    update('Appeal awaiting independent review')
  },
})
