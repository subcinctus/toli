// The service worker. scripts/offline-plugin.mjs writes it into a build with the blanks filled.
// Every file is kept on the phone and checked against its fingerprint, so a damaged or missing copy is fetched again.
//
// A new version is downloaded beside the old one, on a shelf of its own, and takes over only once the app has been closed:
// there is deliberately no skipWaiting. A phone can close the app by itself in the middle of a match, so the page keeps a
// note (src/shell/offline.ts) of what is being played, and the version of the note goes on opening, whole, until that
// match is over. A page always comes with all its own files: their names carry their fingerprint, so an old page finds the
// old ones on its shelf and a new page the new ones, whichever version of this worker is running.
//
// FOR EVER, because workers and pages of different versions read them: the names of the shelves, LIST, and the note.
const FILES = {"assets/address-dd-oUv-U.js":"fbc7d885bd5e5434bdfd8a6693335c73de1a14f998cf9656dae9e7ef7e225066","assets/adjust-CFbgIafL.js":"4e3a02458b11c20e59b4639b4d70de43b51c533b3c05d4187652a2ea52553002","assets/barlow-condensed-latin-600-normal-BFJEwTuo.woff":"02e9d2ca2e9af5d8dbdfd30c4a5aa59632205901e9045140b559a44d361d8a46","assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2":"215a93c696f442034a46fbb382958f753fda60e30490683aeea6b235fcbb2b66","assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff":"bd414ee6698edb13ec58b3084b68c1804eeb55acb6b65f628822320dcd1e5431","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/barlow-condensed-latin-800-normal-BKzMuPgK.woff2":"2515494e8cc2ca07c86ea78766cfa104b796aa6ed5d66821c01d51dbb0b52bce","assets/barlow-condensed-latin-800-normal-e9GbPXiK.woff":"8ac1acb3ce8849a2fb0160f778099fc48a440d4f50b6121cd66e628816c2fb2b","assets/base-sim-Bbpr66kq.js":"6c02e040d717d8ef208b4e69a564e606bb4aa4ae97f73126a0d276959e05a2ea","assets/beds.worker-DJcE_hZ5.js":"88fd368c56b61b8c36c5a7e845d9a561e6d3c6cd1cb8480c26d49c30f1a33222","assets/best-CGMt76xF.js":"a6fce7bbb6f7eb6cfba647ba7221fb5ed6b448f4217f213eeb68839affcc9651","assets/bots-CkQ95gq-.js":"31f0f61699a895a529c79f290810b132863f904ed1bbe0b0455cf14f16bc1d83","assets/buddy-BqmNYKr3.js":"0a888595df088788ad6e5b0effa1579e3b96d664a18897d18573a6e28ba1f73f","assets/days-BYj9HqON.js":"4ecc2543b42e96329256725e3b257e50670efa169622cfebc68c018dc6ddec5a","assets/dimaag-BjFs2dtp.js":"ccf79c33c88dc4123b9928d8094db5f02f198fff388e4aa5d1ffd0d55d4948e9","assets/dimaag-CS9_O-UL.css":"a4d8354232fed87de37b86db7b4ea4ef4d10d400ddf0d5b1e77e5cc281973248","assets/dm-mono-latin-400-normal--0xN8mdc.woff":"1736dbec4c2da8403e7cf80523dbe77b00bff5fe9b3c0f2a953032ad5d84869a","assets/dm-mono-latin-400-normal-4GdczIuU.woff2":"e1896b13b2b1bb112fac2f9571bd6c40e118746e77a4511edbf43fbb41bf3e1e","assets/game-9Zc9tL8B.js":"2c8f5c851512c325b117deea74423ce13fae6e1427bdaca5060f200ce8df5267","assets/index-CXcQBajQ.js":"fd15f25e870af8cb999dd0a396eb8824ecfbeba78102d478c4e12d567d0ed199","assets/index-DM8oPkNw.css":"6bc422e81a7ec902f1b4fee82ef9e6aa4299a93d1f8c0b274bc47446d6b2fa27","assets/install-BCKFJAIg.js":"634df754c998ebf493c731e6d9a0c7de61e11a8e279ec1354d04fb625370cfa0","assets/jhooth-Cq1bt7Hl.js":"c0f90c4511a523b5a19538dd00bf7bc57f63da718d4ebf193e12257a3f287774","assets/join-BypzyGqY.js":"c606cdb0b40effdd51c5eefad897e554fcfd55983265de93d7944eb5562d902c","assets/join-qbwWIVZ8.css":"4a91f46eff46115728aabffd712f0d369327732d5afd6acb1c43e8263f5ded47","assets/kaan-ClaTy4Vy.js":"fb0f574f9a250e2c9a39368dbd826e965799b7229f28d0886700b336a9a3eda8","assets/keepsake-CNjmh0Fs.js":"c49e594bd2126d822cc454014af32aba894ed3a5f7f74b2b6b5e22c88eb745d8","assets/length-Dy2Nzh0I.js":"a3848dfc6f3365f9dd4bf9a83e1f40196b595c86ecab8d5677d2a3417ac54a31","assets/lobby-BjIgB5cz.css":"8678742aa5f32a05b0525a7408858c15a0d73f663dc65375ca94ac8c1eeba2d1","assets/lobby-rM71jE92.js":"571adfeff8429508b8ded98cf9fa4a01b3dd827b8178fe93203a87c119fb9462","assets/naam-w6KobPjL.js":"68f50ec54c199cc1f9d09909c26be254a34008ecca91009393d75d9b8da42ae1","assets/own-JPVnoGna.js":"ae4373c7bbb266877c85e60ec5ba0f993a661c789efd06e1ac469bb7b725a24f","assets/palette-DNFihOu-.js":"722f87b5402f6a7bdc652d8f31b4692d22e1f003b340b95ae11ca1c78c50ca11","assets/places-BKYlEAr6.js":"f433bba2e990a28888d2445fc4d1e6f0797610907d1d7ee6e4e9481a7a63f5f6","assets/plain-BVMcQfPt.css":"4a0bcee92d7a897b41fb56aced7c21f23d948325d7d829e506693e7cf6757c67","assets/plain-CiwcwQdc.js":"a2f9b6642d3b045f8dcc56b36e5a906f6909cb03addbce1528b4ec1bbfff28bb","assets/player-N_XJvFAt.css":"c6509d2e4e4935cbe08c475bf281a52764573870854309828d36884845c016c8","assets/player-RCJ1uQTo.js":"197e501bfe0aca890d61d782c918143413c4f9bc58f97ec1aa4bb0ae9f53f8f7","assets/praise-BGv6wDA0.js":"2cd43ff55b717fc950b02455c49d773a949bd9a4ac2a1d3a282e822ae1cafcdb","assets/progress-0WbDW1hK.js":"482496a6e660ed937d8289194e2d6a1164c707a5ca03d5dcc982e307bada843a","assets/progress-CG2yafbW.js":"0f67185ce3da9bf576442cdab9c12d97de1c004e5f31d8b3073ca6e8f57140bc","assets/progress-Coane317.js":"e61e1d808f317100cf801b93ef3d57873c7c8327ab0780c059a00e8d785c821a","assets/progress-Dn7_l81Q.js":"204311bec4f4d37108129159ea0328484442bff0ce4909eecb6aa8fdb1715fa8","assets/progress-IB2w1Zig.js":"c194038bea25d7fafe76ef514c3167c3cac2b8729622d4e00760f9ae47a52bce","assets/progress-VhOrgwxM.js":"0f53beb2d10c415de61972a50c949788d68d812d0577c8912407d5c2fb3df120","assets/rang-BmqVTUT9.css":"868002c8a1bd92bbbba5d14945d067920d6269a3e6861c966019173b10d9204f","assets/rang-oP1BqzTu.js":"23608f49d227966d4a98bce7883e6aaff73ab220bc5019c827ade793d8086198","assets/rolldown-runtime-P3Pd_6ND.js":"2c55c133304e5e5f2cccfdb0cf7de66d8ee0f14725202fd1533084fe9f2f300e","assets/room-BAV98ysk.js":"6104c807ac692146d72693a669d929e7a478ce78e27378711974f07e63315716","assets/scores-CIywjcAw.js":"83e872d95b2915cf9645624533486a28b67108ab8bb77dfe82b7867477a2f8e1","assets/scores-CNDeihDu.css":"980e7fbef47c56395ea5b42ad6b4cbb045f775942e0a20a59b61556c675174d4","assets/seats-D0sGhbZF.js":"16eba462546356372d4cb14f9c9579ec5937a845525ec9d18ba438f53f87147f","assets/settings-Nj-fb2RB.js":"df72d666a23a3884f82844d0e1944288c21f4ce7987ff309d6b6226dffaafaaf","assets/shapes-Dc38Im75.js":"ae4f7cb459624b7904e3df9e80171c517cade291515679d44a8b2c4fc2950523","assets/share-CUoEPI-q.js":"8a9b5a14e7a045b3fd3cd0e7ec9c76eb5e50d27bbd6daffd798660611277b31b","assets/stage-8nt4Pvho.js":"215cea870779aefc94f87b45e48d226f731e471fdb86cbd8372e70a71e850531","assets/three.core-B2D86mxV.js":"0c05c4905ec80fb3348cf5b5fbd3b2bf2ecee186aea86a6ce7ca642ca052016c","assets/three.module-BIK_xyiN.js":"8ee662f9ac7a0c2306107954b5ad1a55d7d3b4e4b61e3618e0543f5b79b76be9","assets/touch-B50FjYIF.js":"a2fae6a79d817d74e94e09bc0df2da391a7f46661fa1ad942d5c89ef64726eb0","assets/transport-local-DRla7LH0.js":"8c4d435246a3580103af76298d9bedd844a73385cf51ed6cc96ced312438f0c7","assets/transport-p2p-Cu9Xlhd5.js":"c4c1858bb0f428b6c4565e48f5781aa73c9da0060d5c813d22acea96980e721d","assets/transport-post-MX81Vo3T.js":"58a621fe239303c8caef94a18f6399e673bdb51f439561ca4ed64aef59867cb8","assets/tween-BXa-f9_L.js":"7848384d38c1d16d0c59debdbbab87b9348871f9a858eba9b56e1faccb086b38","assets/warm-Bhf94O_N.js":"509addde5a0c4c278a1dd6365ad6753e781418d66c8faa77ed02363cc3db3053","icons/apple-touch-icon.png":"e9f744f468159f55f04cabeee55c6f0404753eb5404d851e8cd86fbedb0801fe","icons/icon-192.png":"a65b589fd77fd376e6b5e01b5336a7bbd0d7c683077d646bff4975121f3bea0a","icons/icon-512.png":"ee97938d09c87251f6daa82cdc602c5dc012971c3c22e97e5565cb25c2a35f8e","icons/maskable-512.png":"1c33050fe1c2b2f005dc0f640d10dbb5697ad18059cbf95deb7e515a5c377403","index.html":"8a3276b6c44d1ff6489ce697ec68f8745d16e9c23919eaaaa167d292e16372f4","manifest.webmanifest":"374d3c815d9a03245b7d40ae5d4da251bba3471aac4b33cb9dc250537e9ea0be","splash/375x667@2.png":"4fe4f282ad2e6779e2076e7aba7f31cbba1f3e290bda2cb04c4dc2fecb3454d6","splash/375x812@3.png":"041c1072e2cc0712e7c01d7ffd4bbc0c361862c62efada41bcb2c28dbdfc42b9","splash/390x844@3.png":"734ce49656b64f50502416db96120a4c2d30454087e41ebba79729f3dfbd34d1","splash/393x852@3.png":"a263c86bba82e7e57f0ef0086bb3414512701555f3d150ad7bfba3afd40be0ae","splash/402x874@3.png":"b4e85bc83b846b5d46e5d1c953d2fab80d740e34f25bca376b88329c57620617","splash/414x736@3.png":"5b3dc31bc3cd349cbbf4ac1bdbdcbf6dbb1028a1a50dcb32ebb36103d5b20be1","splash/414x896@2.png":"47ee7ec130cb92010f60b8f8dc3c1203481a0d669b8998fca94e98b74d58420d","splash/414x896@3.png":"a80ff75f35809e827a208449c5bb65c2b4197bd7ed49c0721554e40cca3d923f","splash/420x912@3.png":"64ee79924cb4d31323957bd67b25a937583dc6e5ed3250ebf439f788a81a18ab","splash/428x926@3.png":"9e4344484b7500576ad95e08d10d52cfc4ad8982c2c3bd86c9fa06fa55ac5480","splash/430x932@3.png":"636310246ae9e5eb48822120cc7f33664b5afa94b75dbe5811fda7ab87fa76e5","splash/440x956@3.png":"8cc7c38cfdabe1aeec72e9514b1932ad50ae8094a5bcba45e7b9d4e319128e70"}; // path -> SHA-256
const BUILD = 'my68qq5o'; // when this version was made, the same as in the app itself
const SCOPE = new URL(self.registration.scope);
const PREFIX = `toli:${SCOPE.pathname}:`; // other apps may share this address
const NOTE = `${PREFIX}note`; // { build, stay, at } or { newest: true }
const CACHE = `${PREFIX}${BUILD}:6c0e72909b41`;
const LIST = '?files'; // what a shelf must hold to be whole
/** A match that nobody has touched for this long is over, whatever the note says. */
const STAY_MS = 2 * 3600_000;
const PATIENCE_MS = 6000;

