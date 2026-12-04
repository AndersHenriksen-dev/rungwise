import { areaTitle, MATHS_FOUNDATION, TOPICS } from "./catalogue";
import type { AreaProgress, AreaSummary, TopicView } from "./types";

function summary(id: string, title: string, text: string, progress: AreaProgress | undefined): AreaSummary {
  return {
    id,
    title,
    summary: text,
    shared: id === MATHS_FOUNDATION.id,
    available: progress !== undefined,
    mastered: progress?.masteredIds.length ?? 0,
    total: progress?.nodeIds.length ?? 0,
  };
}

/**
 * The picker's topics, each with its areas: installed ones first in catalogue order, then the ones coming soon. An
 * installed area the catalogue does not list (the web demo's sample pack) goes under the first topic.
 *
 * @param progress The lessons per installed area, and which are mastered; an area missing here is not installed.
 */
export function topicViews(progress: ReadonlyMap<string, AreaProgress>): TopicView[] {
  const listed = new Set(TOPICS.flatMap((topic) => topic.areas.map((area) => area.id)));
  const unlisted = [...progress.keys()].filter((id) => !listed.has(id));
  return TOPICS.map((topic, index) => {
    const areas = topic.areas.map((area) => summary(area.id, area.title, area.summary, progress.get(area.id)));
    const extra = index === 0 ? unlisted.map((id) => summary(id, areaTitle(id), "", progress.get(id))) : [];
    const all = [...areas, ...extra];
    const installed = all.flatMap((area) => {
      const own = progress.get(area.id);
      return own === undefined ? [] : [own];
    });
    return {
      id: topic.id,
      title: topic.title,
      areas: [...all.filter((area) => area.available), ...all.filter((area) => !area.available)],
      available: installed.length > 0,
      mastered: new Set(installed.flatMap((own) => own.masteredIds)).size,
      total: new Set(installed.flatMap((own) => own.nodeIds)).size,
    };
  });
}
