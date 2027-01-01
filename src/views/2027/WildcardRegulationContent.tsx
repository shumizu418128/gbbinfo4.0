import type { ReactNode } from "react";
import { LinkCard } from "~/components/LinkCard.js";
import { PostIt } from "~/components/PostIt.js";
import { Table } from "~/components/Table.js";
import type { SupportedLanguage } from "~/constants/languageLabels.js";
import {
  BEATBOX,
  BEATBOXER,
  LEGACY_BATTLE,
  LOOPSTATION,
  SEVEN_TO_SMOKE,
  SOLO,
  SWISSBEATBOX,
  TAG_TEAM,
  WILDCARD,
} from "~/constants/i18nTerms.js";
import { anchorClass } from "~/constants/linkStyle.js";
import * as m from "../../../paraglide/messages.js";

type WildcardRegulationContentProps = {
  locale: SupportedLanguage;
  year: number;
};

const sectionClass = "mb-4 text-2xl font-bold";
const paragraphClass = "mb-4 leading-relaxed";
const ruleSectionClass = "bg-(--background-color) py-16 text-white";

const RuleSection = ({ children }: { children: ReactNode }) => (
  <section className={ruleSectionClass}>
    <div className="mx-auto w-full max-w-2xl px-4">{children}</div>
  </section>
);

const SectionPlaceholder = () => (
  <p className={`${paragraphClass} text-(--secondary-text-color)`}>
    {m.wildcard_reg_section_tba()}
  </p>
);

const tbaCell = m.rule_unknown();

const categoryCountRows: string[][] = [
  [SOLO, tbaCell],
  [LOOPSTATION, tbaCell],
  [TAG_TEAM, tbaCell],
  [LEGACY_BATTLE, tbaCell],
  [m.rule_category_showcases(), tbaCell],
];

const categoryRuleRows: string[][] = [
  [m.rule_all_categories(), tbaCell],
  ...categoryCountRows,
];

const guideLinkCards = (locale: SupportedLanguage, year: number) => (
  <div className="mb-8 flex flex-wrap gap-4">
    <LinkCard text={m.back_to_home()} href={`/${locale}/${year}/top`} />
    <LinkCard
      text={m.top7tosmoke_guide({ SevenToSmoke: SEVEN_TO_SMOKE })}
      href={`/${locale}/${year}/top_7tosmoke`}
    />
  </div>
);

export const WildcardRegulationContent = ({
  locale,
  year,
}: WildcardRegulationContentProps) => {
  return (
    <main className="bg-(--background-color) pt-16">
      <RuleSection>
        <p className="mb-8 text-center text-3xl font-bold">- For Beatboxers -</p>
        <hr className="mb-8 border-(--gbb-color)" />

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
          <br />
          {m.wildcard_reg_intro({ Wildcard: WILDCARD })}
        </p>

        <div className="mb-8 flex flex-wrap gap-4">
          {guideLinkCards(locale, year)}
          <LinkCard
            text={
              <span>
                {m.rule_for_fans({ Beatbox: BEATBOX })}
                <br />
                GBB {year} {m.rules()}
              </span>
            }
            href={`/${locale}/${year}/rule`}
          />
          <LinkCard
            text={m.rule_judges_list()}
            image="/images/b4start.webp"
            href={`/${locale}/${year}/judges`}
          />
        </div>

        <h2 className={sectionClass}>{m.rule_toc()}</h2>
        <ol className="mb-8 list-decimal space-y-2 pl-8">
          <li>
            <a href="#p01" className={anchorClass}>
              {m.rule_toc_notices()}
            </a>
          </li>
          <li>
            <a href="#p02" className={anchorClass}>
              {m.rule_toc_categories()}
            </a>
          </li>
          <li>
            <a href="#p03" className={anchorClass}>
              {m.wildcard_age_limit()}
            </a>
          </li>
          <li>
            <a href="#p04" className={anchorClass}>
              {m.wildcard_submission_about({ Wildcard: WILDCARD })}
            </a>
          </li>
          <li>
            <a href="#p05" className={anchorClass}>
              {m.wildcard_category_rules()}
            </a>
          </li>
          <li>
            <a href="#p06" className={anchorClass}>
              {m.wildcard_avoid_disqualification()}
            </a>
          </li>
        </ol>
        {guideLinkCards(locale, year)}
      </RuleSection>

      <RuleSection>
        <h2 id="p01" className={sectionClass}>
          {m.rule_toc_notices()}
        </h2>
        <p className={paragraphClass}>
          {m.wildcard_reg_notices_p1({ Wildcard: WILDCARD, Beatboxer: BEATBOXER })}
          <br />
          {m.wildcard_reg_notices_p1_note({ Beatboxer: BEATBOXER })}
        </p>
        <SectionPlaceholder />
        {guideLinkCards(locale, year)}
      </RuleSection>

      <RuleSection>
        <h2 id="p02" className={sectionClass}>
          {m.rule_toc_categories()}
        </h2>
        <Table
          data={[[m.rule_col_category(), WILDCARD], ...categoryCountRows]}
          textCenter
        />
        <SectionPlaceholder />
        {guideLinkCards(locale, year)}
      </RuleSection>

      <RuleSection>
        <h2 id="p03" className={sectionClass}>
          {m.wildcard_age_limit()}
        </h2>
        <SectionPlaceholder />
        {guideLinkCards(locale, year)}
      </RuleSection>

      <RuleSection>
        <h2 id="p04" className={sectionClass}>
          {m.wildcard_reg_submission_title({ Wildcard: WILDCARD })}
        </h2>
        <SectionPlaceholder />
        {guideLinkCards(locale, year)}
      </RuleSection>

      <RuleSection>
        <h2 id="p05" className={sectionClass}>
          {m.wildcard_category_rules()}
        </h2>
        <Table
          data={[[m.rule_col_category(), m.rule_col_deadline_rule()], ...categoryRuleRows]}
          textCenter
        />
        <SectionPlaceholder />
        {guideLinkCards(locale, year)}
      </RuleSection>

      <RuleSection>
        <h2 id="p06" className={sectionClass}>
          {m.wildcard_avoid_disqualification()}
        </h2>
        <SectionPlaceholder />
        <div className="mb-8 flex flex-wrap gap-4">
          <LinkCard
            text={
              <span>
                {m.rule_wildcard_judges({ Wildcard: WILDCARD })}
                <br />
                {m.rule_judges_list()}
              </span>
            }
            href={`/${locale}/${year}/judges`}
            fullWidth
          />
        </div>
        <p className="mb-8 text-center">
          {m.wildcard_reg_closing({ Wildcard: WILDCARD })}
          <br />
          Good luck have fun!
        </p>
      </RuleSection>
    </main>
  );
};