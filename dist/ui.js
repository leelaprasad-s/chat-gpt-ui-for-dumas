Object.assign(icons, {
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up: '<path d="M5 19 19 5M6 5h13v13"/>',
  back: '<path d="M20 12H4m7 7-7-7 7-7"/>',
  filter:
    '<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0"/>',
  action:
    '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m7 12 4 4 6-8"/>',
  swap: '<path d="m8 8 4-4 4 4M8 16l4 4 4-4"/>',
})
const $ = (s) => document.querySelector(s),
  root = $('#root'),
  modal = $('dialog')
const esc = (x) =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const icon = (id, size = 19) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id] || icons.grid}</svg>`
const art = (i) => `<img class="art" alt="" src="assets/role${i}.webp">`
const btn = (txt, cmd, cls = 'btn', tip = '') =>
  `<button type="button" class="${cls}" data-do="${esc(cmd)}" ${tip ? 'aria-label="' + esc(tip) + '" title="' + esc(tip) + '"' : ''}>${txt}</button>`
const ib = (i, c, t) => btn(icon(i), c, 'ib', t)
const primary = (t, c) => btn(t, c, 'btn primary')
const logo = () =>
  `<a href="#home" class="logo" aria-label="DOMUS home"><img alt="DOMUS" src="assets/domus-logo-${dark() ? 'dark' : 'light'}.svg"></a>`
const flex = (...items) => '<div class="flex">' + items.join('') + '</div>'
const box = (title, body, act = '') =>
  `<section class="card">${title ? `<div class="between"><h2>${title}</h2>${act}</div>` : ''}${body}</section>`
const split = (...els) => '<div class="split">' + els.join('') + '</div>'
const grid = (...els) => '<div class="grid">' + els.join('') + '</div>'
const info = (t) => `<p class="info">${t}</p>`
const empty = (t = 'No records here yet.') =>
  `<div class="empty">${icon('leaf', 28)}<p>${t}</p></div>`
const badge = (t) =>
  `<span class="badge ${/pending|review|requested|outstanding|issued|open|assigned/i.test(t) ? 'warn' : /denied|expired|revoked|blocked|rejected/i.test(t) ? 'bad' : /accepted|valid|active|verified|approved|complete|available|paid|inside/i.test(t) ? 'good' : ''}">${esc(t)}</span>`
const row = (t, d, c, i = 'grid', right = '') =>
  btn(
    `<span class="symbol">${icon(i)}</span><span class="grow"><b>${esc(t)}</b><small>${esc(d)}</small></span>${right}${icon('chevron', 15)}`,
    c,
    'row',
  )
const details = (items) =>
  '<dl>' +
  items
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
    .join('') +
  '</dl>'
const tabs = (list, sel, cmd) =>
  `<div class="tabs">${list.map((x) => btn(esc(x), cmd + ':' + x, x === sel ? 'on' : '')).join('')}</div>`
const label = (l, v) => `<label class="field">${l}${v}</label>`
const field = (l, n, v = '', type = 'text', extra = 'required') =>
  label(
    l,
    `<input name="${n}" type="${type}" value="${esc(v)}" maxlength="90" ${extra}>`,
  )
const select = (l, n, options, val, extra = '') =>
  label(
    l,
    `<select name="${n}" ${extra}>${options.map((x) => `<option ${x === val ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`,
  )
const check = (l, n, on = false, extra = '') =>
  `<label class="check"><input type="checkbox" name="${n}" ${on ? 'checked' : ''} ${extra}> ${l}</label>`
const form = (id, body, submit = 'Save changes') =>
  `<form data-form="${id}" autocomplete="off">${body}<p role="alert" class="error"></p><button class="btn primary">${submit}${icon('arrow', 16)}</button></form>`
const tile = (t, d, i, c) =>
  btn(
    `<span class="symbol">${icon(i, 23)}</span><span class="grow"><b>${esc(t)}</b><small>${esc(d)}</small></span>${icon('up', 17)}`,
    c || 'go:' + t,
    'tile',
  )
const head = (t, sub = '', act = '') =>
  page
    ? workspaceHeading(t, sub, act)
    : `<div class="heading"><div><h1>${esc(t)}</h1>${sub ? '<p>' + esc(sub) + '</p>' : ''}</div>${act}</div>`
function pop(title, body, drawer = false) {
  modal.className = drawer ? 'drawer' : ''
  modal.innerHTML = `<div class="between"><h2 id="modalTitle">${esc(title)}</h2>${ib('close', 'close', 'Close')}</div>${body}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function ask(title, body, cmd, yes = 'Confirm') {
  pop(
    title,
    '<p>' + body + '</p>' + flex(btn('Cancel', 'close'), primary(yes, cmd)),
  )
}
let toastId
function toast(t) {
  clearTimeout(toastId)
  $('#toast').textContent = t
  toastId = setTimeout(() => ($('#toast').textContent = ''), 3600)
}
const dark = () =>
  theme === 'Dark' ||
  (theme === 'System' && matchMedia('(prefers-color-scheme: dark)').matches)
const match = (s, q) => s.toLowerCase().includes(q.toLowerCase())
const route = (key) =>
  '#app/' + key.split('/').map(encodeURIComponent).join('/')
const go = (k) => nav(route(k))
function nav(hash) {
  if (location.hash !== hash) {
    if (page && history.state?.scope === scopeKey())
      history.replaceState(
        {
          ...history.state,
          filter,
          query,
          offset,
          sortAsc,
          tabName,
          inboxQuery,
          feedFilter,
          marketFilter,
          marketCat,
          scroll: scrollY,
        },
        '',
      )
    history.pushState(
      {
        scope: scopeKey(),
        previous: page && history.state?.scope === scopeKey(),
      },
      '',
      hash,
    )
  }
  render()
}
function update(t) {
  modal.close()
  draw()
  if (t) toast(t)
}
function log(t) {
  b.log.unshift([nameOf(), t])
  update(t)
}
const actions = {
  close: () => modal.close(),
  go,
  ...{
    public: (k) => nav('#' + k),
    enter,
    tab: (x) => {
      tabName = x
      draw()
    },
    theme: (x) => {
      theme = x
      update()
    },
    detail: (t, d) => pop(t, info(esc(d))),
  },
}
const forms = {}
function run(cmd) {
  let [key, ...args] = cmd.split(':')
  if (Object.hasOwn(actions, key)) actions[key](...args)
}
document.addEventListener('click', (e) => {
  if (e.target.closest('a[href="#home"]')) {
    e.preventDefault()
    nav('#home')
    return
  }
  if (e.target.closest('.skip')) {
    e.preventDefault()
    $('#main').focus()
    return
  }
  const c = e.target.closest('[data-do]')
  if (c) run(c.dataset.do)
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left)
    modal.close()
  if (!e.target.closest('.drop'))
    document.querySelectorAll('.drop[open]').forEach((d) => (d.open = false))
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  const f = e.target,
    v = Object.fromEntries(new FormData(f))
  if ([...f.querySelectorAll('input[required]')].some((x) => !x.value.trim())) {
    f.querySelector('.error').textContent = 'Fill in each required field.'
    return
  }
  const [k, ...args] = f.dataset.form.split(':')
  const err = forms[k]?.(v, ...args)
  if (typeof err === 'string') f.querySelector('.error').textContent = err
})
document.addEventListener(
  'toggle',
  (e) => {
    if (e.target.matches('.drop[open]'))
      document.querySelectorAll('.drop[open]').forEach((d) => {
        if (d !== e.target) d.open = false
      })
  },
  true,
)
document.addEventListener('keydown', (e) => {
  if (
    modal.open &&
    e.target.closest('#results') &&
    ['ArrowDown', 'ArrowUp'].includes(e.key)
  ) {
    e.preventDefault()
    ;(e.key === 'ArrowDown'
      ? e.target.nextElementSibling
      : e.target.previousElementSibling || $('#find')
    )?.focus()
  }
  if (e.key === 'Escape')
    document.querySelectorAll('.drop[open]').forEach((d) => (d.open = false))
  if (
    e.key === '/' &&
    !modal.open &&
    page &&
    !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
  ) {
    e.preventDefault()
    actions.search()
  }
})
matchMedia('(prefers-color-scheme: dark)').onchange = () => {
  if (theme === 'System') draw()
}
function fallbackSymbol(t) {
  if (t === 'Profile') return 'user'
  if (t === 'Overview') return 'grid'
  return (
    Object.entries({
      building: /building|occup|propert/i,
      receipt:
        /bill|agreement|document|invoice|statement|report|summary|records/i,
      team: /household|team|staff|workforce|tenant|member|group|person|worker|visitor/i,
      tool: /work|request|complaint|repair|inventory|inspection/i,
      shield: /guard|privacy|permission|safety|emergency|incident|transfer/i,
      calendar: /event|calendar|shift|schedule|history|coverage/i,
      chart: /budget|finance|collection|deposit/i,
      parking: /parking/i,
      megaphone: /announcement|notice/i,
      chat: /chat|messages|post/i,
      home: /home/i,
      facility: /facilit/i,
      action: /approval|attendance|handover/i,
      leaf: /pet|garden/i,
    }).find(([, r]) => r.test(t))?.[0] || 'grid'
  )
}
