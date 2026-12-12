# DOMUS · Our starting point

This is the original [DOMUS residential website](https://domus-residential.laceypig64.chatgpt.site), published as version 1. The 52 files in `dist/` include the seven role workspaces, Communities and Messages. All demonstration records are fictional. Browser sessions reset when the page reloads.

Keep the `our-starting-point` branch and the `domus-start-v1` tag as recovery references. Make changes in the separate working copy.

## Preview this snapshot

Run this command from the directory containing this file.

    python3 -m http.server 3000 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:3000/ in a browser. No dependencies, login, or build step are needed.

## Recover the original

From an existing checkout that has the tag, use a new worktree so the current files stay in place.

    git worktree add -b restore-domus ../domus-restored domus-start-v1

If you have the offline bundle, run the following in its directory to recover the branch in a fresh folder.

    git clone --branch our-starting-point DOMUS-starting-point.bundle domus-restored

Run `git rev-parse HEAD:dist` inside the recovered folder. The expected Git tree ID of the original website is `244739d952d8ba0bebd3aec8415eb5e8386d7831`.
