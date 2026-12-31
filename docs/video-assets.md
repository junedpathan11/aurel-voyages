# Aurel Voyages — Hero video assets

**M1 status:** No video is implemented or deployed. The cinematic hero uses the implementation-checked static Amalfi poster (`public/images/amalfi-hero-wide.jpg` for desktop, `public/images/amalfi-hero-portrait.jpg` for mobile) with one finite 4.8-second CSS camera move. Both poster JPEGs have completed independent visual/source-license review; this does not approve a separate video asset or claim upstream-byte verification. This document defines the policy for introducing an optional 8–12 second seamless loop in a later milestone after independent video-asset approval.

## M1 limitation (honest disclosure)

No independently approved, licensed video clip was available within the M1 implementation environment: outbound asset hosts for stock video were not reachable, and the attached concept imagery/storyboard is AI-generated concept art rather than licensed destination footage. M1 retains the local static poster as a design preview; its JPEG source/license review is complete, but that review does not cover video. Video playback is explicitly deferred and is **not** part of the M1 authorization.

## Sourcing and licensing requirements

Use only one of:

1. Original footage produced for Aurel Voyages, with a signed asset transfer/license record; or
2. Stock footage whose license explicitly allows commercial portfolio use, web looping, trimming, compression and derivation (for example, the Pexels Videos License or a purchased commercial license). **Unsplash+ / Getty / iStock watermarked or preview assets are not acceptable** without a confirmed paid license covering web deployment.

For every approved clip, add an entry to `docs/image-attributions.md` and `lib/image-manifest.ts` recording:

- workspace file path and destination represented;
- original source URL and creator/creator handle;
- license name, license URL and date reviewed;
- exact attribution text required by the license (and footer disclosure if required);
- permitted edits (trim, loop, resize, encode) and exact modifications performed;
- approval status and reviewer.

Do not use AI-generated video presented as real destination footage, nor social-media clips or search-result thumbnails with unclear rights.

## Optimization requirements

| Requirement | Target |
|---|---|
| Duration | 8–12 seconds, visually seamless loop (matched first/last frame or cross-dissolve) |
| Resolution | 1920×1080 landscape and art-directed 1080×1920 portrait source |
| Codecs | H.264 (`avc1`) MP4 baseline for broad compatibility, optional AV1/WebM where smaller |
| Audio | **No audio track**; muted, `playsInline`, no autoplay audio under any circumstance |
| Transfer budget | ≤ 6 MB total for the selected rendition on a standard connection |
| Loading | `preload="metadata"`, poster rendered first, video layered only after `canplay`, never blocks first paint |
| Responsive | `<source media>` art direction using the same licensed clip or approved wide/portrait pairs |

## Fallback and accessibility

- The optimized static poster is the immediate, complete hero visual; if the video fails to load, is unsupported, or is blocked by data saver, the poster and deep-teal scrim remain unchanged.
- Under `prefers-reduced-motion: reduce`, do not autoplay video and disable CSS camera drift; show the static poster with all copy and CTAs immediately readable.
- Provide a pause/play control if a looping video is ever displayed for longer than 5 seconds or carries motion that could distract; keep it keyboard accessible with a visible label.
- Mobile performance: avoid video on narrow/slow connections (use `navigator.connection` saveData/effectiveType where available and a conservative byte threshold).
