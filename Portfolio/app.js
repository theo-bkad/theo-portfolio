import { projects, contact } from './projects.js';
import { initViewer } from './viewer.js';

function addContact(target) {
  if (!target) return;
  if (contact.email) {
    const row = document.createElement('p');
    const link = document.createElement('a');
    link.href = 'mailto:' + contact.email;
    link.textContent = contact.email;
    row.append('Email · ', link);
    target.append(row);
  }
  if (contact.linkedin) {
    const row = document.createElement('p');
    const link = document.createElement('a');
    link.href = contact.linkedin;
    link.textContent = contact.linkedin;
    row.append('LinkedIn · ', link);
    target.append(row);
  }
}
addContact(document.getElementById('contact-summary'));
addContact(document.getElementById('contact-details'));

const list = document.getElementById('project-list');
if (list) projects.forEach((project, index) => {
  const article = document.createElement('article');
  article.className = 'project';
  article.id = project.id;
  article.innerHTML = `
    <div class="project-meta"><span class="number"></span><span class="status-tag"></span></div>
    <h3 class="project-title"></h3><p class="description"></p>
    <div class="visual"></div><div class="stats"></div>
    <div class="gallery"></div><section class="process"><h4>Build and verification</h4><div class="process-grid"></div></section>`;
  const find = selector => article.querySelector(selector);
  find('.number').textContent = String(index + 1).padStart(2, '0') + ' / Project';
  find('.status-tag').textContent = [project.tool, project.status].filter(Boolean).join(' · ');
  find('.project-title').textContent = project.title;
  find('.description').textContent = project.description;
  const visual = find('.visual');
  if (project.model || project.fallback) {
    visual.innerHTML = `<div class="viewport"><img class="fallback" alt=""><span class="viewer-status" role="status">Project image</span></div>`;
    const img = visual.querySelector('img');
    if (project.fallback) img.src = project.fallback;
    else img.hidden = true;
    img.alt = project.title + ' preview';
    if (project.model) {
      const toolbar = document.createElement('div');
      toolbar.className = 'toolbar';
      toolbar.innerHTML = `<span>Drag to orbit · Scroll to continue</span><div class="presets" aria-label="Camera presets"><button data-view="iso">Isometric</button><button data-view="front">Front</button><button data-view="rear">Rear</button><button data-view="side">Side</button></div>`;
      visual.append(toolbar);
    }
  }
  for (const [value, label] of project.stats || []) {
    const cell = document.createElement('div');
    const strong = document.createElement('strong'), span = document.createElement('span');
    strong.textContent = value; span.textContent = label;
    cell.append(strong, span); find('.stats').append(cell);
  }
  for (const image of project.images || []) {
    const figure = document.createElement('figure'), img = document.createElement('img'), caption = document.createElement('figcaption');
    img.src = image.src; img.alt = image.caption; img.loading = 'lazy';
    caption.textContent = image.caption;
    figure.append(img, caption); find('.gallery').append(figure);
  }
  for (const [title, body] of project.process || []) {
    const section = document.createElement('article'), h = document.createElement('h5'), p = document.createElement('p');
    h.textContent = title; p.textContent = body;
    section.append(h,p); find('.process-grid').append(section);
  }
  for (const selector of ['.visual','.stats','.gallery','.process']) {
    if (!find(selector).hasChildNodes()) find(selector).hidden = true;
  }
  list.append(article);
  if (project.model) initViewer(visual, project);
  if (project.notes) loadNotes(article, project.notes);
});

async function loadNotes(article, path) {
  try {
    const response = await fetch(path);
    if (!response.ok) return;
    const notes = (await response.text()).replaceAll('Â°','°').replaceAll('â€“','–');
    const headings = ['WHAT I BUILT:', 'CONSTRAINTS & TRADE-OFFS:', 'WHAT BROKE / HARDEST PART & FIX:'];
    const paragraphs = article.querySelectorAll('.process-grid > article p');
    headings.forEach((heading, i) => {
      const start = notes.indexOf(heading);
      if (start < 0 || !paragraphs[i]) return;
      const body = notes.slice(start + heading.length).trim().split(/\r?\n\s*\r?\n/)[0];
      if (body) paragraphs[i].textContent = body;
    });
  } catch { /* Project descriptions remain available offline. */ }
}

