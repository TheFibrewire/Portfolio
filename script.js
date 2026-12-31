const tabs = document.querySelectorAll(".nav-link");
const panels = document.querySelectorAll(".tab-panel");
let aboutData;
let worksData;
const projectDialog = document.getElementById("project-dialog");
const projectClosePopover = document.getElementById("project-close-popover");

function showTab(tabName) {
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.tab === tabName));
  panels.forEach(panel => panel.classList.toggle("active", panel.id === tabName));
  history.replaceState(null, "", `#${tabName}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function projectSlug(project) {
  return project.slug || slugify(project.title);
}

function showProjectPage(project, pushHistory = true) {
  document.getElementById("project-page-type").textContent = project.type;
  document.getElementById("project-page-title").textContent = project.title;
  document.getElementById("project-page-source").textContent = project.source;
  document.getElementById("project-page-description").textContent = project.description;
  const cover = document.getElementById("project-page-cover");
  cover.src = project.thumbnail;
  cover.alt = `${project.title} project cover`;
  if (pushHistory) history.pushState(null, "", `#project/${projectSlug(project)}`);
  projectDialog.showModal();
  if (typeof projectClosePopover.showPopover === "function") projectClosePopover.showPopover();
  renderProjectPDF(project);
}

function closeProject() {
  if (typeof projectClosePopover.hidePopover === "function" && projectClosePopover.matches(":popover-open")) {
    projectClosePopover.hidePopover();
  }
  if (projectDialog.open) projectDialog.close();
  history.replaceState(null, "", "#my-works");
  showTab("my-works");
}

function routeFromHash() {
  const hash = location.hash.slice(1);
  if (hash.startsWith("project/")) {
    const slug = hash.slice(8);
    const project = worksData?.projects.find(item => projectSlug(item) === slug);
    if (project) {
      tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.tab === "my-works"));
      panels.forEach(panel => panel.classList.toggle("active", panel.id === "my-works"));
      showProjectPage(project, false);
    }
    else showTab("my-works");
    return;
  }
  if (["about", "my-works", "contact"].includes(hash)) {
    if (projectDialog.open) projectDialog.close();
    showTab(hash);
  }
}

tabs.forEach(tab => tab.addEventListener("click", () => showTab(tab.dataset.tab)));
document.querySelectorAll("[data-tab-target]").forEach(button => {
  button.addEventListener("click", () => showTab(button.dataset.tabTarget));
});
document.querySelector(".brand").addEventListener("click", event => {
  event.preventDefault();
  showTab("about");
});

function escapeHTML(value) {
  const element = document.createElement("div");
  element.textContent = value ?? "";
  return element.innerHTML;
}

async function loadJSON(path) {
  const response = await fetch(`${path}?v=20261231-1222`);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return response.json();
}

function renderAbout(data) {
  aboutData = data;
  document.title = `${data.name} | ${data.role}`;
  document.getElementById("brand-name").textContent = data.name;
  document.getElementById("hero-name").textContent = data.name;
  document.getElementById("hero-eyebrow").textContent = data.role;
  document.getElementById("hero-contact").textContent = `${data.location}  |  ${data.phone}  |  ${data.email}`;
  document.getElementById("executive-profile").textContent = data.executiveProfile;
  document.getElementById("education-school").textContent = data.education.school;
  document.getElementById("education-title").textContent = data.education.degree;
  document.getElementById("footer-name").textContent = data.name;
  document.getElementById("profile-image").src = data.profilePicture;

  document.getElementById("awards-list").innerHTML = data.awards.map(award =>
    `<article><strong>${escapeHTML(award.text)}</strong></article>`
  ).join("");

  document.getElementById("experience-list").innerHTML = data.responsibilities.map(item => `
    <article class="experience">
      <div class="experience-date">${escapeHTML(item.period)}</div>
      <div>
        <h3>${escapeHTML(item.header)}</h3>
        ${item.subheading ? `<p class="experience-company">${escapeHTML(item.subheading)}</p>` : ""}
        <ul>${item.items.map(text => `<li>${escapeHTML(text)}</li>`).join("")}</ul>
      </div>
    </article>
  `).join("");
}

