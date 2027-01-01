"use client";

import Link from "next/link";

import { Logo } from "./logo";
import { useHome } from "./use-home";

/** A link to the home page: the library for someone who is signed in, and the landing page for everyone else. Use it, or useHome, and never a link to "/". */
export const HomeLink = (props: Omit<React.ComponentProps<typeof Link>, "href">) => <Link {...props} href={useHome()} />;

/** The logo for a page with no bar. */
export const HomeLogo = (props: Omit<React.ComponentProps<typeof Logo>, "href">) => <Logo {...props} href={useHome()} />;
