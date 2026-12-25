/**
 * 取材記事の本文（MDX）で使える部品。記事は「地の文＋本人の言葉」で書く（一問一答にはしない）。
 * 型は姉妹サイトのホイッスルと同じ。
 *   <Readers>- …</Readers>   こんな人に読んでほしい（箇条書き）。記事のいちばん上に置く
 *   ## 章の見出し            章（目次に出る）。lib/mdx.tsx が <ChapterTitle> に置きかえる。最初の章は「はじめに」
 *   ### 小見出し             章の中の小見出し
 *   > 言葉                   本人の発言。地の文と交互に置く
 *   <Mark>大事な部分</Mark>  下線（大事だと思ったところに。1章に1〜2か所）
 *   <Route title="">1. …</Route>   これまでの歩み（番号付きの箇条書き）
 *   <Point label="" title="">文</Point>   考え方・読みどころの囲み
 *   <Photo src alt caption align ratio />  写真。align="left" で文章の左に回りこむ。ratio は縦横比（省くと 3/2）
 *   <Photos>…</Photos>      写真を2枚、横に並べる（中に <Photo> を2つ）
 *   <Quote>言葉</Quote>      大きく見せる言葉（使わなくてもよい）
 *   <Instagram href="" label="" /> <Website href="" label="ジム名" /> <Line href="" label="" />
 *                            リンクのボタン。並べるときは <Links>…</Links> で囲む
 */
import Image from "next/image";
import type { ReactNode } from "react";

/** 章の見出し。番号は目次にだけ出す */
export function ChapterTitle({ id, children }: { id: string; no?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="iv-section iv-in">
      {children}
    </h2>
  );
}

export function Quote({ children }: { children: ReactNode }) {
  return (
    <blockquote className="iv-in serif relative !my-16 clear-both border-y border-brass/60 py-10 text-center text-[1.375rem] leading-[1.8] min-[768px]:text-[1.75rem]">
      {children}
    </blockquote>
  );
}

export function Photo({
  src,
  alt,
  caption,
  align = "center",
  ratio = "3/2",
}: {
  src: string;
  alt: string;
  caption?: string;
  align?: "center" | "left";
  /** 写真の縦横比（横/縦）。省くと 3/2。正方形は "1/1"、縦長は "2/3" など */
  ratio?: string;
}) {
  const [w, h] = ratio.split("/").map(Number);
  // 正方形・縦長の写真は、幅をしぼって大きくなりすぎないようにする
  const tall = w / h <= 1.1;
  const width =
    align === "left"
      ? "!mt-6 min-[768px]:float-left min-[768px]:mr-8 min-[768px]:mb-3 min-[768px]:w-[44%]"
      : `!my-8 clear-both mx-auto ${tall ? "min-[768px]:w-[52%]" : "min-[768px]:w-[82%]"}`;
  return (
    <figure className={`iv-in ${width}`}>
      <div className="relative overflow-hidden bg-chalk" style={{ aspectRatio: `${w} / ${h}` }}>
        <Image src={src} alt={alt} fill sizes={align === "left" || tall ? "(min-width: 768px) 420px, 100vw" : "(min-width: 768px) 680px, 100vw"} className="object-cover" />
      </div>
      {caption && <figcaption className="mt-2 text-xs leading-relaxed text-sub">{caption}</figcaption>}
    </figure>
  );
}

/** 写真を2枚、横に並べる（スマホでは縦に並ぶ）。中に <Photo> を2つ書く */
export function Photos({ children }: { children: ReactNode }) {
  return <div className="!my-8 clear-both mx-auto grid gap-x-4 gap-y-6 min-[768px]:w-[82%] min-[768px]:grid-cols-2 [&>figure]:!my-0 [&>figure]:!w-full">{children}</div>;
}

/** 本人の発言（本文の「> 言葉」）。地の文と交互に置く */
function Voice({ children }: { children?: ReactNode }) {
  return <blockquote className="iv-voice iv-in">{children}</blockquote>;
}

