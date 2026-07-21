import { useState, useEffect } from 'react'
import { supabase } from "@/integrations/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Key, Link as LinkIcon, ShieldCheck, Activity, Terminal } from "lucide-react"
import { Link } from "react-router-dom"

export default function DeveloperOverview() {
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        totalClaims: 0,
        verifiedRate: 0,
        avgLatency: 0,
        monthlyClaims: 0
    })
    const [recentClaims, setRecentClaims] = useState<any[]>([])

    useEffect(() => {
        fetchStats()
    }, [])

    async function fetchStats() {
        setLoading(true)

        // 1. Get Usage Stats (Last 24h)
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        const { data: usageData, error: usageError } = await supabase
            .from('api_usage')
            .select('id, latency_ms, created_at, endpoint, status_code')
            .gte('created_at', oneDayAgo)
            .order('created_at', { ascending: false })
            .limit(500)

        if (usageError) {
            console.error("Error fetching 24h usage data:", usageError)
        }

        // 2. Get Monthly Claims Count
        const now = new Date()
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
        const { count: monthlyCount, error: monthlyError } = await supabase
            .from('api_usage')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', startOfMonth)

        if (monthlyError) {
            console.error("Error fetching monthly usage count:", monthlyError)
        }

        const monthlyClaimsVal = monthlyCount || 0

        if (usageData) {
            const total = usageData.length
            const avg = total > 0
                ? Math.round(usageData.reduce((acc, curr) => acc + curr.latency_ms, 0) / total)
                : 0

            const verifiedCount = usageData.filter(u => u.status_code === 200).length
            const rate = total > 0 ? (verifiedCount / total) * 100 : 100

            setStats({
                totalClaims: total,
                verifiedRate: Math.round(rate),
                avgLatency: avg,
                monthlyClaims: monthlyClaimsVal
            })
            setRecentClaims(usageData.slice(0, 5))
        } else {
            setStats(prev => ({
                ...prev,
                monthlyClaims: monthlyClaimsVal
            }))
        }

        setLoading(false)
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Platform Overview</h1>
                <p className="text-muted-foreground font-mono text-sm mt-2">SYSTEM_ID: WIZANG_MAIN_Cluster_1</p>
            </div>

            {/* Infrastructure Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium font-mono uppercase tracking-wider text-muted-foreground">Processed Claims</CardTitle>
                        <ShieldCheck className="h-4 w-4 text-verified" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-mono">
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : stats.totalClaims.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">24h volume</p>
                    </CardContent>
                </Card>
                <Card className="border-border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium font-mono uppercase tracking-wider text-muted-foreground">Verification Rate</CardTitle>
                        <Activity className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-mono">
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : `${stats.verifiedRate}%`}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Success probability</p>
                    </CardContent>
                </Card>
                <Card className="border-border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium font-mono uppercase tracking-wider text-muted-foreground">Mean Latency</CardTitle>
                        <Terminal className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-mono">
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : `${stats.avgLatency}ms`}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Mean response time</p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

                {/* Recent Claims Feed */}
                <Card className="col-span-2 border-border shadow-sm">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <CardTitle className="text-lg">Recent Claims</CardTitle>
                                <CardDescription>Real-time verification log</CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-verified opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-verified"></span>
                                </span>
                                <span className="text-xs text-muted-foreground font-mono">LIVE</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-1">
                            <div className="grid grid-cols-12 text-xs font-mono text-muted-foreground uppercase py-2 border-b border-border px-2">
                                <div className="col-span-3">Claim ID</div>
                                <div className="col-span-5">Status</div>
                                <div className="col-span-4 text-right">Latency</div>
                            </div>

                            {loading ? (
                                <div className="flex justify-center p-8">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : recentClaims.length === 0 ? (
                                <div className="p-8 text-center text-muted-foreground text-sm border-2 border-dashed border-border rounded-lg mt-4">
                                    No claims processed recently.
                                </div>
                            ) : (
                                recentClaims.map((claim, i) => (
                                    <div key={i} className="grid grid-cols-12 items-center py-3 text-sm px-2 hover:bg-secondary/50 rounded-md transition-colors border-b border-border/40 last:border-0">
                                        <div className="col-span-3 font-mono text-xs text-muted-foreground truncate">
                                            {claim.id || `claim_${Math.random().toString(36).substr(2, 6)}`}
                                        </div>
                                        <div className="col-span-5">
                                            {claim.status_code === 200 ? (
                                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-verified/10 text-verified border border-verified/20">
                                                    <ShieldCheck className="w-3 h-3" /> VERIFIED
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-destructive/10 text-destructive border border-destructive/20">
                                                    FAILED
                                                </span>
                                            )}
                                        </div>
                                        <div className="col-span-4 text-right font-mono text-xs text-muted-foreground">
                                            {claim.latency_ms}ms
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card className="border-border shadow-sm h-fit">
                    <CardHeader>
                        <CardTitle className="text-lg">Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-3">
                        <Link to="/developer/keys">
                            <Button className="w-full justify-start h-10 font-medium" variant="outline">
                                <Key className="mr-2 h-4 w-4 text-muted-foreground" />
                                Manage API Keys
                            </Button>
                        </Link>
                        <Link to="/developer/docs">
                            <Button className="w-full justify-start h-10 font-medium" variant="outline">
                                <LinkIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                                API Documentation
                            </Button>
                        </Link>
                        <div className="pt-4 border-t border-border mt-2">
                            <div className="bg-secondary/50 rounded p-3 text-xs text-muted-foreground">
                                <p className="font-mono mb-1">CURRENT PLAN: FREE</p>
                                <div className="w-full bg-border h-1.5 rounded-full overflow-hidden mt-2">
                                    <div 
                                        className="bg-primary h-full transition-all duration-500" 
                                        style={{ width: `${Math.min(100, Math.round((stats.monthlyClaims / 1000) * 100))}%` }}
                                    />
                                </div>
                                <div className="flex justify-between mt-1 font-mono text-[10px]">
                                    <span>{loading ? "..." : stats.monthlyClaims.toLocaleString()} / 1000 claims</span>
                                    <span>{loading ? "..." : `${Math.min(100, Math.round((stats.monthlyClaims / 1000) * 100))}%`}</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
