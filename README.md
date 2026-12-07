# atpluem.github.io

Personal portfolio of **Athispat Phongampai**, Software Engineer at BlueBox Technology.

**Live site:** https://atpluem.github.io/

<p align="center">
  <img src="./website-demo-image/screenshot-desktop.png" alt="Desktop view of the portfolio" width="72%"/>
  &nbsp;
  <img src="./website-demo-image/screenshot-mobile.png" alt="Mobile view of the portfolio" width="22%"/>
</p>

## Features

- **One-page layout** with a sticky nav that highlights the current section and a scroll progress bar
- **Interactive hero** with two diagrams, one per side of my work:
  - *Software development*: Angular · DevExtreme → ASP.NET → EF Core → SQL Server
  - *Data engineering*: Himawari / GSMaP satellite data → Apache Airflow → datasets
- **Map-matching demo**: point at the map and GPS points snap to the road network
- **Experience timeline** with Work / Education filters. It becomes an accordion on mobile.
- **Research** with links to both papers (IEEE Access, International Journal of Geoinformatics)
- **Projects** with category filters and a "show all" toggle
- **Accessible**: keyboard focus styles, skip link, ARIA states, and it respects `prefers-reduced-motion`
- **SEO and sharing**: meta description, Open Graph / Twitter card image, and JSON-LD `Person` data

## Tech

Plain HTML, CSS and JavaScript. There are no frameworks and no build step. Fonts are Inter, Space Grotesk and JetBrains Mono from Google Fonts.

```
.
├── index.html               # all content (static, crawlable)
├── assets/
│   ├── css/style.css        # theme + responsive layout
│   ├── js/script.js         # nav, hero diagrams, demo, filters
│   └── images/              # profile, project images, favicon.svg, og-image.png
└── website-demo-image/      # screenshots for this README
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Updating content

- **Text, experience, projects, certificates:** edit `index.html` directly. Each item is a plain HTML block, so copy an existing one and change the text.
- **New project card:** copy an `<a class="card project">` block and set `data-cat` to one of the filter categories so the filters pick it up.
- **After changing CSS or JS:** bump the `?v=` number on the `style.css` and `script.js` links in `index.html` so browsers load the new files.

## Deploy

GitHub Pages serves the `main` branch. Push and the site updates within a few minutes.

## Credits

The first version of this site was based on the vCard template by [codewithsadee](https://github.com/codewithsadee). The current version is a full redesign.
