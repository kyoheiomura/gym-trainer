import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrainerGrid } from "@/components/TrainerCard";
import { SITE } from "@/data/site";
import { findPurpose, PLATES } from "@/data/vocab";
import { venuesOf, getAllTrainers, getTrainer } from "@/lib/content";
import { renderInterview } from "@/lib/mdx";
import { pageMeta } from "@/lib/meta";
import { areaOf, purposesLabel, toCompareData, toSummary } from "@/lib/view";

/*
 * トレーナーの取材記事。上から、
 *   見出し（名前・場所・一言）と写真（あれば）→ 本文
 * の順。記事だけを載せる（目次、教え方のまとめ、場所・料金の案内は一旦置かない）。
 * 導入文（lead）はページには出さず、検索結果の説明文に使う（本文の「はじめに」と重なるため）。
 */
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTrainers().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const s = getTrainer((await params).slug);
  if (!s) return {};
  const area = areaOf(venuesOf(s)[0]);
  return pageMeta({
    title: `${s.name}さんの取材記事（${purposesLabel(s.purposes)}／${area.label}）`,
    description: s.lead ?? `${area.fullLabel}の${purposesLabel(s.purposes)}、${s.name}さんの取材記事。${s.compare.belief}`,
    path: `/trainer/${s.slug}/`,
    ogType: "article",
  });
}

/** 記事の下の「同じエリアで話を聞いたトレーナー」を出すかどうか（一旦かくしている） */
const SHOW_RELATED = false;

export default async function TrainerPage({ params }: Props) {
  const s = getTrainer((await params).slug);
  if (!s) notFound();

  const venues = venuesOf(s);
  const main = areaOf(venues[0]);
  const data = toCompareData(s);
  const interview = await renderInterview(s.body);
  const purpose = findPurpose(s.purposes[0]);
  const station = venues[0].stations[0];

  // 「おすすめ」ではなく、同じ地域で話を聞いたトレーナーを新着順に
  const others = getAllTrainers().filter((o) => o.slug !== s.slug);
  const sameCity = others.filter((o) => toSummary(o).citySlugs.some((c) => data.citySlugs.includes(c)));
  const related = (sameCity.length ? sameCity : others.filter((o) => toSummary(o).prefSlug === main.pref.slug))
    .slice(0, 3)
    .map(toSummary);

  return (
    <>
      <section className="rubber text-white">
        <Breadcrumbs
          invert
          items={[
            ...(purpose ? [{ href: `/purpose/${purpose.slug}/`, label: purpose.label }] : []),
            { href: `/trainer/${s.slug}/`, label: `${s.name}さん` },
          ]}
        />
        <header className="container-page grid gap-10 pt-10 pb-16 min-[768px]:grid-cols-12 min-[768px]:gap-12 min-[768px]:pt-14 min-[768px]:pb-24">
          {s.photo && (
          <div className="min-[768px]:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden bg-night">
              <Image src={s.photo.src} alt={s.photo.alt} fill priority sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
              <span
                aria-hidden="true"
                className="absolute right-5 bottom-5 block size-20 rounded-full shadow-[0_10px_20px_rgb(0_0_0/0.35)]"
                style={{ background: `radial-gradient(circle, #141517 0 14%, #c9cdd2 15% 30%, rgb(0 0 0/0.25) 31% 32%, ${PLATES[data.plate].bg} 33% 88%, rgb(0 0 0/0.2) 89% 90%, ${PLATES[data.plate].bg} 91%)` }}
              />
            </div>
          </div>
          )}
          <div className={`flex flex-col min-[768px]:pt-2 ${s.photo ? "min-[768px]:col-span-7" : "min-[768px]:col-span-10"}`}>
            <p aria-hidden="true" className="eyebrow flex flex-wrap items-center gap-4">
              <span>Interview</span>
              <span className="rule-brass w-12" />
              <span>{s.purposes.map((p) => findPurpose(p)?.en).join(" / ")}</span>
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-[0.8125rem] text-white/65">
              <span>{s.purposes.map((p) => findPurpose(p)?.label).join("／")}</span>
              {/* 有料掲載は必ず明示する。表示順には影響しない */}
              {s.listing === "paid" && <span className="border border-white/30 px-2 text-[0.75rem] leading-[1.8]">掲載プラン利用</span>}
            </div>
            <h1 className="serif mt-5 flex flex-wrap items-baseline gap-x-4 leading-[1.3]">
              <span className="text-[2.75rem] tracking-[0.08em] min-[768px]:text-[4.25rem]">{s.name}</span>
              {/* 「さん」は名前の右下に小さく添える */}
              <span className="text-[1.125rem] tracking-[0.12em] text-white/70 min-[768px]:text-[1.375rem]">さん</span>
              <span className="sr-only">の取材記事</span>
            </h1>
            <p className="mt-6 text-[0.9375rem] font-bold">
              {venues.map((c) => c.name).join("／")}
              <span className="ml-2 text-[0.8125rem] font-normal text-white/60">
                （{main.label}／{station.name}駅）
              </span>
            </p>
            <p className="serif mt-10 border-l border-brass pl-6 text-[1.375rem] leading-[1.7] [text-wrap:balance] min-[768px]:text-[1.875rem]">
              {s.headline ?? (
                <>
                  <span className="-ml-[0.5em]">「</span>
                  {s.catchphrase}」
                </>
              )}
            </p>
            {s.subhead && <p className="mt-6 pl-6 text-[0.9375rem] leading-[2] text-white/70">―{s.subhead}―</p>}
          </div>
        </header>
      </section>

      <article aria-label={`${s.name}さんの取材記事の本文`} className="container-page pt-4">
        <div className="mx-auto mt-12 max-w-[46rem] min-[768px]:mt-16">
          <div className="interview mt-12 min-[768px]:mt-16">{interview}</div>
          <div className="clear-both" />
        </div>
      </article>

      {/* 「同じエリアで話を聞いたトレーナー」は一旦かくしている。戻すときは SHOW_RELATED を true にする */}
      {SHOW_RELATED && related.length > 0 && (
        <section aria-labelledby="related" className="container-page pt-24 min-[768px]:pt-36">
          <h2 id="related">
            <span aria-hidden="true" className="eyebrow block">More interviews</span>
            <span className="serif mt-4 block text-[1.625rem] min-[768px]:text-[2.25rem]">同じエリアで話を聞いたトレーナー</span>
          </h2>
          <div className="mt-6">
            <TrainerGrid people={related} />
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: s.headline ?? `${s.name}さんの取材記事「${s.catchphrase}」`,
          datePublished: s.publishedAt.toISOString(),
          dateModified: (s.updatedAt ?? s.publishedAt).toISOString(),
          image: s.photo && `${SITE.url}${s.photo.src}`,
          inLanguage: "ja",
          author: { "@type": "Organization", name: SITE.name, url: `${SITE.url}/` },
          publisher: { "@type": "Organization", name: SITE.name, url: `${SITE.url}/` },
          mainEntityOfPage: `${SITE.url}/trainer/${s.slug}/`,
          about: {
            "@type": "Person",
            name: s.name,
            jobTitle: purposesLabel(s.purposes),
            hasCredential: s.qualifications.map((l) => ({ "@type": "EducationalOccupationalCredential", name: l })),
            worksFor: venues.map((c) => ({
              "@type": "ExerciseGym",
              name: c.name,
              url: `${SITE.url}/gym/${c.slug}/`,
            })),
          },
        }}
      />
    </>
  );
}
