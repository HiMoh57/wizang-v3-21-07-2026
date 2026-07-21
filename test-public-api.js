// Test script to verify public API v1-enrich
const SUPABASE_URL = "https://fslxmffidlzbxyqhfvnv.supabase.co";

// NOTE: You need to generate a key from the UI first and replace it here manually 
// or we can simulate the flow if we had a way to get a valid key programmatically.
// For this test, we'll try to hit the endpoint and expect a 401 first, 
// which confirms the endpoint is up and auth is working.

async function testPublicApi() {
    const query = "Test query " + Date.now();

    console.log("1. Testing without API Key (Expect 401)...");
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/v1-enrich`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query })
        });
        console.log(`Status: ${res.status} ${res.statusText}`);
        if (res.status === 401) console.log("✅ Success: 401 Unauthorized received");
        else console.log("❌ Failed: Expected 401");
    } catch (e) { console.error(e); }

    console.log("\n2. Testing with Invalid API Key (Expect 401)...");
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/v1-enrich`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer sk_invalid_key_123'
            },
            body: JSON.stringify({ query })
        });
        console.log(`Status: ${res.status} ${res.statusText}`);
        if (res.status === 401) console.log("✅ Success: 401 Unauthorized received");
        else console.log("❌ Failed: Expected 401");
    } catch (e) { console.error(e); }

    // Note: To test 200 OK, we need a valid key from the DB.
    // Since we can't easily get one without user interaction in the UI,
    // we'll skip the 200 OK test in this automated script 
    // and rely on the user to test via the Developer Portal or manual curl.
}

testPublicApi();
