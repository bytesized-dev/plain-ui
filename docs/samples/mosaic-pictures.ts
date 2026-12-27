import { photoAt } from "./free-photo";

/** What the pictures of the mosaic onboarding demo show. There are two of each, `pin-cats-1` and `pin-cats-2`. */
export const KINDS = ["pottery", "baking", "plants", "mountains", "skies", "knitting", "desks", "cats", "patterns", "lettering", "bikes", "sneakers", "rooms", "noodles", "coast", "records", "fruit", "gardens", "cameras", "steps", "pools", "coffee", "quilts", "cities", "forests", "hats", "balloons", "books", "drawing", "prints"] as const;
export type Kind = (typeof KINDS)[number];

export const picture = (kind: Kind, second = false) => photoAt(`pin-${kind}-${second ? 2 : 1}`);
