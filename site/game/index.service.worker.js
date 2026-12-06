// This service worker is required to expose an exported Godot project as a
// Progressive Web App. It provides an offline fallback page telling the user
// that they need an Internet connection to run the project if desired.
// The Pages workflow stamps each deployed commit into CACHE_VERSION.
/** @type {string} */
const CACHE_VERSION = 'mobile-shell-r11-__BUILD_ID__';
/** @type {string} */
const CACHE_PREFIX = 'Veritas Odyssey1-sw-cache-';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
/** @type {string} */
const OFFLINE_URL = 'index.offline.html';
/** @type {boolean} */
const ENSURE_CROSSORIGIN_ISOLATION_HEADERS = false;
// Files that will be cached on load.
/** @type {string[]} */
const CACHED_FILES = ["index.html","index.js","index.offline.html","index.icon.png","index.apple-touch-icon.png","index.audio.worklet.js","index.audio.position.worklet.js"];
// Files that we might not want the user to preload, and will only be cached on first load.
/** @type {string[]} */
const CACHEABLE_FILES = ["index.wasm","index.pck"];
const FULL_CACHE = CACHED_FILES.concat(CACHEABLE_FILES);

self.addEventListener('install', (event) => {
	event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CACHED_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
	event.waitUntil((async () => {
		const cache = await caches.open(CACHE_NAME);
		await clearOldCachesIfReady(cache);
		// Enable navigation preload if available.
		if ('navigationPreload' in self.registration) {
			await self.registration.navigationPreload.enable();
		}
		await self.clients.claim();
	})());
});

async function isBuildCached(cache) {
	const requiredFiles = await Promise.all(FULL_CACHE.map((file) => cache.match(file)));
	return requiredFiles.every((response) => response !== undefined && response.ok);
}

async function findPreviousBuildResponse(request) {
	const keys = await caches.keys();
	for (const key of keys) {
		if (!key.startsWith(CACHE_PREFIX) || key === CACHE_NAME) {
			continue;
		}
		const previousCache = await caches.open(key);
		const cachedFiles = await Promise.all(FULL_CACHE.map((file) => previousCache.match(file)));
		if (!cachedFiles.every((response) => response !== undefined && response.ok)) {
			continue;
		}
		let response = await previousCache.match(request);
		if (response === undefined && request.mode === 'navigate') {
			response = await previousCache.match('index.html');
		}
		if (response !== undefined) {
			return response;
		}
	}
	return null;
}

async function clearOldCachesIfReady(cache) {
	// Keep the previous offline build until both replacement runtime assets are cached.
	if (!(await isBuildCached(cache))) {
		return;
	}
	const keys = await caches.keys();
	await Promise.all(
		keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
			.map((key) => caches.delete(key))
	);
}

/**
 * Ensures that the response has the correct COEP/COOP headers
 * @param {Response} response
 * @returns {Response}
 */
function ensureCrossOriginIsolationHeaders(response) {
	if (response.headers.get('Cross-Origin-Embedder-Policy') === 'require-corp'
		&& response.headers.get('Cross-Origin-Opener-Policy') === 'same-origin') {
		return response;
	}

	const crossOriginIsolatedHeaders = new Headers(response.headers);
	crossOriginIsolatedHeaders.set('Cross-Origin-Embedder-Policy', 'require-corp');
	crossOriginIsolatedHeaders.set('Cross-Origin-Opener-Policy', 'same-origin');
	const newResponse = new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers: crossOriginIsolatedHeaders,
	});

	return newResponse;
}

/**
 * Calls fetch and cache the result if it is cacheable
 * @param {FetchEvent} event
 * @param {Cache} cache
 * @param {boolean} isCacheable
 * @returns {Response}
 */
async function fetchAndCache(event, cache, isCacheable) {
	// Use the preloaded response, if it's there
	/** @type { Response } */
	let response = await event.preloadResponse;
	if (response == null) {
		// Or, go over network.
		response = await self.fetch(event.request);
	}

	if (!response.ok) {
		throw new Error(`Failed to fetch ${event.request.url}: ${response.status}`);
	}

	if (ENSURE_CROSSORIGIN_ISOLATION_HEADERS) {
		response = ensureCrossOriginIsolationHeaders(response);
	}

	if (isCacheable && response.ok && response.status !== 206) {
		const cacheWrite = cache.put(event.request, response.clone())
			.then(() => clearOldCachesIfReady(cache))
			.catch((error) => {
				console.warn('Unable to cache the new game asset; retaining the previous offline build.', error);
			});
		try {
			event.waitUntil(cacheWrite);
		} catch (error) {
			console.warn('Unable to extend the service-worker event for the asset cache write.', error);
		}
	}

	return response;
}

self.addEventListener(
	'fetch',
	/**
	 * Triggered on fetch
	 * @param {FetchEvent} event
	 */
	(event) => {
		const isNavigate = event.request.mode === 'navigate';
		const url = event.request.url || '';
		const referrer = event.request.referrer || '';
		const base = referrer.slice(0, referrer.lastIndexOf('/') + 1);
		const local = url.startsWith(base) ? url.replace(base, '') : '';
		const isCacheable = FULL_CACHE.some((v) => v === local) || (base === referrer && base.endsWith(CACHED_FILES[0]));
		if (isNavigate || isCacheable) {
			event.respondWith((async () => {
				// Try to use cache first
				const cache = await caches.open(CACHE_NAME);
				const buildCached = await isBuildCached(cache);
				if (!buildCached) {
					try {
						return await fetchAndCache(event, cache, isCacheable);
					} catch (error) {
						const previousBuild = await findPreviousBuildResponse(event.request);
						if (previousBuild !== null) {
							return previousBuild;
						}
						if (isNavigate) {
							console.error('Network error: ', error); // eslint-disable-line no-console
							return caches.match(OFFLINE_URL);
						}
						const shellResponse = await cache.match(event.request);
						if (shellResponse !== undefined) {
							return shellResponse;
						}
						throw error;
					}
				}
				let cached = await cache.match(event.request);
				if (cached == null && isNavigate) {
					cached = await cache.match('index.html');
				}
				if (cached != null) {
					if (ENSURE_CROSSORIGIN_ISOLATION_HEADERS) {
						cached = ensureCrossOriginIsolationHeaders(cached);
					}
					return cached;
				}
				// Try network if don't have it in cache.
				const response = await fetchAndCache(event, cache, isCacheable);
				return response;
			})());
		} else if (ENSURE_CROSSORIGIN_ISOLATION_HEADERS) {
			event.respondWith((async () => {
				let response = await fetch(event.request);
				response = ensureCrossOriginIsolationHeaders(response);
				return response;
			})());
		}
	}
);

self.addEventListener('message', (event) => {
	// No cross origin
	if (event.origin !== self.origin) {
		return;
	}
	const id = event.source.id || '';
	const msg = event.data || '';
	// Ensure it's one of our clients.
	self.clients.get(id).then(function (client) {
		if (!client) {
			return; // Not a valid client.
		}
		if (msg === 'claim') {
			self.skipWaiting().then(() => self.clients.claim());
		} else if (msg === 'clear') {
			caches.delete(CACHE_NAME);
		} else if (msg === 'update') {
			self.skipWaiting().then(() => self.clients.claim());
		}
	});
});

