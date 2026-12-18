Cloudflare Pages option (spec 3.3): Pages advanced mode runs a `_worker.js` directory as the whole site, and `src/index.js` is already its entry.

    mkdir -p dist/_worker.js && cp ../src/*.js dist/_worker.js/
    wrangler pages deploy dist --project-name clock-tower-loop

Bindings (DB) and secrets are the same as the Worker, set in the Pages project settings. Apply the D1 migration first.
