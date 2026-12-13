// Inbox projections. Rebuild the allowed list on every route and operation.
const contacts = [
  ['diya', 'Diya Sen', 4, 'Gardening & illustration', 'Diya', 'green'],
  ['kabir', 'Kabir Roy', 1, 'Photography and weekend walks', 'Kabir', 'arts'],
  ['maya', 'Maya Nair', 5, 'Books and community events', 'Maya', 'books'],
  ['arjun', 'Arjun Rao', 6, 'Badminton & reading', 'Arjun', 'court'],
  ['tara', 'Tara Dev', 7, 'Community volunteering', 'Tara', 'green'],
]
const serviceLabel = 'Service'
const freeContacts = () =>
  socialEligible() && !young()
    ? contacts.filter(
        (c) =>
          !viewer().blocked.includes(c[0]) && !viewer().hidden.includes(c[0]),
      )
    : []
const connected = (id) =>
  ['diya', 'kabir', 'maya', 'arjun'].includes(id) ||
  viewer().connections.includes(id)
const approvedPeople = () => freeContacts().filter((c) => connected(c[0]))
const sampleMessages = {
  diya: [
    ['Hi! Are you joining the seed swap on Sunday?', '09:15'],
    ['Yes! I have two little basil plants ready to share.', '09:19', true],
    [
      'I can bring some clay pots. Here’s how the garden looks today.',
      '09:21',
      false,
      'Photo',
    ],
    ['That looks lovely. Shall we meet at ten?', '09:25', true],
    ['Ten works perfectly. I’ll bring the labels too.', '09:26'],
  ],
  kabir: [
    ['Did you get a chance to see the courtyard decorations?', '08:50'],
    ['I did. The lights turned out beautifully.', '09:02', true],
  ],
  maya: [['I finished the book. Would you like to read it next?', '08:32']],
  arjun: [],
  tara: [
    [
      'We met at the verified volunteer workshop. May I share the reading list?',
      '08:05',
    ],
  ],
}
const mediaChoices = [
  'Photo',
  'Video',
  'Document',
  'Voice note',
  'Unavailable sample',
]
const serviceTitle = () =>
  [
    'Management desk',
    'Operations desk',
    'Duty desk',
    'Building help',
    'Shift desk',
    'Assignment desk',
    'Group support',
  ][role]
function threadSeed(id, seed) {
  const v = viewer()
  if (!is('tenant') && ['diya', 'kabir', 'maya'].includes(id)) {
    const greetings = {
      diya: 'I have a spare book to share.',
      kabir: 'How is your weekend going?',
      maya: 'Your reading list was helpful, thank you!',
    }
    seed = [
      ['Hi ' + groupActor().split(' ')[0] + '! ' + greetings[id], '09:10'],
    ]
  }
  return (v.threads[id] ??= seed.map(([text, time, out, media], i) => ({
    text,
    time,
    media,
    by: out ? scene : 'other',
    status: out ? 'Delivered' : '',
    id: i + 1,
  })))
}
function chats() {
  const v = viewer(),
    list = []
  if (!socialEligible()) return list
  for (const [id, title, pic] of freeContacts()) {
    const request = !connected(id)
    if (
      (request && v.preferences.requests === 'Nobody') ||
      (id === 'arjun' && !v.threads.arjun)
    )
      continue
    list.push({
      id,
      title,
      pic,
      type: request ? 'Requests' : 'Personal',
      request,
      unread: ['diya', 'tara'].includes(id),
      items: threadSeed(id, sampleMessages[id]),
    })
  }
  for (const g of myGroups())
    for (const key of ['general', 'upkeep', 'chat']) {
      if (!channels(g).includes(key)) continue
      const id = g.id + '-' + key
      const items = (g.threads[key] ??= [
        {
          id: 1,
          text:
            key === 'general'
              ? 'Welcome to ' +
                g.title +
                '! Please take a moment to read the guidelines.'
              : key === 'chat'
                ? 'What would you like us to plan this month?'
                : 'Please use the service desk for private repairs.',
          time: '08:00',
          by: 'host',
          name: g.leader,
          pinned: true,
        },
        {
          id: 2,
          text:
            key === 'upkeep'
              ? 'The courtyard lamps are working again. Thank you!'
              : 'Looking forward to seeing everyone this weekend.',
          time: '08:48',
          by: 'guest',
          name: 'Meera K.',
        },
      ])
      list.push({
        id,
        title: g.title + ' · ' + channelNames[key],
        type: 'Groups',
        g,
        key,
        items,
        unread: key === 'general',
      })
    }
  if (!is('former')) {
    list.push({
      id: 'desk',
      type: serviceLabel,
      title: serviceTitle(),
      items: threadSeed('desk', [
        ['How can we help with your assigned services?', '08:30'],
      ]),
    })
    if (destinations().includes('Complaints'))
      b.complaints.forEach((r, i) => {
        if (role !== 3 || r[3] === scene)
          list.push({
            id: 'complaint' + i,
            type: serviceLabel,
            title: 'Complaint · ' + r[0],
            record: 'Complaints',
            link: 'complaint:' + i,
          })
      })
    if (destinations().includes('Work orders'))
      myJobs().forEach((i) =>
        list.push({
          id: 'order' + i,
          type: serviceLabel,
          title: 'Work · ' + b.work[i][0],
          record: 'Work orders/' + i,
        }),
      )
  }
  return list
}
const getChat = (id) => chats().find((c) => c.id === id)
const activeChat = () =>
  page === 'Communities'
    ? getChat(path.join('-'))
    : page === 'Messages'
      ? getChat(path[0])
      : null
