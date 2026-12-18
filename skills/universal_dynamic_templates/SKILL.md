# Universal Dynamic Templates

## Start from one runtime config

- Check for an existing template and config schema before you build a new surface for a new subject.

- Define one config schema for brand, subject, palette, labels, data source and feature flags before you build the views.

- Resolve subject specific values from that config at runtime so rebranding stays a config change and never becomes a code hunt.

- Keep personal and owner names out of resellable product UI and use generic labels such as Approval, Approved and Owner verdict.

- Add a new subject by adding config and data, not by copying components or hardcoding a second room.

## Build review into the product

- Ship approve and disapprove controls inside the surface whenever the user must judge many items, instead of asking for item by item verdicts in chat.

- Show approved, rejected and unreviewed counts with filters and a fast review path.

- Add fullscreen inspect for image review with pinch zoom, double tap, pan, Fit and 100 percent views.

- Keep the verdict controls reachable inside the zoom view so inspection and approval stay in one flow.

- Preserve existing verdicts and counts across rebuilds and verify the totals before and after the change.

## Verify the rebrand path

- Swap the config to a second brand, subject and palette and verify the surface rebrands with no code edits.

- Search the rendered surface for leftover names, labels and palette values from the first subject.

- Test approve, reject, filter, zoom and persistence on a real item before you report the build done.

- Report the config fields, the preserved counts and the rebrand check result, and name anything still hardcoded as an open limitation.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Pilot the template on one subject, then instantiate a second subject by config only to prove the template is universal before you build more views.

- Keep subject data in a manifest the config points at, so a new subject adds data files instead of new components.
