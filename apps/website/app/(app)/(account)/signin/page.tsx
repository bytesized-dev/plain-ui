import type { Metadata } from "next";

import { SignInArrival } from "@/components/site/account/sign-in-arrival";
import { LibraryPage } from "@/components/site/library-page";

export const metadata: Metadata = { title: "Sign in", description: "Join Plain UI or sign in, with Google or a code by email." };

/** Not a page of its own: the library, with the window to sign in over it. Emails, Google and old links lead here. */
export default function SignInPage() {
  return (
    <>
      {/* Nothing in it opens here, also while the window is on its way or /library is. */}
      <div inert>
        <LibraryPage home="/signin" />
      </div>
      <SignInArrival />
    </>
  );
}
