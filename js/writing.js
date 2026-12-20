// Writing lives in /writing as markdown files, listed in /writing/index.json.
// Each file opens with a small header:
//
//   ---
//   title: On research agents
//   date: 2026-12-20
//   summary: One line for the list (optional).
//   draft: true        (optional: hidden from lists, still readable at its URL)
//   math: true         (optional: renders $…$ and $$…$$ with KaTeX)
//   ---
//
// Footnotes written as [^1] … [^1]: text become notes in the margin.

export const WRITING = new URL('../writing/', import.meta.url);

const MARKED = 'https://cdn.jsdelivr.net/npm/marked@15.0.12/lib/marked.esm.js';
const KATEX = 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/';

export async function loadPosts({ drafts = false } = {}) {
    const res = await fetch(new URL('index.json', WRITING), { cache: 'no-cache' });
    if (!res.ok) throw new Error(`writing/index.json: ${res.status}`);
    const files = await res.json();
    const posts = await Promise.all(files.map(async (file) => {
        const r = await fetch(new URL(file, WRITING), { cache: 'no-cache' });
        if (!r.ok) throw new Error(`writing/${file}: ${r.status}`);
        const { meta, body } = parseFrontMatter(await r.text());
        return {
            slug: file.replace(/\.md$/, ''),
            title: meta.title || file,
            date: meta.date || '',
            summary: meta.summary || '',
            draft: meta.draft === 'true',
            math: meta.math === 'true',
            body
        };
    }));
    return posts
        .filter((post) => drafts || !post.draft)
        .sort((a, b) => b.date.localeCompare(a.date));
}

export function postHref(slug) {
    return new URL(`?p=${encodeURIComponent(slug)}`, WRITING).href;
}

export function renderIndex(list, posts, { summaries = false } = {}) {
    if (!posts.length) {
        list.innerHTML = '<li><span class="empty">Essays and notes will appear here.</span></li>';
        return;
    }
    list.replaceChildren(...posts.map((post) => {
        const li = document.createElement('li');
        const time = document.createElement('time');
        time.dateTime = post.date;
        time.textContent = formatDate(post.date, 'short');
        const link = document.createElement('a');
        link.href = postHref(post.slug);
        link.textContent = post.title;
        li.append(time, link);
        if (summaries && post.summary) {
            const summary = document.createElement('span');
            summary.className = 'summary';
            summary.textContent = post.summary;
            li.append(summary);
        }
        return li;
    }));
}

export async function renderPost(target, post) {
    const { marked } = await import(MARKED);
    let md = post.body;

    // Keep math away from the markdown parser, which would eat underscores and backslashes.
    const math = [];
    if (post.math) {
        md = md.replace(/\$\$[\s\S]+?\$\$|(?<![\\$])\$(?!\s)[^$\n]+?(?<!\s)\$/g,
            (m) => `MATHTOKEN${math.push(m) - 1}END`);
    }

    // Footnotes become margin notes, using the same markup as the homepage.
    const notes = {};
    md = md.replace(/^\[\^([^\]\s]+)\]:[ \t]+(.*(?:\n[ \t]+\S.*)*)/gm, (_, id, text) => {
        notes[id] = text.replace(/\n[ \t]+/g, ' ').trim();
        return '';
    });
    // Each note is rendered on its own and parked behind a token, so the main parse leaves it alone.
    const sidenotes = [];
    md = md.replace(/\[\^([^\]\s]+)\]/g, (m, id) => {
        if (!(id in notes)) return m;
        const key = `n-${post.slug}-${sidenotes.length + 1}`;
        sidenotes.push(`<label for="${key}" class="sn-ref"></label><input type="checkbox" id="${key}" class="sn-toggle"><span class="sidenote">${marked.parseInline(notes[id])}</span>`);
        return `SNTOKEN${sidenotes.length - 1}END`;
    });

    let html = marked.parse(md).replace(/SNTOKEN(\d+)END/g, (_, i) => sidenotes[i]);
    if (math.length) html = html.replace(/MATHTOKEN(\d+)END/g, (_, i) => escapeHtml(math[i]));
    target.innerHTML = html;

    // An image alone on a line becomes a figure; its title becomes the caption.
    target.querySelectorAll('p').forEach((p) => {
        const img = p.querySelector(':scope > img:only-child');
        if (!img || p.textContent.trim()) return;
        const figure = document.createElement('figure');
        figure.append(img);
        if (img.title) {
            const caption = document.createElement('figcaption');
            caption.textContent = img.title;
            figure.append(caption);
            img.removeAttribute('title');
        }
        p.replaceWith(figure);
    });

    // Headings get anchors so sections can be linked to.
    target.querySelectorAll('h2, h3').forEach((h) => {
        h.id ||= h.textContent.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    });

    target.querySelectorAll('a[href^="http"]').forEach((a) => {
        if (new URL(a.href).origin === location.origin) return;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
    });

    if (math.length) {
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = `${KATEX}katex.min.css`;
        document.head.append(css);
        const { default: renderMathInElement } = await import(`${KATEX}contrib/auto-render.mjs`);
        renderMathInElement(target, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ],
            throwOnError: false
        });
    }
}

export function parseFrontMatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!match) return { meta: {}, body: text };
    const meta = {};
    for (const line of match[1].split(/\r?\n/)) {
        const i = line.indexOf(':');
        if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
    }
    return { meta, body: text.slice(match[0].length) };
}

export function formatDate(iso, style = 'long') {
    const [y, m, d] = String(iso).split('-').map(Number);
    if (!y) return iso;
    const date = new Date(y, (m || 1) - 1, d || 1);
    return style === 'short'
        ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function escapeHtml(text) {
    return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
