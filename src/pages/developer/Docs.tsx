import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Copy, Terminal, Book, AlertCircle, Zap, Globe, Code2, ArrowLeft } from 'lucide-react';

export default function DeveloperDocs() {
    const [activeSection, setActiveSection] = useState('introduction');

    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            setActiveSection(id);
        }
    };

    return (
        <div className="bg-background text-foreground font-sans selection:bg-primary/20 flex flex-col">
            <div className="flex-1 container mx-auto px-6 py-6 max-w-7xl">
                <div className="mb-8">
                    <Link to="/developer">
                        <Button variant="ghost" size="sm" className="pl-0 hover:pl-2 transition-all">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Console
                        </Button>
                    </Link>
                </div>

                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Table of Contents Sidebar */}
                    <div className="hidden lg:block w-64 flex-shrink-0 sticky top-32 h-[calc(100vh-10rem)] overflow-y-auto pr-4">
                        <h4 className="font-mono text-xs font-bold mb-6 uppercase tracking-wider text-muted-foreground">On this page</h4>
                        <nav className="space-y-1 border-l border-border">
                            {[
                                { id: 'introduction', label: 'Introduction' },
                                { id: 'core-features', label: 'Core Features' },
                                { id: 'base-url-auth', label: 'Base URL & Auth' },
                                { id: 'quick-start', label: 'Quick Start' },
                                { id: 'integration-patterns', label: 'Integration Patterns' },
                                { id: 'api-reference', label: 'API Reference' },
                                { id: 'response-object', label: 'Response Format' },
                                { id: 'sdks', label: 'SDKs & Libraries' },
                                { id: 'errors', label: 'Errors & Rate Limits' },
                            ].map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => scrollToSection(item.id)}
                                    className={`block w-full text-left px-4 py-2 text-sm border-l-2 transition-colors ${activeSection === item.id
                                        ? 'border-primary text-primary font-medium'
                                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                                        }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 min-w-0">
                        <div className="mb-16 border-b border-border/40 pb-12">
                            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">Documentation</h1>
                            <p className="text-xl text-muted-foreground leading-relaxed font-light">
                                Everything you need to integrate Wizang's real-time knowledge API into your applications.
                            </p>
                        </div>

                        {/* Introduction */}
                        <section id="introduction" className="mb-24 scroll-mt-32">
                            <h2 className="text-3xl font-bold tracking-tight mb-8 flex items-center gap-3">
                                <Book className="w-6 h-6 text-primary" /> Introduction
                            </h2>
                            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                                Wizang is a real-time knowledge API built specifically for AI agents, RAG systems, and LLMs. 
                                Running on a blazing fast <strong>Deno Edge Runtime</strong> and powered by <strong>Groq & Gemini</strong>, we don't just return lists of blue links; we return <strong>grounded, factual answers synthesized from the live internet</strong>, fully cited with source URLs.
                            </p>
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                Our API acts as the "search brain" for your AI, ensuring it has access to facts published seconds ago while drastically reducing hallucinations.
                            </p>
                        </section>

                        {/* Core Features */}
                        <section id="core-features" className="mb-24 scroll-mt-32">
                            <h2 className="text-3xl font-bold tracking-tight mb-8">Core Capabilities</h2>
                            <div className="grid md:grid-cols-2 gap-6">
                                <Card className="bg-card border-border">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg"><Zap className="w-5 h-5 text-yellow-500" /> Real-Time Synthesis (2-3s)</CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-muted-foreground text-sm leading-relaxed">
                                        We fetch, rank, and summarize live web pages on the fly using Groq and Gemini. Perfect for queries about recent news and live events where training data falls short.
                                    </CardContent>
                                </Card>
                                <Card className="bg-card border-border">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg"><Globe className="w-5 h-5 text-blue-500" /> Edge Semantic Caching</CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-muted-foreground text-sm leading-relaxed">
                                        Our HNSW index uses a <code>&gt;0.90</code> similarity threshold. Repeated or highly similar queries hit the cache, bypassing the LLM to return verified answers in <code>&lt;200ms</code>.
                                    </CardContent>
                                </Card>
                                <Card className="bg-card border-border">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg"><Terminal className="w-5 h-5 text-purple-500" /> Agent-Ready Raw Mode</CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-muted-foreground text-sm leading-relaxed">
                                        Building an autonomous agent? Use <code>skip_summarization: true</code> to bypass the LLM synthesis and get raw search snippets back instantly.
                                    </CardContent>
                                </Card>
                                <Card className="bg-card border-border">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg"><Book className="w-5 h-5 text-green-500" /> Instant Embeddings</CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-muted-foreground text-sm leading-relaxed">
                                        Pass <code>include_embeddings: true</code> to instantly receive vector representations of the answer to directly inject into your vector database.
                                    </CardContent>
                                </Card>
                            </div>
                        </section>

                        {/* Base URL & Authentication */}
                        <section id="base-url-auth" className="mb-24 scroll-mt-32">
                            <h2 className="text-3xl font-bold tracking-tight mb-8 flex items-center gap-3">
                                <Terminal className="w-6 h-6 text-primary" /> Base URL & Authentication
                            </h2>
                            
                            <h3 className="text-xl font-bold mb-4">Base Endpoint</h3>
                            <p className="text-muted-foreground mb-4">
                                Keep note of the primary Supabase Edge Function endpoint for direct HTTP requests:
                            </p>
                            <div className="rounded-[10px] border border-border/15 bg-[#202020] overflow-hidden mb-12 shadow-inner">
                                <div className="p-6">
                                    <code className="text-[15px] font-mono text-[#ea2804] font-bold">
                                        https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1-enrich
                                    </code>
                                </div>
                            </div>

                            <h3 className="text-xl font-bold mb-4">API Keys</h3>
                            <p className="text-muted-foreground mb-6">
                                Authenticate all requests by including your secret API key in the standard <code>Authorization</code> header as a Bearer token.
                            </p>

                            <div className="rounded-[10px] border border-border/15 bg-[#202020] overflow-hidden mb-8 shadow-inner">
                                <div className="flex items-center justify-between px-5 py-3 border-b border-[#ffffff33] bg-[#202020]">
                                    <span className="text-[12px] font-mono text-[#888] font-bold">HTTP Header</span>
                                </div>
                                <div className="p-6">
                                    <code className="text-[14px] font-mono text-[#fcfcfc]">
                                        <span className="text-[#ea2804]">Authorization:</span> Bearer wiz_1234567890abcdef...
                                    </code>
                                </div>
                            </div>

                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 flex gap-3 items-start">
                                <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-200/80">
                                    <strong className="text-blue-500 block mb-1">Keep your key secret!</strong>
                                    Never commit your API key to version control. Use environment variables (e.g., <code className="bg-blue-500/20 px-1 py-0.5 rounded text-blue-400">WIZANG_API_KEY</code>).
                                </div>
                            </div>
                        </section>

                        {/* Quick Start */}
                        <section id="quick-start" className="mb-24 scroll-mt-32">
                            <h2 className="text-3xl font-bold tracking-tight mb-8 flex items-center gap-3">
                                <Code2 className="w-6 h-6 text-primary" /> Quick Start
                            </h2>
                            <p className="text-lg text-muted-foreground mb-8">
                                Follow these 4 steps to make your first grounded query using Wizang.
                            </p>

                            <div className="space-y-12">
                                {/* Step 1 */}
                                <div>
                                    <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                                        <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                                        Get your API Key
                                    </h3>
                                    <p className="text-muted-foreground mb-4">
                                        Head over to the <Link to="/developer/keys" className="text-primary hover:underline">API Keys Dashboard</Link> and generate a new key.
                                        Make sure to save it safely in your project's <code>.env</code> file.
                                    </p>
                                </div>

                                {/* Step 2 & 3 */}
                                <div>
                                    <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                                        <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                                        Install & Query
                                    </h3>
                                    <p className="text-muted-foreground mb-6">
                                        Choose your preferred language framework to install the SDK and run your first query. 
                                        <em>(Note: If you use the SDKs, the Base URL is handled automatically)</em>.
                                    </p>
                                    
                                    <Tabs defaultValue="nodejs" className="w-full">
                                        <TabsList className="mb-6 bg-muted">
                                            <TabsTrigger value="nodejs">Node.js</TabsTrigger>
                                            <TabsTrigger value="python">Python</TabsTrigger>
                                            <TabsTrigger value="curl">cURL</TabsTrigger>
                                        </TabsList>

                                        <TabsContent value="nodejs">
                                            <div className="space-y-6">
                                                <div className="rounded-[10px] border border-border/15 bg-[#202020] p-5 font-mono text-[13px] text-[#fcfcfc] shadow-inner">
                                                    <span className="text-[#ea2804]">npm i</span> wizang-js
                                                </div>
                                                <div className="rounded-[10px] border border-border/15 bg-[#202020] p-5 font-mono text-[13px] text-[#fcfcfc] overflow-x-auto shadow-inner">
                                                    <pre className="text-[#fcfcfc]">{`import { WizangClient } from 'wizang-js';

const wizang = new WizangClient({
  apiKey: process.env.WIZANG_API_KEY
});

async function main() {
  console.log("Fetching live context...");
  const result = await wizang.enrich("Why did OpenAI sue Elon Musk?");

  console.log("\\n--- ANSWER ---");
  console.log(result.answer);

  console.log("\\n--- CITATIONS ---");
  result.sources.forEach(s => console.log(\`- \${s.title} (\${s.url})\`));
}

main();`}</pre>
                                                </div>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="python">
                                            <div className="space-y-6">
                                                <div className="rounded-[10px] border border-border/15 bg-[#202020] p-5 font-mono text-[13px] text-[#fcfcfc] shadow-inner">
                                                    <span className="text-[#ea2804]">pip install</span> wizang-py
                                                </div>
                                                <div className="rounded-[10px] border border-border/15 bg-[#202020] p-5 font-mono text-[13px] text-[#fcfcfc] overflow-x-auto shadow-inner">
                                                    <pre className="text-[#fcfcfc]">{`from wizang import Wizang
import os

client = Wizang(api_key=os.getenv("WIZANG_API_KEY"))

response = client.enrich(
    query="Why did OpenAI sue Elon Musk?",
    include_sources=True
)

print("\\n--- ANSWER ---")
print(response.answer)

print("\\n--- CITATIONS ---")
for source in response.sources:
    print(f"- {source.title}: {source.url}")`}</pre>
                                                </div>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="curl">
                                            <div className="space-y-6">
                                                <div className="rounded-lg border border-border bg-muted/50 p-4 font-mono text-sm overflow-x-auto">
                                                    <pre className="text-muted-foreground">
                                                        {`curl -X POST https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1/enrich \\
  -H "Authorization: Bearer $WIZANG_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "query": "Why did OpenAI sue Elon Musk?",
    "include_sources": true
  }'`}
                                                    </pre>
                                                </div>
                                            </div>
                                        </TabsContent>
                                    </Tabs>
                                </div>
                            </div>
                        </section>

                        {/* Integration Patterns */}
                        <section id="integration-patterns" className="mb-24 scroll-mt-32">
                            <h2 className="text-3xl font-bold tracking-tight mb-8">Integration Patterns</h2>

                            <div className="space-y-12">
                                {/* Pattern 1 */}
                                <div>
                                    <h3 className="text-xl font-bold mb-4">Pattern 1: Grounding LLMs (RAG)</h3>
                                    <p className="text-muted-foreground mb-4">
                                        Fetch the latest data to "ground" an LLM before it generates an answer. Essential for questions about recent events.
                                    </p>
                                    <div className="rounded-lg border border-border bg-muted/50 p-4 font-mono text-sm overflow-x-auto">
                                        <pre className="text-muted-foreground">{`const context = await wizang.enrich(userQuery, {
  domain_hint: 'general',
  max_results: 5
});

const completion = await openai.chat.completions.create({
  model: 'gpt-4o',
  messages: [{
    role: 'system',
    content: \`
      Answer using this REAL-TIME DATA:
      \${context.answer}
      SOURCES:
      \${JSON.stringify(context.sources)}\`
  }, { role: 'user', content: userQuery }]
});`}</pre>
                                    </div>
                                </div>

                                {/* Pattern 2 */}
                                <div>
                                    <h3 className="text-xl font-bold mb-4">Pattern 2: Raw Search for Agents</h3>
                                    <p className="text-muted-foreground mb-4">
                                        For autonomous agents that need to browse, get raw search results without summarization for lower latency.
                                    </p>
                                    <div className="rounded-lg border border-border bg-muted/50 p-4 font-mono text-sm overflow-x-auto">
                                        <pre className="text-muted-foreground">{`const result = await wizang.enrich("Competitors to Salesforce", {
  skip_summarization: true, // Faster, raw snippets only
  max_results: 10
});`}</pre>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* API Reference */}
                        <section id="api-reference" className="mb-24 scroll-mt-32">
                            <h2 className="text-3xl font-bold tracking-tight mb-8">API Reference</h2>

                            <div className="space-y-8">
                                {/* /enrich endpoint */}
                                <div className="rounded-xl border border-border overflow-hidden bg-background">
                                    <div className="bg-muted/50 px-6 py-4 border-b border-border flex items-center gap-3 justify-between">
                                        <div className="flex items-center gap-3">
                                            <Badge className="bg-green-600 hover:bg-green-700 font-mono">POST</Badge>
                                            <code className="text-sm font-mono font-bold text-foreground">/enrich</code>
                                        </div>
                                        <code className="text-xs font-mono text-muted-foreground">https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1/enrich</code>
                                    </div>
                                    <div className="p-8">
                                        <p className="text-muted-foreground mb-6">
                                            Enriches a user query with real-time web data. This is the primary endpoint for RAG applications.
                                        </p>

                                        <h4 className="font-bold text-sm mb-4 uppercase tracking-wider text-muted-foreground">Request Body</h4>
                                        <div className="overflow-x-auto rounded-lg border border-border">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-muted text-muted-foreground">
                                                    <tr>
                                                        <th className="px-6 py-3 font-medium">Field</th>
                                                        <th className="px-6 py-3 font-medium">Type</th>
                                                        <th className="px-6 py-3 font-medium">Description</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-border/50 bg-background">
                                                    <tr>
                                                        <td className="px-6 py-4 font-mono text-primary">query</td>
                                                        <td className="px-6 py-4 text-muted-foreground">string</td>
                                                        <td className="px-6 py-4 text-foreground/80">The question or topic to search for. Required.</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="px-6 py-4 font-mono text-primary">include_sources</td>
                                                        <td className="px-6 py-4 text-muted-foreground">boolean</td>
                                                        <td className="px-6 py-4 text-foreground/80">Whether to return source URLs. Default: true.</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="px-6 py-4 font-mono text-primary">freshness</td>
                                                        <td className="px-6 py-4 text-muted-foreground">string</td>
                                                        <td className="px-6 py-4 text-foreground/80">"day", "week", "month", or "any". Default: "any".</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="px-6 py-4 font-mono text-primary">skip_summarization</td>
                                                        <td className="px-6 py-4 text-muted-foreground">boolean</td>
                                                        <td className="px-6 py-4 text-foreground/80">If true, returns only search sources without synthesis. Default: false.</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="px-6 py-4 font-mono text-primary">include_embeddings</td>
                                                        <td className="px-6 py-4 text-muted-foreground">boolean</td>
                                                        <td className="px-6 py-4 text-foreground/80">If true, includes the vector embedding of the answer. Default: false.</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>

                                {/* Response Object Documentation */}
                                <section id="response-object" className="pt-8">
                                    <h3 className="text-2xl font-bold tracking-tight mb-6">Response Format Object</h3>
                                    <p className="text-muted-foreground mb-6">
                                        Every successful hit to the <code>/enrich</code> endpoint will yield a structured JSON object representing the <strong>EnrichResponse</strong>.
                                    </p>
                                    
                                    <div className="rounded-xl border border-border bg-muted/50 overflow-hidden mb-8">
                                        <div className="p-6">
                                            <pre className="text-sm font-mono text-muted-foreground">{`{
  "answer": "OpenAI sued Elon Musk over allegations that he breached his contract by demanding a merger...",
  "sources": [
    {
      "title": "OpenAI Lawsuit Timeline",
      "url": "https://example.com/news/123",
      "snippet": "Musk alleged that OpenAI's core mission was corrupted..."
    }
  ],
  "related_questions": [
    "What emails were leaked in the OpenAI lawsuit?",
    "Is Sam Altman stepping down?"
  ],
  "embedding": [0.0123, -0.0456, 0.0789, ...], // Only if include_embeddings=true
  "meta": {
    "rate_limit": {
      "limit": 1000,
      "remaining": 995,
      "reset": "2024-03-01T00:00:00Z"
    }
  }
}`}</pre>
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto rounded-lg border border-border">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-muted text-muted-foreground">
                                                <tr>
                                                    <th className="px-6 py-3 font-medium">Field</th>
                                                    <th className="px-6 py-3 font-medium">Type</th>
                                                    <th className="px-6 py-3 font-medium">Description</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border/50 bg-background">
                                                <tr>
                                                    <td className="px-6 py-4 font-mono text-primary font-bold">answer</td>
                                                    <td className="px-6 py-4 text-muted-foreground">string</td>
                                                    <td className="px-6 py-4 text-foreground/80">The synthesized factual paragraph answering the query based on live data.</td>
                                                </tr>
                                                <tr>
                                                    <td className="px-6 py-4 font-mono text-primary font-bold">sources</td>
                                                    <td className="px-6 py-4 text-muted-foreground">Array&lt;Source&gt;</td>
                                                    <td className="px-6 py-4 text-foreground/80">List of references used, containing `url`, `title`, and `snippet`.</td>
                                                </tr>
                                                <tr>
                                                    <td className="px-6 py-4 font-mono text-primary font-bold">related_questions</td>
                                                    <td className="px-6 py-4 text-muted-foreground">Array&lt;string&gt;</td>
                                                    <td className="px-6 py-4 text-foreground/80">Follow-up questions dynamically generated based on semantic proximity.</td>
                                                </tr>
                                                <tr>
                                                    <td className="px-6 py-4 font-mono text-primary font-bold">embedding</td>
                                                    <td className="px-6 py-4 text-muted-foreground">Array&lt;number&gt; | null</td>
                                                    <td className="px-6 py-4 text-foreground/80">The 768-dimensional vector representation of the answer (if requested).</td>
                                                </tr>
                                                <tr>
                                                    <td className="px-6 py-4 font-mono text-primary font-bold">meta</td>
                                                    <td className="px-6 py-4 text-muted-foreground">Object</td>
                                                    <td className="px-6 py-4 text-foreground/80">System metadata, containing current rate-limit usage and limits.</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </section>

                            </div>
                        </section>

                        {/* SDKs */}
                        <section id="sdks" className="mb-24 scroll-mt-32">
                            <h2 className="text-3xl font-bold tracking-tight mb-8">SDKs & Libraries</h2>
                            <div className="grid md:grid-cols-2 gap-6">
                                <a href="https://www.npmjs.com/package/wizang-js" target="_blank" rel="noopener noreferrer" className="block p-8 border border-border rounded-xl hover:border-primary/50 transition-all bg-card group">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="font-bold text-xl">Node.js SDK</div>
                                        <Badge variant="secondary" className="font-mono">v0.1.0</Badge>
                                    </div>
                                    <p className="text-muted-foreground text-sm mb-6 leading-relaxed">TypeScript-first client for Node.js, Next.js, and browser environments.</p>
                                    <div className="text-primary text-sm font-medium group-hover:underline flex items-center">View on NPM <ArrowLeft className="w-4 h-4 ml-2 rotate-180" /></div>
                                </a>

                                <a href="https://pypi.org/project/wizang-py" target="_blank" rel="noopener noreferrer" className="block p-8 border border-border rounded-xl hover:border-primary/50 transition-all bg-card group">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="font-bold text-xl">Python SDK</div>
                                        <Badge variant="secondary" className="font-mono">v0.1.0</Badge>
                                    </div>
                                    <p className="text-muted-foreground text-sm mb-6 leading-relaxed">Sync and async client for Python 3.8+. Perfect for FastAPI and LangChain.</p>
                                    <div className="text-primary text-sm font-medium group-hover:underline flex items-center">View on PyPI <ArrowLeft className="w-4 h-4 ml-2 rotate-180" /></div>
                                </a>
                            </div>
                        </section>

                        {/* Errors */}
                        <section id="errors" className="mb-24 scroll-mt-32">
                            <h2 className="text-3xl font-bold tracking-tight mb-8">Errors & Rate Limits</h2>
                            <p className="text-lg text-muted-foreground mb-8">
                                Wizang uses standard HTTP status codes to indicate the success or failure of an API request.
                            </p>

                            <div className="overflow-hidden border border-border rounded-xl mb-12">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-muted text-muted-foreground">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">Code</th>
                                            <th className="px-6 py-3 font-medium">Meaning</th>
                                            <th className="px-6 py-3 font-medium">Solution</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/50 bg-background">
                                        <tr>
                                            <td className="px-6 py-4 font-mono font-bold text-red-500">401</td>
                                            <td className="px-6 py-4">Unauthorized</td>
                                            <td className="px-6 py-4 text-muted-foreground">Check your API key.</td>
                                        </tr>
                                        <tr>
                                            <td className="px-6 py-4 font-mono font-bold text-red-500">429</td>
                                            <td className="px-6 py-4">Too Many Requests</td>
                                            <td className="px-6 py-4 text-muted-foreground">You've hit your rate limit. Upgrade your plan or back off.</td>
                                        </tr>
                                        <tr>
                                            <td className="px-6 py-4 font-mono font-bold text-red-500">500</td>
                                            <td className="px-6 py-4">Internal Server Error</td>
                                            <td className="px-6 py-4 text-muted-foreground">Something went wrong on our end. Please contact support.</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <h3 className="text-xl font-bold tracking-tight mb-6">Rate Limits</h3>
                            <div className="grid md:grid-cols-3 gap-6">
                                <div className="p-6 bg-card rounded-xl border border-border">
                                    <div className="font-semibold mb-2">Free Tier</div>
                                    <div className="text-3xl font-bold text-primary mb-1">60</div>
                                    <div className="text-xs text-muted-foreground uppercase tracking-wider">requests per minute</div>
                                </div>
                                <div className="p-6 bg-card rounded-xl border border-border">
                                    <div className="font-semibold mb-2">Pro Tier</div>
                                    <div className="text-3xl font-bold text-primary mb-1">600</div>
                                    <div className="text-xs text-muted-foreground uppercase tracking-wider">requests per minute</div>
                                </div>
                                <div className="p-6 bg-card rounded-xl border border-border">
                                    <div className="font-semibold mb-2">Enterprise</div>
                                    <div className="text-3xl font-bold text-primary mb-1">Custom</div>
                                    <div className="text-xs text-muted-foreground uppercase tracking-wider">requests per minute</div>
                                </div>
                            </div>
                        </section>

                        <div className="bg-primary text-primary-foreground p-12 rounded-2xl text-center">
                            <h3 className="text-3xl font-bold mb-4">Ready to build?</h3>
                            <p className="text-primary-foreground/80 mb-8 text-lg">Get your API key and start integrating Wizang today.</p>
                            <div className="flex justify-center gap-4">
                                <Link to="/developer/keys">
                                    <Button size="lg" variant="secondary" className="h-12 px-8">Get API Key</Button>
                                </Link>
                                <Link to="/contact-support">
                                    <Button size="lg" variant="outline" className="h-12 px-8 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 hover:text-white">Contact Support</Button>
                                </Link>
                                <div className="mt-4 text-sm text-primary-foreground/60 w-full text-center">
                                    or email <a href="mailto:ideopark.help@gmail.com" className="underline hover:text-white">ideopark.help@gmail.com</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
