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
| Homepage / bio | `_pages/about.html` |
| Homepage news items | `_data/news.yml` |
| Research page | `_pages/research.html` |
| CV page | `_pages/cv.html` (PDF lives in `files/`, path set by `cv_pdf` in `_config.yml`) |
| Publications | `_publications/*.md` (one file per paper) |
| Talks & posters | `_talks/*.md` (one file per talk) |
| Sidebar, site title, social links | `_config.yml` |
| Top navigation bar | `_data/navigation.yml` |
| Images | `images/` |
| PDFs (CV) | `files/` |
| Talk slides | `files/slides/` |
| Disk animations | `assets/js/disk-scenes.js` |
| Site colours, fonts, layout | `_sass/layout/_cosmic.scss` |

## Adding a publication or talk

Copy an existing file in `_publications/` or `_talks/`, rename it to
`YYYY-MM-DD-short-slug.md`, and update the front matter. Publications and talks
appear automatically on their list pages, and talks are grouped by year.

## Adding slides to a talk

1. Put the PDF in `files/slides/`, e.g. `files/slides/2026-06-01-dda57.pdf`.
2. Open the matching file in `_talks/` and set
   `slidesurl: "/files/slides/2026-06-01-dda57.pdf"`.
3. Push. The "Slides coming soon" label turns into a Slides button.

`slidesurl` can also be a full link (Google Drive, Zenodo, etc.).

## Updating the CV

Replace `files/Sudat_Khan_CV (6).pdf`. If the new file has a different name,
update `cv_pdf` (URL-encoded, spaces become `%20`) and `cv_pdf_name` in
`_config.yml`.

## Adding a paper link

When a paper goes on arXiv or is published, set `paperurl` and/or `doi` in its
file in `_publications/`. Buttons appear automatically.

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
