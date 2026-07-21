import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const AnalyticsDashboard = () => {
    const [metrics, setMetrics] = useState<any[]>([]);
    const [cacheStats, setCacheStats] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const { data, error } = await supabase
                .from("query_analytics")
                .select("*")
                .order("created_at", { ascending: false })
                .limit(100);

            if (error) {
                console.error("Error fetching analytics:", error);
                return;
            }

            // Process data for charts
            const processedMetrics = data.map(item => ({
                time: new Date(item.created_at).toLocaleTimeString(),
                latency: item.latency_ms,
                source: item.api_source
            })).reverse();

            const cacheHits = data.filter(i => i.cache_hit).length;
            const cacheMisses = data.length - cacheHits;

            setMetrics(processedMetrics);
            setCacheStats([
                { name: "Hit", value: cacheHits },
                { name: "Miss", value: cacheMisses }
            ]);
            setIsLoading(false);
        };

        fetchData();
    }, []);

    const COLORS = ['#0088FE', '#FF8042'];

    if (isLoading) return <div>Loading analytics...</div>;

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
                <CardHeader>
                    <CardTitle>Latency Trend (Last 100 Queries)</CardTitle>
                </CardHeader>
                <CardContent className="pl-2">
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={metrics}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="time" />
                                <YAxis />
                                <Tooltip />
                                <Line type="monotone" dataKey="latency" stroke="#8884d8" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            <Card className="col-span-3">
                <CardHeader>
                    <CardTitle>Cache Performance</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={cacheStats}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {cacheStats.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-4 mt-4">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-[#0088FE] rounded-full" />
                                <span>Hit</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-[#FF8042] rounded-full" />
                                <span>Miss</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default AnalyticsDashboard;
