import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const ApiSandbox = () => {
    const [query, setQuery] = useState("");
    const [response, setResponse] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleTest = async () => {
        if (!query.trim()) return;

        setIsLoading(true);
        try {
            const { data, error } = await supabase.functions.invoke("live-answer", {
                body: { query: query.trim() },
            });

            if (error) throw error;
            setResponse(JSON.stringify(data, null, 2));
            toast.success("Query executed successfully");
        } catch (error) {
            console.error("Sandbox error:", error);
            setResponse(JSON.stringify({ error: "Failed to execute query" }, null, 2));
            toast.error("Query failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="grid gap-4 md:grid-cols-2 h-[600px]">
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Request</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-4">
                    <Textarea
                        placeholder="Enter your query here..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="flex-1 font-mono resize-none"
                    />
                    <Button onClick={handleTest} disabled={isLoading}>
                        {isLoading ? "Running..." : "Send Request"}
                    </Button>
                </CardContent>
            </Card>

            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Response</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 bg-muted/50 rounded-md overflow-auto p-4">
                    <pre className="text-xs font-mono">
                        {response || "// Response will appear here"}
                    </pre>
                </CardContent>
            </Card>
        </div>
    );
};

export default ApiSandbox;