const chatRoute = (c) => 'go:Messages/' + c.id
const quietNow = () =>
  viewer().preferences.quiet &&
  (new Date().getHours() >= 21 || new Date().getHours() < 7)
const visibleMessage = (m) =>
  !m.hidden &&
  (m.by === scene ||
    !['Failed', 'Offline', 'Sending', 'Sent'].includes(m.status))
function itemsOf(c) {
  if (!c.record) return c.items.filter(visibleMessage)
  return (b.chats[c.id] || [])
    .map(([name, text, extra], i) => ({
      ...extra,
      name,
      text,
      by: extra?.by || (name === nameOf() ? scene : 'other'),
      id: i + 1,
      time: extra?.time || 'Today',
    }))
    .filter(visibleMessage)
}
const isUnread = (c) => {
  const seen = viewer().read[c.id]
  return (
    (!seen && c.unread) ||
    (!!(c.g || c.record) &&
      itemsOf(c).some((m) => m.by !== scene && m.deliveredAt > (seen || 0)))
  )
}
const isMuted = (c) =>
  viewer().muted[c.id] || (c.g && viewer().groupMute[c.g.id])
const unreadCount = () =>
  socialEligible()
    ? chats().filter(
        (c) => isUnread(c) && !viewer().archived[c.id] && !isMuted(c),
      ).length
    : 0
const chatArt = (c) =>
  c.g
    ? scenePhoto(c.g.pic, 'roundPhoto')
    : c.type === serviceLabel
      ? '<span class="symbol">' +
        icon(c.record ? 'Clipboard' : 'CustomerSupport', 22) +
        '</span>'
      : avatar(c.pic, 44)
const chatSub = (c) =>
  c.g
    ? audiences[c.g.type]
    : c.type === serviceLabel
      ? 'Service conversation'
      : c.request
        ? 'Message request'
        : viewer().preferences.presence
          ? 'Available · sample'
          : 'Approved connection'
const filterList = [
  'All',
  'Personal',
  'Groups',
  'Service',
  'Requests',
  'Unread',
  'Archived',
]
function chatRows() {
  const v = viewer(),
    rows = chats()
      .filter(
        (c) =>
          match(c.title, inboxQuery) &&
          (v.inbox === 'Archived'
            ? v.archived[c.id]
            : !v.archived[c.id] &&
              (v.inbox === 'All' ||
                c.type === v.inbox ||
                (v.inbox === 'Unread' && isUnread(c)))),
      )
      .sort(
        (x, y) =>
          Number(!!v.pinned[y.id]) - Number(!!v.pinned[x.id]) ||
          (+v.read[y.id] || 0) - (+v.read[x.id] || 0),
      )
  return (
    rows
      .map((c) => {
        const recent = itemsOf(c).at(-1),
          draft = v.drafts[c.id]?.text
        const preview = draft
          ? 'Draft · ' + draft
          : c.request
            ? 'Review request'
            : ['Failed', 'Offline', 'Sending'].includes(recent?.status)
              ? recent.status + (recent.status === 'Sending' ? '…' : ' · retry')
              : recent?.text || recent?.media || chatSub(c)
        return btn(
          chatArt(c) +
            `<span class="chatName"><b>${esc(c.title)}</b><small>${esc(preview)}</small></span><span class="chatMeta">${v.pinned[c.id] ? icon('Pin', 14) : isMuted(c) ? icon('NotificationOff01', 14) : esc(recent?.time)}${isUnread(c) ? '<b aria-label="Unread">1</b>' : ''}</span>`,
          chatRoute(c),
          'chatLink ' + (path[0] === c.id ? 'chosen' : ''),
        )
      })
      .join('') || empty('No conversations in this view.')
  )
}
function inbox() {
  const v = viewer(),
    c = activeChat()
  const tools = flex(
    ib('Settings01', 'go:Messaging privacy', 'Messaging privacy'),
    btn(icon('ChatAdd01', 20), 'newChat', 'ib primary', 'New message'),
  )
  const list = `<section class="chatList"><label class="chatSearch">${icon('search', 17)}<input value="${esc(inboxQuery)}" placeholder="Search conversations" aria-label="Search conversations" id="inboxSearch" oninput="inboxQuery=this.value;document.getElementById('chatRows').innerHTML=chatRows()"></label>${flex(...filterList.slice(0, 3).map((t) => btn(t, 'inboxTab:' + t, 'chip ' + (v.inbox === t ? 'chosen' : ''))), btn(icon('filter', 16) + (filterList.indexOf(v.inbox) > 2 ? ' ' + v.inbox : ''), 'inboxFilters', 'chip', 'More inbox filters'))}<div id="chatRows">${chatRows()}</div></section>`
  return head('Messages', '', tools) + `<div class="mailbox ${c ? 'reading' : ''}">${list}${c ? conversation(c) : '<div class="chooseChat">' + art(6) + '<h2>Your conversations</h2>' + info('Choose a chat or start a conversation with an approved connection.') + primary('New message', 'newChat') + inboxLimits() + '</div>'}</div>`
}
const inboxLimits = () =>
  '<small class="limits">Fictional messages · local simulation · no encryption</small>'
