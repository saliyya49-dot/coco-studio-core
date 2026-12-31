# Coco Studio Core ✦

A lightweight, open-source, local-first creative project organizer.

**Status:** early prototype (v0.4.0). This is a useful starting point, not yet a widely adopted or production-hardened tool.

## Features
- Create, edit and delete creative projects, each with a custom color.
- Add, edit and delete tasks, mark them as completed, assign optional priorities and due dates, filter by status, and search task titles.
- Select a project to focus its task list.
- View live counts of projects, open tasks, and completed tasks.
- Store workspace data locally in your browser using `localStorage`.
- Export your projects and tasks to JSON; import a backup with schema validation.
- Responsive layout for mobile and desktop.
- English and Russian interface, with a saved language preference. Existing project names stay untouched.
- Offline application shell via a service worker, plus a web app manifest for optional installation on supported devices.
- No account, backend, analytics, external dependencies, or tracking.

## Try it

Open the live site: **[Coco Studio Core](https://saliyya49-dot.github.io/coco-studio-core/)**.

GitHub Pages is published from `main` at the repository root.

For a local preview, clone or download the repository and open `index.html` in a modern browser. No build tools are needed for core features. **Offline installation requires HTTPS or localhost** (browsers do not permit service workers from `file://`).

### Use it offline on Android

1. Open the live site in Chrome while online so the service worker can cache the interface.
2. Once the page has loaded, you can reopen the app without network access on the same device/browser.
3. Where available, use Chrome's **Install app** or **Add to Home screen** menu. A separate **Install app** button may also appear if the browser offers an install prompt.

Offline availability depends on browser storage, permissions, and the first successful cache. Clearing browser/site data can remove both the downloaded interface and your saved projects. **Export backups regularly.** The application does not sync between devices.

### Language

Use the **EN / RU** selector in the top navigation. The language preference is stored separately from project/task data, so switching languages does not translate or overwrite your own text.


## Automated tests

The repository includes browser regression tests using Playwright. They cover project/task creation, completing tasks, persistence after reload, task filters, JSON export/import, invalid backup handling, and mobile layout, project editing, task search, v1 data compatibility, localization, manifest metadata, offline reload and task metadata.

With Node.js installed, run:

```bash
npm install
npx playwright install chromium
npm test
```

See [GitHub Actions](https://github.com/saliyya49-dot/coco-studio-core/actions) for automated test runs. Passing tests provide useful regression coverage but do not guarantee a bug-free product.

## How to use
1. Select **New project** and give it a name.
2. Select the pencil icon on a project to edit its name, description or color.
3. Select **Add task** to associate tasks with projects, and optionally set a priority and due date.
4. Click a project card to filter your tasks to that project; click it again to view all.
5. Edit a task with its pencil button, including its project, name, priority, or due date.
6. Check tasks off, filter by status, search by task title, and export regular backups.

## Privacy and data safety

Your project/task content is saved **only in your current browser's local storage**, not in this GitHub repository. There is no sync between devices. Upgrading to v0.4.0 retains the existing v1 storage key, project IDs and task IDs. Existing tasks without priority or due date remain intact. Clearing browser/site storage can erase your data, so export a backup if it matters.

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
- [ ] Invite early contributors and document real user feedback
- [x] Project editing and task search
- [x] Task editing, optional priority and due date, overdue highlighting
- [ ] Keyboard-first workflow
- [x] Offline-capable app shell and install manifest (PWA)
- [x] Russian and English interface

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup, tests, and reporting guidelines. See [CHANGELOG.md](./CHANGELOG.md) for documented development milestones. Keep contributions generic and avoid including private creative content.

## License

MIT — see [LICENSE](./LICENSE).

Made with care by [saliyya49-dot](https://github.com/saliyya49-dot).
