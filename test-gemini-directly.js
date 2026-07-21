
// Run this with: node test-gemini-directly.js
// You might need to install the SDK first if running locally: npm install @google/generative-ai dotenv

const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config(); // Load .env file if present

// HARDCODE YOUR KEY HERE FOR TESTING IF ENV FAILS
// OR ensure it is in your .env file as GOOGLE_API_KEY=...
const API_KEY = process.env.GOOGLE_API_KEY || "YOUR_API_KEY_HERE"; 

if (API_KEY === "YOUR_API_KEY_HERE") {
    console.error("❌ ERROR: Please replace 'YOUR_API_KEY_HERE' in the script with your actual Gemini API Key.");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);

async function runTest() {
    console.log("1. Testing Model: gemini-1.5-flash...");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    try {
        const result = await model.generateContent("Hello, are you working?");
        const response = await result.response;
        console.log("✅ SUCCESS! Response:", response.text());
    } catch (error) {
        console.error("❌ FAILED!");
        console.error("Error Status:", error.status);
        console.error("Error Message:", error.message);
        
        if (error.message.includes("429")) {
            console.log("\n⚠️ DIAGNOSIS: QUOTA EXCEEDED");
            console.log("Your Google Cloud Project has run out of free-tier credits for the day or minute.");
            console.log("Solution: You must enable Billing on Google Cloud Console or wait 24 hours.");
        } else if (error.message.includes("404")) {
            console.log("\n⚠️ DIAGNOSIS: MODEL NOT FOUND");
            console.log("The model name 'gemini-1.5-flash' is invalid for your API key's region or access level.");
        }
    }
}

runTest();
