import { useState, useEffect } from 'react'
import { supabase } from "@/integrations/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface UsageData {
    date: string
    count: number
    latency: number
}

export default function DeveloperUsage() {
    const [usageData, setUsageData] = useState<UsageData[]>([])
    const [loading, setLoading] = useState(true)
    const [timeRange, setTimeRange] = useState('24h')

    useEffect(() => {
        fetchUsage()
    }, [timeRange])

    async function fetchUsage() {
        setLoading(true)

        // Calculate start time based on range
        const now = new Date()
        let startTime = new Date()
        if (timeRange === '24h') startTime.setHours(now.getHours() - 24)
        if (timeRange === '7d') startTime.setDate(now.getDate() - 7)
        if (timeRange === '30d') startTime.setDate(now.getDate() - 30)

        const { data, error } = await supabase
            .from('api_usage')
            .select('created_at, latency_ms')
            .gte('created_at', startTime.toISOString())
            .order('created_at', { ascending: true })

        if (!error && data) {
            // Aggregate data based on time range
            const aggregated = aggregateData(data, timeRange)
            setUsageData(aggregated)
        }
        setLoading(false)
    }

    function aggregateData(data: any[], range: string) {
        const buckets = new Map<string, { count: number, latencySum: number }>()

        data.forEach(item => {
            const date = new Date(item.created_at)
            let key = ''

            if (range === '24h') {
                key = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            } else {
                key = date.toLocaleDateString()
            }

            const current = buckets.get(key) || { count: 0, latencySum: 0 }
            buckets.set(key, {
                count: current.count + 1,
                latencySum: current.latencySum + item.latency_ms
            })
        })

        return Array.from(buckets.entries()).map(([date, stats]) => ({
            date,
            count: stats.count,
            latency: Math.round(stats.latencySum / stats.count)
        }))
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">API Usage</h1>
                    <p className="text-muted-foreground">Monitor your API request volume and latency.</p>
                </div>
                <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="24h">Last 24 Hours</SelectItem>
                        <SelectItem value="7d">Last 7 Days</SelectItem>
                        <SelectItem value="30d">Last 30 Days</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Total Requests</CardTitle>
                        <CardDescription>Number of API calls in the selected period</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {usageData.reduce((acc, curr) => acc + curr.count, 0).toLocaleString()}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Average Latency</CardTitle>
                        <CardDescription>Mean response time in milliseconds</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {usageData.length > 0
                                ? Math.round(usageData.reduce((acc, curr) => acc + curr.latency, 0) / usageData.length)
                                : 0} ms
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Request Volume</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px] w-full">
                        {loading ? (
                            <div className="h-full flex items-center justify-center">
                                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            </div>
                        ) : usageData.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-muted-foreground">
                                No usage data for this period
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={usageData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}
                                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                                    />
                                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
