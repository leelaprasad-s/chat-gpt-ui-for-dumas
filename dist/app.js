import { blocks, roles, team, pages, communityReports, ticketStatuses, seed, can, visibleItems } from './data.js';

import { icons } from './icons.js';

const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.28571" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const demoDate = '26 Nov 2026';
const blockName = block => block === 'Shared' ? 'All blocks' : 'Block ' + block + ' · ' + blocks[block].name;
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const storageKey = 'domus-cedar-demo-v1';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let toastTimer;
let returnFocus;
let motionContext = '';
let collapseTimer;

function readDemo() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.data?.units?.length && roles[saved.role]) return saved;
  } catch {
    // An unavailable browser store still allows an interactive session.
  }
  return { role: 'owner', theme: 'light', data: seed() };
}

const state = {
  ...readDemo(),
  page: 'overview',
  filters: {},
  chartPeriod: 'November 2026',
};

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ role: state.role, theme: state.theme, data: state.data, collapsed: state.collapsed }));
  } catch {
    // The current session retains its demo state.
  }
}

function allowsPage(page) {
  return ['overview', 'profile'].includes(page) || roles[state.role].pages.includes(page);
}

function identity(role) {
  return state.data.assignments[role] ?? roles[role].person;
}

function initials(name) {
  return name.split(' ').map(part => part[0]).slice(0, 2).join('');
}

function statusTone(status) {
  if (['Occupied', 'Paid', 'Resolved', 'Available', 'Open facility'].includes(status)) return 'green';
  if (['Under review', 'In progress'].includes(status)) return 'blue';
  if (['Vacant', 'TO LET'].includes(status)) return 'purple';
  if (['High', 'Temporarily closed'].includes(status)) return 'red';
  if (['Maintenance', 'Due'].includes(status)) return 'amber';
  return 'neutral';
}

const badge = (label, tone = statusTone(label)) => '<span class="badge tone-' + tone + '">' + escape(label) + '</span>';
const tileIcon = (name, tone = 'green') => '<span class="tile-icon tone-' + tone + '">' + icon(name) + '</span>';

function button(label, attrs = '', kind = 'secondary', mark = '') {
  return '<button type="button" class="button ' + kind + '" ' + attrs + '>' + (mark ? icon(mark) : '') + escape(label) + '</button>';
}

function select(label, extra, options, value, prefix = '') {
  return '<span class="select-wrap ' + (prefix ? 'role-select' : '') + '">' + (prefix ? icon(prefix) : '') +
    '<select aria-label="' + escape(label) + '" ' + extra + '>' + options.map(([key, name]) =>
      '<option value="' + escape(key) + '"' + (key === value ? ' selected' : '') + '>' + escape(name) + '</option>',
    ).join('') + '</select>' + icon('down') + '</span>';
}

function renderShell() {
  const role = roles[state.role];
  const who = identity(state.role);
  const mainPages = ['overview', 'units', 'parking', 'facilities'];
  const scopedCommunity = state.role === 'community';
  const scopeName = scopedCommunity ? 'Cedar Neighbours' : 'Cedar Heights';
  const options = Object.entries(roles).filter(([key]) => key !== 'community' || scopedCommunity).map(([key, entry]) => [key, entry.name]);
  const navLink = page => `<a class="nav-link" href="#${page}" data-nav="${page}" title="${pages[page].label}"${state.page === page ? ' aria-current="page"' : ''}>
    ${icon(pages[page].icon)}<span>${pages[page].label}</span></a>`;
  const propertyLinks = mainPages.filter(allowsPage).map(navLink).join('');
  const operationsLinks = role.pages.filter(page => !mainPages.includes(page)).map(navLink).join('');
  app.innerHTML = `
    <div class="shell"${state.collapsed ? ' data-collapsed' : ''}${motionContext ? ' data-motion="' + motionContext + '"' : ''}>
      <aside class="sidebar" id="sidebar">
        <div class="brand-row">
          <a class="logo" href="#overview" data-nav="overview" aria-label="DOMUS home" title="DOMUS home">
            <img class="brand-lockup logo-light" src="/domus-logo-light.svg" alt="" width="117" height="28">
            <img class="brand-lockup logo-dark" src="/domus-logo-dark.svg" alt="" width="117" height="28">
            <img class="brand-mark" src="/mark.svg" alt="" width="31" height="31">
          </a>
          <button type="button" class="icon-button collapse-button" data-command="collapse" aria-label="${state.collapsed ? 'Expand sidebar' : 'Collapse sidebar'}" title="${state.collapsed ? 'Expand sidebar' : 'Collapse sidebar'}" aria-expanded="${!state.collapsed}" aria-controls="navigation">${icon('rail')}</button>
        </div>
        <nav id="navigation" aria-label="Workspace navigation">
          <p class="nav-title">${scopedCommunity ? 'Workspace' : 'Property'}</p>
          ${propertyLinks}
          <p class="nav-title">${scopedCommunity ? 'Moderation' : 'Operations'}</p>
          ${operationsLinks}
        </nav>
        <div class="sidebar-foot">
          <a class="profile" href="#profile" data-nav="profile" aria-label="Open profile" data-name="${escape(who)}" data-role-name="${role.name}"${state.page === 'profile' ? ' aria-current="page"' : ''}><span class="avatar" aria-hidden="true">${escape(initials(who))}</span><div><strong>${escape(who)}</strong><small>${role.name}</small></div></a>
        </div>
      </aside>
      <button class="nav-shade" type="button" data-command="close-nav" aria-label="Close navigation" tabindex="-1"></button>
      <div class="workspace">
        <header class="topbar">
          <div class="crumbs">
            <button type="button" class="icon-button mobile-toggle" data-command="menu" aria-label="Open navigation" aria-expanded="false" aria-controls="sidebar">${icon('menu')}</button>
            <span class="breadcrumb-root">${icon(scopedCommunity ? 'chat' : 'building')} ${scopeName}</span><span class="crumb-divider" aria-hidden="true">/</span><strong>${pages[state.page].label}</strong>
          </div>
          <div class="top-actions">
            ${select('Explore as role', 'id="role-select"', options, state.role, 'shield')}
            <button type="button" class="icon-button" id="theme-button" data-command="theme"></button>
            ${allowsPage('announcements') ? `<button type="button" class="icon-button notice-button" data-nav="announcements" aria-label="Open announcements" title="Announcements">${icon('bell')}</button>` : ''}
          </div>
        </header>
        <main id="main" class="main" tabindex="-1"></main>
      </div>
    </div>`;
  renderTheme();
  renderMain();
}

function renderTheme() {
  const dark = state.theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.role = state.role;
  document.querySelector('meta[name=theme-color]').content = dark ? '#191c20' : '#e6e6e6';
  const themeButton = document.querySelector('#theme-button');
  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
  themeButton.innerHTML = icon(dark ? 'sun' : 'moon');
  themeButton.setAttribute('aria-label', label);
  themeButton.dataset.hint = label;
}

