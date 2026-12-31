'use strict';

// On a phone the contents start closed. The chapter being read is marked in the list.
const list = document.querySelector('.contents');
if (matchMedia('(max-width: 1000px)').matches) list.open = false;

const links = new Map([...list.querySelectorAll('a')].map((a) => [a.hash.slice(1), a]));
const chapters = [...document.querySelectorAll('main h2')];
let marked;
function mark() {
  const now = chapters.findLast((h) => h.getBoundingClientRect().top < innerHeight / 3) ?? chapters[0];
  const link = now && links.get(now.id);
  if (link === marked) return;
  marked?.removeAttribute('aria-current');
  link?.setAttribute('aria-current', 'true');
  marked = link;
}
addEventListener('scroll', mark, { passive: true });
mark();
