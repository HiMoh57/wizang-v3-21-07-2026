import { useEffect, useState } from "react"
import { Outlet, useNavigate, useLocation } from "react-router-dom"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { supabase } from "@/integrations/supabase/client"

export default function DeveloperLayout() {
    const navigate = useNavigate()
    const location = useLocation()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkAuth = async () => {
            // Allow public access to docs
            if (location.pathname.startsWith("/developer/docs")) {
                setLoading(false)
                return
            }

            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                navigate("/login", { replace: true })
            }
            setLoading(false)
        }

        checkAuth()
    }, [navigate, location.pathname])

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
    }

    const getPageTitle = (path: string) => {
        const cleanPath = path.replace(/\/$/, "");
        if (cleanPath === "/developer") return "Overview";
        if (cleanPath === "/developer/keys") return "API Keys";
        if (cleanPath === "/developer/usage") return "Usage & Limits";
        if (cleanPath === "/developer/billing") return "Billing";
        if (cleanPath === "/developer/docs") return "Documentation";
        
        const segment = cleanPath.split("/").pop() || "";
        return segment.charAt(0).toUpperCase() + segment.slice(1);
    };

    const currentTitle = getPageTitle(location.pathname);

    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <header className="flex h-16 shrink-0 items-center gap-2 px-4 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="/developer">Dashboard</BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="hidden md:block" />
                                <BreadcrumbItem>
                                    <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                    <Outlet />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
