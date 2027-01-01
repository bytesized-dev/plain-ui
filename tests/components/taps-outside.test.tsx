/*
 * Safari sends no click for a tap where nothing listens for one, and Radix closes a popup on that click. So the page
 * has to listen while a popup is open. jsdom can't tap, so this looks at the listening. e2e/taps-outside.spec.ts taps.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@/components/ui/menubar";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const html = document.documentElement;
const listening = new Set<unknown>();

beforeEach(() => {
  listening.clear();
  const { addEventListener: add, removeEventListener: remove } = html;
  vi.spyOn(html, "addEventListener").mockImplementation(function (this: HTMLElement, ...args: Parameters<typeof add>) {
    if (args[0] === "click") listening.add(args[1]);
    add.apply(this, args);
  });
  vi.spyOn(html, "removeEventListener").mockImplementation(function (this: HTMLElement, ...args: Parameters<typeof remove>) {
    if (args[0] === "click") listening.delete(args[1]);
    remove.apply(this, args);
  });
});
afterEach(() => void vi.restoreAllMocks());

type Ref = React.Ref<HTMLDivElement>;
const POPUPS: Record<string, (ref?: Ref) => React.ReactNode> = {
  DropdownMenu: (ref) => <DropdownMenu><DropdownMenuTrigger>Open</DropdownMenuTrigger><DropdownMenuContent ref={ref}><DropdownMenuItem>One</DropdownMenuItem></DropdownMenuContent></DropdownMenu>,
  ContextMenu: (ref) => <ContextMenu><ContextMenuTrigger>Open</ContextMenuTrigger><ContextMenuContent ref={ref}><ContextMenuItem>One</ContextMenuItem></ContextMenuContent></ContextMenu>,
  Menubar: (ref) => <Menubar><MenubarMenu><MenubarTrigger>Open</MenubarTrigger><MenubarContent ref={ref}><MenubarItem>One</MenubarItem></MenubarContent></MenubarMenu></Menubar>,
  Select: (ref) => <Select defaultValue="open"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent ref={ref}><SelectItem value="open">Open</SelectItem></SelectContent></Select>,
  Popover: (ref) => <Popover><PopoverTrigger>Open</PopoverTrigger><PopoverContent ref={ref}>One</PopoverContent></Popover>,
  Dialog: (ref) => <Dialog><DialogTrigger>Open</DialogTrigger><DialogContent ref={ref} aria-describedby={undefined}><DialogTitle>One</DialogTitle></DialogContent></Dialog>,
  Sheet: (ref) => <Sheet><SheetTrigger>Open</SheetTrigger><SheetContent ref={ref} aria-describedby={undefined}><SheetTitle>One</SheetTitle></SheetContent></Sheet>,
  Drawer: (ref) => <Drawer><DrawerTrigger>Open</DrawerTrigger><DrawerContent ref={ref} aria-describedby={undefined}><DrawerTitle>One</DrawerTitle></DrawerContent></Drawer>,
  NavigationMenu: () => <NavigationMenu><NavigationMenuList><NavigationMenuItem><NavigationMenuTrigger>Open</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="#one">One</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem></NavigationMenuList></NavigationMenu>,
};

it.each(Object.keys(POPUPS))("the page hears a tap anywhere while a %s is open, and only then", async (name) => {
  const ref = React.createRef<HTMLDivElement>();
  const { unmount } = render(POPUPS[name](ref));
  expect(listening.size).toBe(0);
  const button = name === "Select" ? screen.getByRole("combobox") : screen.getByText("Open");
  if (name === "ContextMenu") fireEvent.contextMenu(button);
  else await userEvent.click(button);
  await waitFor(() => expect(listening.size).toBe(1));
  /* The caller's ref still gets the popup. */
  if (name !== "NavigationMenu") expect(ref.current?.dataset.state).toBe("open");

  /* A Drawer waits for an animation to end, which jsdom never does. */
  if (name === "Drawer") unmount();
  else await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(listening.size).toBe(0));
  expect(ref.current).toBeNull();
});
