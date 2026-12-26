/* Where the logins are kept: the address of a free Firebase Realtime Database (see "Logins" in README.md). It is not a secret.
   Empty = no logins; the game then works as before and keeps everything on the device. */
(function (root) {
  const address = 'https://scrapasaurs-default-rtdb.firebaseio.com';
  const testing = root.location && /^(localhost|127\.|\[::1\])/.test(root.location.hostname || ''); // the testers must never make logins on the real server
  if (!('SSCloudAddress' in root)) root.SSCloudAddress = testing ? '' : address;
})(typeof window !== 'undefined' ? window : globalThis);
