---
title: Style sample
date: 2026-12-14
summary: Every element a post can use, so you can see how writing will look.
draft: true
math: true
---

This draft is not listed anywhere. It exists so you can see how a post is typeset before you publish one: open it at `/writing/?p=style-sample`, and delete it whenever you like.

A paragraph is set in Source Serif at a comfortable measure. Footnotes become notes in the margin,[^margin] the way a well-made book handles asides, and fold into the text on a phone.

## A section heading

Lists work as expected:

- Short points
- Separate ideas
- A [link to another site](https://github.com/JW-Wayne-Zheng) opens in a new tab

> A quotation is set apart with a thin rule and italics.

### A smaller heading

Inline `code` uses a monospace face, and code blocks keep their formatting:

```python
def loss(real, fake):
    return bce(ones_like(real), real) + bce(zeros_like(fake), fake)
```

With `math: true` in the header, equations render properly, inline like $\mathcal{L}_{cyc} = \lVert F(G(x)) - x \rVert_1$ or on their own line:

$$
\mathcal{L}(G, F, D_X, D_Y) = \mathcal{L}_{GAN}(G, D_Y, X, Y) + \mathcal{L}_{GAN}(F, D_X, Y, X) + \lambda \mathcal{L}_{cyc}(G, F)
$$

An image on its own line becomes a figure, and its title becomes the caption.[^paths]

![A photo and the painting the model made from it](../assets/img/portfolio/portfolio-1.png "Plate from the Painting Converter write-up.")

| Model | Use |
| --- | --- |
| Generator | Photo to painting |
| Discriminator | Real or generated |

---

That's everything.

[^margin]: Like this one. Write `[^name]` in the text and `[^name]: the note` anywhere below it.
[^paths]: Image paths are relative to the `writing` folder, so a picture saved next to the post is just `![caption](picture.png)`.
