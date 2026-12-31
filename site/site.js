'use strict';

// The comparison: what each event does to a typical app and to Ratatosk.
const EVENTS = {
  normal: [
    'Everything passes through the company. It works well, as long as the company does, and as long as you can reach it.',
    'Every computer talks to the others. A small helper called a tracker let them find each other. It only stays to help if two of them can’t connect directly.',
  ],
  closes: [
    'The servers are switched off, and the app stops for everyone on the same day. Your group and its history go with it, unless you saved a copy in time.',
    'There’s no company in the middle to close. If our own tracker disappeared, friends who are connected directly would carry on, and a group can move to a tracker run by anyone else. Your messages are on your own computers.',
  ],
  blocked: [
    'One block at the company’s address cuts off everyone in the country at once.',
    'A blocked tracker goes dark, but friends who are connected directly carry on, and the group can switch to another one. A country that hunts for this kind of traffic can still make it hard.',
  ],
  breach: [
    'Whatever the company has stored about its users can be copied in one go: contact details, documents, and messages if they can be read there.',
    'Someone who breaks into a tracker can see which internet addresses are using it, when, and which ones belong together. No names, no messages, no documents, because the tracker never had them.',
  ],
  rules: [
    'New terms, new prices or new ads apply to everyone. You accept them or you leave, and leaving means losing your group.',
    'Nothing changes on your computer until you choose to install it. There’s no account that can be held over you, and anyone may take the code and keep a version the way they like it.',
  ],
};

const demo = document.getElementById('demo');
const events = document.getElementById('events');
function showEvent() {
  const name = events.querySelector(':checked').value;
  demo.dataset.event = name;
  const [typical, ratatosk] = EVENTS[name];
  document.getElementById('say-typical').textContent = typical;
  document.getElementById('say-ratatosk').textContent = ratatosk;
}
events.addEventListener('change', showEvent);
showEvent(); // a browser may restore an earlier choice on reload

// Copying a checksum.
for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    const code = button.parentElement.querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(code);
      button.textContent = 'Selected. Press Ctrl+C or ⌘C';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 2500);
  });
}

// Checking a downloaded installer against the checksums on this page. The file is read here and sent nowhere.
const input = document.getElementById('installer');
if (input) {
  const drop = input.closest('.drop');
  const result = drop.querySelector('output');
  let latest = 0;

  const say = (text, kind = '') => { result.textContent = text; result.className = kind; };

  async function check(file) {
    if (!file) return;
    const turn = ++latest;
    say('Checking…');
    let sum;
    try {
      const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      sum = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      if (turn === latest) say('Your browser couldn’t read the file. Use the command for your system instead.', 'bad');
      return;
    }
    if (turn !== latest) return;
    const match = [...document.querySelectorAll('.files li[data-sha256]')].find((li) => li.dataset.sha256 === sum);
    if (match) say(`Same checksum. This is ${match.dataset.name}, exactly as listed here.`, 'good');
    else say(`Different. Don’t install this file. Delete it and download it again. Its checksum is ${sum}`, 'bad');
  }

  input.addEventListener('change', () => check(input.files[0]));
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    input.value = '';
    check(e.dataTransfer.files[0]);
  });
}