function addPDFText(doc, text, x, y, maxWidth, lineHeight) {
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

function downloadResume() {
  if (!aboutData || !window.jspdf) return;
  const doc = new window.jspdf.jsPDF({ unit: "pt", format: "a4" });
  const left = 48;
  const width = 499;
  let y = 52;
  const lineHeight = 13;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  y = addPDFText(doc, aboutData.name, left, y, width, lineHeight) + 8;
  doc.setFontSize(11);
  y = addPDFText(doc, aboutData.role, left, y, width, lineHeight) + 5;
  doc.setFont("helvetica", "normal");
  y = addPDFText(doc, `${aboutData.location}  |  ${aboutData.phone}  |  ${aboutData.email}`, left, y, width, lineHeight) + 18;

  const section = (heading, text) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    y = addPDFText(doc, heading, left, y, width, lineHeight) + 5;
    doc.setFont("helvetica", "normal");
    y = addPDFText(doc, text, left, y, width, lineHeight) + 15;
  };

  section("Executive Profile", aboutData.executiveProfile);
  doc.setFont("helvetica", "bold");
  y = addPDFText(doc, "Current Responsibilities", left, y, width, lineHeight) + 8;
  aboutData.responsibilities.forEach(item => {
    doc.setFont("helvetica", "bold");
    y = addPDFText(doc, item.header, left, y, width, lineHeight) + 3;
    doc.setFont("helvetica", "normal");
    if (item.subheading) y = addPDFText(doc, item.subheading, left, y, width, lineHeight) + 3;
    item.items.forEach(text => {
      y = addPDFText(doc, text, left, y, width, lineHeight) + 7;
      if (y > 770) {
        doc.addPage();
        y = 52;
      }
    });
    y += 8;
  });
  section("Education", `${aboutData.education.degree}\n${aboutData.education.school}`);
  doc.setFont("helvetica", "bold");
  y = addPDFText(doc, "Recognition & Awards", left, y, width, lineHeight) + 8;
  doc.setFont("helvetica", "normal");
  aboutData.awards.forEach(award => {
    y = addPDFText(doc, award.text, left, y, width, lineHeight) + 7;
  });
  doc.save("Abraham_Dipin_Jacob_Resume.pdf");
}

document.getElementById("resume-download").addEventListener("click", downloadResume);

async function renderProjectPDF(project) {
  const pages = document.getElementById("document-pages");
  pages.innerHTML = "";

  try {
    if (!window.pdfjsLib) throw new Error("PDF.js could not be loaded.");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "./assets/vendor/pdfjs/pdf.worker.min.js";
    const pdfjsLib = window.pdfjsLib;
    const pdf = await pdfjsLib.getDocument(project.documentPdf).promise;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pageWidth = Math.min(document.getElementById("document-pages").clientWidth, 1400);
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      const renderScale = Math.max(1.35, pageWidth / baseViewport.width) * dpr;
      const viewport = page.getViewport({ scale: renderScale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.min(pageWidth, viewport.width / dpr)}px`;
      canvas.setAttribute("aria-label", `Document page ${pageNumber}`);
      pages.appendChild(canvas);
      await page.render({
        canvasContext: canvas.getContext("2d"),
        viewport
      }).promise;
    }
  } catch (error) {
    console.error(error);
    pages.innerHTML = `<p class="document-error">The full design document could not be opened. ${escapeHTML(error.message)}</p>`;
  }
}

function renderWorks(data) {
  worksData = data;
  document.getElementById("works-intro").textContent = data.introduction;
  const grid = document.getElementById("project-grid");
  grid.innerHTML = data.projects.map((project, index) => `
    <article class="project-card">
      <button class="project-open" data-project="${index}" aria-label="Open ${escapeHTML(project.title)} details">
        <img src="${escapeHTML(project.thumbnail)}" alt="${escapeHTML(project.title)} thumbnail">
        <span class="project-type">${escapeHTML(project.type)}</span>
        <h2>${escapeHTML(project.title)}</h2>
        <span class="project-source">${escapeHTML(project.source)}</span>
        <p>${escapeHTML(project.description)}</p>
        <span class="project-action">View →</span>
      </button>
    </article>
  `).join("");
  grid.querySelectorAll(".project-open").forEach(button => {
    button.addEventListener("click", () => showProjectPage(data.projects[Number(button.dataset.project)]));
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

document.getElementById("document-pages").addEventListener("contextmenu", event => event.preventDefault());
document.getElementById("project-close").addEventListener("click", closeProject);
projectDialog.addEventListener("click", event => {
  if (event.target === projectDialog) closeProject();
});
projectDialog.addEventListener("cancel", event => {
  event.preventDefault();
  closeProject();
});
window.addEventListener("hashchange", routeFromHash);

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
    routeFromHash();
  } catch (error) {
    console.error(error);
    document.getElementById("hero-contact").textContent = "Content could not be loaded. Serve the site through GitHub Pages or a local web server.";
  }
}

document.getElementById("year").textContent = new Date().getFullYear();
initialize();

