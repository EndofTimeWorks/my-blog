# Astro Starter Kit: Minimal

```sh
bun create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `bun install`             | Installs dependencies                            |
| `bun dev`             | Starts local dev server at `localhost:4321`      |
| `bun build`           | Build your production site to `./dist/`          |
| `bun preview`         | Preview your build locally, before deploying     |
| `bun astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `bun astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## Post publication dates

Use quoted ISO values in post frontmatter:

- `pubDate: "2026-12-15"` for a calendar date when the time is unknown.
- `pubDate: "2026-12-15T22:03:03-07:00"` (equivalent to `"2026-12-16T05:03:03Z"`) when the exact time is known.
- Use the same format for optional `archiveDate`.

The blog displays dates in `America/Phoenix`, regardless of the server's time zone. Exact timestamps retain their original instant for sorting and RSS; date-only entries use Arizona midnight as an ordering and RSS convention, not as a claim about the actual publication time. The date-only convention assumes modern Arizona dates (UTC-07:00). `/posts.json` retains its existing ISO `pubDate` field and includes a `publicationDate` calendar string for consumers that display the author's local publication date.
