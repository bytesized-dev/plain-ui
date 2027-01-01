"use client";

import Link from "next/link";

import { useHome } from "./use-home";

/** A link to the home page: the library for someone who is signed in, and the landing page for everyone else. Use it, or useHome, and never a link to "/". The page for a missing address has it, and that goes along with every page, so import nothing large here. */
export const HomeLink = (props: Omit<React.ComponentProps<typeof Link>, "href">) => <Link {...props} href={useHome()} />;
