const features = [
  [
    'Property management',
    'Track occupancy across buildings, review transfers and appoint your management team.',
    0,
    'Buildings & units',
  ],
  [
    'Residential life',
    'Find your agreement, book the pool or follow up on a repair from My Home.',
    3,
    'My Home',
  ],
  [
    'Workforce',
    'Find an available electrician and see their schedule before assigning work.',
    1,
    'Workforce',
  ],
  [
    'Finances',
    'Compare collections with billed amounts and follow payment evidence through review.',
    0,
    'Collections',
  ],
  [
    'Community',
    'Plan a neighbourhood event and manage membership in an independent group.',
    6,
    'Events',
  ],
  [
    'Security & privacy',
    'Check who can view each version of a document and decide what to share.',
    3,
    'Private documents',
  ],
]
const roleText = [
  'Review your portfolio, collections and management team.',
  'Run building operations and coordinate your workforce.',
  'Plan shifts, route repairs and hand over duties.',
  'Manage bills, documents and everyday services.',
  'Check passes and record arrivals and departures.',
  'See assigned work, send evidence and request materials.',
  'Bring people together and moderate your groups.',
]
const listings = [
  ['Cedar Heights', 'Indiranagar', '2 BHK', 32000],
  ['Lakeview Residences', 'Ulsoor', '3 BHK', 48000],
  ['Cedar Heights', 'Indiranagar', '1 BHK', 22000],
]
let saved = [],
  feat = 0,
  hood = 'All areas'
const drop = (t, items) =>
  `<details class="drop"><summary>${t} ${icon('down', 14)}</summary><div>${items.map(([l, c]) => btn(l, c, '')).join('')}</div></details>`
const roleCards = () =>
  `<div class="rolegrid">${roles.map((r, i) => btn(`<span>${r}</span>${icon('up', 18)}${art(i)}`, 'enter:' + demos[i], 'rolecard r' + i)).join('')}</div>`
const explore = () =>
  `<section id="roles"><div class="between"><h2>Explore by role</h2>${btn('View all scenarios ' + icon('arrow', 17), 'roles', 'plain')}</div>${roleCards()}</section>`
