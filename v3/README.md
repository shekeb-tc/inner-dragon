# Inner Dragon V3 — Podcast-first concept
Standalone private prototype. V3 preserves the visual style, three-host concept, audience prompts and reflection/sound tools while moving episode discovery to the top of the site. No production GitHub files have been modified.

## Open and review
Open index.html in a browser, or use the standalone HTML distribution. The host feedback studio is in the footer, where comments are saved on the device and exported as JSON. It does not send email or sync notes.

## Publish real podcast content
Edit episodes.js. Add a record only after the hosts approve the actual recording, e.g.:
```js
{
 id: "unique-episode-slug",
 published: true,
 date: "YYYY-MM-DD",
 title: "Approved title",
 description: "Reviewed episode summary",
 topics: ["Awareness"],
 videoUrl: "https://...actual video...",
 audioUrl: "https://...actual audio...",
 transcript: "Reviewed transcript text",
 perspectives: [{name:"Mari",text:"Reviewed summary"}],
 reflection: "Approved episode question",
 relatedLibrary: true,
 relatedSound: true
}
```
The latest published item becomes the featured episode; the archive supports search and topic filtering. Episode details have overview, transcript, and reflection views. The separate demo is never included in the archive. Real URLs must be provided (none were available in the original site at review). The prototype uses external platform links, not a podcast RSS feed, streaming infrastructure, or embedded media player. A podcast host should provide the RSS feed and distribution links; integrate these before public launch. The site does not automate uploading or publishing.

## Review and transition
Approve artwork, host labels/biographies, platform links, questions/privacy disclosure, and actual episode copy; test iOS and Android as well as desktop. For public production remove noindex only after approval, add canonical URL and actual PodcastSeries/PodcastEpisode structured data, and deploy a reviewed branch to GitHub Pages. Never deploy this private prototype over the current site without permission. The journal remains device-local, the sound is demo-generated, and listener submissions are email drafts only. Original external host images remain as URLs with initials fallback.
