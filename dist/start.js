// Public entry points select an explicit fictional demonstration identity.
const deepDemo = {
  '#community-demo': ['tenant', 'Communities'],
  '#messages-demo': ['tenant', 'Messages'],
  '#moderation-demo': ['community', 'Communities/green/reports'],
}
function launch() {
  const start = deepDemo[location.hash]
  if (start) {
    history.replaceState({}, '', '#home')
    enter(...start)
  } else render()
}
const originalAnnouncement = forms.announce
forms.announce = (v) => {
  if (permitted('announcements') && manages(groupBy('cedar')))
    publish(groupBy('cedar'), 'Announcements', v.title + ' · ' + v.message)
  originalAnnouncement(v)
}
launch()
