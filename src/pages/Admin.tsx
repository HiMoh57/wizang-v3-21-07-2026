import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";
import QueryLogs from "@/components/admin/QueryLogs";
import ApiSandbox from "@/components/admin/ApiSandbox";
import Docs from "@/pages/developer/Docs";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

const Admin = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session || session.user?.email !== "ideopark.help@gmail.com") {
                navigate("/login");
            } else {
                setIsLoading(false);
            }
        };
        checkAuth();
    }, [navigate]);

    if (isLoading) return null;

    return (
        <div className="min-h-screen bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground">Monitor system performance and test APIs</p>
                </div>
                <Button variant="outline" onClick={() => navigate("/")}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Back to App
                </Button>
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="logs">Live Logs</TabsTrigger>
                    <TabsTrigger value="sandbox">Developer Sandbox</TabsTrigger>
                    <TabsTrigger value="docs">Documentation</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <AnalyticsDashboard />
                </TabsContent>

                <TabsContent value="logs" className="space-y-4">
                    <QueryLogs />
                </TabsContent>

                <TabsContent value="sandbox" className="space-y-4">
                    <ApiSandbox />
                </TabsContent>

                <TabsContent value="docs" className="space-y-4">
                    <Docs />
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default Admin;
