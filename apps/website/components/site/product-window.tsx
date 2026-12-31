"use client";

import { ProStage } from "@/components/docs/pro-stage";

import { later } from "@/lib/later";

const ItemView = later(() => import("./item/item-view").then((m) => m.ItemView));

export function ProductWindow({ home, live, free, ...stage }: { home: string; live: string; free?: boolean } & React.ComponentProps<typeof ProStage>) {
  return (
    <main>
      <ItemView
        kind="part"
        item={{ name: home.slice("/products/".length), title: stage.title, pro: !free }}
        product={{ home, live, pictures: (size, mode) => <ProStage {...stage} /* Until a phone is asked for, a small window gets the pictures of a phone by itself. */ size={size === "phone" ? "phone" : undefined} mode={mode} /> }}
      />
    </main>
  );
}
