"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerClasses,
} from "@/components/ui/navigation-menu";

const LIBRARY = [
  ["Components", "Buttons, forms, tables and charts."],
  ["Screens", "Whole pages, with their errors and waits."],
  ["Icons", "Drawn as one set, and they move."],
];

export default function NavigationMenuDemo() {
  const stay = (e: React.MouseEvent) => e.preventDefault();
  return (
    <div className="flex h-[230px] items-start justify-center">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Library</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[280px] gap-0.5">
                {LIBRARY.map(([title, text]) => (
                  <li key={title}>
                    <NavigationMenuLink href="#" onClick={stay}>
                      <span className="font-medium">{title}</span>
                      <span className="text-[13px] text-ink-2">{text}</span>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Learn</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[200px] gap-0.5">
                {["Docs", "Design system", "Changelog"].map((title) => (
                  <li key={title}>
                    <NavigationMenuLink href="#" onClick={stay}>
                      {title}
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#" onClick={stay} className={navigationMenuTriggerClasses}>
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
