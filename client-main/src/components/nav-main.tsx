"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@radix-ui/react-collapsible";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { type Icon as TablerIcon } from "@tabler/icons-react";

/** Tabler and Lucide icon components use different prop types; allow both. */
type NavIcon = LucideIcon | TablerIcon;

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: NavIcon;
    items?: {
      title: string;
      url: string;
      icon?: NavIcon;
    }[];
  }[];
}) {
  const pathname = usePathname();
  const normalizePath = (path: string) =>
    path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
  const isPathActive = (targetUrl: string) => {
    if (targetUrl === "#" || targetUrl === "") return false;

    const normalizedPathname = normalizePath(pathname);
    const normalizedTarget = normalizePath(targetUrl);

    return (
      normalizedPathname === normalizedTarget ||
      normalizedPathname.startsWith(`${normalizedTarget}/`)
    );
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {items.map((item) => {
            const isActive = isPathActive(item.url);

            if (item.items?.length) {
              const subActive = item.items.some(
                (sub) => isPathActive(sub.url),
              );

              return (
                <SidebarMenuItem key={item.title}>
                  <Collapsible
                    defaultOpen={subActive}
                    className="group/collapsible w-full"
                  >
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        tooltip={item.title}
                        isActive={subActive}
                        className="text-white/40 hover:bg-white/5 hover:text-white/80 data-[active=true]:bg-violet-500/15 data-[active=true]:text-violet-200"
                      >
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[collapsible=icon]:hidden group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items.map((subItem) => {
                          const subIsActive = isPathActive(subItem.url);

                          return (
                            <SidebarMenuSubItem
                              key={`${item.title}-${subItem.title}`}
                            >
                              <SidebarMenuSubButton
                                asChild
                                isActive={subIsActive}
                                className="text-slate-300 hover:bg-slate-800/70 hover:text-white data-[active=true]:bg-slate-800/80 data-[active=true]:text-white"
                              >
                                <Link href={subItem.url}>
                                  {subItem.icon && <subItem.icon />}
                                  <span>{subItem.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </SidebarMenuItem>
              );
            }

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  isActive={isActive}
                  className="text-slate-200 hover:bg-slate-800/70 hover:text-white data-[active=true]:bg-slate-800/80 data-[active=true]:text-white"
                >
                  <Link href={item.url}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
