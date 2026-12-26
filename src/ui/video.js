// The demo video (0.28.14; Sujan, 26 Dec 2026), for visitors without CS 1.6: the start screen's row, or the footer's Demo video
// link once a folder is chosen (hlRender in folder.js), plays docs/media/launch.mp4 over the page, from the viewer's own
// site. The <video> is made on the click and taken out on closing, so nothing of it loads before the click or after.
const VIDEO = 'docs/media/launch.mp4';
let vidFrom = null; // the row or the link that opened it
function openVideo(from) {
  if (!$('vidOv').hidden) return;
  vidFrom = from;
  const v = document.createElement('video');
  v.controls = v.autoplay = v.playsInline = true;
  v.onerror = () => { const p = document.createElement('p'); p.textContent = "The video couldn't be played."; v.replaceWith(p); };
  v.src = VIDEO;
  $('vidBox').append(v);
  $('vidOv').hidden = false;
  $('app').inert = true; // Tab stays in the overlay
  v.focus(); // Space and the arrow keys are the video's own
}
function closeVideo(refocus) {
  if ($('vidOv').hidden) return;
  const v = $('vidBox').querySelector('video');
  if (v) { v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); } // stops the download too
  $('bVideoX').nextElementSibling.remove();
  $('vidOv').hidden = true; $('app').inert = false;
  if (refocus && vidFrom) vidFrom.focus();
}
$('vidRow').onclick = () => openVideo($('vidRow'));
$('bVideo').onclick = () => openVideo($('bVideo'));
$('bVideoX').onclick = (e) => closeVideo(!e.detail); // from the keyboard, back to where it was opened
popup({ open: () => !$('vidOv').hidden, inside: (el) => !!el.closest('.vidbox'), close: (how) => closeVideo(how === 'esc') });
// a copy of the page without the site's files (dist/artifact.html, index.html saved alone) has no thumbnail and no video,
// so it shows neither the row nor the link
{
  const t = $('vidThumb'), none = () => $('load').classList.add('novid');
  if (t.complete && !t.naturalWidth) none(); else t.onerror = none;
}
