import { LinkCard } from "~/components/LinkCard.js";
import { PostIt } from "~/components/PostIt.js";
import { Table } from "~/components/Table.js";
import type { SupportedLanguage } from "~/constants/languageLabels.js";
import { LOOPSTATION, SOLO, TAG_TEAM, WILDCARD } from "~/constants/i18nTerms.js";
import * as m from "../../../paraglide/messages.js";

type RuleContentProps = {
  locale: SupportedLanguage;
  year: number;
};

const WILDCARD_CATEGORIES = [LOOPSTATION, SOLO, TAG_TEAM];

export const RuleContent = ({ locale, year }: RuleContentProps) => {
  const tba = m.rule_unknown();

  return (
    <main className="pt-16 pb-8 text-white" style={{ backgroundColor: "var(--background-color)" }}>
      <div className="mx-auto w-full max-w-2xl px-4">
        <PostIt>
          <p>{m.wildcard_reg_rules_pending({ Wildcard: WILDCARD })}</p>
        </PostIt>

        <PostIt>
          <p>{m.wildcard_reg_exception_markovich()}</p>
        </PostIt>

        <div className="mb-8 flex flex-wrap gap-4">
          <LinkCard
            text={m.rule_wildcard_regulation_explanation({ Wildcard: WILDCARD })}
            href={`/${locale}/${year}/wildcard_regulation`}
            fullWidth
          />
        </div>

        <h2 className="mb-4 text-2xl font-bold">
          {m.rule_wildcard_deadline_title({ Wildcard: WILDCARD })}
        </h2>
        <Table
          data={[
            [m.rule_col_category(), m.rule_submission_deadline()],
            ...WILDCARD_CATEGORIES.map((label) => [label, tba] as [string, string]),
          ]}
          textCenter
        />
      </div>
    </main>
  );
};