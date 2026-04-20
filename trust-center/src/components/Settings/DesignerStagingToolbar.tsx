import { useMemo, useState } from 'react';
import { formatTrustCenterName } from '../../constants/designerDraftAuthor';
import { useDesigner } from '../../context/DesignerContext';
import { computeDraftDiff } from '../../utils/draftDiff';
import TrustCenterModalBackdrop from '../TrustCenter/TrustCenterModalBackdrop';

/**
 * Designer shell: preview toggle, publish status, and quick publish above the Trust Center column.
 */
export default function DesignerStagingToolbar() {
  const { state, setPreviewMode, isActiveDraftDirty, publishActiveDraft } = useDesigner();
  const [publishOpen, setPublishOpen] = useState(false);
  const [changelogNote, setChangelogNote] = useState('');
  const activeDraft = state.drafts.find((d) => d.id === state.activeDraftId);
  const draftChanges = useMemo(() => {
    if (!activeDraft) return [];
    return computeDraftDiff(activeDraft.payload, state.publishedSnapshot);
  }, [activeDraft, state.publishedSnapshot]);
  /** Matches Published tab naming: per preview locale, else generated default. */
  const publishedTrustCenterLabel = useMemo(() => {
    const byLocale = state.publishedTrustCenterNames[state.previewLocale];
    const fallback = formatTrustCenterName();
    return byLocale && byLocale.trim() !== '' ? byLocale : fallback;
  }, [state.publishedTrustCenterNames, state.previewLocale]);
  const draftToggleLabel =
    state.drafts.length === 0
      ? 'Draft'
      : activeDraft
        ? activeDraft.name
        : 'Draft';
  const draftToggleTitle =
    state.drafts.length > 0 && activeDraft
      ? `Preview this draft in the center: ${activeDraft.name}`
      : 'Preview staged draft in the center column';

  return (
    <>
      <div className="z-[100] flex min-h-[3rem] shrink-0 flex-wrap items-center gap-3 overflow-x-auto border-b border-primary-400 bg-white px-6 py-2.5">
        <div className="min-w-0 flex-[1_1_10rem]">
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 text-xs leading-snug">
            {state.drafts.length === 0 ? (
              <span
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand-600"
                title="Preview matches the live Trust Center"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-brand-400" aria-hidden />
                Published view
              </span>
            ) : isActiveDraftDirty ? (
              <span className="text-primary-700">
                <span className="font-semibold text-primary-800">Unpublished changes</span>
                {activeDraft ? (
                  <>
                    {' · '}Autosaved{' '}
                    {new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(
                      new Date(activeDraft.updatedAt),
                    )}
                  </>
                ) : null}
              </span>
            ) : (
              <span className="text-primary-700">
                Draft: No unpublished changes
                {activeDraft ? (
                  <>
                    {' · '}Autosaved{' '}
                    {new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(
                      new Date(activeDraft.updatedAt),
                    )}
                  </>
                ) : null}
              </span>
            )}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
          <div
            className="flex w-[31rem] min-w-[31rem] shrink-0 rounded border border-primary-400 bg-white p-0.5"
            role="group"
            aria-label="Center column preview source"
          >
            <button
              type="button"
              disabled={state.drafts.length === 0}
              title={draftToggleTitle}
              aria-label={draftToggleTitle}
              className={`flex min-h-0 min-w-0 flex-1 basis-0 items-center justify-center truncate rounded px-2.5 py-1 text-center text-xs font-medium ${
                state.previewMode === 'draft' ? 'bg-primary-800 text-white' : 'text-primary-800 hover:bg-primary-100'
              } disabled:cursor-not-allowed disabled:bg-primary-200 disabled:text-primary-500 disabled:hover:bg-primary-200`}
              onClick={() => setPreviewMode('draft')}
            >
              <span className="block min-w-0 w-full truncate text-center">{draftToggleLabel}</span>
            </button>
            <button
              type="button"
              className={`flex min-h-0 min-w-0 flex-1 basis-0 items-center justify-center truncate rounded px-2.5 py-1 text-xs font-medium ${
                state.previewMode === 'published' ? 'bg-primary-800 text-white' : 'text-primary-800 hover:bg-primary-100'
              }`}
              onClick={() => setPreviewMode('published')}
            >
              Published
            </button>
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_10rem] justify-end">
          <button
            type="button"
            disabled={!isActiveDraftDirty}
            className="rounded-md bg-brand-400 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-primary-300 disabled:text-primary-600 disabled:shadow-none"
            onClick={() => setPublishOpen(true)}
          >
            Publish draft
          </button>
        </div>
      </div>

      {publishOpen ? (
        <div className="fixed inset-0 z-[200]">
          <TrustCenterModalBackdrop onClose={() => setPublishOpen(false)} />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="toolbar-publish-staging-title"
              className="pointer-events-auto w-full max-w-md rounded-lg border border-primary-400 bg-white p-6 shadow-xl"
            >
              <h2 id="toolbar-publish-staging-title" className="mb-3 text-base font-semibold text-primary-800">
                Publish {activeDraft?.name || 'draft'}?
              </h2>

              {draftChanges.length > 0 ? (
                <div className="mb-4">
                  <p className="mb-1.5 text-xs font-medium text-primary-800">
                    This will save over the current published view,{' '}
                    <span className="font-semibold">{publishedTrustCenterLabel}</span>.
                  </p>
                  <ul className="space-y-1 text-xs font-medium leading-relaxed text-primary-700">
                    {draftChanges.map((change, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" aria-hidden />
                        <span>{change}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mb-4 text-sm text-primary-600">No differences from the published version.</p>
              )}

              <div className="mb-4">
                <label htmlFor="publish-changelog" className="mb-1.5 block text-xs font-medium text-primary-800">
                  Changelog note <span className="font-normal text-primary-500">(optional)</span>
                </label>
                <textarea
                  id="publish-changelog"
                  className="w-full rounded border border-primary-400 px-3 py-2 text-xs text-primary-800 placeholder-primary-500 focus:border-link-400 focus:outline-none focus:ring-1 focus:ring-link-400"
                  rows={3}
                  placeholder="Describe what changed and why..."
                  value={changelogNote}
                  onChange={(e) => setChangelogNote(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded border border-primary-400 px-3 py-1.5 text-sm font-medium text-primary-800 hover:bg-primary-100"
                  onClick={() => {
                    setPublishOpen(false);
                    setChangelogNote('');
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="rounded bg-brand-400 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
                  onClick={() => {
                    publishActiveDraft(changelogNote);
                    setPublishOpen(false);
                    setChangelogNote('');
                  }}
                >
                  Publish
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
