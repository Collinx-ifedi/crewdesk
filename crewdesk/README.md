# Crewdesk website

## Files
Created: index, services, projects, about, process, contact (.html), README.md
Rewritten: client.js, client.css

## Reused from the old client.js
DOM helpers, HTML escaping, validators, toasts, modal (focus trap), mobile drawer.
Accordion, sticky header and responsive grid patterns were rebuilt in smaller form.

## Removed
Cart, products, checkout, orders, customer accounts, customisation, old API client and the RTR server URL.

## Features
Responsive navigation, sticky header, smooth scroll, scroll reveals, project filters,
project detail with gallery, accordion, validated enquiry form.

## Backend still needed
A form endpoint (CONFIG.FORM_ENDPOINT) accepting JSON POST, with server-side validation and spam limits.
Without it, the form opens the visitor's email app.

## Needed before launch
- Confirm contact@crewdeskltd.com
- Phone, WhatsApp, street address (CONFIG; also appears on contact.html)
- images/hero.jpg, service and project photos
- Real projects (PROJECTS in client.js), team, history, certifications
- Confirm which services, mission, vision, values and safety statements are true
- Testimonials: none supplied, so no section yet
