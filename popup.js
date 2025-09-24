function scrapeLinks() {
    const links = Array.from(document.querySelectorAll('a'));
    const currentHostname = window.location.hostname;
    const testimonialLinks = [];

    for (const link of links) {
        if (!link.href.startsWith('http')) continue;

        const url = new URL(link.href);
        if (url.hostname.includes(currentHostname)) continue;

        const pathSegments = url.pathname.split('/').filter(segment => segment.length > 0);
        const query = url.search.toLowerCase();

        // Keep links with root path ("/") or with "?ref" query
        if (pathSegments.length === 0 && (query === '' || query.startsWith('?ref'))) {
            testimonialLinks.push(url.href);
        }
    }

    return testimonialLinks;
}

document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('extractButton');
    const status = document.getElementById('status');

    button.addEventListener('click', async () => {
        status.textContent = 'Processing...';

        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        const [{ result: links }] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: scrapeLinks
        });

        if (links.length > 0) {
            const file = new Blob([links.join('\n')], { type: 'text/plain' });
            const url = URL.createObjectURL(file);
            chrome.downloads.download({
                url,
                filename: 'testimonial_links.txt',
                saveAs: true
            });
            status.textContent = `Success! Found ${links.length} testimonial links.`;
        } else {
            status.textContent = 'No testimonial links found.';
        }
    });
});