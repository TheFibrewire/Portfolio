# My Works section content

Edit `content.json` to manage project tiles.

- `introduction` — text below the My Works heading.
- `projects` — array of project objects.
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

Project source documents are not downloaded by the site. The first project tile opens a large project cover and the full Alarm Assistance UX design PDF in a page-by-page viewer.
