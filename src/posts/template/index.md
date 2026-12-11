---
title: How a post is written
date: 2026-12-01
description: The template for a post on the blog. It is a draft, so it shows in the dev server and never on the site.
picture: picture.svg
draft: true
---

Every post is a folder in `src/posts`. The name of the folder becomes the address of the post, `/blog/<folder>/`, and the text lives in `index.md` inside it. Copy this folder, rename it and start writing.

## The head of the file

Between the two lines of dashes at the top, one key per line:

- `title`: the title of the post.
- `date`: the day it goes out, written as `2026-12-24`. The blog sorts by it, newest first.
- `description`: one or two sentences for the card on the blog page and for search engines.
- `picture`: a file in the same folder, shown on the card and above the text. 16:9 or 4:3.
- `draft: true`: the post shows only in the dev server. Take the line out to publish it.

## The text

Plain markdown, the same kind GitHub reads. Headings start with `##`, lists with `-`, and a link is written as `[the words](https://example.com)`.

A picture from the folder goes into the text by its file name:

![What the picture shows](picture.svg)

The releases are not written here. Each one gets its page in the changelog by itself, from the notes on GitHub.
