"use client"

import React from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { FLAT_SIDEBAR_ITEMS } from "./SidebarNavigation"

interface MobileBottomNavProps {
  pathname: string
  onOpenMenu: () => void
}

export function MobileBottomNav({
  pathname,
  onOpenMenu,
}: MobileBottomNavProps): React.JSX.Element {
  const quickItems = FLAT_SIDEBAR_ITEMS.slice(0, 4)
  const isOtherActive = !quickItems.some((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  )

  return (
    <nav className="box-content flex h-16 border-t border-border/40 bg-card/75 backdrop-blur-lg md:hidden items-center justify-around pb-safe shrink-0">
      {quickItems.map((item) => {
        const isActive =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-colors duration-200 ${
              isActive
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className={`h-5 w-5 ${isActive ? "stroke-[2.5]" : ""}`} />
            <span className="text-[10px] tracking-wide">
              {item.name.split(" ")[0]}
            </span>
          </Link>
        )
      })}

      <button
        type="button"
        onClick={onOpenMenu}
        className={`flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-colors duration-200 cursor-pointer ${
          isOtherActive
            ? "text-primary font-semibold"
            : "text-muted-foreground hover:text-foreground"
        }`}
        aria-label="Open full menu"
      >
        <div className="relative">
          <Menu className={`h-5 w-5 ${isOtherActive ? "stroke-[2.5]" : ""}`} />
          {isOtherActive && (
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-primary ring-2 ring-card" />
          )}
        </div>
        <span className="text-[10px] tracking-wide">More</span>
      </button>
    </nav>
  )
}
