import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const QueryLogs = () => {
    const [logs, setLogs] = useState<any[]>([]);

    useEffect(() => {
        const fetchLogs = async () => {
            const { data } = await supabase
                .from("query_analytics")
                .select("*")
                .order("created_at", { ascending: false })
                .limit(20);

            if (data) setLogs(data);
        };

        fetchLogs();

        // Real-time subscription
        const channel = supabase
            .channel('analytics-logs')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'query_analytics' },
                (payload) => {
                    setLogs(prev => [payload.new, ...prev].slice(0, 20));
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Time</TableHead>
                        <TableHead>Query</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Latency</TableHead>
                        <TableHead>Cache</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {logs.map((log) => (
                        <TableRow key={log.id}>
                            <TableCell>{new Date(log.created_at).toLocaleTimeString()}</TableCell>
                            <TableCell className="font-medium">{log.query}</TableCell>
                            <TableCell>{log.api_source}</TableCell>
                            <TableCell>{log.latency_ms}ms</TableCell>
                            <TableCell>
                                <Badge variant={log.cache_hit ? "default" : "secondary"}>
                                    {log.cache_hit ? "HIT" : "MISS"}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
};

export default QueryLogs;
