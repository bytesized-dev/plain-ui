import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { SaveButton } from "@/components/site/account/save-button";
import { GUTTER } from "@/components/site/frame";
import { ItemCards } from "@/components/site/item/item-cards";
import MoreList from "@/components/site/more/more-list";
import { Opened } from "@/components/site/opened";
import { NewBadge, NewScript } from "@/components/site/new-badge";
import { ProBadge } from "@/components/site/pro-badge";
import { PagePicture } from "@/components/site/page-picture";
import { PieceCard } from "@/components/site/piece-card";
import { PreviewLink } from "@/components/site/preview-link";
import { ProductAction, ProductInstall } from "@/components/site/product-install";
import { ProductPreview } from "@/components/site/product-preview";
import { ProductIcon } from "@/components/site/product-icon";
import { ProductTabs } from "@/components/site/product-tabs";
import { Button } from "@/components/ui/button";
import { landingPageOf } from "@/lib/landing-pages";
import { openProduct } from "@/lib/more-data";
import { newUntil } from "@/lib/new";
import { PRO_PRODUCTS, findProduct, flowSlug, partsOfKind, picturesOf, piecesOf, type ProGroup, type ProPiece, type ProProduct } from "@/lib/pro";
import { PRODUCT_CARDS, SHOWCASE, otherProducts, startOf } from "@/lib/showcase";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ product: string }> };

