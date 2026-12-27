"use client";

import { useState } from "react";

import { KeyReveal } from "@/components/ui/key-reveal";

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

export default function KeyRevealDemo() {
  const [secret, setSecret] = useState("tR7mKq2VxBn8Hs4WpZc6Yd9LfJg3Ea5u");
  return (
    <KeyReveal
      prefix="live_"
      secret={secret}
      onRoll={async () => {
        await new Promise((done) => setTimeout(done, 900));
        const next = Array.from({ length: 32 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join("");
        setSecret(next);
        return next;
      }}
    />
  );
}
