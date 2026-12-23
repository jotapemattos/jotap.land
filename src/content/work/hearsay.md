---
title: "hearsay"
tagline: "Is it me, or is it them? What status pages claim, next to what your own probes see."
description: "A dashboard for the web and the terminal that puts what vendors' status pages claim next to what your own probes see."
pubDate: 2026-12-23
status: live
tags: ["effect", "monitoring"]
repoUrl: "https://github.com/jotapemattos/hearsay"
liveUrl: "https://hearsay.jotapemattos-dev.workers.dev"
draft: false
---

## What is it

When a service you depend on stops working, its status page often still says everything is fine. So is it me, or is it them?

hearsay puts the two sides next to each other: what the vendor's status page **claims**, and what your own **probes** see. A probe is one request from your machine to the service, every 30 seconds while hearsay is open. When the page says all is well but most of the recent probes failed, hearsay calls it a **silent outage**.

It runs in the browser and in the terminal.

## Why I built it

I wanted to study [Effect](https://effect.website).

## Technologies

- **TypeScript**: the language for all of it
- **Effect**: the requests, timeouts, errors and data schemas
- **Effect UI**: the interface of both apps
- **OpenTUI**: draws the terminal app
- **Bun**: runs the terminal app, and manages packages and scripts
- **Vite**: builds the web app
- **Cloudflare Workers**: hosts the web app as static files

## Try it

The web app is at [hearsay.jotapemattos-dev.workers.dev](https://hearsay.jotapemattos-dev.workers.dev). For the terminal app, with [Bun](https://bun.sh) installed:

```sh
bunx @jotapemattos/hearsay
```

Without Bun, there are binaries for macOS, Linux and Windows in the [latest release](https://github.com/jotapemattos/hearsay/releases/latest).