const address = (path) => new URL(path, SCOPE).href;
const age = (build) => parseInt(build, 36) || 0;

async function isRight(response, path) {
  if (!response?.ok) return false;
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('') === FILES[path];
}

/** A redirected answer may not be given to a page load. */
const plain = (response) => (response.redirected ? new Response(response.body, { headers: response.headers }) : response);

/** The right copy of a file: ours, one another version left behind, or a new download. Else null. */
async function file(path) {
  const cache = await caches.open(CACHE);
  const url = address(path);
  const held = await cache.match(url, { ignoreVary: true });
  if (await isRight(held, path)) return held;
  let response = await caches.match(url, { ignoreVary: true });
  if (!(await isRight(response, path))) response = await fetch(url, { cache: 'no-cache', priority: 'low' });
  if (!(await isRight(response, path))) return null;
  response = plain(response);
  await cache.put(url, response.clone()).catch(() => {}); // storage full: still serve it
  return response;
}

async function missing(cache, paths) {
  const held = new Set((await cache.keys()).map((r) => r.url));
  return paths.filter((path) => !held.has(address(path)));
}

/** Two at a time and last in line: whoever is playing meanwhile needs the network more. */
async function fill() {
  const paths = await missing(await caches.open(CACHE), Object.keys(FILES));
  const next = async () => { for (let path = paths.shift(); path; path = paths.shift()) await file(path); };
  await Promise.all([next(), next()]);
}

