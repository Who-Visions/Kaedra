# Meta Muse Video 2, pattern absorb 2026-12-17

Source Dave sent: YouTube https://www.youtube.com/watch?v=OdyRCvcYy9g, transcript in chat 2026-12-17 20:04 EST. Creator claims checked against web search results the same evening (Higgsfield blog, VentureBeat, CineD). Nothing bought, no account, no Higgsfield signup.

## Verified from sources, not just the creator

- Launched Dec 16, 2026, with Muse Image 2. Rolling out in the Muse app and Meta Model API (muse-video-2.0), plus Higgsfield, fal, Runway.
- 4 to 30 seconds, 720p only, 24 fps, six aspect ratios 21:9 through 9:16, native audio generated with picture: dialogue, music, effects, ambience.
- References: up to 20 images, 5 videos, 5 audio clips. Edit an existing video with references plus prompt. Extend a video, but extension takes no extra references.
- API price $0.08 per second in and out, so 30 seconds is $2.40 before input. Higgsfield 1 credit per second is a launch promo until Dec 22, 2026, not Meta's price. The creator's "dirt cheap, seven times cheaper" rests on that promo.
- Blind arena strength is acting, lifelike people, interaction, faithful edits. Early testing also found action scenes, object handling, faces and bodies drifting. Content Seal invisible watermark on Muse/Meta AI output. Video API excluded from zero data retention, per VentureBeat.

## Prompting invariant (the part worth stealing)

1. Describe the scene, not the parameters. Plain spoken intent, cause and effect, what the audience should see and feel. The model fills blanks like a collaborator, unlike Seedance/Kling style super detailed control prompts. Concrete beats long.
2. Two layers, not one. Simple intent first; add filmmaker vocabulary only where it earns its place (handheld tracking shot, anamorphic lens, realistic destruction physics). Words you don't understand are noise.
3. Don't enhance by reflex. An LLM prompt enhancer can make it worse here, because the model already interprets intent. Our director prompts stay for Flow/Blade lanes; Muse lane wants the whispered version.
4. Never let extend decide story. Extension keeps characters and voice consistent but invents what happens next and drops quality a little. If we extend, we write the next beat exactly.
5. Edit beats regenerate. "Replace the person in video 1 with the person in image 1, keep everything else exactly the same" held timing, voice, and expression. One change named, everything else locked.
6. References carry identity better than adjectives. Creator's own face and voice sample held in a selfie vlog. For us: canonical face crops plus a voice sample, one girl per reference set until multi-girl is tested.

## Map onto NouGen

- SHZRDS and Kaedra talking video: this is Dave's Dec 17 rule already (no voiceover, native video, better scripts, stop sounding like a bot). Acting and interaction are the model's strength, so characters talk in scene and the picture carries it.
- Nou Gen News shorts and desk: 9:16 native, captions still in renderer code, never trust generated text for exact lettering. 720p ceiling means social and shorts, not master.
- Identity: face and body drift in action is documented, so the parity gate and frame checks stay. Skin tone check against still stays. Video does not replace the Blade LoRA; hosted refusals on undressing will presumably hold here too, untested.
- Cost lane: API at $0.08/s is paid, Rule 0.12 says free lanes first. If the Muse app rollout reaches Kaedra's native video tool, that is the free test path. Unverified whether media.generate_video here is already Video 2.

## Parked, awaiting Dave

- One native test: Kaedra scarlet doorway, whispered simple prompt, canonical reference, dialogue in scene, judge acting, skin, identity against still.
- No Higgsfield account or API spend unless Dave names it. Promo deadline Dec 22, 2026 noted only as a date.

## Second source: real face and voice test (same evening)

YouTube https://www.youtube.com/watch?v=QpdAcudxnKs, Higgsfield sponsored, discount code in video, so treat praise as sponsored and failures as the useful part.

- Character sheet, not one photo: front, side, back, plus expressions (laughing, surprised, trying not to laugh). Our rails can build this per girl for free.
- Say what you want to see, not what you don't. Positive direction only.
- Write what the person does, not how they feel. "He tries not to laugh" failed; "press your lips together, let one corner escape, breathe through your nose, recover before they notice" acted. This is the single best tip in either video and it is already how Dave directs.
- Same three references every shot: face, set picture, voice. Consistency comes from the reference pack, not the prompt.
- Voice: 12 to 14 seconds clones close but audible as clone to an audio producer. Better, give a real recording and end the prompt "copy the audio exactly without any changes"; it kept every word and a mouth click. For us: record Kaedra lines once with TTS, then copy-audio into any scene.
- No voice reference means it invents one, accent included. Always supply voice or expect a stranger.
- Rough 3D/blocking video plus photo becomes live action, but it ignores instructions (extra jump, missing spin, giant head until proportions fixed in the blocking). Our Rust pose engine and OpenPose skeletons are the same invariant: geometry first, skin second.
- Many shots in one prompt works (21 shots, 30s, legible consistent sign text) but continuity breaks at endings and between clips (door changes, knock count wrong). Prefer 10 second clips, redo only the broken one, carry a set reference to lock the door.
- Counting and fingers still fail (skipped 7, said 8 with 7 fingers). Hands stay on the check list. Edit keeps original audio clean even when the room floods.
