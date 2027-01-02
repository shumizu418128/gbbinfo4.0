import type { ReactNode } from "react";
import { LinkCard } from "~/components/LinkCard.js";
import { PostIt } from "~/components/PostIt.js";
import { RuleSeedTable } from "~/components/RuleSeedTable.js";
import { Table } from "~/components/Table.js";
import type { ParticipantWithRelations } from "~/db/participant.js";
import type { SupportedLanguage } from "~/constants/languageLabels.js";
import {
  BEATBOXER,
  LEGACY_BATTLE,
  LOOPSTATION,
  SHOWCASE,
  SOLO,
  SWISSBEATBOX,
  TAG_TEAM,
  WILDCARD,
} from "~/constants/i18nTerms.js";
import { anchorClass } from "~/constants/linkStyle.js";
import * as m from "../../../paraglide/messages.js";

type RuleSeedData = {
  gbbSeed: ParticipantWithRelations[];
  otherSeed: ParticipantWithRelations[];
  cancelled: ParticipantWithRelations[];
};

type RuleContentProps = {
  locale: SupportedLanguage;
  year: number;
  seedData: RuleSeedData;
};

const sectionClass = "mb-4 text-2xl font-bold";
const tocSectionClass = "mb-4 text-2xl font-bold";
const paragraphClass = "mb-4 leading-relaxed";
const subSectionClass = "mb-4 font-bold";
const ruleSubSectionClass = "mt-8 bg-(--section-color) px-4 py-8";
const ruleSectionClass = "bg-(--background-color) py-24 text-white";

const RuleSection = ({ children }: { children: ReactNode }) => (
  <section className={ruleSectionClass}>
    <div className="mx-auto w-full max-w-2xl px-4">{children}</div>
  </section>
);

const RuleSectionHeading = ({
  id,
  scrollKey,
  children,
  className = sectionClass,
}: {
  id: string;
  scrollKey?: string;
  children: ReactNode;
  className?: string;
}) => (
  <h2 id={id} data-scroll-key={scrollKey} className={className}>
    {children}
  </h2>
);

const RuleSubSection = ({ children }: { children: ReactNode }) => (
  <div className={ruleSubSectionClass}>{children}</div>
);

const RuleSubHeading = ({ children }: { children: ReactNode }) => (
  <h3 className={subSectionClass}>{children}</h3>
);

const SectionPlaceholder = () => (
  <p className={`${paragraphClass} text-(--secondary-text-color)`}>
    {m.wildcard_reg_section_tba()}
  </p>
);

const unknown = () => m.rule_unknown();

const categoryWithFormat = (category: string, format: string) => (
  <>
    {category}
    <br />
    {format}
  </>
);

const countInCategories = (
  participants: ParticipantWithRelations[],
  names: string[],
): number =>
  participants.filter((participant) => names.includes(participant.categoryInfo.name))
    .length;

const countShowcaseCategory = (participants: ParticipantWithRelations[]): number =>
  participants.filter((participant) =>
    participant.categoryInfo.name.toUpperCase().includes("SHOWCASE"),
  ).length;

const seedCountCell = (count: number) => String(count);

const categoryTableRow = (
  category: ReactNode,
  seedData: RuleSeedData,
  match: (lists: RuleSeedData) => { cs: number; gbb: number },
) =>
  [
    category,
    unknown(),
    seedCountCell(match(seedData).cs),
    seedCountCell(match(seedData).gbb),
    unknown(),
  ] as (string | ReactNode)[];

