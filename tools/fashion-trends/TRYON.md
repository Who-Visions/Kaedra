# Body-template try-on: molding any garment onto Kaedra's body

Dave's idea: the bikini shots show her body, so her body becomes the
template any garment in the world can be molded onto. The trend records in
`trends.db` supply the garment; the bikini renders supply the body.

## The body reference set

All in `~/workspace/your_files/kaedra-renders/`:

| File | View | Why it is a template |
|---|---|---|
| `01-front-bikini-poolside.png` | Front, full body | Primary front template. Halter bikini, minimal coverage, face and figure visible. |
| `02-back-bikini-poolside.png` | Back, full body | Primary back template. |
| `28-night-thong-bikini-gold-front.webp` | Front, studio | Front studio template, gold-front thong, hands on hips. |
| `29-night-bikini-low-angle-over-shoulder.webp` | Back, over-shoulder | Back template with gaze over the shoulder. |
| `12-night-front-studio.png` | Front, halter + mini skirt | Front template with a skirted lower half. |
| `38-night-mini-skirt-front-studio-face-fix.webp` | Front, face-fixed | Best facial parity of the front templates. |

Front and back pairs matter: a garment needs both sides to mold
correctly, and the bikini gives both with nothing in the way.

## Routes (proven vs proposed)

| Route | Status | Notes |
|---|---|---|
| Media image generation (avatar identity reference + garment reference) | PROVEN live | The route used for renders 20-30 and the face fixes on 2026-12-07. The avatar file is the identity reference; the trend garment (or a reference photo of it) is the outfit reference. Works now, no subscription. This is the working try-on today. |
| Try-On Diffusion via RapidAPI (`try-on-diffusion.p.rapidapi.com`, POST `/try-on-file`, POST `/try-on-url`) | BLOCKED, untested live | BASIC free, 100 calls/month. Needs a RapidAPI Hub subscription first (same 403 block as the news API). Do not claim it works until a subscribed call succeeds. When live: garment image + body-template image in, try-on image out. |
| Local diffusion on this box | PROPOSED, unproven | Box is 7.9 GB RAM, CPU-only. No local diffusion model is installed or tested. Do not claim it works. |
| Fashion API4AI detection | PROVEN live (enrichment only) | Detects garment pieces in a photo; it does not try anything on. Use it to verify a try-on result's pieces, not to produce one. |

## Workflow (trend record → worn garment)

1. `trends.py list --verdict hot` picks what is hot.
2. A garment image is sourced for the trend (reference photo, or a
   generated garment swatch).
3. Try-on runs on the proven route: media generation with the avatar as
   identity reference and the body-template render as the pose reference,
   or Try-On Diffusion once it is subscribed and verified.
4. The result is checked (fashion detector reads its pieces; face checked
   against the avatar) and, on Dave's yes, added to the Dressing Room rail
   like any other render. No rail add happens without his yes.

## What is NOT claimed

- Try-On Diffusion has never been called successfully. Any try-on result
  shown before a subscribed test is from the media-generation route.
- The body template is Kaedra's rendered body, not a measured 3D model.
  Fit is visual, not tailored.
- No garment is ever auto-added to the Dressing Room. Dave approves each one.
