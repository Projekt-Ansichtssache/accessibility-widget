---
title: "Introduction"
---

Accessibility Widget by Projekt Ansichtssache is a browser script that adds a floating panel with optional reading, display, focus, and motion controls to a website. It is intended to let visitors adjust the presentation of the current site to their preferences.

The widget is built as a standalone JavaScript IIFE. Add it using a script tag, load it from your own server, or import the npm package from a client-side entry point. It initializes itself when the document is ready, renders its interface in an open Shadow DOM, and stores selected settings in `localStorage` for the site's origin.

It can be added to regular HTML pages and client-rendered JavaScript applications. The package is not a React, Vue, or Angular component and does not provide framework-specific wrappers or a public JavaScript configuration API.

## What it can and cannot do

The widget offers user-controlled presentation tools such as text size and spacing, contrast and color options, reading aids, speech, and reduced-motion behavior. The exact experience depends on browser APIs and the structure of the page.

It does not audit or repair site content, provide missing text alternatives, fix keyboard interactions, or automatically make a site accessible or WCAG-compliant. In particular, it cannot reliably add missing `alt` text to images or controls, provide missing form labels, or make an inaccessible third-party widget usable. Maintain image alternatives and control names in the CMS content, labels in the form or template configuration, and third-party accessibility in the provider's integration or service. This applies when embedding the widget through Joomla, WordPress, or TYPO3 as well as on other sites. The site owner remains responsible for accessible content and functionality. Review the [feature guides](/features/profiles/) and [widget privacy notes for site operators](/legal/widget-privacy/) before integration.

## Supported integration

- **HTML:** add a script tag that points to the pinned jsDelivr file or a self-hosted bundle.
- **JavaScript projects:** install the npm package and import its side-effect entry from browser code.
- **Framework applications:** use a client-side entry point; do not evaluate the bundle during server-side rendering.

Compare the [three bundle variants](/getting-started/bundle-variants/) before choosing a delivery method. The private source repository package has a different version from the published npm package; see [jsDelivr installation](/getting-started/jsdelivr/) for release versioning.

## Version scope

The documentation's feature descriptions are checked against the current repository source. The published npm package is released separately, so check its release notes if you depend on a particular feature.
