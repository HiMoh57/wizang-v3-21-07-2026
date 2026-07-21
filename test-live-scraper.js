// test-live-scraper.js
async function pingLiveEndpoint() {
    console.log('Testing live Vercel scraper endpoint...');
    
    try {
        const response = await fetch('https://wizang.vercel.app/api/scrape', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer wiz_internal_scraper_2026',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query: 'brent crude oil price' })
        });
        
        console.log('\nHTTP Status:', response.status);
        if (!response.ok) {
            console.log('Error Text:', await response.text());
        } else {
            const data = await response.json();
            console.log('Success! Results count:', data.count);
            console.log(JSON.stringify(data.results.slice(0, 1), null, 2));
        }
    } catch (e) {
        console.error('Fetch error:', e.message);
    }
}

pingLiveEndpoint();