/** 本文の段落。スクロールで画面に入ったときに現れる */
function Para({ children }: { children?: ReactNode }) {
  return <p className="iv-in">{children}</p>;
}

/** 章の中の小見出し（### 見出し） */
function Sub({ children }: { children?: ReactNode }) {
  return <h3 className="iv-sub iv-in">{children}</h3>;
}

/** 大事な部分に引く下線 */
export function Mark({ children }: { children: ReactNode }) {
  return <mark className="iv-mark">{children}</mark>;
}

/** こんな人に読んでほしい（中に箇条書きを書く） */
export function Readers({ children }: { children: ReactNode }) {
  return (
    <aside className="iv-box iv-in">
      <p className="iv-box-label">こんな人に読んでほしい</p>
      {children}
    </aside>
  );
}

/** これまでの歩み（中に番号付きの箇条書きを書く） */
export function Route({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="iv-box iv-route iv-in">
      <p className="iv-box-label">{title}</p>
      {children}
    </aside>
  );
}

/** 考え方・読みどころの囲み */
export function Point({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <aside className="iv-box iv-point iv-in">
      <p className="iv-box-label">{label}</p>
      <p className="iv-point-title">{title}</p>
      {children}
    </aside>
  );
}

function LinkButton({ href, kind, label, name, icon, children }: { href: string; kind: string; label: string; name: string; icon?: ReactNode; children?: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`iv-link ${kind}`}>
      {icon ?? (
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
          {children}
        </svg>
      )}
      <span className="iv-link-text">
        <span className="iv-link-label">{label}</span>
        <span className="iv-link-name">{name}</span>
      </span>
      <span aria-hidden="true" className="iv-link-arrow">→</span>
      <span className="sr-only">（新しいタブで開きます）</span>
    </a>
  );
}

/** LINE のしるし：緑の角丸の四角に、白い吹き出しと「LINE」の文字。重ねたときは色が入れかわる（globals.css） */
function LineMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" className="iv-line-mark">
      <rect className="iv-line-mark-bg" width="24" height="24" rx="5.4" />
      <path
        className="iv-line-mark-fg"
        d="M12 4.6c-4.4 0-8 2.9-8 6.5 0 3.200 2.800 5.900 6.700 6.400.300.100.600.200.700.400.100.200.100.500 0 .700l-.100.700c0 .200-.200.800.700.400.900-.400 4.700-2.800 6.400-4.800 1.200-1.300 1.700-2.600 1.700-4.100-.100-3.300-3.700-6.200-8.100-6.200z"
      />
      <text className="iv-line-mark-bg" x="12" y="12.9" textAnchor="middle" fontSize="4.6" fontWeight="800" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="0.1">
        LINE
      </text>
    </svg>
  );
}

/** Instagram へのリンク。アカウント名（@〜）は href から取る */
export function Instagram({ href, label }: { href: string; label: string }) {
  const account = href.replace(/\/+$/, "").split("/").pop();
  return (
    <LinkButton href={href} kind="iv-link-insta" label={label} name={`@${account}`}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </LinkButton>
  );
}

/** 公式サイト・予約ページへのリンク。URL の計測用の ?以降 は書かない */
export function Website({ href, label }: { href: string; label: string }) {
  return (
    <LinkButton href={href} kind="iv-link-site" label="公式サイト" name={label}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z" />
    </LinkButton>
  );
}

/** 公式LINE へのリンク */
export function Line({ href, label }: { href: string; label: string }) {
  return <LinkButton href={href} kind="iv-link-line" label="LINE" name={label} icon={<LineMark />} />;
}

/** リンクのボタンを横に並べる */
export function Links({ children }: { children: ReactNode }) {
  return <div className="iv-links iv-in">{children}</div>;
}

export const mdxComponents = { ChapterTitle, Quote, Photo, Photos, Mark, Readers, Route, Point, Instagram, Website, Line, Links, blockquote: Voice, p: Para, h3: Sub };
