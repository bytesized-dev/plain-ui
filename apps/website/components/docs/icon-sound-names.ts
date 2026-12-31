/*
 * Which icons have a sound, read on the server from their own files. It brings the code of every
 * icon, so only the icon pages import it.
 */
import type { IconProps } from "@/components/icons/icon";
import type { IconName } from "@/lib/icons";

import { DRAWINGS } from "./icon-drawings";

/** The name of the sound of an icon, for data-sound. */
export const soundOf = (name: IconName) => (DRAWINGS[name] as (props: IconProps) => React.ReactElement<{ "data-sound"?: string }>)({}).props["data-sound"];
