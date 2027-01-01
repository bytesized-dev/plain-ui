"use client";

import Link from "next/link";

import { useHome } from "./use-home";

/** A link to the home page: the library for someone who is signed in, and the landing page for everyone else. Use it, or useHome, and never a link to "/". The page for a missing address goes along with every page, so it has a plain <a> instead: that loads "/", and MEMBER_SCRIPT leads on. */
export const HomeLink = (props: Omit<React.ComponentProps<typeof Link>, "href">) => <Link {...props} href={useHome()} />;
