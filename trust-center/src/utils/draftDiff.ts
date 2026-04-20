import { LAYOUT_SECTION_LABELS, type LayoutSectionId } from '../constants/layoutSectionOrder';
import { previewLocaleLabel, PREVIEW_LOCALES } from '../constants/previewLocale';
import type { StageablePresentation } from '../types/staging';

/**
 * Compares a draft payload against the published snapshot and returns
 * human-readable bullet strings describing what changed.
 */
export function computeDraftDiff(draft: StageablePresentation, published: StageablePresentation): string[] {
  const changes: string[] = [];

  if (draft.publicView !== published.publicView) {
    const label = draft.publicView === 'modern' ? 'Modern landing' : 'Simple form';
    changes.push(`Public view changed to ${label}`);
  }

  if (draft.isLive !== published.isLive) {
    changes.push(`Go Live turned ${draft.isLive ? 'on' : 'off'}`);
  }

  if (draft.accentColor !== published.accentColor) {
    changes.push(`Accent color changed to ${draft.accentColor.toUpperCase()}`);
  }

  if (draft.primaryColor !== published.primaryColor) {
    changes.push(`Primary color changed to ${draft.primaryColor.toUpperCase()}`);
  }

  if (draft.fontFamily !== published.fontFamily) {
    changes.push(draft.fontFamily ? `Font changed to ${draft.fontFamily}` : 'Font reset to default');
  }

  const orderChanged = draft.sectionOrder.join(',') !== published.sectionOrder.join(',');
  if (orderChanged) {
    changes.push('Section order changed');
  }

  const visChanges: string[] = [];
  for (const id of draft.sectionOrder) {
    const draftVis = draft.sectionVisibility[id] !== false;
    const pubVis = published.sectionVisibility[id] !== false;
    if (draftVis !== pubVis) {
      const label = LAYOUT_SECTION_LABELS[id as LayoutSectionId] ?? id;
      visChanges.push(`${label} ${draftVis ? 'shown' : 'hidden'}`);
    }
  }
  if (visChanges.length > 0) {
    changes.push(`Section visibility: ${visChanges.join(', ')}`);
  }

  for (const loc of PREVIEW_LOCALES) {
    const draftLive = !!draft.localeLive[loc];
    const pubLive = !!published.localeLive[loc];
    if (draftLive !== pubLive) {
      const label = previewLocaleLabel(loc);
      changes.push(`${label} ${draftLive ? 'turned live' : 'turned off'}`);
    }
  }

  const draftImg = draft.savedTrustCenterImagery;
  const pubImg = published.savedTrustCenterImagery;
  const imgChanged =
    (draftImg?.squareLogoSrc ?? null) !== (pubImg?.squareLogoSrc ?? null) ||
    (draftImg?.headerImageSrc ?? null) !== (pubImg?.headerImageSrc ?? null) ||
    (draftImg?.thumbnailImageSrc ?? null) !== (pubImg?.thumbnailImageSrc ?? null);
  if (imgChanged) {
    changes.push('Trust Center imagery updated');
  }

  const da = draft.savedAiAgentConfig;
  const pa = published.savedAiAgentConfig;
  if (da.askAiEnabled !== pa.askAiEnabled) {
    changes.push(`Trust Center Agent ${da.askAiEnabled ? 'enabled' : 'disabled'}`);
  }
  if (!!da.surfaceDocuments !== !!pa.surfaceDocuments) {
    changes.push(`Surface documents ${da.surfaceDocuments ? 'enabled' : 'disabled'}`);
  }
  if (!!da.allowQuestionnaire !== !!pa.allowQuestionnaire) {
    changes.push(`Questionnaire support ${da.allowQuestionnaire ? 'enabled' : 'disabled'}`);
  }

  return changes;
}
