# sudatkhan.github.io

Personal academic website for Sudat Khan, astrophysics Ph.D. student at the
University of Nevada, Las Vegas ([Star & Planet Formation Group](https://unlv-spfg.github.io)).

Live at **<https://sudatkhan.github.io>**.

Built on the [Academic Pages](https://github.com/academicpages/academicpages.github.io)
Jekyll template and served by GitHub Pages, which rebuilds automatically on every
push to `master`.

## Where things live

| What | Where |
|---|---|
| Homepage / bio | `_pages/about.md` |
| Research page | `_pages/research.md` |
| CV | `_pages/cv.md` |
| Publications | `_publications/*.md` (one file per paper) |
| Talks & posters | `_talks/*.md` (one file per talk) |
| Sidebar, site title, social links | `_config.yml` |
| Top navigation bar | `_data/navigation.yml` |
| Images | `images/` |
| PDFs (papers, slides, CV) | `files/` |

## Adding a publication or talk

Copy the existing example file in `_publications/` or `_talks/`, rename it to
`YYYY-MM-DD-short-slug.md`, and update the front matter. The `permalink` must
match the filename. Publications and talks appear automatically on their list
pages and in the CV — no need to add them in two places.

## Editing locally

```bash
bundle install          # first time only
bundle exec jekyll serve --livereload
```

Then open <http://localhost:4000>. Changes to `_config.yml` require restarting
the server; everything else hot-reloads.

You can also just edit files directly on GitHub — Pages will rebuild the site
within a minute or two.

## Notes

- `_site/` is generated output and is gitignored. Never edit it by hand.
- `.github/workflows/scrape_talks.yml` geocodes the `location:` field of each
  talk and commits an updated map to `talkmap/`. It runs only when `_talks/`
  changes. The map is not linked in the navigation; set `talkmap_link: true` in
  `_config.yml` to add a link to it from the Talks page.
- The site theme is set by `site_theme` in `_config.yml`. Options: `default`,
  `air`, `sunrise`, `mint`, `dirt`, `contrast`.

## License

Template is MIT licensed (see `LICENSE`). Site content is © Sudat Khan.
