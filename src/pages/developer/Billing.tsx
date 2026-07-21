import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Download, Calendar, TrendingUp, AlertCircle } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";

export default function Billing() {
    const [currentPlan] = useState('Developer Preview');
    const [monthlyRequests, setMonthlyRequests] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchMonthlyRequests = async () => {
            try {
                const now = new Date();
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
                
                const { count, error } = await supabase
                    .from('api_usage')
                    .select('*', { count: 'exact', head: true })
                    .gte('created_at', startOfMonth);

                if (error) throw error;
                setMonthlyRequests(count || 0);
            } catch (err) {
                console.error("Error fetching monthly requests:", err);
                setMonthlyRequests(0);
            } finally {
                setIsLoading(false);
            }
        };

        fetchMonthlyRequests();
    }, []);

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Billing & Subscription</h1>
                <p className="text-gray-600">Manage your plan and usage limits</p>
            </div>

            {/* Current Plan */}
            <Card className="mb-8 border-purple-100 bg-purple-50/50">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-purple-900">Current Plan</CardTitle>
                            <CardDescription className="text-purple-700">You are currently on the {currentPlan} plan</CardDescription>
                        </div>
                        <Badge className="bg-purple-600 text-white hover:bg-purple-700">Beta Access</Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-purple-100 shadow-sm">
                            <div className="text-sm text-gray-600 mb-2">Monthly Cost</div>
                            <div className="text-3xl font-bold text-gray-900">$0.00</div>
                            <div className="text-xs text-gray-500 mt-1">Free during beta</div>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-purple-100 shadow-sm">
                            <div className="text-sm text-gray-600 mb-2">Requests This Month</div>
                            <div className="text-3xl font-bold text-gray-900">
                                {isLoading ? '...' : (monthlyRequests ?? 0).toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">Unlimited (Fair Use)</div>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-purple-100 shadow-sm">
                            <div className="text-sm text-gray-600 mb-2">Next Billing Date</div>
                            <div className="text-3xl font-bold text-gray-900">--</div>
                            <div className="text-xs text-gray-500 mt-1">No upcoming charges</div>
                        </div>
                    </div>

                    <div className="mt-6 flex items-center gap-4 text-sm text-purple-800 bg-purple-100 p-4 rounded-lg">
                        <AlertCircle className="w-5 h-5" />
                        Wizang is currently in public beta. All features are free to use. We will notify you before any paid plans are introduced.
                    </div>
                </CardContent>
            </Card>

            {/* Payment Method */}
            <Card className="mb-8 opacity-60">
                <CardHeader>
                    <CardTitle>Payment Method</CardTitle>
                    <CardDescription>Payment methods are not required for the beta plan</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                <CreditCard className="w-6 h-6 text-gray-400" />
                            </div>
                            <div>
                                <div className="font-semibold text-gray-500">No payment method added</div>
                                <div className="text-sm text-gray-400">Add a card when you upgrade</div>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" disabled>Add Method</Button>
                    </div>
                </CardContent>
            </Card>

            {/* Invoices */}
            <Card className="opacity-60">
                <CardHeader>
                    <CardTitle>Billing History</CardTitle>
                    <CardDescription>No invoices generated yet</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8 text-gray-500 text-sm">
                        Your billing history will appear here once you have a paid subscription.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
