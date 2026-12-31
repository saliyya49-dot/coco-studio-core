# Coco Studio Core ✦

A lightweight, open-source, local-first creative project organizer.

**Status:** early prototype (v0.2.0). This is a useful starting point, not yet a widely adopted or production-hardened tool.

## Features
- Create, edit and delete creative projects, each with a custom color.
- Add and delete tasks, mark them as completed, filter by status, and search task titles.
- Select a project to focus its task list.
- View live counts of projects, open tasks, and completed tasks.
- Store workspace data locally in your browser using `localStorage`.
- Export your projects and tasks to JSON; import a backup with schema validation.
- Responsive layout for mobile and desktop.
- No account, backend, analytics, external dependencies, or tracking.

## Try it

Open the live site: **[Coco Studio Core](https://saliyya49-dot.github.io/coco-studio-core/)**.

To enable it:
1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose **main** and **/(root)**, then click **Save**.
4. Once deployment succeeds, open the link above.

For a local preview, clone or download the repository and open `index.html` in a modern browser. No build tools are needed.

## Automated tests

The repository includes browser regression tests using Playwright. They cover project/task creation, completing tasks, persistence after reload, task filters, JSON export/import, invalid backup handling, and mobile layout, project editing, task search and v1 data compatibility.

With Node.js installed, run:

```bash
npm install
npx playwright install chromium
npm test
```

See [GitHub Actions](https://github.com/saliyya49-dot/coco-studio-core/actions) for automated test runs. Passing tests provide useful regression coverage but do not guarantee a bug-free product.

## How to use
1. Select **New project** and give it a name.
2. Select the pencil icon on a project to edit its name, description or color.\n3. Select **Add task** to associate tasks with projects.
3. Click a project card to filter your tasks to that project; click it again to view all.
4. Check tasks off, filter by status, and export regular backups.

## Privacy and data safety

Your project/task content is saved **only in your current browser's local storage**, not in this GitHub repository. There is no sync between devices. Upgrading to v0.2.0 retains the existing v1 storage key and projects. Clearing browser/site storage can erase your data, so export a backup if it matters.

**Do not commit private personal projects, unpublished manuscripts, credentials, API keys, or confidential materials to the public repository.** Any content pushed to this repository is publicly readable.

This application is an independent open-source prototype. It is **not affiliated with OpenAI**. Publishing it does not imply eligibility for any OpenAI subscription or grant program.

## Roadmap
- [x] Project dashboard
- [x] Task tracking and completion
- [x] Mobile-responsive interface
- [x] Local-first storage
- [x] JSON backup and restore
- [x] Browser regression tests (project/task basics, export/import and mobile view)
- [ ] Full accessibility review
- [x] Project editing and task search
- [ ] Keyboard-first workflow
- [ ] Optional offline installation (PWA)
- [ ] Internationalization

## Contributing

Issues and pull requests are welcome. Please describe expected behavior and reproduction steps for bugs. Keep contributions generic and avoid including private creative content.

## License

MIT — see [LICENSE](./LICENSE).

Made with care by [saliyya49-dot](https://github.com/saliyya49-dot).
