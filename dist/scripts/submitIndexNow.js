"use strict";
const HOST = 'casinoreviewsbook.com';
const KEY = 'fc989f7f936cd24296ace77a704db17e';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
async function main() {
    const keyRes = await fetch(KEY_LOCATION);
    const keyBody = (await keyRes.text()).trim();
    if (!keyRes.ok || keyBody !== KEY) {
        throw new Error(`Key verification failed at ${KEY_LOCATION}: status=${keyRes.status}, body="${keyBody}"`);
    }
    console.log(`Verified IndexNow key file at ${KEY_LOCATION} (status ${keyRes.status}).`);
    const sitemapRes = await fetch(SITEMAP_URL);
    if (!sitemapRes.ok) {
        throw new Error(`Failed to fetch ${SITEMAP_URL}: status=${sitemapRes.status}`);
    }
    const xml = await sitemapRes.text();
    const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
    const uniqueUrls = Array.from(new Set(urls));
    console.log(`Extracted ${uniqueUrls.length} unique URLs from ${SITEMAP_URL}.`);
    if (uniqueUrls.length === 0) {
        throw new Error('No URLs found in sitemap.xml');
    }
    const payload = {
        host: HOST,
        key: KEY,
        keyLocation: KEY_LOCATION,
        urlList: uniqueUrls,
    };
    const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
    });
    const text = await res.text();
    console.log(`IndexNow response: status=${res.status}, body=${text || '(empty)'}`);
    if (res.status !== 200 && res.status !== 202) {
        throw new Error(`IndexNow submission failed with status ${res.status}: ${text}`);
    }
}
main().catch((err) => {
    console.error(err);
    process.exit(1);
});
//# sourceMappingURL=submitIndexNow.js.map