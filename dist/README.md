# DOMUS interactive reference

This is a browser prototype with fictional people and properties. Do not put real data in the forms. A reload resets the sample database. No credentials, API keys, database, payment provider, build step or network dependencies are required.

## Run locally

Extract the ZIP. In the directory containing index.html, start a local server with Python 3.

    python3 -m http.server 3000 --bind 127.0.0.1

On Windows, use the Python launcher if available.

    py -m http.server 3000 --bind 127.0.0.1

Open http://127.0.0.1:3000 in a browser. The guide is at http://127.0.0.1:3000/review/ and is linked from the public footer. Stop the server with Ctrl+C.

## Explore

Use Explore demo for the Owner overview or choose any of the seven role cards. View all scenarios includes additional sample identities. The guide covers the cross-role walkthroughs, scope, exploratory design decisions, limitations and validation. It includes a searchable matrix with CSV export. Exports contain the current table filtered by your search.

## Source

- index.html, public.js and style.css define the entry point, public experience and proposed visual system.
- model.js, ui.js and shell.js define demo records, scope projections, shared controls and navigation.
- finance.js, operations.js, residence.js and extensions.js implement the workflow studies.
- assets contains locally served type, branding, illustrations, the prior courtyard image and license notices. The prior website's Hugeicons definitions are in icons.js.
- review/data.js contains static coverage tables, kept separate from application routes.
- tests/check.cjs and tests/flows.cjs are development evidence. For a repeat run use a Linux test environment with Node.js, Playwright and Chromium at /usr/bin/chromium. With the local server active, create an empty work directory in the extracted folder. Run node tests/check.cjs and node tests/flows.cjs from there with the extracted folder as the working directory. No test tools are needed for the demo.

Production permissions require independent trusted enforcement. No real authentication, data retention, private file handling or financial operations are implemented. Do not use this reference as a production service.
