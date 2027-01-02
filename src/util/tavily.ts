import type { SupportedLanguage } from "~/constants/languageLabels.js";
import type { AnswerTranslation, TavilyRow } from "~/db/tavily.js";
import { buildAvatarProxyUrlFromSearchResults } from "@shared/tavily/avatar.js";
import { processBeatboxerSearchResults } from "@shared/tavily/process.js";
import type {
  TavilySearchResultItem,
  TavilySearchResultsJson,
} from "@shared/tavily/types.js";
import { getAssetBaseUrl } from "~/util/staticAsset.js";

export type {
  AnswerTranslation,
  LocalTavilyCacheEntry,
  TavilySearchResultItem,
} from "@shared/tavily/types.js";
export { toTavilyCacheKey } from "@shared/tavily/cache-key.js";
export { readLocalTavilyCache } from "@shared/tavily/local-cache-read.js";
export { containsBanWord, processBeatboxerSearchResults } from "@shared/tavily/process.js";
export {
  buildAvatarProxyUrlFromSearchResults,
  resolveAvatarSourceFromSearchResults,
} from "@shared/tavily/avatar.js";
export { extractYoutubeVideoId } from "@shared/avatar/youtube.js";

export type ProcessedBeatboxerSearch = {
  accountUrls: TavilySearchResultItem[];
  finalUrls: TavilySearchResultItem[];
  youtubeEmbedUrl: string;
  youtubeVideoId: string;
  avatarImageUrl: string;
  answer: string;
};

/** Tavily 検索結果タイトルの表示上限（文字数）。 */
export const TAVILY_RESULT_TITLE_MAX_LENGTH = 80;

/**
 * 長すぎる Tavily 検索結果タイトルを途中で切る。
 *
 * Args:
 *   title: 検索結果のタイトル。
 *
 * Returns:
 *   上限以内なら元の文字列。超過時は先頭を残して末尾に省略記号を付ける。
 */
export const truncateTavilyResultTitle = (title: string): string => {
  const chars = Array.from(title);
  if (chars.length <= TAVILY_RESULT_TITLE_MAX_LENGTH) {
    return title;
  }
  return `${chars.slice(0, TAVILY_RESULT_TITLE_MAX_LENGTH).join("")}…`;
};

/**
 * ロケールに応じた Tavily answer テキストを取得する。
 *
 * Args:
 *   searchResults: Tavily.search_results JSON。
 *   answerTranslation: Tavily.answer_translation JSON。
 *   locale: 表示言語。
 *
 * Returns:
 *   紹介文。未設定時は空文字。
 */
export const resolveTavilyAnswer = (
  searchResults: TavilySearchResultsJson,
  answerTranslation: AnswerTranslation,
  locale: SupportedLanguage,
): string => {
  // ja/ko は answer_translation の該当キーのみ使う（欠落時に英語原文へ落とさない）
  if (locale === "ja" || locale === "ko") {
    return answerTranslation[locale]?.trim() ?? "";
  }

  return (
    answerTranslation[locale]?.trim() ||
    answerTranslation.en?.trim() ||
    searchResults.answer?.trim() ||
    ""
  );
};

/**
 * Tavily 行から詳細ページ表示用の加工済み検索結果を構築する。
 *
 * Args:
 *   row: Tavily テーブル行。null の場合は空結果。
 *   locale: 表示言語。
 *   name: 出場者名（avatar proxy 用）。
 *
 * Returns:
 *   加工済み検索結果。
 */
export const buildProcessedBeatboxerSearch = (
  row: TavilyRow | null,
  locale: SupportedLanguage,
  name: string,
): ProcessedBeatboxerSearch => {
  if (!row) {
    return {
      accountUrls: [],
      finalUrls: [],
      youtubeEmbedUrl: "",
      youtubeVideoId: "",
      avatarImageUrl: "",
      answer: "",
    };
  }

  const searchResults = row.searchResults as TavilySearchResultsJson;
  const answerTranslation = (row.answerTranslation ?? {}) as AnswerTranslation;
  const processed = processBeatboxerSearchResults(searchResults);
  const assetBaseUrl = getAssetBaseUrl();

  return {
    ...processed,
    avatarImageUrl:
      buildAvatarProxyUrlFromSearchResults(assetBaseUrl, name, searchResults) ?? "",
    answer: resolveTavilyAnswer(searchResults, answerTranslation, locale),
  };
};
