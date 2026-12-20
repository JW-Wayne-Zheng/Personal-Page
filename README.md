# 👋 Welcome to My Portfolio Page

Hello! I'm Jianwei Zheng (Preferred name: Wayne, Chinese characters: 郑建威). I am a passionate software developer with a keen interest in web development, machine learning, and anything intriguing. This GitHub repository serves as a showcase of my projects, experiments, and contributions to the coding community. Here, you'll find a diverse collection of code that reflects my journey in the tech world.

This is my personal portfolio page, which includes basic information about myself, some of the projects I have worked on in the past, my resume, and reference links to my GitHub and LinkedIn profiles.

## 📝 Get in Touch

I'm always open to collaboration, feedback, and connecting with fellow developers. Feel free to reach out to me through my listed email or LinkedIn.

## 🌐 Connect with Me

- [LinkedIn](https://www.linkedin.com/in/j-wayne-zheng)
- 📧 Email: [zhengwayne911@gmail.com](mailto:zhengwayne911@gmail.com)

## ✍️ Writing posts

Posts are markdown files in `writing/`. To publish one:

1. Add `writing/my-post.md`, starting with:

   ```
   ---
   title: My post
   date: 2026-12-20
   summary: One line for the list (optional)
   ---
   ```

2. Add `"my-post.md"` to `writing/index.json`.

The Writing section stays off the homepage until at least one post is published. The post then appears there and at `/writing/?p=my-post`. Footnotes (`[^1]`) become margin notes. Add `draft: true` to keep a post unlisted, or `math: true` to render `$…$` and `$$…$$` equations. `writing/style-sample.md` is an unlisted draft showing every element.

`.nojekyll` must stay in the repository root, or GitHub Pages will turn the markdown files into HTML and the site won't be able to read them.

## 🗺️ The journey map

The Journey section on the homepage is a small walkable map (`js/journey.js`). Each stop has two parts in `index.html`:

- a `<g class="stop" data-x="…">` in the map's SVG, where `data-x` is its position along the 1000-unit-wide line. Company stops are signposts showing the logo from `assets/img/journey/`, and

- an `<li>` in `<ol class="stops">`, in the same order, holding that stop's story.

Visitors without JavaScript see the `<ol>` as a plain list.

Logo sources: SAP, Salesforce and Temple University from Wikimedia Commons; Penn Mutual from pennmutual.com, recolored to its brand green (#00654f).