async function install() {
  await fill();
  const cache = await caches.open(CACHE);
  if ((await missing(cache, Object.keys(FILES))).length) throw new Error('Not everything could be kept'); // tried again next time
  await cache.put(address(LIST), new Response(JSON.stringify(Object.keys(FILES))));
}

// ---------- which version opens ----------
async function readNote() {
  try { return await (await (await caches.open(NOTE)).match(address('note')))?.json() ?? {}; } catch { return {}; }
}

/** The version a match is being played with, or ''. */
const stays = ({ build, stay, at }) => (stay && Math.abs(Date.now() - at) < STAY_MS ? build : '');

const shelves = async () => (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== NOTE);
const buildOf = (shelf) => shelf.slice(PREFIX.length).split(':')[0];

/** The first page of another version, but only if everything that belongs to it is here as well. */
async function pageOf(build) {
  const name = (await shelves()).find((shelf) => buildOf(shelf) === build);
  if (!name) return null;
  const cache = await caches.open(name);
  const list = await (await cache.match(address(LIST)))?.json();
  return list && !(await missing(cache, list)).length ? (await cache.match(address('index.html'))) ?? null : null;
}

/** The newest there is on the server. A hotel's log-in page is not it. */
async function newestPage() {
  try {
    const response = await fetch(SCOPE.href, { cache: 'no-cache', signal: AbortSignal.timeout(PATIENCE_MS) });
    return response.ok && (await response.clone().text()).includes('toliOops') ? plain(response) : null;
  } catch { return null; }
}

