/** Where a photo of the samples is. The files are in `preview/public/photos`, and THIRD_PARTY_NOTICES.md says where they come from. */
export const photoAt = (name: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/photos/${name}.webp`;

/** Where a photo of a person is: ana, femi, lena, priya, sam or theo. The people are made up. */
export const personAt = (name: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/people/${name}.webp`;

/** A photo that fills the box it is in. The words for it are on the box. */
export function FreePhoto({ name, at, zoom }: { name: string; /** Which part stays in view when it is cropped, such as "50% 80%". */ at?: string; /** How close it is, for a film that moves. */ zoom?: number }) {
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img src={photoAt(name)} alt="" draggable={false} className="block size-full object-cover" style={{ objectPosition: at, transform: zoom ? `scale(${zoom})` : undefined }} />;
}