export const RuleContent = ({ locale, year, seedData }: RuleContentProps) => {
  const prevYear = year - 1;
  const participantsPath = `/${locale}/${year}/participants`;

  const soloSeedCounts = {
    cs: countInCategories(seedData.otherSeed, [SOLO]),
    gbb: countInCategories(seedData.gbbSeed, [SOLO]),
  };
  const loopSeedCounts = {
    cs: countInCategories(seedData.otherSeed, [LOOPSTATION]),
    gbb: countInCategories(seedData.gbbSeed, [LOOPSTATION]),
  };
  const tagSeedCounts = {
    cs: countInCategories(seedData.otherSeed, [TAG_TEAM]),
    gbb: countInCategories(seedData.gbbSeed, [TAG_TEAM]),
  };
  const legacySeedCounts = {
    cs: countInCategories(seedData.otherSeed, [LEGACY_BATTLE]),
    gbb: countInCategories(seedData.gbbSeed, [LEGACY_BATTLE]),
  };
  const showcaseSeedCounts = {
    cs: countShowcaseCategory(seedData.otherSeed),
    gbb: countShowcaseCategory(seedData.gbbSeed),
  };

  return (
    <main className="bg-(--background-color) pt-16">
      <RuleSection>
        <PostIt>
          <p>{m.wildcard_reg_rules_pending({ Wildcard: WILDCARD })}</p>
        </PostIt>
        <PostIt>
          <p>{m.wildcard_reg_exception_markovich()}</p>
        </PostIt>

        <p className={paragraphClass}>
          {m.rule_intro({
            year: String(year),
            Wildcard: WILDCARD,
            Swissbeatbox: SWISSBEATBOX,
          })}
          <br />
          {m.rule_source_site()}：{m.wildcard_reg_source_pending()}
        </p>

        <div className="mb-8 flex flex-wrap gap-4">
          <LinkCard
            text={m.rule_wildcard_regulation_explanation({ Wildcard: WILDCARD })}
            href={`/${locale}/${year}/wildcard_regulation`}
            fullWidth
          />
          <LinkCard
            text={m.wildcard_list({ Wildcard: WILDCARD })}
            href={`/${locale}/${year}/wildcards`}
          />
          <LinkCard
            text={m.wildcard_result_and_participants({ Wildcard: WILDCARD })}
            href={`/${locale}/${year}/participants`}
          />
        </div>

        <RuleSectionHeading id="toc-section" className={tocSectionClass}>
          {m.rule_toc()}
        </RuleSectionHeading>
        <ol className="mb-8 list-decimal space-y-2 pl-8">
          <li>
            <a href="#notices-section" className={anchorClass}>
              {m.rule_toc_notices()}
            </a>
          </li>
          <li>
            <a href="#category-section" className={anchorClass}>
              {m.rule_toc_categories()}
            </a>
          </li>
          <li>
            <a href="#seeds-section" className={anchorClass}>
              {m.rule_seeds_title()}
            </a>
          </li>
          <li>
            <a href="#showcase-detail-section" className={anchorClass}>
              {m.rule_showcase_title({ SHOWCASE })}
            </a>
          </li>
          <li>
            <a href="#legacy-battle-section" className={anchorClass}>
              {LEGACY_BATTLE}
            </a>
          </li>
          <li>
            <a href="#wildcard-rules-section" className={anchorClass}>
              {m.rule_wildcard_deadline_title({ Wildcard: WILDCARD })}
            </a>
          </li>
          <li>
            <a href="#judges-section" className={anchorClass}>
              {m.rule_judges_list()}
            </a>
          </li>
        </ol>
      </RuleSection>

      <RuleSection>
        <RuleSectionHeading id="notices-section">
          {m.rule_toc_notices()}
        </RuleSectionHeading>
        <SectionPlaceholder />
      </RuleSection>

      <RuleSection>
        <RuleSectionHeading id="category-section">
          {m.rule_toc_categories()}
        </RuleSectionHeading>
        <p className={paragraphClass}>
          <span className="text-(--gbb-color)">CS</span> = {m.rule_challenger_series()}
        </p>
        <Table
          data={[
            [
              m.rule_col_category(),
              WILDCARD,
              "CS",
              `GBB\n${prevYear}`,
              m.rule_col_total(),
            ],
            ...[
              categoryTableRow(
                categoryWithFormat(SOLO, m.rule_gbb27_format_solo()),
                seedData,
                () => soloSeedCounts,
              ),
              categoryTableRow(
                categoryWithFormat(LOOPSTATION, m.rule_gbb27_format_loopstation()),
                seedData,
                () => loopSeedCounts,
              ),
              categoryTableRow(
                categoryWithFormat(TAG_TEAM, m.rule_gbb27_format_tag_team()),
                seedData,
                () => tagSeedCounts,
              ),
              categoryTableRow(LEGACY_BATTLE, seedData, () => legacySeedCounts),
              categoryTableRow(
                m.rule_category_showcases(),
                seedData,
                () => showcaseSeedCounts,
              ),
            ],
          ]}
          textCenter
        />
        <p className={paragraphClass}>{m.rule_category_note()}</p>
      </RuleSection>

      <RuleSection>
        <RuleSectionHeading id="seeds-section">
          {m.rule_seeds_title()}
        </RuleSectionHeading>
        <p className={paragraphClass}>{m.rule_seeds_intro()}</p>
        <ul className="mb-8 list-disc space-y-2 pl-8">
          <li>
            GBB {prevYear} {m.rule_top_winners()}
          </li>
          <li>
            {m.rule_challenger_series()} {m.rule_challenger_winners_only()}
          </li>
          <li>Wildcard</li>
        </ul>

        <RuleSubSection>
          <RuleSubHeading>
            {m.rule_seeds_gbb_title({ prevYear: String(prevYear) })}
          </RuleSubHeading>
          <RuleSeedTable participants={seedData.gbbSeed} locale={locale} />
        </RuleSubSection>

        <RuleSubSection>
          <RuleSubHeading>{m.rule_seeds_cs_title()}</RuleSubHeading>
          <RuleSeedTable participants={seedData.otherSeed} locale={locale} />
          <PostIt>
            <p>
              {m.rule_seeds_cs_note()}
              <br />
              {m.rule_seeds_cs_example({ Wildcard: WILDCARD })}
            </p>
          </PostIt>
        </RuleSubSection>

        <RuleSubSection>
          <RuleSubHeading>{m.withdrawn_list()}</RuleSubHeading>
          <RuleSeedTable participants={seedData.cancelled} cancelled locale={locale} />
        </RuleSubSection>

        <div className="mb-8 mt-8">
          <LinkCard
            text={
              <span>
                {m.wildcard_result_and_participants({ Wildcard: WILDCARD })}
              </span>
            }
            href={participantsPath}
            fullWidth
          />
        </div>
      </RuleSection>

      <RuleSection>
        <RuleSectionHeading id="showcase-detail-section">
          {m.rule_showcase_title({ SHOWCASE })}
        </RuleSectionHeading>
        <SectionPlaceholder />
      </RuleSection>

      <RuleSection>
        <RuleSectionHeading id="legacy-battle-section">
          {LEGACY_BATTLE}
        </RuleSectionHeading>
        <SectionPlaceholder />
      </RuleSection>

      <RuleSection>
        <RuleSectionHeading id="judges-section" scrollKey="judges">
          {m.rule_judges_list()}
        </RuleSectionHeading>
        <p className={paragraphClass}>
          {m.rule_judges_on_dedicated_page({ Wildcard: WILDCARD })}
        </p>
        <LinkCard
          text={m.rule_judges_list()}
          image="/images/b4start.webp"
          href={`/${locale}/${year}/judges`}
        />
      </RuleSection>

      <RuleSection>
        <RuleSectionHeading id="wildcard-rules-section" scrollKey="result_date">
          {m.rule_wildcard_deadline_title({ Wildcard: WILDCARD })}
        </RuleSectionHeading>
        <Table
          data={[
            [m.rule_col_category(), m.rule_col_deadline_rule()],
            [
              m.rule_all_categories(),
              <>
                {m.rule_submission_start()} 1/9
                <br />
                {m.rule_penalty_overtime()}
                <br />
                {m.rule_penalty_undertime()}
              </>,
            ],
            [
              LOOPSTATION,
              <>
                {m.rule_time_limit()} {unknown()}
                <br />
                {m.rule_submission_deadline()} 2/20
                <br />
                {m.rule_result_announcement()} {unknown()}
              </>,
            ],
            [
              SOLO,
              <>
                {m.rule_time_limit()} {unknown()}
                <br />
                {m.rule_submission_deadline()} 2/21
                <br />
                {m.rule_result_announcement()} {unknown()}
              </>,
            ],
            [
              TAG_TEAM,
              <>
                {m.rule_time_limit()} {unknown()}
                <br />
                {m.rule_submission_deadline()} 2/27
                <br />
                {m.rule_result_announcement()} {unknown()}
              </>,
            ],
            [LEGACY_BATTLE, unknown()],
            [m.rule_category_showcases(), unknown()],
          ]}
          textCenter
        />

        <RuleSubSection>
          <RuleSubHeading>
            {LOOPSTATION} / {SOLO} {m.rule_special_rules()}
          </RuleSubHeading>
          <SectionPlaceholder />
        </RuleSubSection>

        <RuleSubSection>
          <RuleSubHeading>
            {m.rule_category_showcases()} {m.rule_eligibility_condition()}
          </RuleSubHeading>
          <SectionPlaceholder />
        </RuleSubSection>

        <div className="mt-8 flex flex-wrap gap-4">
          <LinkCard
            text={
              <span>
                {m.rule_for_beatboxers({ Beatboxer: BEATBOXER })}
                <br />
                {m.rule_wildcard_regulation_explanation({ Wildcard: WILDCARD })}
              </span>
            }
            href={`/${locale}/${year}/wildcard_regulation`}
            fullWidth
          />
          <LinkCard
            text={m.rule_judges_list()}
            image="/images/b4start.webp"
            href={`/${locale}/${year}/judges`}
            fullWidth
          />
        </div>
      </RuleSection>

    </main>
  );
};