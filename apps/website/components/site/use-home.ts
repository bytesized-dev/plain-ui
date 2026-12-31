import { useSyncExternalStore } from "react";

import { MEMBER_HOME } from "@/lib/accounts";

import { onWho, whoNow } from "./account/member";

/** The address of the home page: the library for someone who is signed in, and the landing page for everyone else. */
export const useHome = () => useSyncExternalStore(onWho, () => (whoNow() === "visitor" ? "/" : MEMBER_HOME), () => "/");
