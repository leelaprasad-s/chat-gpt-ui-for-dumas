export const blocks = {
  A: { name: 'Cedar', level: '4 floors' },
  B: { name: 'Maple', level: '4 floors' },
  C: { name: 'Willow', level: '4 floors' },
};

export const roles = {
  owner: { name: 'Owner', person: 'Aarav Mehta', initials: 'AM', heading: 'Property overview', note: 'Portfolio performance, finances and building leadership.', pages: ['units', 'parking', 'facilities', 'bills', 'maintenance', 'announcements', 'team'], actions: ['appointAdministrator', 'confirmPayment', 'postAnnouncement'], focus: 'bills' },
  admin: { name: 'Administrator', person: 'Maya Rao', initials: 'MR', heading: 'Building operations', note: 'Manage the property, coordinate workers and review payments.', pages: ['units', 'parking', 'facilities', 'bills', 'maintenance', 'announcements', 'team', 'community'], actions: ['appointWorker', 'editListing', 'editParking', 'editFacility', 'confirmPayment', 'postAnnouncement', 'updateTicket', 'createTicket'], focus: 'team' },
  supervisor: { name: 'Building Supervisor', person: 'Dev Iyer', initials: 'DI', heading: 'Building operations', note: 'Track vacancies, parking and ongoing building repairs.', pages: ['units', 'parking', 'facilities', 'maintenance', 'announcements'], actions: ['editListing', 'editParking', 'updateTicket', 'createTicket'], focus: 'maintenance' },
  guard: { name: 'Security Guard', person: 'Ravi Kumar', initials: 'RK', heading: 'Security overview', note: 'Check visitor parking, building access and reported issues.', pages: ['parking', 'facilities', 'maintenance', 'announcements'], actions: ['editParking', 'createTicket'], focus: 'parking' },
  staff: { name: 'Staff / Vendor', person: 'Neha Verma', initials: 'NV', heading: 'Service workspace', note: 'Review your assigned jobs and update their progress.', pages: ['maintenance', 'facilities', 'announcements'], actions: ['updateTicket'], focus: 'maintenance' },
  tenant: { name: 'Tenant', person: 'Ananya Rao', initials: 'AR', heading: 'Resident overview', note: 'Unit A-201 · Cedar block', pages: ['units', 'parking', 'facilities', 'bills', 'maintenance', 'announcements', 'community'], actions: ['submitPayment', 'createTicket'], focus: 'bills' },
  community: { name: 'Community Administrator', person: 'Ananya Rao', heading: 'Community workspace', note: 'Cedar Neighbours · Resident-led group', pages: ['community'], actions: ['resolveReport'], focus: 'community' },
};

export const team = {
  admin: ['Maya Rao', 'Kavya Menon', 'Arjun Bhat'],
  supervisor: ['Dev Iyer', 'Kiran Shah', 'Meera Das'],
  guard: ['Ravi Kumar', 'Vikram Singh', 'Imran Khan'],
  staff: ['Neha Verma', 'Sana Patel', 'Aditi Nair'],
};

export const pages = {
  overview: { label: 'Overview', icon: 'grid' },
  units: { label: 'Units & vacancies', icon: 'building' },
  parking: { label: 'Parking', icon: 'parking' },
  facilities: { label: 'Facilities', icon: 'facility' },
  bills: { label: 'Bills & payments', icon: 'receipt' },
  maintenance: { label: 'Maintenance', icon: 'tool' },
  announcements: { label: 'Announcements', icon: 'megaphone' },
  team: { label: 'Team & roles', icon: 'team' },
  community: { label: 'Community', icon: 'chat' },
  profile: { label: 'Profile', icon: 'team' },
};

export const communityReports = {
  duplicate: { title: 'Duplicate event post', description: 'A member flagged a second copy of the courtyard clean-up event.' },
  misplaced: { title: 'Listing in the discussion feed', description: 'A member flagged a listing that belongs in the swap and lend section.' },
};

export const ticketStatuses = ['Open', 'In progress', 'Resolved'];

