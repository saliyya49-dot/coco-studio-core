# Contributing to Coco Studio Core

Thanks for considering a contribution! This is an early local-first, browser-based project organizer.

## Start here

1. Try the live demo: https://saliyya49-dot.github.io/coco-studio-core/
2. Review [README.md](./README.md) for the current feature set and limitations.
3. Check existing issues to avoid duplicate work.
4. If a feature is substantial, open an issue describing the problem and proposed behavior before writing code.

## Development

Node.js 22+ is recommended for the automated tests.

```bash
npm install
npx playwright install chromium
npm test
```

Core browser functionality is plain HTML, CSS and JavaScript, with no production dependencies.

## Pull requests

- Keep PRs focused and document the behavior changed.
- Include or update relevant Playwright browser tests.
- Ensure `npm test` passes before requesting review.
- Keep the English and Russian translations in sync.
- Preserve existing browser storage under `coco-studio-core:v1` unless an explicit migration is implemented.
- Avoid introducing trackers or uploading user data to servers without an explicit privacy discussion.

## Report bugs responsibly

Describe your browser/device, steps to reproduce, expected behavior, actual behavior and any relevant console errors. If possible, reproduce with generic example content. **Never attach real private projects, unpublished text, passwords, or JSON backups containing personal data.**

## Transparency

This project is independently developed and not affiliated with OpenAI. There are no claims of external maintainers, adoption figures, or established community use. Public contributions and issues should reflect real activity.
