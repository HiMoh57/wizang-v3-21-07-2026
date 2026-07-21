import * as React from "react"
import {
  LayoutDashboard,
  Key,
  CreditCard,
  FileText,
  Activity,
  LifeBuoy,
  Settings,
  Command,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { supabase } from "@/integrations/supabase/client"

const data = {
  user: {
    name: "Developer",
    email: "loading...",
    avatar: "",
  },
  navMain: [
    {
      title: "Overview",
      url: "/developer",
      icon: LayoutDashboard,
    },
    {
      title: "API Keys",
      url: "/developer/keys",
      icon: Key,
    },
    {
      title: "Usage & Limits",
      url: "/developer/usage",
      icon: Activity,
    },
    {
      title: "Billing",
      url: "/developer/billing",
      icon: CreditCard,
    },
    {
      title: "Documentation",
      url: "/developer/docs",
      icon: FileText,
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "/contact-support",
      icon: LifeBuoy,
    },
    // {
    //   title: "Settings",
    //   url: "/developer/settings",
    //   icon: Settings,
    // },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [user, setUser] = React.useState(data.user)

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser({
          name: user.user_metadata?.full_name || "Developer",
          email: user.email || "No Email",
          avatar: user.user_metadata?.avatar_url || "",
        })
      }
    })
  }, [])

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/developer">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Command className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Wizang</span>
                  <span className="truncate text-xs">Developer Console</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
