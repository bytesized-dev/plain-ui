"use client";

import { ARTICLES } from "@/components/parley/app/help-text";
import { NEWS } from "@/components/parley/app/news-text";
import ShortcutsWindow from "@/components/parley/app/shortcuts-window";
import { ParleyArticle } from "@/components/parley/blocks/article";
import { ParleyArticles } from "@/components/parley/blocks/articles";
import { ParleyAskHelp } from "@/components/parley/blocks/ask-help";
import { ParleyNews } from "@/components/parley/blocks/news";
import { ParleyTwoStep, type ParleySecondStep } from "@/components/parley/blocks/two-step";
import { ParleyArticleScreen } from "@/components/parley/screens/article-screen";
import { ParleyHelpScreen } from "@/components/parley/screens/help-screen";
import { ParleyLostScreen } from "@/components/parley/screens/lost-screen";
import { ParleyNewsScreen } from "@/components/parley/screens/news-screen";
import { ParleyTwoStepScreen } from "@/components/parley/screens/two-step-screen";

import { Keeps, nothing, Opens, soon, Still, type Demos } from "./parley-parts";

const hrefOf = () => "#";
const step = { email: "jo@example.com", onBack: nothing, onCode: async ({ code }: ParleySecondStep) => (await soon(), { error: code === "246810" ? "This is only a sample, and that code is right." : "That code is not right. Try 246810." }) };
const reading = { article: ARTICLES.find((one) => one.id === "send")!, onNavigate: nothing, onRate: soon, onAsk: nothing };

export const HELP_DEMOS: Demos = {
  "parley-two-step": () => <ParleyTwoStep {...step} />,
  "parley-articles": () => <ParleyArticles articles={ARTICLES.slice(0, 4)} hrefOf={hrefOf} onNavigate={nothing} className="w-full max-w-xl" />,
  "parley-article": () => <div className="w-full max-w-2xl"><ParleyArticle {...reading} /></div>,
  "parley-ask-help": () => <Opens label="Write to us">{(open, setOpen) => <ParleyAskHelp open={open} onOpenChange={setOpen} about="Emails" replyTo="jo@example.com" onSend={soon} />}</Opens>,
  "parley-news": () => <div className="w-full max-w-3xl"><ParleyNews news={NEWS.slice(0, 4)} fresh={["pages"]} today="2026-12-31" onNavigate={nothing} /></div>,
  "parley-shortcuts": () => <Opens label="Show the shortcuts">{(open, setOpen) => <ShortcutsWindow open={open} onOpenChange={setOpen} />}</Opens>,
  "parley-two-step-screen": () => <Still><ParleyTwoStepScreen {...step} /></Still>,
  "parley-help-screen": () => <Still><Keeps start="">{(search, set) => <ParleyHelpScreen articles={ARTICLES} search={search} onSearch={set} hrefOf={hrefOf} newsHref="#" onShortcuts={nothing} onAsk={nothing} onNavigate={nothing} />}</Keeps></Still>,
  "parley-article-screen": () => <Still><ParleyArticleScreen {...reading} next={ARTICLES.slice(1, 3)} backHref="#" hrefOf={hrefOf} /></Still>,
  "parley-news-screen": () => <Still><ParleyNewsScreen news={NEWS} fresh={["pages"]} today="2026-12-31" onNavigate={nothing} /></Still>,
  "parley-lost-screen": () => <Still><div className="flex min-h-[560px]"><ParleyLostScreen kind="closed" homeHref="#" helpHref="#" onAsk={soon} onNavigate={nothing} /></div></Still>,
};
