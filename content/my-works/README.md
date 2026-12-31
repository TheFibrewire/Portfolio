# My Works section content

Edit `content.json` to manage project tiles.

- `introduction` — text below the My Works heading.
- `projects` — array of project objects.
- `slug` — unique URL segment for the dedicated project page. If omitted, it is generated from the title.
- `title` — tile and detail title.
- `type` — project category shown on the tile.
- `thumbnail` — path to the tile image.
- `documentPdf` — path to the full project PDF displayed when the tile is opened.
- `description` — tile summary and detail introduction.
- `source` — source or organization shown as the project subheading on the tile and detail.

To add a project:

1. Create `assets/my works/<project-folder>/`.
2. Add a thumbnail image to that folder.
3. Duplicate a project object in `projects`.
4. Change the values, thumbnail path and `documentPdf` path.

Each project tile opens its own hash-routed dedicated page. The page shows the project cover, metadata and description, and renders the PDF in a page-by-page viewer.

Use the Word document only as a source when filling the JSON text fields (`slug`, `title`, `type`, `description`, and `source`). The site does not load or stream Word documents.

Thumbnail images may use any dimensions and are displayed at their native aspect ratio without cropping. For the most consistent Behance-style grid, recommend a 1200 × 675 px (16:9) thumbnail. Larger images are supported; the browser scales them to the available card width.
