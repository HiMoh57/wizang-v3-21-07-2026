const SUPABASE_URL = "https://fslxmffidlzbxyqhfvnv.supabase.co";

async function testEndpoints() {
    console.log("Testing live-answer...");
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/live-answer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: "ping" })
        });
        console.log(`live-answer: ${res.status} ${res.statusText}`);
    } catch (e) { console.error("live-answer failed:", e.message); }

    console.log("\nTesting v1-enrich...");
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/v1-enrich`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: "ping" })
        });
        console.log(`v1-enrich: ${res.status} ${res.statusText}`);
    } catch (e) { console.error("v1-enrich failed:", e.message); }
}

testEndpoints();