function animateNumbers(elements, previous = []) {
  if (reducedMotion.matches) return;
  const formatter = new Intl.NumberFormat('en-IN');
  elements.forEach((element, index) => {
    const targetText = element.textContent.trim();
    const match = targetText.match(/^(₹)?([\d,]+)(%)?$/);
    if (!match) return;
    const target = Number(match[2].replaceAll(',', ''));
    const old = previous[index]?.match(/^(₹)?([\d,]+)(%)?$/);
    const start = old ? Number(old[2].replaceAll(',', '')) : 0;
    if (!Number.isFinite(target) || start === target) return;
    const prefix = match[1] ?? '';
    const suffix = match[3] ?? '';
    const began = performance.now();
    const duration = 400;
    const frame = now => {
      if (!element.isConnected) return;
      const progress = Math.max(0, Math.min(1, (now - began) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = prefix + formatter.format(Math.round(start + (target - start) * eased)) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
      else element.textContent = targetText;
    };
    requestAnimationFrame(frame);
  });
}

function heading(title, description, action = '') {
  return '<div class="page-heading"><div><h1>' + title + '</h1>' + (description ? '<p>' + description + '</p>' : '') + '</div>' + action + '</div>';
}

function stat(label, value, detail, page, preset = '') {
  return `<button class="stat" type="button" data-nav="${page}" data-preset="${preset}">
    <span class="stat-title">${escape(label)}</span>
    <strong class="stat-value">${escape(value)}</strong>
    <span class="stat-detail">${escape(detail)}</span>
    <span class="stat-link" aria-hidden="true">${escape(pages[page].label)}</span>
  </button>`;
}

function overviewStats() {
  const tickets = visibleItems(state, 'maintenance');
  const active = tickets.filter(ticket => ticket.status !== 'Resolved').length;
  const bills = visibleItems(state, 'bills');
  const due = bills.filter(bill => bill.status !== 'Paid');
  const parking = visibleItems(state, 'parking');
  const units = visibleItems(state, 'units');
  const listed = units.filter(unit => unit.listed).length;
  const facilities = visibleItems(state, 'facilities').filter(facility => facility.status === 'Open').length;
  const notices = visibleItems(state, 'announcements').length;
  const maintenance = stat('Open requests', active, tickets.length + ' total work orders', 'maintenance', 'active');
  const facilityStat = stat('Facilities open', facilities, 'Amenities in this workspace', 'facilities', 'Open');
  const announcementStat = stat('Announcements', notices, 'Building and community notices', 'announcements');
  const tenantSpot = parking.find(spot => spot.tenant);
  const visitorSpots = parking.filter(spot => spot.visitor && spot.status === 'Available').length;
  const parkingStat = stat('Visitor bays free', visitorSpots, 'Across all blocks', 'parking', 'visitor');
  if (state.role === 'staff') {
    return [maintenance, stat('Resolved jobs', tickets.length - active, 'Your maintenance queue', 'maintenance', 'Resolved'), facilityStat, announcementStat];
  }
  if (state.role === 'guard') return [parkingStat, maintenance, facilityStat, announcementStat];
  if (state.role === 'tenant') {
    return [
      stat('Outstanding bills', money.format(due.reduce((sum, bill) => sum + bill.amount, 0)), due.length + ' current demo bills', 'bills', 'outstanding'),
      stat('My parking bay', tenantSpot?.id ?? '—', 'Assigned to unit A-201', 'parking', 'mine'),
      maintenance, facilityStat,
    ];
  }
  const vacant = units.filter(unit => unit.status === 'Vacant').length;
  const paidThisMonth = bills.filter(bill => bill.status === 'Paid' && bill.period === 'November 2026');
  if (state.role === 'supervisor') return [
    maintenance,
    stat('Vacant homes', vacant, listed + ' listed as TO LET', 'units', 'Vacant'),
    parkingStat,
    facilityStat,
  ];
  return [
    stat('Total homes', units.length, 'Across 3 residential blocks', 'units'),
    stat('Vacant homes', vacant, listed + ' listed as TO LET', 'units', 'Vacant'),
    stat('November collections', money.format(paidThisMonth.reduce((sum, item) => sum + item.amount, 0)), 'Demo rent and charges', 'bills', 'november-paid'),
    maintenance,
  ];
}

const billingPeriods = {
  'November 2026': 'Nov',
  'October 2026': 'Oct',
};

function chargeChart() {
  const period = state.chartPeriod;
  const bills = visibleItems(state, 'bills');
  const categories = [
    ['Monthly rent', 'Rent'],
    ['Maintenance charge', 'Maintenance'],
    ['Water bill', 'Water'],
  ];
  const rowsForPeriod = month => categories.map(([title, label]) => {
    const matching = bills.filter(bill => bill.period === month && bill.title === title);
    const paid = matching.filter(bill => bill.status === 'Paid').reduce((total, bill) => total + bill.amount, 0);
    const outstanding = matching.filter(bill => bill.status !== 'Paid').reduce((total, bill) => total + bill.amount, 0);
    return { label, paid, outstanding };
  });
  const rows = rowsForPeriod(period);
  const collected = rows.reduce((sum, row) => sum + row.paid, 0);
  const balance = rows.reduce((sum, row) => sum + row.outstanding, 0);
  const allRows = Object.keys(billingPeriods).flatMap(rowsForPeriod);
  const largest = Math.max(1, ...allRows.flatMap(row => [row.paid, row.outstanding]));
  const interval = Math.max(5000, Math.ceil(largest / 20000) * 5000);
  const maximum = interval * 4;
  const axis = [0, 1, 2, 3, 4].map(tick => '<span>' + (tick ? '₹' + interval * tick / 1000 + 'k' : '₹0') + '</span>').join('');
  const series = (category, label, amount, className) => `<span class="chart-measure ${className}" tabindex="0" role="img"
    aria-label="${category} · ${label} · ${money.format(amount)}">
    <span class="chart-fill" style="--amount:${amount / maximum * 100}%"></span>
    <span class="chart-tooltip" aria-hidden="true">${label} <strong>${money.format(amount)}</strong></span>
  </span>`;
  return `<section class="panel report-panel" aria-labelledby="collections-title">
    <div class="panel-header">
      <div><h2 id="collections-title">${icon('chart')} Rent &amp; charges</h2><p>${period} · Demo billing</p></div>
      <div class="segmented" role="group" aria-label="Chart billing month">
        ${Object.entries(billingPeriods).map(([value, label]) => `<button type="button" data-month="${value}" aria-pressed="${value === period}">${label}</button>`).join('')}
      </div>
    </div>
    <div class="report-totals">
      <div><span><i class="legend-dot paid-swatch"></i>Collected</span><strong>${money.format(collected)}</strong></div>
      <div><span><i class="legend-dot pending-swatch"></i>Outstanding</span><strong>${money.format(balance)}</strong></div>
    </div>
    <div class="chart-plot">
      ${rows.map(row => `<div class="chart-row">
        <span class="chart-label">${row.label}</span>
        <div class="chart-lanes">
          ${series(row.label, 'Collected', row.paid, 'series-paid')}
          ${series(row.label, 'Outstanding', row.outstanding, 'series-outstanding')}
        </div>
      </div>`).join('')}
      <div class="chart-axis" aria-hidden="true">${axis}</div>
    </div>
    <div class="panel-footer">
      <button type="button" class="button secondary" data-nav="bills" data-preset="chart-period">View billing records</button>
    </div>
  </section>`;
}

function occupancy() {
  const units = state.data.units;
  const counts = {
    Occupied: units.filter(unit => unit.status === 'Occupied').length,
    Vacant: units.filter(unit => unit.status === 'Vacant').length,
    Maintenance: units.filter(unit => unit.status === 'Maintenance').length,
  };
  const occupancyRate = Math.round(counts.Occupied / units.length * 100);
  const statusFilters = Object.entries(counts).map(([status, count]) => `<button type="button" class="occupancy-row" data-nav="units" data-preset="${status}">
    <span><i class="legend-dot ${status.toLowerCase()}-swatch"></i>${status}</span><strong>${count}</strong>
  </button>`).join('');
  const blockRows = Object.entries(blocks).map(([id, block]) => {
    const members = units.filter(unit => unit.block === id);
    const occupied = members.filter(unit => unit.status === 'Occupied').length;
    return `<div><dt>${escape(block.name)}</dt><dd>${occupied} of ${members.length} occupied</dd></div>`;
  }).join('');
  return `<section class="panel occupancy-panel" aria-labelledby="occupancy-title">
    ${propertyCard()}
    <div class="occupancy-content">
    <div class="panel-header"><h2 id="occupancy-title">Occupancy</h2></div>
    <div class="occupancy-rate"><strong>${occupancyRate}%</strong><span>${counts.Occupied} of ${units.length} homes occupied</span></div>
    <div class="occupancy-meter" aria-hidden="true">
      ${Object.entries(counts).map(([status, count]) => `<span class="${status.toLowerCase()}-swatch" style="--share:${count}"></span>`).join('')}
    </div>
    <div class="occupancy-table">${statusFilters}</div>
    <details class="occupancy-breakdown">
      <summary>By block ${icon('down')}</summary>
      <dl>${blockRows}</dl>
    </details>
    </div>
  </section>`;
}

function feed(title, subtitle, page, rows, linkLabel) {
  return `<section class="panel">
    <div class="panel-header"><div><h2>${title}</h2><p>${subtitle}</p></div>
    ${page ? '<button type="button" class="panel-link" data-nav="' + page + '">' + linkLabel + '</button>' : ''}</div>
    ${rows.length ? '<ul class="feed">' + rows.map(row => `<li><button class="feed-row" type="button" data-open="${row.page}" data-id="${escape(row.id)}">
      ${tileIcon(row.icon, row.tone)}<span class="feed-main"><strong class="feed-title">${escape(row.title)}</strong><span class="feed-detail">${escape(row.detail)}</span></span>
      <span class="feed-time">${escape(row.time)}</span></button></li>`).join('') + '</ul>' : '<p class="empty">No items to display.</p>'}
  </section>`;
}

const ticketRows = () => visibleItems(state, 'maintenance').slice(0, 3).map(ticket => ({
  icon: 'tool', tone: statusTone(ticket.status), title: ticket.title, detail: ticket.area, time: ticket.status, page: 'maintenance', id: ticket.id,
}));
const noticeRows = () => visibleItems(state, 'announcements').slice(0, 3).map(notice => ({
  icon: 'megaphone', tone: 'purple', title: notice.title, detail: blockName(notice.audience), time: notice.date.replace(' 2026', ''), page: 'announcements', id: notice.id,
}));
const parkingRows = () => state.data.parking.filter(spot => spot.visitor).slice(0, 3).map(spot => ({
  icon: 'parking', tone: statusTone(spot.status), title: spot.id, detail: blockName(spot.block), time: spot.status, page: 'parking', id: spot.id,
}));
const tenantBillRows = () => visibleItems(state, 'bills').slice(0, 3).map(bill => ({
  icon: 'receipt', tone: statusTone(bill.status), title: bill.title, detail: bill.period + ' · ' + money.format(bill.amount), time: bill.status, page: 'bills', id: bill.id,
}));

function focusPanel(page, label, title, details, action, preset = '') {
  return `<section class="panel focus-panel">
    <span class="focus-icon">${icon(pages[page].icon)}</span>
    <div class="focus-copy">
      <p class="focus-label">${escape(label)}</p>
      <h2>${escape(title)}</h2>
      <p class="focus-detail">${escape(details)}</p>
    </div>
    <button type="button" class="button focus-action" data-nav="${page}" data-preset="${preset}"><span>${escape(action)}</span></button>
  </section>`;
}

function propertyCard() {
  return `<figure class="property-card">
    <img src="/cedar-courtyard.webp" alt="" width="600" height="480">
    <figcaption><strong>Cedar Heights</strong><span>${icon('pin')} Bengaluru, India</span></figcaption>
  </figure>`;
}

function announcementsDeck() {
  const notices = noticeRows();
  return `<section class="panel notice-panel" aria-labelledby="notice-heading">
    <div class="panel-header">
      <div><h2 id="notice-heading">${icon('megaphone')} Announcements</h2><p>Building and resident notices</p></div>
      <button type="button" class="panel-link" data-nav="announcements">View all</button>
    </div>
    ${notices.length ? `
      <ul class="notice-deck" aria-label="Recent notices">
        ${notices.map((row, index) => `<li class="notice-slide${index === 0 ? ' is-active' : ''}"><button type="button" data-open="announcements" data-id="${escape(row.id)}">
          <span class="notice-note">${escape(row.detail)} <span>·</span> ${escape(row.time)}</span>
          <strong>${escape(row.title)}</strong>
          <span class="notice-read">Read notice</span>
        </button></li>`).join('')}
      </ul>
      ${notices.length > 1 ? `<div class="notice-controls">
        <span class="notice-counter" aria-live="polite">1 of ${notices.length}</span>
        <div>
          <button type="button" class="notice-step" data-step="-1" aria-disabled="true">Previous</button>
          <button type="button" class="notice-step" data-step="1" aria-disabled="false">Next</button>
        </div>
      </div>` : ''}
    ` : '<p class="empty">No announcements to display.</p>'}
  </section>`;
}

function updateNoticePosition(deck) {
  const panel = deck.closest('.notice-panel');
  const counter = panel.querySelector('.notice-counter');
  if (!counter) return;
  const count = deck.children.length;
  const index = Math.min(count - 1, Math.max(0, Math.round(deck.scrollLeft / deck.clientWidth)));
  const position = (index + 1) + ' of ' + count;
  if (counter.textContent !== position) counter.textContent = position;
  [...deck.children].forEach((slide, slideIndex) => slide.classList.toggle('is-active', slideIndex === index));
  panel.querySelector('[data-step="-1"]').setAttribute('aria-disabled', index === 0);
  panel.querySelector('[data-step="1"]').setAttribute('aria-disabled', index === count - 1);
}

function stepNotice(button) {
  if (button.getAttribute('aria-disabled') === 'true') return;
  const deck = button.closest('.notice-panel').querySelector('.notice-deck');
  deck.dataset.direction = Number(button.dataset.step) > 0 ? 'forward' : 'backward';
  const index = Math.round(deck.scrollLeft / deck.clientWidth) + Number(button.dataset.step);
  deck.scrollTo({ left: index * deck.clientWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}

function overviewSearchButton() {
  return `<button type="button" class="button secondary overview-search" data-command="search" aria-keyshortcuts="/">
    ${icon('search')} <span>Search workspace</span> <kbd aria-hidden="true">/</kbd>
  </button>`;
}

function workspacePanel() {
  const entries = {
    owner: [['units', 'Vacant homes', 'Review listings'], ['bills', 'Payments', 'Review submissions'], ['team', 'Building leadership', 'Appoint administrator']],
    admin: [['units', 'Vacant homes', 'Manage TO LET'], ['maintenance', 'Work orders', 'Coordinate repairs'], ['team', 'Building team', 'Assign workers']],
    supervisor: [['units', 'Vacant homes', 'Manage TO LET'], ['parking', 'Parking', 'Check availability'], ['maintenance', 'Work orders', 'Follow up']],
    guard: [['parking', 'Visitor bays', 'Check in and out'], ['maintenance', 'Reported issues', 'Follow up'], ['announcements', 'Notices', 'Read updates']],
    staff: [['maintenance', 'Assigned work', 'Update progress'], ['facilities', 'Facilities', 'Check access'], ['announcements', 'Notices', 'Read updates']],
    tenant: [['bills', 'My bills', 'Demo payment status'], ['facilities', 'Facilities', 'Check access'], ['community', 'Community', 'Join discussion']],
  }[state.role] ?? [];
  return `<section class="workspace-panel" aria-label="Workspace shortcuts">
    <div class="workspace-panel-head"><div><span class="eyebrow">CEDAR HEIGHTS / WORKSPACE</span><h2>Explore your space</h2></div><span class="workspace-role-mark" aria-hidden="true">${escape(initials(identity(state.role)))}</span></div>
    <div class="workspace-shortcuts">${entries.map(([page, label, detail]) => `<button type="button" class="workspace-shortcut" data-nav="${page}"><span class="shortcut-icon">${icon(pages[page].icon)}</span><span class="shortcut-copy"><strong>${escape(label)}</strong><small>${escape(detail)}</small></span><span class="shortcut-plus" aria-hidden="true">+</span></button>`).join('')}</div>
    <div class="workspace-panel-foot"><span>Property / ${escape(roles[state.role].name)}</span><button type="button" class="workspace-search-launch" data-command="search" aria-label="Search workspace" title="Search workspace">${icon('search')}</button></div>
  </section>`;
}

function overview() {
  if (state.role === 'community') return communityView();
  const role = roles[state.role];
  const management = ['owner', 'admin', 'supervisor'].includes(state.role);
  const tickets = visibleItems(state, 'maintenance');
  const active = tickets.filter(ticket => ticket.status !== 'Resolved').length;
  const bills = visibleItems(state, 'bills');
  const review = bills.filter(bill => bill.status === 'Under review');
  const balance = bills.filter(bill => bill.status !== 'Paid').reduce((sum, bill) => sum + bill.amount, 0);
  const bays = visibleItems(state, 'parking').filter(spot => spot.visitor && spot.status === 'Available').length;
  const activeLabel = active === 1 ? '1 open request' : active + ' open requests';
  const announcements = announcementsDeck();
  const maintenance = feed('Maintenance', 'Recent service requests', 'maintenance', ticketRows(), 'View all');
  let focus;
  let summary;
  const urgent = tickets.find(ticket => ticket.status !== 'Resolved' && ticket.priority === 'High');
  if (state.role === 'owner' || state.role === 'admin') {
    const reviewLabel = review.length === 1 ? '1 payment to review' : review.length + ' payments to review';
    focus = review.length
      ? focusPanel('bills', 'Payment review', reviewLabel, money.format(review.reduce((sum, bill) => sum + bill.amount, 0)) + ' in submitted demo payments', 'Review payments', 'review')
      : focusPanel('bills', 'Billing', 'Payment review is up to date', 'No submitted payments are waiting for approval.', 'Open billing');
    const recent = state.data.activity.filter(row => allowsPage(row.page)).slice(0, 3);
    summary = chargeChart() + occupancy() + maintenance + announcements
      + feed('Recent activity', 'Latest changes to Cedar Heights', '', recent);
  } else if (state.role === 'supervisor') {
    focus = focusPanel('maintenance', urgent ? 'High priority' : 'Maintenance', urgent?.title ?? activeLabel,
      urgent ? urgent.area + ' · ' + urgent.status : 'Track work requests for Cedar Heights.', 'Open work queue', 'active');
    summary = maintenance + occupancy() + announcements;
  } else if (state.role === 'guard') {
    focus = focusPanel('parking', 'Gate operations', bays + ' visitor bays free', 'Check visitors in and out by parking bay.', 'Open visitor parking', 'visitor-all');
    summary = feed('Visitor parking', 'Availability by bay', 'parking', parkingRows(), 'View parking') + maintenance + announcements;
  } else if (state.role === 'staff') {
    focus = focusPanel('maintenance', 'Assigned jobs', active === 1 ? '1 job to finish' : active + ' jobs to finish', 'Check your assignments and report progress.', 'Open assigned jobs', 'active');
    summary = feed('Assigned maintenance', 'Your work queue', 'maintenance', ticketRows(), 'View jobs') + announcements;
  } else {
    focus = focusPanel('bills', 'My account', balance ? money.format(balance) + ' outstanding' : 'You’re up to date', 'Rent and charges for unit A-201.', 'Open my bills');
    summary = feed('My bills', 'Unit A-201 · Payment history', 'bills', tenantBillRows(), 'View bills')
      + feed('My requests', 'Maintenance for your home', 'maintenance', ticketRows(), 'View requests') + announcements;
  }
  const title = { owner: 'Property overview', admin: 'Building operations', supervisor: 'Building supervision' }[state.role] ?? role.heading;
  const date = `<span class="date-chip">${icon('calendar')}<time datetime="2026-11-26">${demoDate}</time></span>`;
  return heading(title, management ? 'Cedar Heights · Bengaluru, India' : role.note,
    `<div class="overview-tools">${date}${overviewSearchButton()}</div>`) +
    `<div class="overview-lead overview-lead-full">${focus}${workspacePanel()}</div>
     <section class="stats" aria-label="Dashboard metrics">${overviewStats().join('')}</section>
     <div class="overview-grid${management ? ' management-grid' : ''}">${summary}</div>`;
}

function profileView() {
  const who = identity(state.role);
  const roleList = Object.entries(roles).filter(([key]) => key !== 'community').map(([key, role]) => `
    <button type="button" class="profile-role" data-switch-role="${key}"${key === state.role ? ' disabled' : ''}>
      <span>${role.name}</span><small>${key === state.role ? 'Current workspace' : 'Cedar Heights'}</small>
    </button>`).join('');
  return heading('Profile', '', '') +
    `<div class="team-forms"><section class="panel profile-card"><div class="panel-header"><div><h2>${escape(who)}</h2><p>${roles[state.role].name}</p></div><span class="avatar">${escape(initials(who))}</span></div>${button('Change appearance', 'data-command="theme"')}</section>
    <section class="panel"><div class="panel-header"><div><h2>Switch workspace</h2><p>Sample roles in the private prototype</p></div></div><div class="profile-roles">${roleList}</div>
    ${state.role === 'tenant' ? button('Open resident community', 'data-nav="community"', 'secondary') : ''}
    </section></div>`;
}

function communityView() {
  if (state.role === 'admin') return heading('Community', 'Cedar Heights') +
    `<section class="panel community-panel"><div class="panel-header"><div><h2>Official building community</h2><p>Building scope · Cedar Heights</p></div></div>
      <p>Post building notices for verified members of this property.</p>
      ${button('Open announcements', 'data-nav="announcements"', 'primary', 'megaphone')}
    </section>`;
  if (state.role === 'tenant') return heading('Community', 'Cedar Heights · Cedar block') +
    `<div class="team-forms">
      <section class="panel community-panel"><div class="panel-header"><div><h2>Cedar Heights</h2><p>Official building community</p></div></div><p>Building notices and updates for residents.</p>${button('Open announcements', 'data-nav="announcements"', 'secondary')}</section>
      <section class="panel community-panel"><div class="panel-header"><div><h2>Cedar Neighbours</h2><p>Resident-led group</p></div>${badge('Moderator', 'blue')}</div><p>Discuss building life and coordinate local events with fellow residents.</p>${button('Open moderation', 'data-switch-role="community"', 'primary', 'shield')}</section>
    </div>`;
  const reports = Object.entries(communityReports);
  const reviewed = state.data.reviewedCommunityReports ?? [];
  return heading('Cedar Neighbours', 'Resident-led group · Community Administrator',
    button('Back to resident workspace', 'data-switch-role="tenant"', 'secondary')) +
    `<section class="panel community-panel"><div class="panel-header"><div><h2>Moderation queue</h2><p>${reports.length - reviewed.length} awaiting review</p></div></div>
      <ul class="community-reports">${reports.map(([id, report]) => `<li><div><strong>${report.title}</strong><p>${report.description}</p></div>
        ${reviewed.includes(id) ? badge('Reviewed', 'green') : button('Review', 'data-report="' + id + '"', 'secondary')}</li>`).join('')}</ul>
    </section>`;
}

function switchRole(role, focusSelector) {
  if (!Object.hasOwn(roles, role) || (role === 'community' && state.role !== 'tenant')) return;
  state.role = role;
  save();
  motionContext = 'role';
  navigate(role === 'community' ? 'community' : 'overview', '', 'replace', false);
  app.querySelector(focusSelector)?.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}

const blockOptions = Object.keys(blocks).map(block => [block, blockName(block)]);
const filtersFor = {
  units: {
    search: 'Search units',
    menus: [
      ['block', 'Block', [['', 'All blocks'], ...blockOptions]],
      ['status', 'Unit status', [['', 'Any status'], ['Occupied', 'Occupied'], ['Vacant', 'Vacant'], ['Maintenance', 'Maintenance'], ['listed', 'TO LET']]],
    ],
  },
  parking: {
    search: 'Search bays',
    menus: [
      ['block', 'Block', [['', 'All blocks'], ...blockOptions]],
      ['kind', 'Parking type', [['', 'All bay types'], ['visitor', 'Visitor bays'], ['resident', 'Resident bays']]],
      ['status', 'Parking availability', [['', 'Any availability'], ['Available', 'Available'], ['In use', 'In use']]],
    ],
  },
  facilities: {
    menus: [
      ['block', 'Block', [['', 'All locations'], ...blockOptions, ['Shared', 'Shared facilities']]],
      ['status', 'Facility status', [['', 'Any status'], ['Open', 'Open'], ['Temporarily closed', 'Temporarily closed']]],
    ],
  },
  bills: {
    search: 'Search bills',
    menus: [
      ['status', 'Payment status', [['', 'Any status'], ['outstanding', 'Outstanding'], ['Due', 'Due'], ['Under review', 'Under review'], ['Paid', 'Paid']]],
      ['period', 'Billing period', [['', 'All periods'], ['November 2026', 'November 2026'], ['October 2026', 'October 2026']]],
    ],
  },
  maintenance: {
    search: 'Search requests',
    menus: [
      ['status', 'Request status', [['', 'Any status'], ['active', 'Active requests'], ...ticketStatuses.map(status => [status, status])]],
      ['priority', 'Request priority', [['', 'Any priority'], ['High', 'High'], ['Medium', 'Medium'], ['Low', 'Low']]],
    ],
  },
  announcements: { menus: [['audience', 'Audience', [['', 'All audiences'], ['Shared', 'All blocks'], ...blockOptions]]] },
};

function menuOptions(key, options) {
  if (state.page === 'parking' && state.role === 'tenant' && key === 'kind') {
    return [options[0], ['mine', 'My bay'], options[1]];
  }
  if (state.page === 'announcements' && state.role === 'tenant') {
    return options.filter(([value]) => ['', 'A', 'Shared'].includes(value));
  }
  return options;
}

function filters() {
  const config = filtersFor[state.page];
  const search = config.search ? '<label class="search">' + icon('search') +
    '<input class="input" type="search" data-filter="query" aria-label="' + config.search + '" placeholder="' + config.search + '…" value="' + escape(state.filters.query) + '"></label>' : '';
  const menus = config.menus.map(([name, label, options]) =>
    select(label, 'data-filter="' + name + '"', menuOptions(name, options), state.filters[name] ?? ''),
  ).join('');
  return '<div class="filters">' + search + '<div class="filter-bars">' + menus + '</div><span class="result-count" aria-live="polite"></span></div>';
}

function matchesFilter(item, key, value) {
  if (!value) return true;
  if (key === 'query') {
    const haystack = [item.id, item.title, item.type, item.unit, item.area, item.block ? blockName(item.block) : '', item.amount].join(' ').toLowerCase();
    return haystack.includes(value.trim().toLowerCase());
  }
  if (key === 'kind') {
    if (value === 'mine') return item.tenant;
    return item.visitor === (value === 'visitor');
  }
  if (value === 'listed') return item.listed;
  if (value === 'active') return item.status !== 'Resolved';
  if (value === 'outstanding') return item.status !== 'Paid';
  return item[key] === value;
}

function table(headings, rows) {
  const header = headings.map(label => '<th role="columnheader" scope="col">' + label + '</th>').join('');
  const body = rows.map((row, rowIndex) => {
    const cells = row.map((value, index) => {
      if (!index) return '<th role="rowheader" scope="row" class="row-head"><span class="row-content">' + value + '</span></th>';
      const label = index === row.length - 1 ? '' : '<span class="mobile-label" aria-hidden="true">' + headings[index] + '</span>';
      return '<td role="cell">' + label + '<span class="cell-content">' + value + '</span></td>';
    }).join('');
    return '<tr role="row" style="--row-order:' + Math.min(rowIndex, 9) + '">' + cells + '</tr>';
  }).join('');
  return '<div class="table-scroll"><table role="table"><thead role="rowgroup"><tr role="row">' + header +
    '</tr></thead><tbody role="rowgroup">' + body + '</tbody></table></div>';
}

function viewRecord(page, record, label = 'Details') {
  return '<button type="button" class="button secondary" data-open="' + page + '" data-id="' + escape(record.id) + '" aria-label="' + label + ' for ' + escape(record.name ?? record.title ?? record.id) + '">' + label + '</button>';
}

function tableResults(page, records) {
  switch (page) {
    case 'units':
      return table(['Unit', 'Block', 'Layout', 'Unit status', 'Listing', 'Details'], records.map(unit =>
        [unit.id, blockName(unit.block), unit.type, badge(unit.status), unit.listed ? badge('TO LET') : '<span class="muted">—</span>', viewRecord(page, unit)],
      ));
    case 'parking':
      return table(['Bay', 'Block', 'Type', 'Availability', 'Details'], records.map(spot =>
        [spot.id, blockName(spot.block), spot.tenant && state.role === 'tenant' ? 'My bay' : spot.visitor ? 'Visitor' : 'Resident', badge(spot.status), viewRecord(page, spot)],
      ));
    case 'bills':
      return table(['Bill reference', 'Charge', 'Unit', 'Period', 'Amount', 'Payment status', 'Details'], records.map(bill =>
        [bill.id, bill.title, bill.unit, bill.period, money.format(bill.amount), badge(bill.status), viewRecord(page, bill, 'View bill')],
      ));
    case 'maintenance':
      return table(['Request', 'Location', 'Priority', 'Status', 'Details'], records.map(ticket =>
        [escape(ticket.title), escape(ticket.area), badge(ticket.priority), badge(ticket.status), viewRecord(page, ticket)],
      ));
    default:
      return '';
  }
}

function facilities(records) {
  const marks = { pool: 'pool', court: 'pitch', garden: 'leaf', lounge: 'lounge' };
  return '<div class="facility-grid">' + records.map(facility => {
    const open = facility.status === 'Open';
    return `
      <article class="facility-card" aria-labelledby="facility-${facility.id}">
        <header class="facility-card-head">
          ${icon(marks[facility.id] ?? facility.icon)}
          <div class="facility-card-title">
            <h2 id="facility-${facility.id}">${escape(facility.name)}</h2>
            <p>${escape(facility.location)}</p>
          </div>
          <span class="facility-state ${open ? 'tone-green' : 'tone-red'}">${escape(facility.status)}</span>
        </header>
        <div class="facility-card-foot">
          <p>${icon('clock')}<span>${escape(facility.hours)}</span></p>
          ${viewRecord('facilities', facility, 'Access details')}
        </div>
      </article>`;
  }).join('') + '</div>';
}

function announcements(records) {
  return '<div class="notice-list">' + records.map(notice => `
    <article class="notice">
      ${tileIcon('megaphone', notice.category === 'Maintenance' ? 'amber' : 'purple')}
      <div><div class="notice-meta">${badge(notice.category, 'neutral')}<span>${blockName(notice.audience)}</span><time>${notice.date}</time></div>
      <h2>${escape(notice.title)}</h2><p>${escape(notice.description)}</p></div>
    </article>`).join('') + '</div>';
}

function renderResults(animateRows = false) {
  const page = state.page;
  const results = document.querySelector('#results');
  if (!results) return;
  const records = visibleItems(state, page).filter(item =>
    Object.entries(state.filters).every(([key, value]) => matchesFilter(item, key, value)),
  );
  document.querySelector('.result-count').textContent = records.length + (records.length === 1 ? ' result' : ' results');
  if (!records.length) {
    const filtered = Object.values(state.filters).some(Boolean);
    results.innerHTML = filtered
      ? '<div class="empty"><p>No results match your filters.</p>' + button('Clear filters', 'data-command="clear-filters"', 'secondary') + '</div>'
      : '<p class="empty">No records to display.</p>';
    return;
  }
  if (page === 'facilities') results.innerHTML = facilities(records);
  else if (page === 'announcements') results.innerHTML = announcements(records);
  else results.innerHTML = tableResults(page, records);
  results.classList.toggle('results-reveal', animateRows && !reducedMotion.matches);
}

const propertyDescriptions = {
  units: 'Find homes by block, occupancy status or TO LET listing.',
  parking: 'Check resident and visitor bay availability by block.',
  facilities: 'Browse amenities, access rules and directions by block.',
  bills: 'Review charges, due dates and payment status.',
  maintenance: 'Track repairs and service requests across the property.',
  announcements: 'See building updates and community notices.',
};

function catalog() {
  const page = state.page;
  const descriptions = { ...propertyDescriptions };
  if (state.role === 'tenant') {
    descriptions.units = 'See your home and browse available TO LET listings.';
    descriptions.parking = 'Find your assigned bay, available spaces and visitor parking.';
    descriptions.bills = 'View current and past charges for unit A-201.';
    descriptions.maintenance = 'Submit and track service requests for your home.';
  }
  if (state.role === 'staff') descriptions.maintenance = 'Update your assigned service jobs.';
  if (state.role === 'guard') descriptions.maintenance = 'Report and follow up on issues logged at the gate.';
  const cta = page === 'maintenance' && can(state, 'createTicket')
    ? button('New request', 'data-form="createTicket"', 'primary', 'plus')
    : page === 'announcements' && can(state, 'postAnnouncement')
      ? button('Post notice', 'data-form="postAnnouncement"', 'primary', 'plus')
      : '';
  const billNote = page === 'bills' ? '<p class="demo-banner"><strong>Demo payments.</strong> Recording or confirming a payment only changes its status in this browser.</p>' : '';
  const resultsClass = page === 'facilities' ? 'facility-results' : 'panel content-panel';
  return heading(pages[page].label, descriptions[page], cta) + billNote +
    '<section class="' + resultsClass + '" aria-label="' + pages[page].label + ' results">' + filters() + '<div id="results"></div></section>';
}

function optionsFor(role) {
  return team[role].map(name => [name, name]);
}

function field(label, markup) {
  return '<label><span>' + label + '</span>' + markup + '<span class="field-error" hidden>Enter ' + label.toLowerCase() + '.</span></label>';
}

function submit(label) {
  return '<button type="submit" class="button primary">' + label + '</button>';
}

function teamView() {
  const owner = state.role === 'owner';
  const assignmentList = Object.entries(state.data.assignments).map(([role, name]) =>
    '<div><dt>' + roles[role].name + '</dt><dd>' + escape(name) + '</dd></div>',
  ).join('');
  const form = owner
    ? '<form class="form" data-action="appointAdministrator">' + field('Administrator', select('Administrator', 'name="person"', optionsFor('admin'), state.data.assignments.admin)) + submit('Save administrator') + '</form>'
    : '<form class="form" data-action="appointWorker">' +
      field('Worker role', select('Worker role', 'name="worker" id="worker-select"', Object.keys(team).filter(key => key !== 'admin').map(key => [key, roles[key].name]), 'supervisor')) +
      field('Assign to', select('Assign to', 'name="person"', optionsFor('supervisor'), state.data.assignments.supervisor)) + submit('Save worker assignment') + '</form>';
  return heading('Team & roles', 'Review the people responsible for Cedar Heights.') +
    '<div class="team-forms"><section class="panel"><div class="panel-header"><div><h2>Current assignments</h2><p>Cedar Heights</p></div></div>' +
    '<dl class="team-list">' + assignmentList + '</dl></section>' +
    '<section class="panel"><div class="panel-header"><div><h2>' + (owner ? 'Assign Administrator' : 'Assign a worker') + '</h2><p>' +
    (owner ? 'The Owner appoints the building Administrator.' : 'The Administrator assigns the Building Supervisor, Security Guard and Staff / Vendor.') +
    '</p></div></div>' + form + '</section></div>';
}

function renderMain() {
  const main = document.querySelector('#main');
  if (state.page === 'overview') main.innerHTML = overview();
  else if (state.page === 'profile') main.innerHTML = profileView();
  else if (state.page === 'community') main.innerHTML = communityView();
  else if (state.page === 'team') main.innerHTML = teamView();
  else main.innerHTML = catalog();
  renderResults(motionContext === 'page');
  if (motionContext === 'role') animateNumbers([...main.querySelectorAll('.stat-value, .report-totals strong')]);
}

function showDialog(title, subtitle, body) {
  const alreadyOpen = dialog.open;
  if (!alreadyOpen) returnFocus = document.activeElement;
  dialog.classList.remove('search-dialog');
  dialog.innerHTML = '<div class="dialog-head"><div><h2 id="dialog-title">' + escape(title) + '</h2>' +
    (subtitle ? '<p>' + escape(subtitle) + '</p>' : '') + '</div><button type="button" class="icon-button" data-command="close-dialog" aria-label="Close details" autofocus>' + icon('close') + '</button></div>' +
    '<div class="dialog-body">' + body + '</div>';
  if (alreadyOpen) dialog.querySelector('[autofocus]').focus();
  else dialog.showModal();
}

function findWorkspaceItems(query) {
  const normalized = query.trim().toLowerCase();
  const pageItems = ['overview', ...roles[state.role].pages, 'profile'].map(page => ({
    page, title: pages[page].label, detail: 'Page',
  }));
  if (!normalized) return pageItems.slice(0, 7);

  const recordItems = ['units', 'parking', 'facilities', 'bills', 'maintenance', 'announcements'].flatMap(page =>
    visibleItems(state, page).map(record => ({
      page,
      id: record.id,
      title: record.title ?? record.name ?? (page === 'units' ? 'Unit ' : 'Bay ') + record.id,
      detail: [pages[page].label, record.unit ?? record.location ?? record.area ?? (record.block && blockName(record.block)),
        record.period, record.status].filter(Boolean).join(' · '),
    })),
  );
  return [...pageItems, ...recordItems].filter(item =>
    [item.title, item.detail, item.id].join(' ').toLowerCase().includes(normalized),
  ).slice(0, 10);
}

function updateWorkspaceSearch(field) {
  const items = findWorkspaceItems(field.value);
  const results = dialog.querySelector('.workspace-results');
  results.innerHTML = items.length ? items.map(item => `<li>
    <button type="button" class="workspace-result" ${item.id ? `data-open="${item.page}" data-id="${escape(item.id)}"` : `data-search-nav="${item.page}"`}>
      ${icon(pages[item.page].icon)}<span><strong>${escape(item.title)}</strong><small>${escape(item.detail)}</small></span>
    </button></li>`).join('') : '';
  dialog.querySelector('.workspace-search-state').textContent = items.length ? '' : 'No matching pages or records.';
}

function openWorkspaceSearch() {
  if (dialog.open) return;
  showDialog('Search workspace', '', `<label class="workspace-search-field">
    ${icon('search')}<input type="search" id="workspace-query" autocomplete="off" maxlength="80" aria-label="Search pages and records" placeholder="Search pages and records">
  </label><ul class="workspace-results"></ul><p class="workspace-search-state" role="status"></p>`);
  dialog.classList.add('search-dialog');
  const field = dialog.querySelector('#workspace-query');
  updateWorkspaceSearch(field);
  field.focus();
}

function detailList(entries) {
  return '<dl class="detail-list">' + entries.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl>';
}

function recordAction(label, action, page, id) {
  return button(label, 'data-mutate="' + action + '" data-record-page="' + page + '" data-id="' + escape(id) + '"', 'primary');
}

function openRecord(page, id) {
  if (!allowsPage(page)) return;
  const record = visibleItems(state, page).find(item => item.id === id);
  if (!record) return;
  if (page === 'units') {
    const details = [['Status', record.status], ['Floor', record.floor], ['Layout', record.type], ['TO LET', record.listed ? 'Listed' : 'Not listed']];
    if (record.status === 'Vacant') details.push(['Monthly asking rent', money.format(record.rent)]);
    showDialog('Unit ' + id, blockName(record.block), detailList(details) +
      (can(state, 'editListing', record) ? recordAction(record.listed ? 'Remove TO LET listing' : 'List as TO LET', 'editListing', page, id) : ''));
  } else if (page === 'parking') {
    showDialog('Bay ' + id, blockName(record.block), detailList([['Bay type', record.visitor ? 'Visitor' : 'Resident'], ['Availability', record.status]]) +
      (can(state, 'editParking', record) ? recordAction(record.status === 'Available' ? (state.role === 'guard' ? 'Check in vehicle' : 'Mark in use') : (state.role === 'guard' ? 'Check out vehicle' : 'Mark available'), 'editParking', page, id) : ''));
  } else if (page === 'facilities') {
    showDialog(record.name, record.location, '<p>' + escape(record.description) + '</p>' +
      detailList([['Status', record.status], ['Hours', record.hours], ['Access', record.access]]) +
      (can(state, 'editFacility', record) ? recordAction(record.status === 'Open' ? 'Temporarily close' : 'Reopen facility', 'editFacility', page, id) : ''));
  } else if (page === 'bills') {
    let action = '';
    if (can(state, 'submitPayment', record)) action = recordAction('Submit demo payment', 'submitPayment', page, id);
    if (can(state, 'confirmPayment', record)) action = recordAction('Mark demo bill paid', 'confirmPayment', page, id);
    showDialog(record.title, 'Bill ' + id, '<p class="demo-banner">Demo bill for testing payment status.</p>' +
      detailList([['Unit', record.unit], ['Billing period', record.period], ['Due date', record.due], ['Amount', money.format(record.amount)], ['Status', record.status]]) + action);
  } else if (page === 'maintenance') {
    const editable = can(state, 'updateTicket', record);
    const form = editable ? '<form class="form" data-action="updateTicket" data-record-page="maintenance" data-id="' + escape(id) + '">' +
      field('Request status', select('Request status', 'name="status"', ticketStatuses.map(status => [status, status]), record.status)) + submit('Save status') + '</form>' : '';
    showDialog(record.title, id + ' · ' + record.area, '<p>' + escape(record.description) + '</p>' +
      detailList([['Status', record.status], ['Priority', record.priority], ['Assigned to', record.assigned ? identity(record.assigned) : 'Unassigned']]) + form);
  } else if (page === 'announcements') {
    showDialog(record.title, blockName(record.audience) + ' · ' + record.date, '<p>' + escape(record.description) + '</p>');
  }
}

function textInput(name, limit) {
  return '<input class="input" name="' + name + '" required maxlength="' + limit + '">';
}

function descriptionInput() {
  return '<textarea class="input" name="description" required maxlength="400"></textarea>';
}

function openForm(action) {
  if (!can(state, action)) return;
  if (action === 'createTicket') {
    showDialog('New maintenance request', 'Use sample details for this demo.', '<form class="form" data-action="createTicket">' +
      field('Request title', textInput('title', 75)) +
      (state.role === 'tenant' ? '' : field('Location', textInput('area', 65))) +
      field('Priority', select('Priority', 'name="priority"', ['Low', 'Medium', 'High'].map(value => [value, value]), 'Medium')) +
      field('Description', descriptionInput()) + submit('Submit request') + '</form>');
  } else if (action === 'postAnnouncement') {
    showDialog('Post announcement', 'Use sample details for this demo.', '<form class="form" data-action="postAnnouncement">' +
      field('Title', textInput('title', 75)) +
      field('Audience', select('Audience', 'name="audience"', [['Shared', 'All blocks'], ...blockOptions], 'Shared')) +
      field('Category', select('Category', 'name="category"', ['Community', 'Maintenance', 'Parking'].map(value => [value, value]), 'Community')) +
      field('Notice', descriptionInput()) + submit('Post notice') + '</form>');
  }
}

function notify(text) {
  window.clearTimeout(toastTimer);
  toast.replaceChildren();
  toast.insertAdjacentHTML('beforeend', icon('check'));
  toast.append(text);
  toast.hidden = false;
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 4300);
}

function logActivity(page, record, title, detail, mark, tone) {
  state.data.activity.unshift({ page, id: record.id, title, detail, icon: mark, tone, time: 'Just now' });
  state.data.activity.length = Math.min(state.data.activity.length, 12);
}

function perform(action, page, id, values = {}) {
  const record = page && allowsPage(page) ? visibleItems(state, page).find(item => item.id === id) : null;
  if (!can(state, action, record) || (page && !record)) return 'This action is unavailable for this demo role.';
  switch (action) {
    case 'appointAdministrator':
      if (!team.admin.includes(values.person)) return 'Choose a demo Administrator.';
      state.data.assignments.admin = values.person;
      return 'Administrator assignment saved.';
    case 'appointWorker':
      if (values.worker === 'admin' || !team[values.worker]?.includes(values.person)) return 'Choose a demo worker.';
      state.data.assignments[values.worker] = values.person;
      return 'Worker assignment saved.';
    case 'editListing':
      record.listed = !record.listed;
      logActivity(page, record, record.listed ? 'Unit listed as TO LET' : 'TO LET listing removed', 'Unit ' + id + ' · ' + blocks[record.block].name + ' block', 'tag', 'purple');
      return record.listed ? 'TO LET listing added.' : 'TO LET listing removed.';
    case 'editParking':
      record.status = record.status === 'Available' ? 'In use' : 'Available';
      logActivity(page, record, 'Parking status updated', id + ' · ' + record.status, 'parking', 'blue');
      return id + ' is now ' + record.status.toLowerCase() + '.';
    case 'editFacility':
      record.status = record.status === 'Open' ? 'Temporarily closed' : 'Open';
      logActivity(page, record, 'Facility status updated', record.name + ' · ' + record.status, 'facility', 'blue');
      return record.name + ' is now ' + record.status.toLowerCase() + '.';
    case 'submitPayment':
      record.status = 'Under review';
      logActivity(page, record, 'Demo payment submitted', 'Unit ' + record.unit + ' · ' + record.title, 'receipt', 'purple');
      return 'Demo payment submitted for review.';
    case 'confirmPayment':
      record.status = 'Paid';
      logActivity(page, record, 'Demo bill marked paid', 'Unit ' + record.unit + ' · ' + record.title, 'receipt', 'green');
      return 'Demo bill marked as paid.';
    case 'updateTicket':
      if (!ticketStatuses.includes(values.status)) return 'Choose a valid maintenance status.';
      record.status = values.status;
      logActivity(page, record, 'Maintenance status updated', record.title + ' · ' + record.status, 'tool', 'amber');
      return 'Maintenance status saved.';
    case 'createTicket': {
      const ticket = {
        id: 'MT-' + (107 + state.data.tickets.length - 4),
        title: values.title,
        area: state.role === 'tenant' ? 'Unit A-201' : values.area,
        priority: values.priority,
        status: 'Open',
        assigned: '',
        reported: state.role,
        description: values.description,
      };
      state.data.tickets.unshift(ticket);
      logActivity('maintenance', ticket, 'Maintenance request opened', ticket.title, 'tool', 'amber');
      return 'Maintenance request created.';
    }
    case 'postAnnouncement': {
      const notice = { ...values, id: 'notice-' + (state.data.announcements.length + 1), date: demoDate };
      state.data.announcements.unshift(notice);
      logActivity('announcements', notice, 'Announcement posted', notice.title, 'megaphone', 'purple');
      return 'Announcement posted.';
    }
    default:
      return 'This demo action is unavailable.';
  }
}

const presetFilters = {
  active: { status: 'active' },
  Resolved: { status: 'Resolved' },
  Vacant: { status: 'Vacant' },
  Occupied: { status: 'Occupied' },
  Maintenance: { status: 'Maintenance' },
  Open: { status: 'Open' },
  visitor: { kind: 'visitor', status: 'Available' },
  'visitor-all': { kind: 'visitor' },
  review: { status: 'Under review' },
  mine: { kind: 'mine' },
  outstanding: { status: 'outstanding' },
  'november-paid': { status: 'Paid', period: 'November 2026' },
};

function navigate(page, preset = '', historyMode = 'push', focus = true) {
  if (!motionContext && historyMode === 'push') motionContext = 'page';
  state.page = allowsPage(page) ? page : 'overview';
  state.filters = preset === 'chart-period' ? { period: state.chartPeriod } : { ...presetFilters[preset] };
  if (historyMode !== 'none' && location.hash !== '#' + state.page) {
    window.history[historyMode === 'replace' ? 'replaceState' : 'pushState'](null, '', '#' + state.page);
  }
  renderShell();
  motionContext = '';
  if (focus) {
    document.querySelector('#main').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
}

function setMenu(open) {
  const sidebar = app.querySelector('.sidebar');
  const toggle = app.querySelector('.mobile-toggle');
  sidebar.toggleAttribute('data-open', open);
  app.querySelector('.nav-shade').toggleAttribute('data-open', open);
  app.querySelector('.workspace').inert = open;
  toggle.setAttribute('aria-expanded', open);
  (open ? sidebar.querySelector('a') : toggle).focus();
}

function applyChanges(action, page, id, values) {
  const message = perform(action, page, id, values);
  const recordButton = '[data-open="' + page + '"][data-id="' + id + '"]';
  if (dialog.open) dialog.close();
  save();
  renderMain();
  const next = page ? app.querySelector(recordButton) : app.querySelector('[data-action="' + action + '"] button, [data-form="' + action + '"]');
  (next ?? app.querySelector('#main')).focus({ preventScroll: true });
  notify(message);
}

document.addEventListener('click', event => {
  const target = event.target.closest('button, a');
  if (!target) return;
  const { nav, preset, open, id, command, form, mutate, recordPage, month, switchRole: nextRole, report, resolveReport } = target.dataset;
  if (target.dataset.searchNav) {
    returnFocus = null;
    dialog.close();
    navigate(target.dataset.searchNav);
  } else if (target.dataset.step) {
    stepNotice(target);
  } else if (nav) {
    if (target.tagName === 'A' && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    navigate(nav, preset);
  } else if (nextRole) {
    switchRole(nextRole, '#main');
  } else if (report && can(state, 'resolveReport') && Object.hasOwn(communityReports, report)) {
    const item = communityReports[report];
    showDialog(item.title, 'Cedar Neighbours · Flagged post', '<p>' + escape(item.description) + '</p>' +
      button('Mark reviewed', 'data-resolve-report="' + report + '"', 'primary', 'check'));
  } else if (resolveReport && can(state, 'resolveReport') && Object.hasOwn(communityReports, resolveReport)) {
    const reviewed = state.data.reviewedCommunityReports ?? [];
    state.data.reviewedCommunityReports = [...new Set([...reviewed, resolveReport])];
    save();
    dialog.close();
    renderMain();
    app.querySelector('#main').focus();
    notify('Report marked as reviewed.');
  } else if (open) {
    openRecord(open, id);
  } else if (form) {
    openForm(form);
  } else if (mutate) {
    applyChanges(mutate, recordPage, id);
  } else if (month && billingPeriods[month]) {
    const previous = [...app.querySelectorAll('.report-totals strong')].map(element => element.textContent.trim());
    state.chartPeriod = month;
    app.querySelector('.report-panel').outerHTML = chargeChart();
    animateNumbers([...app.querySelectorAll('.report-totals strong')], previous);
    app.querySelector('[data-month][aria-pressed="true"]').focus({ preventScroll: true });
  } else if (command === 'collapse') {
    const shell = app.querySelector('.shell');
    clearTimeout(collapseTimer);
    state.collapsed = !state.collapsed;
    if (reducedMotion.matches) shell.toggleAttribute('data-collapsed', state.collapsed);
    else if (state.collapsed) {
      shell.removeAttribute('data-expanding');
      shell.setAttribute('data-collapsing', '');
      collapseTimer = setTimeout(() => {
        shell.setAttribute('data-collapsed', '');
        shell.removeAttribute('data-collapsing');
      }, 120);
    } else {
      shell.removeAttribute('data-collapsing');
      shell.removeAttribute('data-collapsed');
      shell.setAttribute('data-expanding', '');
      collapseTimer = setTimeout(() => shell.removeAttribute('data-expanding'), 280);
    }
    save();
    target.setAttribute('aria-label', state.collapsed ? 'Expand sidebar' : 'Collapse sidebar');
    target.setAttribute('title', state.collapsed ? 'Expand sidebar' : 'Collapse sidebar');
    target.setAttribute('aria-expanded', String(!state.collapsed));
    target.focus({ preventScroll: true });
  } else if (command === 'search') {
    openWorkspaceSearch();
  } else if (command === 'clear-filters') {
    state.filters = {};
    renderMain();
    app.querySelector('[data-filter]')?.focus({ preventScroll: true });
  } else if (command === 'skip') {
    event.preventDefault();
    app.querySelector('#main').focus();
  } else if (command === 'theme') {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    renderTheme();
    save();
    notify(state.theme === 'dark' ? 'Dark theme enabled.' : 'Light theme enabled.');
  } else if (command === 'close-dialog') {
    dialog.close();
  } else if (command === 'menu' || command === 'close-nav') {
    setMenu(command === 'menu');
  }
});

document.addEventListener('scroll', event => {
  if (event.target.matches?.('.notice-deck')) updateNoticePosition(event.target);
}, { capture: true, passive: true });

dialog.addEventListener('close', () => {
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
});

function filterChanged(event) {
  const filter = event.target.dataset.filter;
  if (!filter) return;
  state.filters[filter] = event.target.value;
  renderResults(event.type === 'change');
}

function showFieldError(control, invalid) {
  const message = control.closest('label')?.querySelector('.field-error');
  if (!message) return;
  message.id = control.name + '-error';
  message.hidden = !invalid;
  if (invalid) {
    control.setAttribute('aria-invalid', 'true');
    control.setAttribute('aria-describedby', message.id);
  } else {
    control.removeAttribute('aria-invalid');
    control.removeAttribute('aria-describedby');
  }
}

document.addEventListener('invalid', event => showFieldError(event.target, true), true);

document.addEventListener('input', event => {
  if (event.target.matches('#workspace-query')) updateWorkspaceSearch(event.target);
  if (event.target.matches('input[data-filter]')) filterChanged(event);
  if (event.target.matches('.form input, .form textarea')) showFieldError(event.target, false);
});

document.addEventListener('change', event => {
  const target = event.target;
  if (target.id === 'role-select' && Object.hasOwn(roles, target.value)) {
    switchRole(target.value, '#role-select');
  } else if (target.id === 'worker-select') {
    const who = target.form.elements.person;
    who.replaceChildren(...team[target.value].map(name => new Option(name, name, false, name === state.data.assignments[target.value])));
  } else if (target.matches('select[data-filter]')) {
    filterChanged(event);
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  const { action, recordPage, id } = form.dataset;
  if (!action) return;
  event.preventDefault();
  for (const input of form.querySelectorAll('input[required], textarea[required]')) {
    if (input.value.trim()) continue;
    input.value = '';
    input.reportValidity();
    return;
  }
  const values = Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, value.trim()]));
  applyChanges(action, recordPage, id, values);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && app.querySelector('.sidebar[data-open]')) setMenu(false);
  if (event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey ||
      dialog.open || event.target.closest('input, textarea, select, [contenteditable]') ||
      app.querySelector('.sidebar[data-open]')) return;
  const trigger = app.querySelector('.overview-search');
  if (!trigger) return;
  event.preventDefault();
  trigger.focus();
  openWorkspaceSearch();
});
window.matchMedia('(max-width: 760px)').addEventListener('change', event => {
  if (!event.matches && app.querySelector('.sidebar[data-open]')) setMenu(false);
});
window.addEventListener('hashchange', () => navigate(location.hash.slice(1) || 'overview', '', 'replace'));

navigate(location.hash.slice(1) || 'overview', '', 'replace', false);
