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
const FILES = {"assets/address-dd-oUv-U.js":"fbc7d885bd5e5434bdfd8a6693335c73de1a14f998cf9656dae9e7ef7e225066","assets/adjust-Cy_8pSsI.js":"eb0fda5e055722089bac5826ff2b1dffec54816ed79eb6018143b456b1a94574","assets/barlow-condensed-latin-600-normal-BFJEwTuo.woff":"02e9d2ca2e9af5d8dbdfd30c4a5aa59632205901e9045140b559a44d361d8a46","assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2":"215a93c696f442034a46fbb382958f753fda60e30490683aeea6b235fcbb2b66","assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff":"bd414ee6698edb13ec58b3084b68c1804eeb55acb6b65f628822320dcd1e5431","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/barlow-condensed-latin-800-normal-BKzMuPgK.woff2":"2515494e8cc2ca07c86ea78766cfa104b796aa6ed5d66821c01d51dbb0b52bce","assets/barlow-condensed-latin-800-normal-e9GbPXiK.woff":"8ac1acb3ce8849a2fb0160f778099fc48a440d4f50b6121cd66e628816c2fb2b","assets/base-sim-Bbpr66kq.js":"6c02e040d717d8ef208b4e69a564e606bb4aa4ae97f73126a0d276959e05a2ea","assets/beds.worker-DJcE_hZ5.js":"88fd368c56b61b8c36c5a7e845d9a561e6d3c6cd1cb8480c26d49c30f1a33222","assets/best-CGMt76xF.js":"a6fce7bbb6f7eb6cfba647ba7221fb5ed6b448f4217f213eeb68839affcc9651","assets/bots-CkQ95gq-.js":"31f0f61699a895a529c79f290810b132863f904ed1bbe0b0455cf14f16bc1d83","assets/buddy-BqmNYKr3.js":"0a888595df088788ad6e5b0effa1579e3b96d664a18897d18573a6e28ba1f73f","assets/days-BYj9HqON.js":"4ecc2543b42e96329256725e3b257e50670efa169622cfebc68c018dc6ddec5a","assets/dimaag-CS9_O-UL.css":"a4d8354232fed87de37b86db7b4ea4ef4d10d400ddf0d5b1e77e5cc281973248","assets/dimaag-D-NyU738.js":"ac5959be3b27d1326f3dbee409c1e5d442b67ee7604bebe7ee3b61575f6c8908","assets/dm-mono-latin-400-normal--0xN8mdc.woff":"1736dbec4c2da8403e7cf80523dbe77b00bff5fe9b3c0f2a953032ad5d84869a","assets/dm-mono-latin-400-normal-4GdczIuU.woff2":"e1896b13b2b1bb112fac2f9571bd6c40e118746e77a4511edbf43fbb41bf3e1e","assets/game-CagWYz0f.js":"5cd339186928e103f07c0618d5c2b4f51952bc85c9c14cdaee006bacc1863fd6","assets/index-CONIEDG8.css":"e4d9008a0228ddc7440c63e58a55769831dccda53a26299b94dfafb3dbdcaa3c","assets/index-ClmPBEpZ.js":"b334bfff805601533629747e5c45c11101584e1f88c964a4a61a119a7210e092","assets/install-_wbucDrv.js":"5f2cac266a5c59172850e50a5aa9cb2c6f7dc9ff3ea91a76f68b81a2b659b3af","assets/jhooth-Ce0Iogvu.js":"635c57ad041d511fdfcbbcbbd9a9550037663042d9abda9a8526371cdf2df24e","assets/join-DlU4BxKd.js":"d6ecec7198cc1f6087df3b85f56ec1766eb7ef968e4e7e19370c7326c0615781","assets/join-qbwWIVZ8.css":"4a91f46eff46115728aabffd712f0d369327732d5afd6acb1c43e8263f5ded47","assets/kaan-C-QSo_Xo.js":"638972a234504585f3c34d2b4a892fcb9ecd9215909e6955ab7893e89d5928e2","assets/keepsake-CWZxBqtP.js":"115b517b94bce24840823d02a854c8ae00048a7155f9ac3d827b467f02b1760f","assets/length-Dy2Nzh0I.js":"a3848dfc6f3365f9dd4bf9a83e1f40196b595c86ecab8d5677d2a3417ac54a31","assets/lobby-BjIgB5cz.css":"8678742aa5f32a05b0525a7408858c15a0d73f663dc65375ca94ac8c1eeba2d1","assets/lobby-DuYl810O.js":"3c75ce817af829b88e4cde6eb602f7f36c7127b6ee8409bff6a6dbf8652045bd","assets/naam-F7PMEtH0.js":"df8a74ded3f55e0787704eab1a129a2d3c3cfc724287a0553118c856fef4896a","assets/own-JPVnoGna.js":"ae4373c7bbb266877c85e60ec5ba0f993a661c789efd06e1ac469bb7b725a24f","assets/palette-DNFihOu-.js":"722f87b5402f6a7bdc652d8f31b4692d22e1f003b340b95ae11ca1c78c50ca11","assets/places-BKYlEAr6.js":"f433bba2e990a28888d2445fc4d1e6f0797610907d1d7ee6e4e9481a7a63f5f6","assets/plain-BVMcQfPt.css":"4a0bcee92d7a897b41fb56aced7c21f23d948325d7d829e506693e7cf6757c67","assets/plain-DW12ydzx.js":"7e57e52bb188040fd4da3b927faf931c5f65830e592ca52f7e7f59b791469975","assets/player-BayEPBq7.js":"7dec80d1d49ce4b077e4c81b65a4f96da69237fa113ad8cf6e34ee70c3d182bc","assets/player-N_XJvFAt.css":"c6509d2e4e4935cbe08c475bf281a52764573870854309828d36884845c016c8","assets/praise-BGv6wDA0.js":"2cd43ff55b717fc950b02455c49d773a949bd9a4ac2a1d3a282e822ae1cafcdb","assets/progress-0WbDW1hK.js":"482496a6e660ed937d8289194e2d6a1164c707a5ca03d5dcc982e307bada843a","assets/progress-CG2yafbW.js":"0f67185ce3da9bf576442cdab9c12d97de1c004e5f31d8b3073ca6e8f57140bc","assets/progress-Coane317.js":"e61e1d808f317100cf801b93ef3d57873c7c8327ab0780c059a00e8d785c821a","assets/progress-Dn7_l81Q.js":"204311bec4f4d37108129159ea0328484442bff0ce4909eecb6aa8fdb1715fa8","assets/progress-IB2w1Zig.js":"c194038bea25d7fafe76ef514c3167c3cac2b8729622d4e00760f9ae47a52bce","assets/progress-VhOrgwxM.js":"0f53beb2d10c415de61972a50c949788d68d812d0577c8912407d5c2fb3df120","assets/rang-BmqVTUT9.css":"868002c8a1bd92bbbba5d14945d067920d6269a3e6861c966019173b10d9204f","assets/rang-DYbeN9jb.js":"9e1b2b0d52d75e4aed427defbb1e6c0020d564996b4f1fe2998cbd03dd064498","assets/rolldown-runtime-P3Pd_6ND.js":"2c55c133304e5e5f2cccfdb0cf7de66d8ee0f14725202fd1533084fe9f2f300e","assets/room-7yAm7UQ8.js":"515e4ad6cba1e54f7f9680c7e15084acb556819e8bd6ec4b00ed1cb208e91762","assets/scores-CNDeihDu.css":"980e7fbef47c56395ea5b42ad6b4cbb045f775942e0a20a59b61556c675174d4","assets/scores-D6Fmnrmb.js":"9250e29afddda4964d18aec991ba56695cad613ccf298b628bc82ff329897e65","assets/seats-D0sGhbZF.js":"16eba462546356372d4cb14f9c9579ec5937a845525ec9d18ba438f53f87147f","assets/settings-DWJskMdu.js":"54e9f389ca48aae1f49737e3ea0b9f6fedf5256a766b167bdf7d9ad84f343c0f","assets/shapes-Dc38Im75.js":"ae4f7cb459624b7904e3df9e80171c517cade291515679d44a8b2c4fc2950523","assets/share-CEKy7-qk.js":"eca77eabae7722fda95a11ba335b0f11e968050c4616f7da1af155f16e021ff3","assets/stage-8nt4Pvho.js":"215cea870779aefc94f87b45e48d226f731e471fdb86cbd8372e70a71e850531","assets/three.core-B2D86mxV.js":"0c05c4905ec80fb3348cf5b5fbd3b2bf2ecee186aea86a6ce7ca642ca052016c","assets/three.module-BIK_xyiN.js":"8ee662f9ac7a0c2306107954b5ad1a55d7d3b4e4b61e3618e0543f5b79b76be9","assets/touch-Csq_fP5l.js":"fd24c258262fff2567cbc1d0e97bd0e7af2885b9f5c4c95a14d4e2be3ed78fd2","assets/transport-local-GY71yM1q.js":"6940b3187425b3e7b3da538c7c38caa2ca19c4cea697fa898ab2784a1f7603b1","assets/transport-p2p-C2PJ2VQ6.js":"85c164b3556aaebbf0ec6e0de301a53b24587c0972858a62833a97bfd2c32f8b","assets/transport-post-CBf4F3Ty.js":"42c4099aa574cbbf14cd14d651cd91e2214c2a67c67b4c2a80f02a282aa0b161","assets/tween-BXa-f9_L.js":"7848384d38c1d16d0c59debdbbab87b9348871f9a858eba9b56e1faccb086b38","assets/warm-Bhf94O_N.js":"509addde5a0c4c278a1dd6365ad6753e781418d66c8faa77ed02363cc3db3053","icons/apple-touch-icon.png":"e9f744f468159f55f04cabeee55c6f0404753eb5404d851e8cd86fbedb0801fe","icons/icon-192.png":"a65b589fd77fd376e6b5e01b5336a7bbd0d7c683077d646bff4975121f3bea0a","icons/icon-512.png":"ee97938d09c87251f6daa82cdc602c5dc012971c3c22e97e5565cb25c2a35f8e","icons/maskable-512.png":"1c33050fe1c2b2f005dc0f640d10dbb5697ad18059cbf95deb7e515a5c377403","index.html":"d1d392c1cbdd5c1ee94e8f3007011a6c9ea7258da0219b138510b35d9cb59403","manifest.webmanifest":"374d3c815d9a03245b7d40ae5d4da251bba3471aac4b33cb9dc250537e9ea0be","splash/375x667@2.png":"4fe4f282ad2e6779e2076e7aba7f31cbba1f3e290bda2cb04c4dc2fecb3454d6","splash/375x812@3.png":"041c1072e2cc0712e7c01d7ffd4bbc0c361862c62efada41bcb2c28dbdfc42b9","splash/390x844@3.png":"734ce49656b64f50502416db96120a4c2d30454087e41ebba79729f3dfbd34d1","splash/393x852@3.png":"a263c86bba82e7e57f0ef0086bb3414512701555f3d150ad7bfba3afd40be0ae","splash/402x874@3.png":"b4e85bc83b846b5d46e5d1c953d2fab80d740e34f25bca376b88329c57620617","splash/414x736@3.png":"5b3dc31bc3cd349cbbf4ac1bdbdcbf6dbb1028a1a50dcb32ebb36103d5b20be1","splash/414x896@2.png":"47ee7ec130cb92010f60b8f8dc3c1203481a0d669b8998fca94e98b74d58420d","splash/414x896@3.png":"a80ff75f35809e827a208449c5bb65c2b4197bd7ed49c0721554e40cca3d923f","splash/420x912@3.png":"64ee79924cb4d31323957bd67b25a937583dc6e5ed3250ebf439f788a81a18ab","splash/428x926@3.png":"9e4344484b7500576ad95e08d10d52cfc4ad8982c2c3bd86c9fa06fa55ac5480","splash/430x932@3.png":"636310246ae9e5eb48822120cc7f33664b5afa94b75dbe5811fda7ab87fa76e5","splash/440x956@3.png":"8cc7c38cfdabe1aeec72e9514b1932ad50ae8094a5bcba45e7b9d4e319128e70"}; // path -> SHA-256
const BUILD = 'my6f2auw'; // when this version was made, the same as in the app itself
const SCOPE = new URL(self.registration.scope);
const PREFIX = `toli:${SCOPE.pathname}:`; // other apps may share this address
const NOTE = `${PREFIX}note`; // { build, stay, at } or { newest: true }
const CACHE = `${PREFIX}${BUILD}:21d36c7cb588`;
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
