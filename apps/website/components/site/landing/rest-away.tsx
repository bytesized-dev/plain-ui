"use client";

import { useEffect, useRef } from "react";

/**
 * Around the parts of the landing page: what moves by itself in one of them (`[data-away]` in app/landing.css) waits
 * while that part is out of the window, and goes on where it was a little before it comes back.
 */
export function RestAway({ children, ...rest }: React.ComponentProps<"div">) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver((all) => all.forEach((one) => one.target.toggleAttribute("data-away", !one.isIntersecting)), { rootMargin: "300px 0px" });
    box.current!.querySelectorAll("section").forEach((one) => watch.observe(one));
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={box} {...rest}>
      {children}
    </div>
  );
}
