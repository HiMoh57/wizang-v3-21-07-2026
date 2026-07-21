#!/usr/bin/env node
import { WizangClient } from 'wizang-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env in the current directory or workspace root
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const args = process.argv.slice(2);

function printHelp() {
    console.log(`
Wizang CLI - Real-time Web Grounding and Search

Usage:
  wizang [options] <query>

Options:
  -h, --help            Show this help message
  -k, --key <key>       API key (overrides WIZANG_API_KEY env var)
  -u, --url <url>       Base URL for the API (overrides WIZANG_API_URL env var)
  -d, --domain <domain> Domain hint: finance | weather | general | sports (default: general)
  -s, --search          Run in search-only mode (returns sources only, no synthesis)

Examples:
  wizang "What is the latest stock price of NVIDIA?"
  wizang -d finance "NVIDIA stock"
  wizang --search "Wizang AI vs Perplexity"
    `);
}

let query = '';
let apiKey = process.env.WIZANG_API_KEY || '';
let baseUrl = process.env.WIZANG_API_URL || '';
let domain: 'finance' | 'weather' | 'general' | 'sports' | undefined = undefined;
let isSearch = false;

for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '-h' || arg === '--help') {
        printHelp();
        process.exit(0);
    } else if (arg === '-k' || arg === '--key') {
        apiKey = args[++i];
    } else if (arg === '-u' || arg === '--url') {
        baseUrl = args[++i];
    } else if (arg === '-d' || arg === '--domain') {
        const val = args[++i];
        if (val === 'finance' || val === 'weather' || val === 'general' || val === 'sports') {
            domain = val;
        } else {
            console.error(`Error: Invalid domain "${val}". Must be finance, weather, general, or sports.`);
            process.exit(1);
        }
    } else if (arg === '-s' || arg === '--search') {
        isSearch = true;
    } else {
        if (query) {
            query += ' ' + arg;
        } else {
            query = arg;
        }
    }
}

if (!query) {
    console.error('Error: Missing query.');
    printHelp();
    process.exit(1);
}

if (!apiKey) {
    console.error('Error: API key is required. Set the WIZANG_API_KEY environment variable or use --key <key>.');
    process.exit(1);
}

const client = new WizangClient({
    apiKey,
    ...(baseUrl ? { baseUrl } : {})
});

async function run() {
    try {
        if (isSearch) {
            console.log(`Performing search query: "${query}"...\n`);
            const res = await client.search(query, { domain_hint: domain });
            console.log(`Results (found ${res.sources.length} sources):`);
            res.sources.forEach((src, idx) => {
                console.log(`\n[${idx + 1}] ${src.title}`);
                console.log(`    URL: ${src.url}`);
                console.log(`    Snippet: ${src.snippet}`);
            });
            console.log(`\nLatency: ${res.meta?.latency_ms || 'N/A'}ms`);
            if (res.meta?.rate_limit) {
                console.log(`Rate Limit: ${res.meta.rate_limit.remaining}/${res.meta.rate_limit.limit} remaining`);
            }
        } else {
            console.log(`Querying: "${query}"...\n`);
            const stream = client.enrichStream(query, { domain_hint: domain });
            let metadata: any = null;

            for await (const event of stream) {
                if (event.type === 'metadata') {
                    metadata = event.data;
                } else if (event.type === 'chunk') {
                    process.stdout.write(event.text);
                } else if (event.type === 'error') {
                    console.error(`\nStream Error: ${event.error}`);
                }
            }
            console.log('\n');

            // Print sources if we got them
            if (metadata && metadata.sources && metadata.sources.length > 0) {
                console.log('Sources:');
                metadata.sources.forEach((src: any, idx: number) => {
                    console.log(`- [${idx + 1}] ${src.title} (${src.url})`);
                });
                console.log('');
            }

            if (metadata && metadata.meta) {
                console.log(`Latency: ${metadata.meta.latency_ms || 'N/A'}ms`);
                if (metadata.meta.rate_limit) {
                    console.log(`Rate Limit: ${metadata.meta.rate_limit.remaining}/${metadata.meta.rate_limit.limit} remaining`);
                }
            }
        }
    } catch (err: any) {
        console.error('\nError running query:', err.message || err);
        process.exit(1);
    }
}

run();