function groupChat(g, k) {
  const c = getChat(g.id + '-' + k)
  if (!c) return empty('Membership unavailable.')
  return '<div class="soloChat">' + conversation(c) + '</div>'
}
const messageBy = (id) => {
  const c = activeChat()
  return c && itemsOf(c).find((m) => m.id === +id)
}
function mediaIcon(t) {
  return (
    {
      Photo: 'Image01',
      Video: 'Video01',
      Document: 'File01',
      'Voice note': 'Mic01',
    }[t] || 'Alert01'
  )
}
function bubble(c, m) {
  const mine = m.by === scene,
    v = viewer(),
    quoted = itemsOf(c).find((x) => x.id === m.reply)
  const media = m.media
    ? btn(
        (m.media === 'Photo' && v.preferences.media !== 'Hide previews'
          ? scenePhoto(c.g?.pic ?? 0, 'msgPhoto')
          : icon(mediaIcon(m.media), 22)) +
          '<span>' +
          esc(m.media) +
          '</span>',
        'media:' + m.id,
        'mediaCard',
      )
    : ''
  return `<li class="bubbleRow ${mine ? 'mine' : ''}"><div class="bubble">${!mine && (c.g || c.record) ? '<b class="speaker">' + esc(m.name) + '</b>' : ''}${quoted ? '<blockquote>' + esc(quoted.text || quoted.media) + '</blockquote>' : ''}${media}<div class="msgText">${esc(m.text)}</div>
 <div class="msgMeta">${v.starred.includes(c.id + '-' + m.id) ? icon('Star', 13) : ''}${m.edited ? 'Edited · ' : ''}${esc(m.time)} ${mine ? '<span data-state="' + m.id + '">' + esc(m.status || 'Sent') + '</span>' : ''}${m.status === 'Failed' || m.status === 'Offline' ? btn('Retry', 'retry:' + m.id, 'retry') : ''}</div>
 ${m.reaction ? btn(icon('Favourite', 14) + ' ' + esc(m.reaction), 'react:' + m.id, 'reaction') : ''}</div>${ib('MoreHorizontal', 'msg:' + m.id, 'Message options ' + m.id)}</li>`
}
function timeline(c) {
  const list = itemsOf(c).filter((m) =>
    match((m.text || '') + ' ' + (m.media || ''), chatQuery),
  )
  return (
    '<li class="day">Today · 12 December</li>' +
    (list.length
      ? list
          .map(
            (m, i) =>
              (i === list.length - 1 &&
              viewer().unreadBoundary === c.id &&
              m.by !== scene &&
              !chatQuery
                ? '<li class="day">New messages</li>'
                : '') + bubble(c, m),
          )
          .join('')
      : '<li class="day">' +
        (chatQuery ? 'No matching messages' : 'Start the conversation') +
        '</li>')
  )
}
function draftFor(c) {
  return (viewer().drafts[c.id] ??= { text: '' })
}
function composer(c) {
  const d = draftFor(c),
    v = viewer()
  if (c.request)
    return (
      '<div class="requestBox">' +
      info('Verified workshop introduction · replies require your approval.') +
      flex(
        primary('Accept', 'requestDecision:accept'),
        btn('Decline', 'requestDecision:decline'),
        btn('Block', 'blockContact'),
        btn('Report', 'reportMessage:1'),
      ) +
      '</div>'
    )
  if (c.g && !allowedIn(c.g, 'posting'))
    return info('Conversation restricted · viewing only.')
  const reply = messageBy(d.reply)
  const tool = d.edit
    ? 'Editing message'
    : reply
      ? 'Reply · ' + esc(reply.text || reply.media)
      : d.media
        ? 'Sample · ' + esc(d.media)
        : ''
  return `<div class="composeWrap">${tool ? '<div class="composeContext">' + tool + ib('close', 'cancelTool', 'Clear context') + '</div>' : ''}
 <form data-form="sendChat" class="composer">${ib('plus', 'attach', 'Attach a sample')}<input aria-label="Type a message" maxlength="700" name="body" placeholder="${v.offline ? 'Offline · save to retry' : 'Type a message…'}" value="${esc(d.text)}" oninput="draftFor(activeChat()).text=this.value">${ib('Smile', 'emoji', 'Choose emoji')}<button class="ib primary" aria-label="Send message">${icon('Sent', 20)}</button><span class="error" role="alert"></span></form>${inboxLimits()}</div>`
}
function conversation(c) {
  const pins = itemsOf(c).filter(
    (m) => m.pinned || viewer().notes.includes(c.id + '-' + m.id),
  )
  return `<section class="conversation" aria-label="Conversation"><div class="chatTop">${btn(icon('ArrowLeft01'), page === 'Messages' ? 'go:Messages' : gLink(c.g), 'ib chatBack', 'Back to list')}${btn(chatArt(c) + '<span class="chatName"><b>' + esc(c.title) + '</b><small>' + chatSub(c) + '</small></span>', 'chatDetails', 'chatContact')}${ib('search', 'chatSearch', 'Search in conversation')}${ib('MoreVertical', 'chatOptions', 'Conversation options')}</div>
 ${viewer().offline ? btn('Offline · reconnect', 'network', 'offline') : viewer().fail ? btn('Next send will fail · cancel', 'network', 'offline') : ''}
 ${pins.length ? btn(icon('Pin', 15) + '<span>' + esc(pins.at(-1).text || pins.at(-1).media) + '</span>', 'pinnedMsgs', 'pinBar') : ''}
 ${chatQuery ? btn('Search · ' + esc(chatQuery) + icon('close', 15), 'clearChatSearch', 'chip') : ''}
 <ol class="timeline" tabindex="0" aria-label="Messages" aria-live="polite" aria-relevant="additions text">${timeline(c)}</ol>${composer(c)}</section>`
}
function chatDetails() {
  const c = activeChat(),
    v = viewer(),
    files = itemsOf(c).filter((m) => m.media)
  pop(
    c.title,
    chatArt(c) +
      info(chatSub(c)) +
      (c.g
        ? row('Open community', c.g.title, gLink(c.g), 'UserGroup') +
          row('Rules & guidelines', '', gLink(c.g, 'rules'), 'BookOpen01')
        : c.record
          ? row('Open record', '', c.link || 'go:' + c.record, 'Clipboard')
          : c.type === 'Personal'
            ? row(
                'Social profile',
                'Approved connection',
                'contact:' + c.id,
                'UserCircle',
              )
            : '') +
      row('Starred messages', 'This conversation', 'starred', 'Star') +
      '<h3>Shared media & files</h3>' +
      (files
        .map((m) => row(m.media, m.time, 'media:' + m.id, mediaIcon(m.media)))
        .join('') || info('No shared samples.')) +
      info('Calling is a future concept. No microphone or camera access.') +
      btn('Messaging privacy', 'go:Messaging privacy'),
    true,
  )
}
function conversationOptions() {
  const c = activeChat(),
    v = viewer()
  pop(
    'Conversation options',
    row(
      'Conversation details',
      'Media, files and starred messages',
      'chatDetails',
      'InformationCircle',
    ) +
      [
        ['pinned', 'Pin', 'Unpin', 'Pin'],
        ['archived', 'Archive', 'Unarchive', 'Archive'],
        ['muted', 'Mute', 'Unmute', 'NotificationOff01'],
      ]
        .map(([key, t, u, i]) =>
          row(v[key][c.id] ? u : t, '', 'chatToggle:' + key, i),
        )
        .join('') +
      (c.g
        ? row('Community channels', c.g.title, 'channels:' + c.g.id, 'Layers01')
        : '') +
      (['Personal', 'Requests'].includes(c.type)
        ? row(
            'Block contact',
            'Personal conversations only',
            'blockContact',
            'UserBlock01',
          )
        : '') +
      row(
        'Delivery simulation',
        v.offline ? 'Offline' : 'Connected in demo',
        'deliveryDemo',
        'Refresh',
      ) +
      row('Messaging privacy', '', 'go:Messaging privacy', 'Settings01'),
  )
}
function chatRefresh(focus = false, bottom = false) {
  const y = $('.timeline')?.scrollTop || 0
  modal.close()
  draw()
  const t = $('.timeline')
  if (t) t.scrollTop = bottom ? t.scrollHeight : y
  if (focus) $('.composer input')?.focus({ preventScroll: true })
}
function delivery(c, m) {
  const v = viewer(),
    key = scopeKey()
  if (v.offline) {
    m.status = 'Offline'
    return
  }
  if (v.fail) {
    m.status = 'Failed'
    v.fail = false
    return
  }
  const attempt = (m.attempt = (m.attempt || 0) + 1)
  m.status = 'Sending'
  const stage = (status, ms) =>
    setTimeout(() => {
      if (
        m.attempt !== attempt ||
        !['Sending', 'Sent', 'Delivered'].includes(m.status)
      )
        return
      if (
        scopeKey() !== key ||
        v.offline ||
        !getChat(c.id) ||
        (c.g && !allowedIn(c.g, 'posting'))
      ) {
        if (['Sent', 'Sending'].includes(m.status)) m.status = 'Failed'
        if (scopeKey() !== key) return
      } else {
        m.status = status
        if (status === 'Delivered') m.deliveredAt = Date.now()
      }
      if ($('#chatRows') && !$('#chatRows').contains(document.activeElement))
        $('#chatRows').innerHTML = chatRows()
      if (activeChat()?.id === c.id) {
        const t = $('.timeline')
        if (t) {
          const near = t.scrollHeight - t.scrollTop - t.clientHeight < 65
          const meta = t.querySelector('[data-state="' + m.id + '"]')
          if (meta) meta.textContent = m.status
          if (m.status === 'Failed') t.innerHTML = timeline(activeChat())
          if (near) t.scrollTop = t.scrollHeight
        }
      }
    }, ms)
  stage('Sent', 450)
  stage('Delivered', 1050)
  if (v.preferences.reads && c.type === 'Personal') stage('Read', 1750)
}
function messageMenu(i) {
  const c = activeChat(),
    m = messageBy(i),
    v = viewer()
  if (!m) return
  const own = m.by === scene,
    key = c.id + '-' + i
  const choices = [
    ...(!c.request
      ? [
          ['Reply', 'reply', 'Reply'],
          ['React', 'react', 'Favourite'],
        ]
      : []),
    ...(m.text ? [['Copy text', 'copy', 'Copy01']] : []),
    [v.starred.includes(key) ? 'Unstar' : 'Star', 'star', 'Star'],
    [v.notes.includes(key) ? 'Unpin for me' : 'Pin for me', 'msgPin', 'Pin'],
    ...(own && !c.record
      ? [
          ['Edit', 'edit', 'PencilEdit01'],
          ['Delete from demo', 'deleteMsg', 'Delete02'],
        ]
      : []),
    ...(!own ? [['Report message', 'reportMessage', 'Flag01']] : []),
  ]
  pop(
    'Message options',
    info(esc(m.text || m.media)) +
      choices.map(([t, a, i2]) => row(t, '', a + ':' + i, i2)).join(''),
  )
}
function contactCard(id) {
  const p = freeContacts().find((x) => x[0] === id)
  if (!p) return
  const g = groupBy(p[5])
  pop(
    p[1],
    avatar(p[2], 80) +
      info('@' + p[4].toLowerCase() + ' · ' + p[3]) +
      badge(connected(id) ? 'Approved connection' : 'Request pending') +
      (inGroup(g)
        ? row('Shared community', g.title, gLink(g), 'UserGroup')
        : '') +
      flex(
        primary('Open chat', 'startChat:' + id),
        btn('Block', 'blockContact:' + id),
      ),
  )
}
function messagingSettings() {
  const v = viewer(),
    o = v.preferences
  return (
    head(
      'Messaging privacy',
      'Prototype settings · eligibility, age and consent policies remain open.',
      btn('Open inbox', 'go:Messages'),
    ) +
    split(
      box(
        'Who can reach you?',
        form(
          'messagePrefs',
          select(
            'Message requests',
            'requests',
            young()
              ? ['Off for protected profiles']
              : ['Eligible connections', 'Nobody'],
            o.requests,
          ) +
            select(
              'Group invitations',
              'invites',
              young()
                ? ['Off for protected profiles']
                : ['Ask first', 'Approved connections', 'Nobody'],
              o.invites,
            ) +
            select(
              'Shared media',
              'media',
              ['Preview on tap', 'Hide previews'],
              o.media,
            ) +
            check(
              'Share availability with approved contacts',
              'presence',
              o.presence,
              young() ? 'disabled' : '',
            ) +
            check(
              'Read receipts in personal chats',
              'reads',
              o.reads,
              young() ? 'disabled' : '',
            ) +
            check('Optional notification previews', 'previews', o.previews) +
            check('Quiet hours · 21:00 – 07:00', 'quiet', o.quiet) +
            info(
              young()
                ? 'Protected sample · no discovery, unsolicited contact or location sharing.'
                : 'Only eligible demo contacts can start a conversation. Blocking does not cancel required duty communication.',
            ),
        ),
      ),
      '<div class="stack">' +
        box(
          'Connections & safety',
          row(
            'Approved connections',
            approvedPeople().length + ' contacts',
            'connections',
            'UserCheck01',
          ) +
            row(
              'Blocked accounts',
              v.blocked.length + ' blocked',
              'blocked',
              'UserBlock01',
            ) +
            row('Muted conversations', '', 'mutedChats', 'NotificationOff01') +
            row('Archived conversations', '', 'archiveList', 'Archive') +
            row(
              'Safety reports',
              v.submitted.length + ' submitted',
              'personalReports',
              'Flag01',
            ),
        ) +
        box(
          'Delivery simulation',
          info(
            'Use fictional messages only. This demo has no encryption or real delivery.',
          ) + btn('Test message states', 'deliveryDemo'),
        ) +
        '</div>',
    )
  )
}
const contactList = (q) =>
  approvedPeople()
    .filter((c) => match(c[1], q))
    .map(([id, title, i]) =>
      btn(
        avatar(i) +
          '<span class="grow">' +
          title +
          '<small>Approved connection</small></span>' +
          icon('chat'),
        'startChat:' + id,
        'row',
      ),
    )
    .join('') ||
  empty(
    young()
      ? 'Discovery is disabled for this protected profile.'
      : 'No eligible contacts found.',
  )
