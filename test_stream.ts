import { WizangClient } from './packages/wizang-js/index.ts';

// Get the key from .env
const apiKey = process.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzbHhtZmZpZGx6Ynh5cWhmdm52Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1NjU1MDAsImV4cCI6MjA3OTE0MTUwMH0.suOcxXJ94n6L8FW9_Iiv1Y3y_JGTaQG7AKD-2U5slcY";

const client = new WizangClient({
    apiKey,
    baseUrl: "https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1"
});

async function runTest() {
    console.log("🚀 Testing WizangAI Live Streaming Engine (Hybrid DuckDuckGo + Serper)");
    console.log("---------------------------------------------------------------");
    
    const query = "What is the latest stock price of Apple?";
    console.log(`Query: "${query}"\n`);
    
    const startTime = Date.now();
    let firstByteTime = 0;
    
    try {
        const stream = client.enrichStream(query, { domain_hint: 'finance' });
        
        for await (const event of stream) {
            if (firstByteTime === 0) {
                firstByteTime = Date.now();
                const ttfb = firstByteTime - startTime;
                console.log(`⚡ Time to First Byte (TTFB): ${ttfb}ms`);
                
                if (event.type === 'metadata') {
                    console.log(`\n📚 Sources Found (${event.data.meta.api_source}):`);
                    event.data.sources.forEach((s: any, i: number) => {
                        console.log(`   [${i+1}] ${s.title}`);
                    });
                    console.log("\n🤖 Generating Answer (Streaming)...");
                }
            }
            
            if (event.type === 'chunk') {
                // Print chunk without newline
                process.stdout.write(event.text);
            }
        }
        
        const totalTime = Date.now() - startTime;
        console.log(`\n\n✅ Stream Complete. Total Time: ${totalTime}ms`);
        
    } catch (e) {
        console.error("Test Failed:", e);
    }
}

runTest();
