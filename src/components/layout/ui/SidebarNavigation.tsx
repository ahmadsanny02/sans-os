"use client"

import React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  BookOpen,
  Briefcase,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  GraduationCap,
  Image as ImageIcon,
  Languages,
  LayoutDashboard,
  Settings,
  Timer,
  Trophy,
} from "lucide-react"

export interface SidebarItemChild {
  name: string
  href: string
}

export interface SidebarItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  children?: SidebarItemChild[]
}

export interface SidebarGroup {
  title: string
  items: SidebarItem[]
}

export const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    title: "Overview",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "Daily Flow", href: "/daily", icon: Clock },
      { name: "Calendar View", href: "/calendar", icon: Calendar },
    ],
  },
  {
    title: "Productivity",
    items: [
      { name: "Projects & Tasks", href: "/projects", icon: Briefcase },
      { name: "Pomodoro", href: "/pomodoro", icon: Timer },
    ],
  },
  {
    title: "Knowledge Hub",
    items: [
      { name: "Learning Hub", href: "/learning", icon: GraduationCap },
      { name: "Reading Journal", href: "/reading", icon: BookOpen },
      {
        name: "Language Logs",
        href: "/language",
        icon: Languages,
        children: [
          { name: "Vocabulary Logs", href: "/language?tab=vocab" },
          { name: "Formula List", href: "/language?tab=formula" },
          { name: "Writing Practice", href: "/language?tab=writing" },
          { name: "Dialogue Practice", href: "/language?tab=dialogue" },
        ],
      },
    ],
  },
  {
    title: "Habits & Vision",
    items: [
      { name: "Habits", href: "/habits", icon: CheckSquare },
      { name: "Vision Board", href: "/vision-board", icon: ImageIcon },
      { name: "Bucket List", href: "/bucket-list", icon: Trophy },
    ],
  },
  {
    title: "System",
    items: [{ name: "Settings", href: "/settings", icon: Settings }],
  },
]

export const FLAT_SIDEBAR_ITEMS = SIDEBAR_GROUPS.flatMap((g) => g.items)

interface SidebarNavigationProps {
  sidebarOpen: boolean
  pathname: string
  expandedMenus: Record<string, boolean>
  setExpandedMenus: React.Dispatch<
    React.SetStateAction<Record<string, boolean>>
  >
  onItemClick?: () => void
}

export function SidebarNavigation({
  sidebarOpen,
  pathname,
  expandedMenus,
  setExpandedMenus,
  onItemClick,
}: SidebarNavigationProps): React.JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()

  const isChildActive = (childHref: string): boolean => {
    const [path, query] = childHref.split("?")
    if (pathname !== path) return false
    if (query) {
      const tabName = query.split("tab=")[1]
      return searchParams.get("tab") === tabName
    }
    return true
  }

  const handleParentClick = (item: SidebarItem): void => {
    if (item.children) {
      if (sidebarOpen) {
        setExpandedMenus((prev) => ({
          ...prev,
          [item.name]: !prev[item.name],
        }))
      } else {
        router.push(item.href)
        onItemClick?.()
      }
    } else {
      router.push(item.href)
      onItemClick?.()
    }
  }

  return (
    <div className="space-y-4">
      {SIDEBAR_GROUPS.map((group) => (
        <div key={group.title} className="space-y-1">
          {sidebarOpen ? (
            <span className="px-3.5 py-1.5 text-micro font-black tracking-widest text-muted-foreground/50 uppercase block select-none">
              {group.title}
            </span>
          ) : null}

          {group.items.map((item) => {
            const hasChildren = Boolean(item.children)
            const isExpanded = Boolean(expandedMenus[item.name])
            const isParentActive =
              pathname === item.href ||
              (hasChildren && pathname.startsWith(item.href))

            const Icon = item.icon

            return (
              <div key={item.name} className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleParentClick(item)}
                  aria-label={item.name}
                  title={sidebarOpen ? undefined : item.name}
                  aria-current={isParentActive ? "page" : undefined}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
                    isParentActive
                      ? "bg-primary text-primary-foreground font-semibold shadow-glow-active"
                      : "hover:bg-sidebar-accent/50 hover:text-foreground text-muted-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        isParentActive
                          ? "text-primary-foreground"
                          : "text-muted-foreground"
                      }`}
                    />
                    {sidebarOpen ? (
                      <span className="truncate">{item.name}</span>
                    ) : null}
                  </div>
                  {sidebarOpen && hasChildren ? (
                    isExpanded ? (
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 ${
                          isParentActive
                            ? "text-primary-foreground"
                            : "text-muted-foreground"
                        }`}
                      />
                    ) : (
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${
                          isParentActive
                            ? "text-primary-foreground"
                            : "text-muted-foreground"
                        }`}
                      />
                    )
                  ) : null}
                </button>

                {sidebarOpen && hasChildren && isExpanded && item.children && (
                  <div className="ml-5 pl-3 border-l border-sidebar-border/30 space-y-1 py-1 animate-in slide-in-from-top-1 duration-150">
                    {item.children.map((child) => {
                      const isActive = isChildActive(child.href)
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={onItemClick}
                          className={`flex items-center rounded-xl px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                            isActive
                              ? "text-primary bg-primary/10 font-semibold"
                              : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/20"
                          }`}
                        >
                          {child.name}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