function publicSite(k) {
  const links = [
    ['Product overview', 'public:product'],
    ['Features', 'public:features'],
    ['Interactive tour', 'tour'],
    ['Community hub', 'enter:tenant:Communities'],
    ['Personal messages', 'enter:tenant:Messages'],
    ['Security & privacy', 'feature:5'],
  ]
  const sol = features.slice(0, 5).map(([t], i) => [t, 'feature:' + i])
  const help = [
    ['About DOMUS', 'public:about'],
    ['Help & contact', 'public:help'],
    ['Sign up', 'register'],
    ['Appearance', 'appearance'],
  ]
  const bar = `<header>${logo()}<nav>${drop('Product', links)}${drop('Solutions', sol)}<a href="#listings">To Let</a><a href="#pricing">Pricing</a>${drop('Resources', help)}</nav>${flex(btn('Log in', 'login', 'plain login'), primary('Get started ' + icon('up', 17), 'register'), btn(icon('menu'), 'publicmenu', 'ib mobile', 'Menu'))}</header>`
  const home = `<section class="hero"><div class="copy"><h1>One platform.<br><em>Every home.</em></h1><p>Manage properties, coordinate teams, and connect residents in one shared workspace.</p>${flex(primary('Explore demo ' + icon('arrow'), 'enter:owner'), btn(icon('pin', 18) + ' Find a home', 'public:listings', 'btn outline'))}</div>
 <div class="model"><img src="assets/building.webp" alt="A miniature apartment complex with terraced gardens and a pool">
 ${[
   ['Rent received', 'check', 'finance', 'Bills & payments'],
   ['Visitor at gate', 'shield', 'guard', 'Visitors'],
   ['Pool booked', 'calendar', 'tenant', 'Facilities'],
 ]
   .map(([t, i], j) =>
     btn(`<i>${icon(i, 18)}</i>${t}`, 'spot:' + j, 'spot s' + j),
   )
   .join('')}</div></section>${explore()}`
  const product = () =>
    `<section class="product"><h2>How DOMUS works</h2><div class="features"><div>${features.map(([t], i) => btn(icon(codeFor(t)) + t + icon('chevron', 16), 'feature:' + i, feat === i ? 'on' : '')).join('')}</div><article><div>${art(features[feat][2])}<h2>${features[feat][0]}</h2><p>${features[feat][1]}</p>${primary('Explore ' + features[feat][3] + icon('arrow'), 'enter:' + demos[features[feat][2]] + ':' + features[feat][3])}</div></article></div></section>`
  const pub = {
    home: () => home + product(),
    features: product,
    product: () => product() + explore(),
    roles: explore,
    pricing: () =>
      head(
        'Pricing concepts',
        'Illustrative plans only. Prices and terms have not been set.',
      ) +
      grid(
        ...[
          'Independent property',
          'Residential complex',
          'Multi-property portfolio',
        ].map((t, i) =>
          box(
            t,
            art([3, 1, 0][i]) +
              info(
                [
                  'Household services, visitor records and essential billing.',
                  'Workforce scheduling, facilities and financial reviews.',
                  'Separate property scopes, management teams and governance.',
                ][i],
              ) +
              primary(
                'Try this workspace',
                'enter:' + ['tenant', 'admin', 'owner'][i],
              ),
          ),
        ),
      ),
    listings: () =>
      head(
        'Homes to let',
        'Sample listings in Bengaluru. All prices are fictional.',
        select(
          'Neighbourhood',
          'area',
          ['All areas', 'Indiranagar', 'Ulsoor'],
          hood,
          'onchange="hood=this.value;draw()"',
        ),
      ) +
      grid(
        ...listings
          .map(([t, n, size, r], i) =>
            hood === 'All areas' || hood === n
              ? box(
                  '',
                  `<img class="photo" src="assets/${i === 1 ? 'building' : 'cedar-courtyard'}.webp" alt="Sample property"><h2>${t}</h2><p>${n} · ${size}</p>${flex(btn(money(r) + ' / month ' + icon('arrow'), 'listing:' + i), btn(saved.includes(i) ? 'Saved ✓' : 'Save', 'save:' + i, 'plain'))}`,
                )
              : '',
          )
          .filter(Boolean),
      ),
    about: () =>
      head('About DOMUS') +
      split(
        box(
          'Built around Indian homes',
          info(
            'An owner needs a clear picture of collections. A resident needs to know when a leak will be fixed. DOMUS connects their work while keeping personal records separate.',
          ) + primary('See the product', 'public:product'),
        ),
        box(
          'A design prototype',
          info(
            'All names, homes, transactions and requests in this demo are fictional. Changes last until you reload this page.',
          ) + btn('Explore roles', 'roles'),
        ),
      ),
    help: () =>
      head('Help & contact') +
      split(
        box(
          'Using the demo',
          [
            'How do I change roles?',
            'Where are my documents?',
            'How do I clear demo changes?',
          ]
            .map(
              (t, i) =>
                `<details><summary>${t}</summary><p>${['Open the selector below the DOMUS logo. On mobile, open Menu first.', 'Select Primary Tenant, then open My Home and Private documents.', 'Reload the page to return to the initial sample data.'][i]}</p></details>`,
            )
            .join(''),
        ),
        box(
          'Contact preview',
          form(
            'contact',
            field('Your question · fictional details only', 'msg') +
              select('Topic', 'topic', ['Access', 'Building', 'Billing']),
            'Preview request',
          ),
        ),
      ),
  }
  return `<div class="public">${bar}<main tabindex="-1" id="main" class="${k === 'home' ? '' : 'subpage'}">${(pub[k] || pub.home)()}</main><footer>${logo()}${flex('<a href="#about">About</a>', '<a href="#help">Help & contact</a>', btn('Appearance', 'appearance', 'plain'), '<span>Interactive demo · Fictional data</span>')}</footer></div>`
}
Object.assign(actions, {
  publicmenu: () =>
    pop(
      'Menu',
      [
        ['Product', 'public:product'],
        ['Solutions', 'public:features'],
        ['Explore by role', 'roles'],
        ['Community hub', 'enter:tenant:Communities'],
        ['Personal messages', 'enter:tenant:Messages'],
        ['To Let', 'public:listings'],
        ['Pricing', 'public:pricing'],
        ['About', 'public:about'],
        ['Help', 'public:help'],
        ['Log in', 'login'],
        ['Appearance', 'appearance'],
      ]
        .map(([t, c]) => row(t, '', c, codeFor(t)))
        .join(''),
    ),
  feature: (i) => {
    feat = +i
    if (
      ['home', 'features', 'product'].includes(location.hash.slice(1) || 'home')
    ) {
      draw()
      $('.product').scrollIntoView({ block: 'center' })
    } else nav('#features')
  },
  tour: (i = 0) => {
    i = +i
    let [t, d, r, p] = features[i]
    pop(
      'Product tour · ' + (i + 1) + ' / 6',
      art(r) +
        '<h2>' +
        t +
        '</h2><p>' +
        d +
        '</p>' +
        flex(
          primary('Try it', 'enter:' + demos[r] + ':' + p),
          btn(
            i === 5 ? 'Finish' : 'Next →',
            i === 5 ? 'close' : 'tour:' + (i + 1),
          ),
        ),
    )
  },
  spot: (i) => {
    const [t, d, c] = [
      [
        'Rent received',
        'A November payment has been verified. See how a finance administrator reviews collections.',
        'finance:Collections',
      ],
      [
        'Visitor at gate',
        'A service visitor is waiting for approval. Check the pass at the gate desk.',
        'guard:Visitors',
      ],
      [
        'Pool booked',
        'Explore a resident’s pool reservation and see other available spaces.',
        'tenant:Facilities',
      ],
    ][i]
    pop(t, info(d) + primary('Open demo ' + icon('arrow'), 'enter:' + c))
  },
  listing: (i) => {
    const [t, n, a, r] = listings[i]
    pop(
      t,
      details([
        ['Location', n],
        ['Home', a],
        ['Sample rent', money(r)],
        ['Availability', 'January 2027'],
      ]) +
        form(
          'visit',
          field('Preferred viewing date', 'date', '2027-01-10', 'date'),
          'Preview viewing',
        ),
    )
  },
  save: (i) => {
    i = +i
    saved = saved.includes(i) ? saved.filter((v) => v !== i) : [...saved, i]
    draw()
  },
  appearance: () =>
    pop('Appearance', tabs(['Light', 'Dark', 'System'], theme, 'theme')),
  login: () =>
    pop(
      'Log in to DOMUS',
      info('Demo accounts only. No password needed.') +
        form(
          'login',
          select(
            'Sample account',
            'user',
            Object.values(scenarios).map((x) => x[2] + ' · ' + x[1]),
          ),
          'Open workspace',
        ) +
        btn('Forgot password?', 'recover', 'plain') +
        btn('Create account', 'register', 'plain'),
    ),
  register: () =>
    pop(
      'Get started',
      info('Try DOMUS with a fictional profile. No account will be created.') +
        form(
          'join',
          select('Choose a role', 'role', roles) +
            field('Demo name', 'first', 'Asha') +
            check('Use sample data', 'agree', true, 'required'),
          'Start demo',
        ) +
        btn('Already registered? Log in', 'login', 'plain'),
    ),
  recover: () =>
    pop(
      'Recover access',
      form(
        'recover',
        field(
          'Registered demo email',
          'email',
          'asha@example.invalid',
          'email',
          'required readonly',
        ),
        'Preview recovery',
      ),
    ),
})
Object.assign(forms, {
  login: (v) =>
    enter(
      Object.keys(scenarios)[
        Object.values(scenarios).findIndex((s) => v.user.startsWith(s[2]))
      ],
    ),
  join: (v) => {
    enter(demos[roles.indexOf(v.role)])
    toast('Welcome, ' + v.first + ' · Using a sample identity')
  },
  visit: (v) =>
    pop(
      'Viewing preview',
      info(
        'Visit requested for ' +
          esc(v.date) +
          '. No booking or message was sent.',
      ),
    ),
  contact: (v) =>
    pop(
      'Draft · ' + v.topic,
      info(esc(v.msg)) + '<p>Demo only. Nothing was sent.</p>',
    ),
  recover: () =>
    pop(
      'Recovery preview',
      info(
        'If an account exists, its registered email would receive a short-lived, single-use link. This demo sends no email.',
      ),
    ),
})
