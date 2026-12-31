import * as pdfjsLib from "./assets/vendor/pdfjs/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc = "./assets/vendor/pdfjs/pdf.worker.min.mjs";

const tabs = document.querySelectorAll(".nav-link");
const panels = document.querySelectorAll(".tab-panel");
const dialog = document.getElementById("project-dialog");

function showTab(tabName) {
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.tab === tabName));
  panels.forEach(panel => panel.classList.toggle("active", panel.id === tabName));
  history.replaceState(null, "", `#${tabName}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

tabs.forEach(tab => tab.addEventListener("click", () => showTab(tab.dataset.tab)));
document.querySelectorAll("[data-tab-target]").forEach(button => {
  button.addEventListener("click", () => showTab(button.dataset.tabTarget));
});

function escapeHTML(value) {
  const element = document.createElement("div");
  element.textContent = value ?? "";
  return element.innerHTML;
}

async function loadJSON(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return response.json();
}

function renderAbout(data) {
  document.title = `${data.name} | ${data.role}`;
  document.getElementById("brand-name").textContent = data.name;
  document.getElementById("brand-role").textContent = data.role;
  document.getElementById("hero-name").textContent = data.name;
  document.getElementById("hero-eyebrow").textContent = data.role;
  document.getElementById("hero-location").textContent = data.location;
  document.getElementById("intro-text").textContent = data.introduction;
  document.getElementById("executive-profile").textContent = data.executiveProfile;
  document.getElementById("education-school").textContent = data.education.school;
  document.getElementById("education-title").textContent = data.education.degree;
  document.getElementById("footer-name").textContent = data.name;
  document.getElementById("profile-image").src = data.profilePicture;
  document.getElementById("resume-download").href = data.resumePdf;

  document.getElementById("awards-list").innerHTML = data.awards.map(award =>
    `<article><strong>${escapeHTML(award.title)}</strong><span>${escapeHTML(award.organization)}</span></article>`
  ).join("");

  document.getElementById("experience-list").innerHTML = data.responsibilities.map(item => `
    <article class="experience">
      <div class="experience-date">${escapeHTML(item.period)}</div>
      <div>
        <h3>${escapeHTML(item.role)} · ${escapeHTML(item.organization)}</h3>
        <p class="experience-company">${escapeHTML(item.location)}</p>
        <ul>${item.items.map(text => `<li>${escapeHTML(text)}</li>`).join("")}</ul>
      </div>
    </article>
  `).join("");
}

async function openProject(project) {
  document.getElementById("dialog-source").textContent = `Source: ${project.source}`;
  document.getElementById("dialog-title").textContent = project.title;
  const status = document.getElementById("document-status");
  const pages = document.getElementById("document-pages");
  status.textContent = "Loading full design document…";
  pages.innerHTML = "";
  dialog.showModal();

  try {
    const pdf = await pdfjsLib.getDocument(project.documentPdf).promise;
    status.textContent = `${pdf.numPages} pages · Full design document`;
    const dpr = window.devicePixelRatio || 1;
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1.35 * dpr });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.setAttribute("aria-label", `Document page ${pageNumber}`);
      pages.appendChild(canvas);
      await page.render({
        canvasContext: canvas.getContext("2d"),
        viewport
      }).promise;
    }
  } catch (error) {
    console.error(error);
    status.textContent = "The full design document could not be displayed.";
  }
}

function renderWorks(data) {
  document.getElementById("works-intro").textContent = data.introduction;
  const grid = document.getElementById("project-grid");
  grid.innerHTML = data.projects.map((project, index) => `
    <article class="project-card">
      <button class="project-open" data-project="${index}" aria-label="Open ${escapeHTML(project.title)} details">
        <img src="${escapeHTML(project.thumbnail)}" alt="${escapeHTML(project.title)} thumbnail">
        <span class="project-type">${escapeHTML(project.type)}</span>
        <h2>${escapeHTML(project.title)}</h2>
        <p>${escapeHTML(project.description)}</p>
        <span class="project-source">Source: ${escapeHTML(project.source)}</span>
        <span class="project-action">View full design document →</span>
      </button>
    </article>
  `).join("");
  grid.querySelectorAll(".project-open").forEach(button => {
    button.addEventListener("click", () => openProject(data.projects[Number(button.dataset.project)]));
  });
}

function renderContact(data) {
  document.getElementById("contact-intro").textContent = data.introduction;
  document.getElementById("contact-list").innerHTML = data.items.map(item => {
    const href = item.type === "email" ? `mailto:${item.value}` : item.type === "phone" ? `tel:${item.value.replace(/\s/g, "")}` : item.url;
    const content = `<span>${escapeHTML(item.label)}</span><strong>${escapeHTML(item.value)}</strong>`;
    if (!href) return `<div class="contact-static">${content}</div>`;
    return `<a href="${escapeHTML(href)}" ${item.url ? 'target="_blank" rel="noopener"' : ""}>
      ${content}
    </a>`;
  }).join("");
}

document.getElementById("dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
document.getElementById("document-pages").addEventListener("contextmenu", event => event.preventDefault());

async function initialize() {
  try {
    const [about, works, contact] = await Promise.all([
      loadJSON("content/about/content.json"),
      loadJSON("content/my-works/content.json"),
      loadJSON("content/contact/content.json")
    ]);
    renderAbout(about);
    renderWorks(works);
    renderContact(contact);
  } catch (error) {
    console.error(error);
    document.getElementById("intro-text").textContent = "Content could not be loaded. Serve the site through GitHub Pages or a local web server.";
  }
}

document.getElementById("year").textContent = new Date().getFullYear();
const initialTab = location.hash.slice(1);
if (["about", "my-works", "contact"].includes(initialTab)) showTab(initialTab);
initialize();

