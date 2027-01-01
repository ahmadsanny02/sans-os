"use client"

import React, { useState, useEffect, useLayoutEffect, useRef, Suspense } from "react"
import { motion } from "framer-motion"
import { usePathname, useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { useWorkspaceStore, getTodayDateString } from "@/store/workspaceStore"
import { usePomodoroStore } from "@/store/pomodoroStore"
import { PomodoroModal } from "@/components/pomodoro/ui/PomodoroModal"
import { PomodoroPipController } from "@/components/pomodoro/ui/PomodoroPipController"
import { createBrowserSupabaseClient } from "@/lib/supabase/client"
import { logger } from "@/lib/logger"
import { ChevronLeft, Menu, Moon, Sun, Timer, X } from "lucide-react"
import { SIDEBAR_GROUPS, SidebarNavigation } from "./ui/SidebarNavigation"
import { SidebarProfileMenu } from "./ui/SidebarProfileMenu"
import { MobileBottomNav } from "./ui/MobileBottomNav"

export function AppLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  const rootRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createBrowserSupabaseClient()
  const queryClient = useQueryClient()

  const sidebarOpen = useWorkspaceStore((state) => state.sidebarOpen)
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar)
  const userConfig = useWorkspaceStore((state) => state.userConfig)
  const updateUserConfig = useWorkspaceStore((state) => state.updateUserConfig)

  const pomodoroIsRunning = usePomodoroStore((s) => s.isRunning)
  const pomodoroPhase = usePomodoroStore((s) => s.phase)
  const toggleModal = usePomodoroStore((s) => s.toggleModal)
  const isModalOpen = usePomodoroStore((s) => s.isModalOpen)

  useLayoutEffect(() => {
    useWorkspaceStore.persist.rehydrate()
    usePomodoroStore.persist.rehydrate()
  }, [])

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<{
    email: string
    name: string
    initials: string
  }>({
    name: "Ahmad Sanny",
    email: "sanny@sansos.workspace",
    initials: "AS",
  })

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        const email = user.email || "sanny@sansos.workspace"
        const name =
          (user.user_metadata?.full_name as string) ||
          (user.user_metadata?.name as string) ||
          email.split("@")[0]
        const initials =
          name
            .split(" ")
            .filter(Boolean)
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase() || "AS"
        setCurrentUser({ email, name, initials })
      }
    })
  }, [supabase])

  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>(
    {}
  )
  const [buttonRect, setButtonRect] = useState<{
    top: number
    left: number
    right: number
    bottom: number
  } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    SIDEBAR_GROUPS.forEach((group) => {
      group.items.forEach((item) => {
        if (item.children) {
          const hasActiveChild = item.children.some((child) =>
            pathname.startsWith(child.href.split("?")[0])
          )
          if (hasActiveChild) {
            setExpandedMenus((prev) => ({ ...prev, [item.name]: true }))
          }
        }
      })
    })
  }, [pathname])

  const handleLogout = async (): Promise<void> => {
    try {
      await supabase.auth.signOut()
      setMobileMenuOpen(false)
      router.refresh()
      router.push("/login")
    } catch (error) {
      logger.error("Logout error:", error)
    }
  }

  useEffect(() => {
    const root = window.document.documentElement
    const isDark =
      userConfig.theme === "dark" ||
      (userConfig.theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    root.classList.toggle("dark", isDark)
  }, [userConfig.theme])

  const toggleTheme = (): void => {
    updateUserConfig({
      theme: document.documentElement.classList.contains("dark")
        ? "light"
        : "dark",
    })
  }

  useEffect(() => {
    const executeRollover = async (): Promise<void> => {
      try {
        const today = getTodayDateString()
        await Promise.allSettled([
          fetch("/api/priorities/rollover", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ today }),
          }),
          fetch("/api/daily-todos/rollover", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ today }),
          }),
        ])
        queryClient.invalidateQueries({ queryKey: ["priorities"] })
        queryClient.invalidateQueries({ queryKey: ["daily-todos"] })
      } catch (err) {
        logger.error("Failed to execute day rollover:", err)
      }
    }

    const handleSync = (): void => {
      const rolledOver = useWorkspaceStore.getState().checkRollover()
      if (rolledOver) {
        executeRollover()
      }
    }

    useWorkspaceStore.getState().checkRollover()
    executeRollover()

    window.addEventListener("focus", handleSync)
    document.addEventListener("visibilitychange", handleSync)
    window.addEventListener("pageshow", handleSync)

    const interval = setInterval(handleSync, 10000)

    return () => {
      window.removeEventListener("focus", handleSync)
      document.removeEventListener("visibilitychange", handleSync)
      window.removeEventListener("pageshow", handleSync)
      clearInterval(interval)
    }
  }, [queryClient])

  useEffect(() => {
    const handleMeasure = (): void => {
      if (isModalOpen && buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect()
        setButtonRect({
          top: rect.top,
          left: rect.left,
          right: rect.right,
          bottom: rect.bottom,
        })
      }
    }

    handleMeasure()

    if (isModalOpen) {
      window.addEventListener("resize", handleMeasure)
      return () => window.removeEventListener("resize", handleMeasure)
    }
  }, [isModalOpen])

  return (
    <div
      ref={rootRef}
      className="flex h-dvh w-full overflow-hidden bg-background font-sans text-foreground transition-colors duration-300"
    >
      <aside
        className={`hidden md:flex flex-col border-r border-sidebar-border/30 bg-sidebar/85 backdrop-blur-lg text-sidebar-foreground transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-16"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border/20 px-3.5 shrink-0">
          {sidebarOpen ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-black text-sm shadow-md shadow-primary/25 shrink-0 select-none">
                S
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="text-xs font-black tracking-wide text-foreground truncate">
                  SansOS
                </span>
                <span className="text-micro text-muted-foreground font-semibold truncate leading-none mt-0.5 select-none">
                  Personal OS
                </span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={toggleSidebar}
              className="mx-auto h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-black text-xs cursor-pointer hover:bg-primary hover:text-primary-foreground transition-all duration-200 shadow-sm"
              title="Expand Sidebar"
              aria-label="Expand Sidebar"
            >
              S
            </button>
          )}

          {sidebarOpen && (
            <button
              type="button"
              onClick={toggleSidebar}
              className="rounded-lg p-1 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground cursor-pointer transition-colors"
              aria-label="Collapse Sidebar"
            >
              <ChevronLeft className="h-4.5 w-4.5 text-muted-foreground" />
            </button>
          )}
        </div>

        <nav className="flex-1 p-3 overflow-y-auto min-w-0">
          <Suspense fallback={null}>
            <SidebarNavigation
              sidebarOpen={sidebarOpen}
              pathname={pathname}
              expandedMenus={expandedMenus}
              setExpandedMenus={setExpandedMenus}
            />
          </Suspense>
        </nav>

        <SidebarProfileMenu
          expanded={sidebarOpen}
          isOpen={profileMenuOpen}
          onToggleOpen={() => setProfileMenuOpen((prev) => !prev)}
          onClose={() => setProfileMenuOpen(false)}
          user={currentUser}
          theme={userConfig.theme}
          onToggleTheme={toggleTheme}
          onLogout={handleLogout}
        />
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden bg-background/80 backdrop-blur-sm">
          <div className="w-64 border-r border-sidebar-border/30 bg-sidebar/95 backdrop-blur-md text-sidebar-foreground flex flex-col h-full animate-in slide-in-from-left duration-250">
            <div className="flex h-14 items-center justify-between border-b border-sidebar-border/20 px-4 shrink-0">
              <span className="text-lg font-bold tracking-wider text-foreground">
                SansOS
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 overflow-y-auto min-w-0">
              <Suspense fallback={null}>
                <SidebarNavigation
                  sidebarOpen={true}
                  pathname={pathname}
                  expandedMenus={expandedMenus}
                  setExpandedMenus={setExpandedMenus}
                  onItemClick={() => setMobileMenuOpen(false)}
                />
              </Suspense>
            </nav>

            <SidebarProfileMenu
              expanded={true}
              isOpen={profileMenuOpen}
              onToggleOpen={() => setProfileMenuOpen((prev) => !prev)}
              onClose={() => setProfileMenuOpen(false)}
              user={currentUser}
              theme={userConfig.theme}
              onToggleTheme={toggleTheme}
              onLogout={handleLogout}
            />
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b border-border/40 bg-card/70 backdrop-blur-md px-4 md:hidden shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl p-1 hover:bg-accent hover:text-accent-foreground cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
            <span className="text-lg font-bold tracking-wider text-foreground">
              SansOS
            </span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl p-1.5 hover:bg-accent hover:text-accent-foreground cursor-pointer"
            aria-label="Toggle Theme"
          >
            {userConfig.theme === "dark" ? (
              <Sun className="h-5 w-5 text-primary" />
            ) : (
              <Moon className="h-5 w-5 text-muted-foreground" />
            )}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 md:p-6 pb-24 md:pb-6 bg-background scroll-smooth">
          {children}
        </main>

        <MobileBottomNav
          pathname={pathname}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />
      </div>

      <motion.button
        ref={buttonRef}
        drag
        dragConstraints={rootRef}
        dragElastic={0.1}
        dragMomentum={false}
        onDragStart={() => {
          isDraggingRef.current = true
        }}
        onDragEnd={() => {
          setTimeout(() => {
            isDraggingRef.current = false
          }, 50)
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={(e) => {
          if (isDraggingRef.current) {
            e.preventDefault()
            e.stopPropagation()
            return
          }
          toggleModal()
        }}
        animate={{
          opacity: isModalOpen ? 0 : 1,
          scale: isModalOpen ? 0 : 1,
        }}
        transition={{ duration: 0.2 }}
        className={`fixed bottom-20 md:bottom-6 right-6 z-40 h-10 w-10 rounded-full flex items-center justify-center border bg-card/90 text-foreground backdrop-blur-md transition-all duration-300 shadow-glass cursor-pointer ${
          isModalOpen ? "pointer-events-none" : "pointer-events-auto"
        } ${
          pomodoroIsRunning
            ? pomodoroPhase === "focus"
              ? "border-primary shadow-glow"
              : "border-accent-foreground shadow-glow"
            : "border-border/60 hover:border-primary/40 hover:shadow-glow-active"
        }`}
        aria-label="Toggle Pomodoro Panel"
        title="Open Pomodoro Timer"
      >
        <div className="relative pointer-events-none">
          <Timer
            className={`h-5 w-5 ${
              pomodoroIsRunning
                ? pomodoroPhase === "focus"
                  ? "text-primary animate-pulse"
                  : "text-accent-foreground animate-pulse"
                : "text-muted-foreground"
            }`}
          />
          {pomodoroIsRunning && (
            <span
              className={`absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-card ${
                pomodoroPhase === "focus" ? "bg-primary" : "bg-accent-foreground"
              }`}
            />
          )}
        </div>
      </motion.button>

      <PomodoroModal buttonRect={buttonRect} />
      <PomodoroPipController />
    </div>
  )
}
