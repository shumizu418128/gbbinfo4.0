import { LinkCard } from "~/components/LinkCard.js";
import { PostIt } from "~/components/PostIt.js";
import type { SupportedLanguage } from "~/constants/languageLabels.js";
import {
  CREW,
  GBB,
  LOOPSTATION,
  PRODUCER,
  SHOWCASE,
  SOLO,
  TAG_TEAM,
  WILDCARD,
  YOUTUBE,
} from "~/constants/i18nTerms.js";
import * as m from "../../../paraglide/messages.js";

type WildcardsContentProps = {
  locale: SupportedLanguage;
  year: number;
};

type PlaylistItem = {
  label: string;
  playlistId: string | null;
  deadline: string | null;
};

const PLAYLISTS: PlaylistItem[] = [
  { label: LOOPSTATION, playlistId: null, deadline: "2/20" },
  { label: SOLO, playlistId: null, deadline: "2/21" },
  { label: TAG_TEAM, playlistId: null, deadline: "2/27" },
  { label: CREW, playlistId: null, deadline: null },
  { label: `${SHOWCASE} ${PRODUCER}`, playlistId: null, deadline: null },
];

export const WildcardsContent = ({ locale, year }: WildcardsContentProps) => {
  return (
    <main className="pt-16 pb-8 text-white" style={{ backgroundColor: "var(--background-color)" }}>
      <div className="mx-auto w-full max-w-2xl px-4">

        <PostIt>
          <p>{m.wildcard_unofficial_notice()}</p>
        </PostIt>

        {PLAYLISTS.map(({ label, playlistId, deadline }) => (
          <section key={label} className="mb-16">
            <h2 className="mb-4 text-xl font-bold">
              {label}
              {deadline ? (
                <span className="ml-2 text-base font-normal text-(--secondary-text-color)">
                  {m.wildcard_list_deadline({ date: deadline })}
                </span>
              ) : null}
            </h2>
            {playlistId ? (
              <>
                <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
                  <iframe
                    className="absolute inset-0 h-full w-full"
                    src={`https://www.youtube.com/embed/videoseries?list=${playlistId}`}
                    title={`${GBB} ${year} ${WILDCARD} ${label}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="mb-2">
                  <LinkCard
                    text={YOUTUBE}
                    href={`https://www.youtube.com/playlist?list=${playlistId}`}
                    fullWidth
                  />
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-(--secondary-text-color)">
                coming soon...
              </div>
            )}
          </section>
        ))}
      </div>
    </main>
  );
};
