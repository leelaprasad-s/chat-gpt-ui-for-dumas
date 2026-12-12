const { chromium } = require('playwright'),
  fs = require('fs')
;(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  p.on('pageerror', (e) => console.log('ERROR', e))
  await p.goto('http://localhost:3000/')
  await p.evaluate(() => document.fonts.ready)
  const report = []
  for (let width of [390, 360, 768, 1024, 1280, 1440, 1920]) {
    await p.setViewportSize({ width, height: 940 })
    const r = await p.evaluate(() => {
      const problem = [],
        routes = []
      function check(key, t) {
        if (document.body.scrollWidth > innerWidth + 1)
          problem.push([key, t, document.body.scrollWidth])
        for (let c of document.querySelectorAll('[data-do]')) {
          const [act, c1] = c.dataset.do.split(':')
          if (
            !actions[act] ||
            (act === 'go' && !destinations().includes(c1.split('/')[0]))
          )
            problem.push([key, t, c.dataset.do])
        }
        for (let c of document.querySelectorAll('form'))
          if (!forms[c.dataset.form.split(':')[0]])
            problem.push([key, t, c.dataset.form])
        routes.push([
          key,
          t,
          document.body.innerText.includes('Concept preview')
            ? 'Concept preview'
            : 'Demo',
        ])
      }
      for (let k of [
        'home',
        'product',
        'listings',
        'pricing',
        'about',
        'help',
        'features',
        'roles',
      ]) {
        nav('#' + k)
        check('Public', k)
      }
      for (let key in scenarios) {
        enter(key)
        let list = destinations()
        if (list.includes('Workforce'))
          list.push(
            ...Object.entries(categories).flatMap(([k, n]) => [
              workerPath(k),
              ...n.map((x) => workerPath(k, x)),
            ]),
            'Workforce/Staff & vendors',
          )
        if (list.includes('Work orders'))
          list.push(...myJobs().map((i) => 'Work orders/' + i))
        if (list.includes('Private documents'))
          list.push(
            ...docs.flatMap(([t]) => [
              'Private documents/' + t,
              'Private documents/' + t + '/Versions',
            ]),
          )
        if (list.includes('Management team'))
          list.push(...people.map(([n]) => 'Management team/' + n))
        for (let t of list) {
          try {
            go(t)
            if (page !== t.split('/')[0]) problem.push([key, t, 'denied'])
            check(key, t)
          } catch (e) {
            problem.push([key, t, e.message])
          }
        }
      }
      return { problem, routes }
    })
    report.push([width, r.routes.length, r.problem.length])
    console.log(width, r.routes.length, r.problem.length, r.problem.slice(0, 8))
    fs.writeFileSync('work/pages.json', JSON.stringify(r.routes))
    fs.writeFileSync('work/errors' + width + '.json', JSON.stringify(r.problem))
  }
  fs.writeFileSync('work/checks.json', JSON.stringify(report))
  await browser.close()
})()