export function seed() {
  const vacant = ['A-304', 'B-102', 'B-402', 'C-203'];
  const repair = ['A-401', 'C-302'];
  const units = Object.keys(blocks).flatMap(block =>
    Array.from({ length: 16 }, (_, i) => {
      const floor = Math.floor(i / 4) + 1;
      const apartment = (i % 4) + 1;
      const id = block + '-' + floor + '0' + apartment;
      return {
        id, block, floor,
        type: apartment < 3 ? '2 BHK' : '3 BHK',
        status: vacant.includes(id) ? 'Vacant' : repair.includes(id) ? 'Maintenance' : 'Occupied',
        listed: vacant.includes(id) && id !== 'B-402',
        rent: apartment < 3 ? 23500 : 31500,
      };
    }),
  );
  const parking = Object.keys(blocks).flatMap((block, index) =>
    Array.from({ length: 12 }, (_, i) => {
      const visitor = i >= 10;
      return {
        id: block + '-P' + String(i + 1).padStart(2, '0'),
        block, visitor, tenant: block === 'A' && i === 3,
        status: i < 8 + (index === 0 ? 1 : 0) || (block === 'B' && i === 10) ? 'In use' : 'Available',
      };
    }),
  );
  return {
    units, parking,
    facilities: [
      { id: 'pool', name: 'Swimming pool', block: 'A', icon: 'pool', tone: 'blue', status: 'Open', hours: '6:00 AM – 8:00 PM', location: 'Cedar block · Courtyard level', access: 'Cedar block residents and building staff', description: 'Use the courtyard lift to level G and follow the pool signs beside the changing rooms.' },
      { id: 'court', name: 'Badminton court', block: 'B', icon: 'facility', tone: 'purple', status: 'Open', hours: '7:00 AM – 9:00 PM', location: 'Maple block · Level 1', access: 'Maple block residents and building staff', description: 'Enter through the clubhouse lobby and take the stairs to level 1. Wear indoor court shoes.' },
      { id: 'garden', name: 'Roof garden', block: 'C', icon: 'leaf', tone: 'green', status: 'Open', hours: '6:00 AM – 7:00 PM', location: 'Willow block · Terrace', access: 'Willow block residents and building staff', description: 'Take the north lift to the terrace. The garden gate is next to the seating deck.' },
      { id: 'lounge', name: 'Community lounge', block: 'Shared', icon: 'team', tone: 'amber', status: 'Temporarily closed', hours: '9:00 AM – 8:00 PM', location: 'Clubhouse · Ground floor', access: 'Residents and staff from all blocks', description: 'The lounge is beside the reception desk. Check the announcements for reopening updates.' },
    ],
    bills: [
      { id: 'CH-1126-01', unit: 'A-201', period: 'November 2026', title: 'Monthly rent', amount: 23500, due: '28 Nov 2026', status: 'Due' },
      { id: 'CH-1126-02', unit: 'B-203', period: 'November 2026', title: 'Monthly rent', amount: 31500, due: '28 Nov 2026', status: 'Paid' },
      { id: 'CH-1126-03', unit: 'C-101', period: 'November 2026', title: 'Monthly rent', amount: 23500, due: '28 Nov 2026', status: 'Under review' },
      { id: 'CH-1126-04', unit: 'A-201', period: 'October 2026', title: 'Water bill', amount: 725, due: '10 Nov 2026', status: 'Paid' },
      { id: 'CH-1126-05', unit: 'B-304', period: 'November 2026', title: 'Maintenance charge', amount: 2100, due: '30 Nov 2026', status: 'Paid' },
      { id: 'CH-1126-06', unit: 'C-202', period: 'November 2026', title: 'Maintenance charge', amount: 2100, due: '30 Nov 2026', status: 'Due' },
      { id: 'CH-1026-01', unit: 'A-201', period: 'October 2026', title: 'Monthly rent', amount: 23500, due: '28 Oct 2026', status: 'Paid' },
    ],
    tickets: [
      { id: 'MT-106', title: 'Lift inspection', area: 'Block B · Lift 2', priority: 'High', status: 'In progress', assigned: 'staff', reported: 'supervisor', description: 'Inspect the door sensor and run a test cycle before returning the lift to service.' },
      { id: 'MT-105', title: 'Water pressure in kitchen', area: 'Unit A-201', priority: 'Medium', status: 'Open', assigned: 'staff', reported: 'tenant', description: 'Water pressure drops at the kitchen sink during the morning.' },
      { id: 'MT-104', title: 'Basement lighting', area: 'Block C · Parking', priority: 'Low', status: 'Open', assigned: '', reported: 'guard', description: 'Two lights on the west side of the parking level need replacement.' },
      { id: 'MT-103', title: 'Pool pump service', area: 'Block A · Courtyard', priority: 'Low', status: 'Resolved', assigned: 'staff', reported: 'admin', description: 'Replace the filter and record the pump pressure after service.' },
    ],
    announcements: [
      { id: 'notice-1', title: 'Water tank cleaning', category: 'Maintenance', audience: 'A', date: '26 Nov 2026', description: 'Water supply to Cedar block will be paused from 10:00 AM to 12:00 PM on Saturday, 28 November. Please store enough water in advance.' },
      { id: 'notice-2', title: 'November residents’ meeting', category: 'Community', audience: 'Shared', date: '25 Nov 2026', description: 'Meet in the courtyard on Sunday, 29 November at 5:00 PM to discuss the garden and pedestrian access improvements.' },
      { id: 'notice-3', title: 'Visitor parking reminder', category: 'Parking', audience: 'Shared', date: '23 Nov 2026', description: 'Visitors can use the marked visitor bays after checking in with security at the main gate.' },
    ],
    activity: [
      { icon: 'receipt', tone: 'green', title: 'Rent marked as paid', detail: 'Unit B-203 · November rent', time: '26 Nov', page: 'bills', id: 'CH-1126-02' },
      { icon: 'tag', tone: 'purple', title: 'Unit listed as TO LET', detail: 'Unit A-304 · Cedar block', time: '26 Nov', page: 'units', id: 'A-304' },
      { icon: 'tool', tone: 'amber', title: 'Lift inspection updated', detail: 'Block B · In progress', time: '25 Nov', page: 'maintenance', id: 'MT-106' },
    ],
    assignments: { admin: 'Maya Rao', supervisor: 'Dev Iyer', guard: 'Ravi Kumar', staff: 'Neha Verma' },
  };
}

