import { Table } from "~/components/Table.js";
import { LOOPSTATION, SOLO, TAG_TEAM, WILDCARD } from "~/constants/i18nTerms.js";
import * as m from "../../../paraglide/messages.js";

const WILDCARD_DEADLINES: [string, string][] = [
  [LOOPSTATION, "2/20"],
  [SOLO, "2/21"],
  [TAG_TEAM, "2/27"],
];

export const RuleContent = () => {
  return (
    <main className="pt-16 pb-8 text-white" style={{ backgroundColor: "var(--background-color)" }}>
      <div className="mx-auto w-full max-w-2xl px-4">
        <h2 className="mb-4 text-2xl font-bold">
          {m.rule_wildcard_deadline_title({ Wildcard: WILDCARD })}
        </h2>
        <Table
          data={[
            [m.rule_col_category(), m.rule_submission_deadline()],
            ...WILDCARD_DEADLINES,
          ]}
          textCenter
        />
      </div>
    </main>
  );
};