async function front() {
  const note = await readNote();
  if (note.newest) {
    // Asked for, because another phone has it already.
    const [last] = (await shelves()).map(buildOf).sort((a, b) => age(b) - age(a));
    return (await newestPage()) ?? (age(last) > age(BUILD) ? await pageOf(last) : null) ?? file('index.html');
  }
  const build = stays(note) || (age(note.build) > age(BUILD) ? note.build : '');
  if (build && build !== BUILD) {
    const page = (await pageOf(build)) ?? (age(build) > age(BUILD) ? await newestPage() : null);
    if (page) return page;
  }
  return file('index.html');
}

/** Throws old versions away, but never the one a match is being played with. */
async function tidy(gone) {
  const kept = stays(await readNote());
  const old = (await shelves()).filter((name) => name !== CACHE && buildOf(name) !== kept && gone(buildOf(name)));
  await Promise.all(old.map((name) => caches.delete(name)));
}

/** The app opens afresh and no other page of it is open. */
async function sweep() {
  if ((await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).length === 0) await tidy((build) => age(build) < age(BUILD));
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(tidy(() => true).then(() => self.clients.claim())));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  if (request.cache === 'no-store') return; // the app asks whether the server still answers
  const page = request.mode === 'navigate';
  if (page) event.waitUntil(sweep().then(fill).catch(() => {})); // refill anything the phone has thrown away
  const path = url.pathname.slice(SCOPE.pathname.length) || 'index.html';
  if (page && path === 'index.html') event.respondWith(front().catch(() => null).then((kept) => kept ?? fetch(request)));
  else if (Object.hasOwn(FILES, path)) event.respondWith(file(path).catch(() => null).then((kept) => kept ?? fetch(request)));
  else if (page) event.respondWith(fetch(request).catch(() => Response.redirect(SCOPE.href)));
  // A file of another version, for a page of that version: from its shelf, also when the server has it no longer.
  else event.respondWith(caches.match(request.url, { ignoreVary: true }).catch(() => undefined).then((kept) => kept ?? fetch(request)));
});