export function can(state, permission, item) {
  if (!roles[state.role]?.actions.includes(permission)) return false;
  if (permission === 'editListing') return item?.status === 'Vacant';
  if (permission === 'editParking' && state.role === 'guard') return item?.visitor === true;
  if (permission === 'updateTicket' && state.role === 'staff') return item?.assigned === 'staff';
  if (permission === 'submitPayment') return item?.unit === 'A-201' && item.status === 'Due';
  if (permission === 'confirmPayment') return item && item.status !== 'Paid';
  return true;
}

export function visibleItems(state, page) {
  const { role } = state;
  if (!roles[role]?.pages.includes(page)) return [];
  switch (page) {
    case 'units':
      return role === 'tenant' ? state.data.units.filter(unit => unit.id === 'A-201' || unit.listed) : state.data.units;
    case 'parking':
      return role === 'tenant' ? state.data.parking.filter(spot => spot.tenant || spot.visitor || spot.status === 'Available') : state.data.parking;
    case 'facilities':
      return role === 'tenant' ? state.data.facilities.filter(facility => ['A', 'Shared'].includes(facility.block)) : state.data.facilities;
    case 'bills':
      return role === 'tenant' ? state.data.bills.filter(bill => bill.unit === 'A-201') : state.data.bills;
    case 'maintenance':
      if (role === 'staff') return state.data.tickets.filter(ticket => ticket.assigned === 'staff');
      if (role === 'guard' || role === 'tenant') return state.data.tickets.filter(ticket => ticket.reported === role);
      return state.data.tickets;
    case 'announcements':
      return role === 'tenant' ? state.data.announcements.filter(notice => ['A', 'Shared'].includes(notice.audience)) : state.data.announcements;
    default:
      return state.data[page] ?? [];
  }
}