export function generateStaticParams() {
  return PRO_PRODUCTS.map((product) => ({ product: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product: slug } = await params;
  const product = findProduct(slug);
  return product ? { title: product.title, description: product.description } : {};
}

export default function ProductPage(props: Props) {
  return (
    <div className={cn(GUTTER, "pt-10 pb-20 sm:pt-14 sm:pb-28 lg:pt-6")}>
      {/* Two windows high, so a reload finds its place again before the page has come. No footer holds it. */}
      <Suspense fallback={<div aria-busy className="min-h-[200dvh]" />}>
        <Content {...props} />
      </Suspense>
    </div>
  );
}

async function Content({ params }: Props) {
  const { product: slug } = await params;
  const product = findProduct(slug);
  if (!product) notFound();
  const home = `/products/${slug}`;
  const { line, added } = SHOWCASE[slug];
  const until = newUntil(added);
  const card = PRODUCT_CARDS.find((one) => one.slug === slug)!;
  const start = startOf(product);
  const item = `@${product.free ? "plain-ui" : "plain-pro"}/${product.name}-app`;

  return (
    <div data-product={slug}>
      <Opened kind="product" item={home.slice(1)} pro={!product.free} />
      <NewScript untils={[until]} />
      <header data-item-around>
        <ProductIcon slug={slug} className="mb-4 size-16 sm:mb-5 sm:size-20" />
        <h1 className="text-[min(7vw,32px)] leading-[1.15] font-medium tracking-[-0.03em] text-balance">
          {product.title} {!product.free && <ProBadge className="relative -top-0.5 ms-1.5 align-middle" />} <NewBadge until={until} className="relative -top-0.5 align-middle" />
        </h1>
        <p className="mt-2 text-[16px] text-balance text-ink-2 sm:text-[17px]">{line}</p>
        {/* On a phone the row above the preview has no room for it. */}
        <ProductAction item={item} title={product.title} free={!!product.free} className="mt-4 flex sm:hidden" />
      </header>

      <div className="mt-6 lg:mt-4">
        <ProductTabs
          home={home}
          label={`What is in the ${product.title}`}
          end={
            <>
              <SaveButton icon name={home.slice(1)} title={product.title} />
              <Button asChild size="md" variant="outline" className="@max-[700px]:w-9 @max-[700px]:px-0!">
                <PreviewLink slug={slug} live={start.live}>
                  <ArrowUpRightIcon />
                  <span className="@max-[700px]:sr-only">View preview</span>
                  <span className="sr-only">, in a new tab</span>
                </PreviewLink>
              </Button>
              <ProductAction item={item} title={product.title} free={!!product.free} quiet className="max-sm:hidden" />
            </>
          }
          tabs={[
            { id: "preview", label: "Preview", content: <ProductPreview slug={slug} title={product.title} film={card.film} still={card.pictures} others={PRODUCT_CARDS.filter((other) => other !== card).map((other) => other.pictures)} /> },
            { id: "flows", label: "Flows", count: product.flows.length, content: <Flows product={product} /> },
            ...(["screen", "block", "component"] as const).map((kind) => ({ id: `${kind}s`, label: { screen: "Screens", block: "Blocks", component: "Components" }[kind], count: partsOfKind(product, kind).length, content: <Parts product={product} kind={kind} /> })),
          ]}
        />
      </div>

      <div data-item-around>
        <ProductInstall item={item} free={!!product.free} />
      </div>

      <Website slug={slug} title={product.title} />

      {/* The other products, and then the screens and blocks of the library that are most like this one. */}
      <div data-item-around className="mt-20 sm:mt-28">
        <MoreList
          {...openProduct(slug)}
          first={otherProducts(slug).map((other) => ({ card: { kind: "product", title: other.title, href: other.href, pro: other.pro, pictures: other.pictures, film: other.film }, logo: other.logo }))}
        />
      </div>
    </div>
  );
}

/** The website that comes with it, as a picture that opens the real one in a new tab. */
function Website({ slug, title }: { slug: string; title: string }) {
  const website = landingPageOf(slug);
  if (!website) return null;
  return (
    <section data-item-around aria-labelledby="website" className="mt-20 grid items-center gap-x-10 gap-y-6 sm:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div>
        <h2 id="website" className="text-[22px] font-medium tracking-[-0.025em]">
          It comes with a website
        </h2>
        <p className="mt-2 max-w-sm text-[15px] text-balance text-ink-2">{website.line}</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Button asChild size="md" variant="secondary">
            <PreviewLink slug={slug} live={website.live}>
              Open the website<span className="sr-only"> of the {title}, in a new tab</span>
            </PreviewLink>
          </Button>
          <Button asChild size="md" variant="ghost">
            <Link href="/landing-pages">All landing pages</Link>
          </Button>
        </div>
      </div>
      <PreviewLink slug={slug} live={website.live} tabIndex={-1} aria-hidden className="block rounded-xl sm:rounded-card">
        <PagePicture pictures={website.pictures} sizes="(min-width: 1440px) 900px, (min-width: 1024px) 62vw, 92vw" />
      </PreviewLink>
    </section>
  );
}

/** The cards of one kind, which open in place. The arrows go through that kind. */
function Opens({ product, kind, className, children }: { product: ProProduct; kind: ProPiece["kind"]; className: string; children: React.ReactNode }) {
  const part = kind === "block" || kind === "component";
  const items = piecesOf(product).filter((piece) => piece.kind === kind).map((piece) => ({ name: `${product.slug}/${piece.slug}`, title: piece.title, pro: !product.free, of: kind, size: part ? sizeOf(piece.picture) : undefined }));
  return (
    <ItemCards kind="part" className={className} items={items}>
      {children}
    </ItemCards>
  );
}

function sizeOf(picture: string) {
  const { light, dark } = picturesOf(picture);
  const one = light ?? dark;
  return one && { width: one.width, height: one.height };
}

/* Three in a row on a computer, and more on a large screen. On a phone two pages fit beside each other, and a part needs the whole row. */
const GRID = "grid gap-x-3 gap-y-6 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3";
const PAGES = `${GRID} grid-cols-2`;

function Flows({ product }: { product: ProProduct }) {
  return (
    <Opens product={product} kind="flow" className={PAGES}>
      {product.flows.map((flow) => (
        <PieceCard key={flow.id} name={`${product.slug}/${flowSlug(flow)}`} title={flow.title} pro={!product.free} pictures={picturesOf(`${product.name}-flow-${flow.id}`)} />
      ))}
    </Opens>
  );
}

/** The parts of one kind, under the names of their groups when there is more than one. */
function Parts({ product, kind }: { product: ProProduct; kind: ProGroup["kind"] }) {
  const groups = product.groups.filter((group) => group.kind === kind);
  return (
    <Opens product={product} kind={kind} className="grid gap-12">
      {groups.map((group) => (
        <section key={group.id} aria-label={group.title}>
          {groups.length > 1 && <h2 className="mb-4 text-[17px] font-medium tracking-[-0.015em]">{group.title}</h2>}
          <div className={kind === "screen" ? PAGES : GRID}>
            {group.parts.map((part) => (
              <PieceCard key={part.name} part={kind !== "screen"} name={`${product.slug}/${part.slug}`} title={part.title} pro={!product.free} pictures={picturesOf(part.name)} />
            ))}
          </div>
        </section>
      ))}
    </Opens>
  );
}
