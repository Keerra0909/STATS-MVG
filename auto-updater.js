// Auto-Updater Script for Powerline MVG
// Checks the server every 1 minute for a new version and forces a reload to bust iPad cache.

const CURRENT_BUILD_VERSION = "1784926464274";

(function startAutoUpdater() {
    setInterval(async () => {
        try {
            const res = await fetch('/version.txt?t=' + Date.now(), { cache: 'no-store' });
            if (!res.ok) return;
            
            const liveVersion = await res.text();
            const cleanVersion = liveVersion.trim();
            
            if (cleanVersion && cleanVersion !== CURRENT_BUILD_VERSION && cleanVersion !== "REPLACE_ME_VERSION") {
                console.log("New version detected! Reloading...");
                const url = new URL(window.location.href);
                url.searchParams.set('forzar', cleanVersion);
                window.location.href = url.toString();
            }
        } catch (err) {
            // Ignore network errors (e.g. offline)
        }
    }, 60000); // Check every 60 seconds
})();
