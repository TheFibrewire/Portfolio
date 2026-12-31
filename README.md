# Abraham Dipin Jacob — GitHub Pages Portfolio

A static, dark-theme portfolio with editable JSON content.

## Publish

1. Push this repository to GitHub.
2. Open **Settings → Pages**.
3. Set **Deploy from a branch** to the `main` branch and `/ (root)`.
4. Save. GitHub will show the public Pages URL.

## Edit content

Each section owns its JSON and instructions:

- `content/about/` — About profile, resume link, education, responsibilities and awards.
- `content/my-works/` — project tiles, thumbnails, descriptions, sources and full project PDF paths.
- `content/contact/` — email, phone and location links.

Open the `README.md` inside each folder for exact field instructions.

## Profile picture

Replace `assets/profile-picture/profile-picture.png` with your photo, or add a JPG/PNG and update `profilePicture` in `content/about/content.json`.

## Header logo

The header logo container uses `assets/logo/logo.svg`. Replace that file or update the `src` in `index.html`.

## Resume PDF

The Download resume PDF button generates the PDF directly from `content/about/content.json`. Edit the About JSON and the website and downloaded PDF use the same text.

## Add more projects

Duplicate a project object in `content/my-works/content.json`. Add its thumbnail and full project PDF to `assets/my works/<project-folder>/`, then update the JSON. Project PDFs are displayed in a page-by-page viewer with no download control.

## Preview locally

Run `python -m http.server 8000` from this repository, then open `http://localhost:8000`.
