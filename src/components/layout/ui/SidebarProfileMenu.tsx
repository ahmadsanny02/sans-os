"use client"

import React from "react"
import { ChevronsUpDown, LogOut, Moon, Sun } from "lucide-react"

interface SidebarProfileMenuProps {
  expanded: boolean
  isOpen: boolean
  onToggleOpen: () => void
  onClose: () => void
  user: { name: string; email: string; initials: string }
  theme: "light" | "dark" | "system"
  onToggleTheme: () => void
  onLogout: () => Promise<void>
}

export function SidebarProfileMenu({
  expanded,
  isOpen,
  onToggleOpen,
  onClose,
  user,
  theme,
  onToggleTheme,
  onLogout,
}: SidebarProfileMenuProps): React.JSX.Element {
  return (
    <div className="border-t border-sidebar-border/20 p-3 relative shrink-0">
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 cursor-default"
            onClick={onClose}
          />
          <div className="absolute bottom-full left-3 right-3 mb-2 bg-card border border-border shadow-lg rounded-xl p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center gap-2.5 px-2.5 py-2 border-b border-border/40 mb-1 select-none">
              <div className="h-8.5 w-8.5 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                {user.initials}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-black text-foreground truncate">
                  {user.name}
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  {user.email}
                </span>
              </div>
            </div>

            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onToggleTheme()
                  onClose()
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold hover:bg-sidebar-accent/50 hover:text-foreground text-muted-foreground transition-all duration-150 cursor-pointer"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="h-4 w-4 text-primary shrink-0" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout()
                  onClose()
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 transition-all duration-150 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={onToggleOpen}
        className={`flex w-full items-center justify-between rounded-xl p-2 hover:bg-sidebar-accent/50 text-sidebar-foreground transition-all duration-200 cursor-pointer ${
          isOpen ? "bg-sidebar-accent/50" : ""
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
            {user.initials}
          </div>
          {expanded ? (
            <div className="flex flex-col text-left min-w-0">
              <span className="text-xs font-black text-foreground truncate leading-none mb-0.5">
                {user.name}
              </span>
              <span className="text-micro text-muted-foreground truncate leading-none">
                {user.email}
              </span>
            </div>
          ) : null}
        </div>
        {expanded ? (
          <ChevronsUpDown className="h-4 w-4 text-muted-foreground shrink-0" />
        ) : null}
      </button>
    </div>
  )
}