function toggleEntry(arr, key) {
  return arr.includes(key) ? arr.filter((x) => x !== key) : [...arr, key]
}
Object.assign(actions, {
  inboxTab: (t) => {
    viewer().inbox = t
    inboxQuery = ''
    update()
  },
  inboxFilters: () =>
    pop(
      'Inbox filters',
      filterList
        .map((t) =>
          row(
            t,
            t === 'Service' ? 'Property, complaints & work orders' : '',
            'inboxTab:' + t,
            t === 'Archived'
              ? 'Archive'
              : t === 'Unread'
                ? 'Mail01'
                : 'BubbleChat',
            viewer().inbox === t ? icon('check') : '',
          ),
        )
        .join(''),
    ),
  newChat: () => {
    pop(
      'New message',
      field(
        'Approved contacts',
        'contact',
        '',
        'search',
        'id="peopleSearch" placeholder="Search names"',
      ) +
        '<div id="people">' +
        contactList('') +
        '</div>' +
        info('Only fictional contacts with a separate connection are shown.'),
    )
    $('#peopleSearch').focus()
    $('#peopleSearch').oninput = (e) =>
      ($('#people').innerHTML = contactList(e.target.value))
  },
  startChat: (id) => {
    if (!approvedPeople().some((x) => x[0] === id)) return
    threadSeed(id, sampleMessages[id])
    viewer().inbox = 'All'
    go('Messages/' + id)
  },
  chatDetails,
  chatOptions: conversationOptions,
  contact: contactCard,
  chatToggle: (k) => {
    const c = activeChat(),
      v = viewer()
    v[k][c.id] = !v[k][c.id]
    if (k === 'archived') {
      v.inbox = 'All'
      go('Messages')
    } else chatRefresh()
  },
  chatSearch: () =>
    pop(
      'Search conversation',
      form(
        'searchChat',
        field('Text or media type', 'text', chatQuery, 'search'),
        'Find messages',
      ),
    ),
  clearChatSearch: () => {
    chatQuery = ''
    chatRefresh()
  },
  deliveryDemo: () =>
    pop(
      'Delivery simulation',
      info(
        'Local demo only. Test a failure, switch offline or review restricted states. No data is transmitted.',
      ) +
        flex(
          btn(viewer().offline ? 'Reconnect' : 'Go offline', 'network'),
          btn('Fail next send', 'failNext'),
        ) +
        row(
          'Conversation restricted',
          'Preview only',
          'detail:Conversation restricted:You can read this channel but cannot post.',
          'Shield01',
        ) +
        row(
          'Membership expired',
          'Preview only',
          'detail:Membership expired:Channel history and media are unavailable pending fresh eligibility.',
          'TimeQuarterPass',
        ) +
        row(
          'Access revoked',
          'Preview only',
          'detail:Access revoked:New updates stop and queued replies cannot be sent.',
          'UserBlock01',
        ),
    ),
  network: () => {
    let v = viewer()
    v.offline = !v.offline
    v.fail = false
    update(
      v.offline
        ? 'Offline simulation enabled'
        : 'Reconnected · retry pending messages',
    )
  },
  failNext: () => {
    viewer().offline = false
    viewer().fail = true
    update('Next send will fail')
  },
  msg: messageMenu,
  reply: (i) => {
    const d = draftFor(activeChat())
    d.reply = +i
    delete d.edit
    chatRefresh(true)
  },
  edit: (i) => {
    const m = messageBy(i)
    if (m.by !== scene) return
    viewer().drafts[activeChat().id] = {
      text: m.text,
      media: m.media,
      edit: +i,
    }
    chatRefresh(true)
  },
  deleteMsg: (i) =>
    ask(
      'Delete sample message?',
      'This removes the item from this simulation only. Secure deletion and remote recall are unavailable.',
      'confirmDelete:' + i,
      'Delete',
    ),
  confirmDelete: (i) => {
    const c = activeChat(),
      m = messageBy(i)
    if (m?.by !== scene || c.record) return
    m.hidden = true
    chatRefresh()
  },
  copy: async (i) => {
    const t = messageBy(i).text
    try {
      await navigator.clipboard.writeText(t)
      modal.close()
      toast('Text copied')
    } catch {
      pop(
        'Copy text',
        info('Select the sample text to copy it.') +
          field('Message', 'copy', t, 'text', 'readonly'),
      )
      $('dialog input').select()
    }
  },
  react: (i) =>
    pop(
      'React',
      flex(
        ...['Thanks', 'Agree', 'Love', 'Helpful', 'Remove'].map((x) =>
          btn(x, 'reaction:' + i + ':' + x),
        ),
      ),
    ),
  reaction: (i, x) => {
    let c = activeChat()
    if (c.record) {
      const a = b.chats[c.id][i - 1]
      ;(a[2] ??= {}).reaction = x === 'Remove' ? '' : x
    } else messageBy(i).reaction = x === 'Remove' ? '' : x
    chatRefresh()
  },
  star: (i) => {
    const v = viewer()
    v.starred = toggleEntry(v.starred, activeChat().id + '-' + i)
    chatRefresh()
  },
  msgPin: (i) => {
    const v = viewer()
    v.notes = toggleEntry(v.notes, activeChat().id + '-' + i)
    chatRefresh()
  },
  pinnedMsgs: () => {
    const c = activeChat()
    pop(
      'Pinned messages',
      itemsOf(c)
        .filter((m) => m.pinned || viewer().notes.includes(c.id + '-' + m.id))
        .map((m) => row(m.text || m.media, m.time, 'msg:' + m.id, 'Pin'))
        .join(''),
    )
  },
  starred: () => {
    const c = activeChat()
    pop(
      'Starred messages',
      itemsOf(c)
        .filter((m) => viewer().starred.includes(c.id + '-' + m.id))
        .map((m) => row(m.text || m.media, m.time, 'msg:' + m.id, 'Star'))
        .join('') || empty('No starred messages.'),
    )
  },
  media: (i) => {
    const m = messageBy(i)
    if (!m) return
    pop(
      m.media,
      m.media === 'Photo'
        ? scenePhoto(activeChat().g?.pic ?? 0, 'previewPhoto')
        : info(
            {
              Document:
                'Sample agenda · Introductions, activity planning and questions.',
              Video: 'Courtyard tour · visual placeholder, no video playback.',
              'Voice note':
                'Sample transcript · “See you on Sunday!” No audio was recorded.',
            }[m.media] ||
              'Attachment unavailable. Request a new copy from the sender.',
          ),
    )
  },
  attach: () =>
    pop(
      'Add to message',
      info('Fictional samples only. No file or device access.') +
        mediaChoices
          .map((x, i) => row(x, '', 'attachMedia:' + i, mediaIcon(x)))
          .join('') +
        (activeChat().g
          ? row(
              'Mention group host',
              activeChat().g.leader,
              'mention',
              'UserCircle',
            )
          : ''),
    ),
  attachMedia: (i) => {
    draftFor(activeChat()).media = mediaChoices[i]
    chatRefresh(true)
  },
  mention: () => {
    const c = activeChat()
    draftFor(c).text += '@' + c.g.leader + ' '
    chatRefresh(true)
  },
  emoji: () =>
    pop(
      'Insert emoji',
      flex(
        ...[
          '😊 Smile',
          '👍 Thumbs up',
          '🌱 Seedling',
          '👏 Applause',
          '❤️ Heart',
          '✨ Sparkles',
        ].map((s, i) => btn(s, 'addEmoji:' + i)),
      ),
    ),
  addEmoji: (i) => {
    draftFor(activeChat()).text += ['😊', '👍', '🌱', '👏', '❤️', '✨'][i]
    chatRefresh(true)
  },
  cancelTool: () => {
    let c = activeChat(),
      d = draftFor(c)
    viewer().drafts[c.id] = { text: d.edit ? '' : d.text }
    chatRefresh(true)
  },
  retry: (i) => {
    const c = activeChat(),
      m = messageBy(i)
    if (!m || m.by !== scene || !['Failed', 'Offline'].includes(m.status))
      return
    if (viewer().offline) return toast('Reconnect before retrying')
    if (c.g && !allowedIn(c.g, 'posting')) return toast('Posting restricted')
    if (c.record) delivery(c, b.chats[c.id][i - 1][2])
    else delivery(c, m)
    chatRefresh(false, true)
  },
  requestDecision: (k) => {
    const c = activeChat()
    if (!c.request || young()) return
    if (k === 'accept') {
      viewer().connections.push(c.id)
      viewer().inbox = 'All'
      update('Request accepted')
    } else {
      viewer().hidden.push(c.id)
      go('Messages')
    }
  },
  reportMessage: (i) => {
    const c = activeChat(),
      m = messageBy(i)
    if (!m) return
    reportDialog(c.g, 'message', c.key + '/' + i, m.text || m.media, m.by)
  },
  blockContact: (id) => {
    id = id || activeChat().id
    if (freeContacts().some((x) => x[0] === id))
      ask(
        'Block this account?',
        'This removes personal contact and hides previews and presence. Work channels stay separate.',
        'blockNow:' + id,
        'Block',
      )
  },
  blockNow: (id) => {
    const v = viewer()
    v.blocked.push(id)
    delete v.drafts[id]
    delete v.threads[id]
    v.inbox = 'All'
    go('Messages')
    toast('Contact blocked')
  },
  connections: () =>
    pop(
      'Approved connections',
      approvedPeople()
        .map(([id, name]) => row(name, '', 'contact:' + id, 'UserCircle'))
        .join('') || empty(),
    ),
  blocked: () =>
    pop(
      'Blocked accounts',
      contacts
        .filter(([id]) => viewer().blocked.includes(id))
        .map(([id, name]) =>
          row(name, 'Unblock account', 'unblock:' + id, 'UserBlock01'),
        )
        .join('') || empty(),
    ),
  unblock: (id) => {
    viewer().blocked = viewer().blocked.filter((k) => k !== id)
    update('Block removed')
  },
  mutedChats: () =>
    pop(
      'Muted conversations',
      chats()
        .filter(isMuted)
        .map((c) =>
          row(c.title, 'Unmute', 'unmute:' + c.id, 'NotificationOff01'),
        )
        .join('') || empty(),
    ),
  unmute: (id) => {
    const c = getChat(id)
    if (!c) return
    viewer().muted[id] = false
    if (c.g) viewer().groupMute[c.g.id] = false
    update('Unmuted')
  },
  archiveList: () => {
    viewer().inbox = 'Archived'
    go('Messages')
  },
  personalReports: () =>
    pop(
      'Your safety reports',
      viewer()
        .submitted.map((r) =>
          details([
            ['Reason', r.category],
            ['Submitted evidence', r.text],
            ['Status', r.state],
          ]),
        )
        .join('') || empty('No reports submitted.'),
    ),
})
Object.assign(forms, {
  messagePrefs: (v) => {
    viewer().preferences = {
      ...viewer().preferences,
      ...v,
      previews: !!v.previews,
      presence: !young() && !!v.presence,
      reads: !young() && !!v.reads,
      quiet: !!v.quiet,
    }
    update('Preferences saved')
  },
  searchChat: (v) => {
    chatQuery = v.text
    chatRefresh()
  },
  sendChat: (v) => {
    const c = activeChat()
    if (!c || c.request || (c.g && !allowedIn(c.g, 'posting')))
      return 'Conversation unavailable.'
    const d = draftFor(c),
      text = v.body.trim()
    if (!text && !d.media) return 'Write a message or choose a sample.'
    if (d.edit) {
      const m = messageBy(d.edit)
      if (!m || m.by !== scene) return 'This message cannot be edited.'
      Object.assign(m, { text, media: d.media, edited: true })
    } else {
      const m = {
        text,
        name: groupActor(),
        time: new Date().toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        by: scene,
        id: c.record ? (b.chats[c.id] || []).length + 1 : c.items.length + 1,
        reply: d.reply,
        media: d.media,
      }
      if (c.record) (b.chats[c.id] ??= []).push([nameOf(), text, m])
      else c.items.push(m)
      delivery(c, m)
    }
    delete viewer().drafts[c.id]
    chatQuery = ''
    chatRefresh(true, true)
  },
})
