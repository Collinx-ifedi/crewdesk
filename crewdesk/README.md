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

## Contact form
Sends to contact@crewdeskltd.com through FormSubmit (third party), using the random string
in FORM_ENDPOINT. The site must be hosted. FormSubmit has had outages; test after deploying.

## Before launch
- Confirm rights to every photo, and that each project is Crewdesk's work
- Phone, WhatsApp, street address, team names
- Confirm services, about, mission, values and safety wording
