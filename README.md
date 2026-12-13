# DOMUS residential website

Two saved versions of the seven-role DOMUS demo are available. Use the numbered tags to start a new design. The matching branches make each version easy to browse in GitHub.

| Checkpoint | Branch | What it contains |
| --- | --- | --- |
| [1 · Original](https://github.com/leelaprasad-s/chat-gpt-ui-for-dumas/tree/checkpoint-1) | `checkpoint/01-original` | The original residential site with Communities, Messages and the two dashboard header bars. |
| [2 · Workspace layout](https://github.com/leelaprasad-s/chat-gpt-ui-for-dumas/tree/checkpoint-2) | `checkpoint/02-workspaces` | Inline page controls, a collapsible sidebar controlled by the DOMUS logo, and account, notification and task buttons in the footer. Navigation spacing is unchanged. |

[Compare checkpoints 1 and 2](https://github.com/leelaprasad-s/chat-gpt-ui-for-dumas/compare/checkpoint-1...checkpoint-2)

Checkpoint 2 descends directly from checkpoint 1. The `our-starting-point` branch and `domus-start-v1` tag preserve the earlier archive of the original site. Its `dist/` files match checkpoint 1 exactly.

## Try an idea without changing a checkpoint

In a clean clone, fetch the tags and pick **one** of these starting points. Give each experiment its own branch name.

```sh
git fetch origin --tags
git switch -c work/new-layout checkpoint-2
```

To start from the original instead, use `git switch -c work/original-variation checkpoint-1` after fetching. Commit changes on that new branch. Keep `main`, the checkpoint branches and tags unchanged until a version is selected for release.

## Run the demo

From the repository root, run the following command and open [the dashboard](http://127.0.0.1:3000/#app/Overview) or [the homepage](http://127.0.0.1:3000/).

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

The site is static. All demo records are fictional, and role switching is simulated. The checkpoints include the complete website in `dist/` and omit private hosting configuration.
