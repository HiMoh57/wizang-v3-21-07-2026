// Test script to capture detailed error from live-answer Edge Function
const SUPABASE_URL = "https://fslxmffidlzbxyqhfvnv.supabase.co";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzbHhtZmZpZGx6Ynh5cWhmdm52Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1NjU1MDAsImV4cCI6MjA3OTE0MTUwMH0.suOcxXJ94n6L8FW9_Iiv1Y3y_JGTaQG7AKD-2U5slcY";

async function testLiveAnswer() {
    const query = "Test query " + Date.now();

    console.log("Testing live-answer with query:", query);

    try {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/live-answer`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${ANON_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query })
        });

        const text = await response.text();

        console.log("\n=== Response Status ===");
        console.log("Status:", response.status);
        console.log("Status Text:", response.statusText);

        console.log("\n=== Response Headers ===");
        for (const [key, value] of response.headers.entries()) {
            console.log(`${key}: ${value}`);
        }

        console.log("\n=== Response Body ===");
        console.log(text);

        if (response.ok) {
            const data = JSON.parse(text);
            console.log("\n=== Parsed Response ===");
            console.log(JSON.stringify(data, null, 2));
        } else {
            console.log("\n=== ERROR ===");
            try {
                const errorData = JSON.parse(text);
                console.log("Error Details:", JSON.stringify(errorData, null, 2));
            } catch (e) {
                console.log("Raw Error:", text);
            }
        }
    } catch (error) {
        console.error("\n=== EXCEPTION ===");
        console.error(error);
    }
}

testLiveAnswer();
