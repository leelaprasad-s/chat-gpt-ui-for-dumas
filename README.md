# DOMUS UI prototype

This is the 12 December 2026 checkpoint of the seven-role DOMUS website demo. See [the guide](dist/README.md) for local setup and tests. Only fictional data should be used.

Run from the repository root with Python 3.

    python3 -m http.server 3000 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:3000/ in a browser. The public guide includes the page inventory, role navigation and test results. Private project documentation is excluded.

## Restore this version

Create a fresh local branch from the checkpoint without overwriting any work.

    git fetch origin
    git switch -c restored-domus origin/checkpoint/domus-ui-2026-12-12

Use the separate working branch for changes. The 30 November checkpoint and main branch remain independent.
