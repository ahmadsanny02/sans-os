import React from "react"
import { AppLayout } from "@/components/layout/AppLayout"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps): React.JSX.Element {
  return <AppLayout>{children}</AppLayout>
}
