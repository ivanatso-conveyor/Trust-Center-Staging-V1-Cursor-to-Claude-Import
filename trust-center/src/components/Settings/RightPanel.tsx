/**
 * Designer right panel — Trust Center Editor workspace, staging controls, and published summary.
 *
 * **Product / UX spec (full annotated mockups):** open from repo root
 * [`docs/right-panel-spec.html`](../../../../docs/right-panel-spec.html) in a browser.
 * (Path from this file: `../../../../docs/right-panel-spec.html`.)
 *
 * ## Three states (from that spec)
 *
 * **State 1 — No draft yet**
 * 1. Panel framing: prefer short “Staging” title + one explainer sentence (not duplicate Draft/Published; top strip owns view switching).
 * 2. Single empty-state card, primary **Create draft**; after drafts exist, list rows with view / edit / delete instead of a dropdown.
 * 3. (Implementation) Public View, Brand Settings, Localization, and Trust Center features / layout are hidden until the first draft exists; only the staging empty state is shown before then.
 * 4. Secondary **Open published** as a quiet link, not competing with the primary CTA.
 *
 * **State 2 — Editing a draft**
 * 1. Title reflects **what the user is doing** (e.g. editing draft); overflow (e.g. open published) in a menu.
 * 2. Status pill + timestamp instead of long intro copy where possible.
 * 3. Publish from the top staging toolbar; staging card has no duplicate publish/discard row.
 * 4. Editable areas as **accordions**; spec suggests moving preview language to the **center preview toolbar** next to visitor-type (prototype may still keep locale in-panel until that ships).
 *
 * **State 3 — Published view**
 * 1. Title **Published**; no duplicate segmented control vs top strip.
 * 2. One **status card**: live pill, URL, last-published time, Share — instead of scattered key-value rows only.
 * 3. Primary **Edit in draft** (confirm live here, edit in draft).
 * 4. Long read-only section list tucked into a collapsed **What is published** accordion if still needed.
 *
 * ## Before vs after (at a glance, from spec table)
 *
 * | Area | Proposed direction |
 * |------|-------------------|
 * | View switcher | Top strip only, single source of truth |
 * | No-draft | Empty card + Create draft; drop clutter |
 * | Draft actions | Staging card: drafts list + link; publish in top toolbar |
 * | Published info | Status card + Edit in draft + optional accordion |
 * | Language | Spec: center preview toolbar; codebase may differ until wired |
 * | Sections | Prefer spacing/headings; cards for grouped units (e.g. thumbnails) |
 * | Labels | Title Case headings; caps mainly for status pills |
 */

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash, faGripLines, faLink, faPlus } from '@fortawesome/free-solid-svg-icons';
import { getPublishedPresentation, useDesigner } from '../../context/DesignerContext';
import type { StageablePresentation } from '../../types/staging';
import { useTrustCenterCopy } from '../../hooks/useTrustCenterCopy';
import {
  LAYOUT_SECTION_IDS,
  LAYOUT_SECTION_LABELS,
  type LayoutSectionId,
} from '../../constants/layoutSectionOrder';
import { formatTrustCenterName, MAX_DESIGNER_DRAFTS } from '../../constants/designerDraftAuthor';
import {
  LANGUAGE_MENU,
  previewLocaleLabel,
  PRIMARY_TRUST_CENTER_LOCALE,
  type PreviewLocale,
} from '../../constants/previewLocale';
import { uiAssets } from '../../constants/uiAssets';
import { icons } from '../../constants/icons';
import { ChevronDown, ChevronUp, ExternalLink, ImageIcon, Info, MoreHorizontal, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { normalizeTrustCenterImagery, type SavedTrustCenterImagery } from '../../utils/trustCenterImageryMerge';
import CompanyProfileModal from '../TrustCenter/CompanyProfileModal';
import QuickLinksSettingsModal from '../TrustCenter/QuickLinksSettingsModal';
import TrustCenterImageryModal from '../TrustCenter/TrustCenterImageryModal';
import BadgesSettingsModal from '../TrustCenter/BadgesSettingsModal';
import QuickSummarySettingsModal from '../TrustCenter/QuickSummarySettingsModal';
import FeaturedDocumentsSettingsModal from '../TrustCenter/FeaturedDocumentsSettingsModal';
import TrustedBySettingsModal from '../TrustCenter/TrustedBySettingsModal';
import PhilosophySettingsModal from '../TrustCenter/PhilosophySettingsModal';
import ComingSoonSettingsModal from '../TrustCenter/ComingSoonSettingsModal';
import AddSubprocessorModal from '../TrustCenter/AddSubprocessorModal';
import ManageSubprocessorsModal from '../TrustCenter/ManageSubprocessorsModal';
import ManageAnnouncementsModal from '../TrustCenter/ManageAnnouncementsModal';
import ManageVideoResourcesModal from '../TrustCenter/ManageVideoResourcesModal';
import AddProductModal from '../TrustCenter/AddProductModal';
import NewVideoResourceModal from '../TrustCenter/NewVideoResourceModal';
import DocumentsSearchModal from '../TrustCenter/DocumentsSearchModal';
import NewAnnouncementModal from '../TrustCenter/NewAnnouncementModal';
import { ReviewingProductFilterProvider } from '../../contexts/ReviewingProductFilterContext';
import TrustCenterAgentConfigurationSection from './TrustCenterAgentConfigurationSection';

/**
 * Draftable Content accordion (Imagery / Branding shortcuts + link to Published live edits).
 * Set to `true` to show it again. Kept off temporarily (see project memory).
 */
const SHOW_DRAFTABLE_CONTENT_ACCORDION = false;

type RightPanelProps = {
  workspaceTab: 'draft' | 'published';
  onWorkspaceTabChange: (tab: 'draft' | 'published') => void;
};

export default function RightPanel({ workspaceTab, onWorkspaceTabChange }: RightPanelProps) {
  const {
    state,
    setPublicView,
    setAccentColor,
    setPrimaryColor,
    setFontFamily,
    toggleSection,
    reorderSections,
    setPreviewMode,
    createDraft,
    registerOpenDraftWorkspaceHandler,
  } = useDesigner();

  useEffect(() => {
    registerOpenDraftWorkspaceHandler(() => {
      onWorkspaceTabChange('draft');
      if (state.drafts.length === 0) {
        createDraft();
      } else {
        setPreviewMode('draft');
      }
    });
    return () => registerOpenDraftWorkspaceHandler(null);
  }, [state.drafts.length, createDraft, setPreviewMode, registerOpenDraftWorkspaceHandler]);

  useEffect(() => {
    if (state.drafts.length === 0) {
      onWorkspaceTabChange('published');
    }
  }, [state.drafts.length]);

  const prevPublishedRef = useRef(state.publishedSnapshot);
  useEffect(() => {
    if (state.publishedSnapshot !== prevPublishedRef.current) {
      onWorkspaceTabChange('published');
      prevPublishedRef.current = state.publishedSnapshot;
    }
  }, [state.publishedSnapshot]);

  const switchWorkspaceTab = (tab: 'draft' | 'published') => {
    onWorkspaceTabChange(tab);
    if (tab === 'published') {
      setPreviewMode('published');
    } else {
      setPreviewMode('draft');
    }
  };

  return (
    <div className="flex h-full min-h-0 w-[360px] shrink-0 flex-col self-stretch border-l border-primary-400 bg-white">
      {workspaceTab === 'draft' ? (
        <>
          <div className="z-10 shrink-0 border-b border-primary-400 bg-white">
            <div className="px-5 pt-4 pb-0">
              <DesignerWorkspaceTabList value={workspaceTab} onChange={switchWorkspaceTab} />
            </div>
            <DraftStagingSection />
          </div>
          <div
            id="draft-editor-settings"
            className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
          >
            <div
              className={
                state.drafts.length === 0
                  ? 'pointer-events-none select-none opacity-40'
                  : undefined
              }
              aria-disabled={state.drafts.length === 0 ? true : undefined}
            >
              <CustomizeLayoutSection
                sectionOrder={state.sectionOrder}
                sectionVisibility={state.sectionVisibility}
                onToggle={toggleSection}
                reorderSections={reorderSections}
              />
              <PublicViewSection publicView={state.publicView} onChange={setPublicView} />
              {SHOW_DRAFTABLE_CONTENT_ACCORDION ? (
                <DraftableContentSection onSwitchToPublished={() => switchWorkspaceTab('published')} />
              ) : null}
              <BrandSettingsSection
                accentColor={state.accentColor}
                primaryColor={state.primaryColor}
                fontFamily={state.fontFamily}
                onAccentChange={setAccentColor}
                onPrimaryChange={setPrimaryColor}
                onFontChange={setFontFamily}
              />
              <TrustCenterAgentConfigurationSection />
              <ImagerySection />
              <LocalizationSection />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="z-10 shrink-0 border-b border-primary-400">
            <div className="bg-white px-5 pt-4 pb-0">
              <DesignerWorkspaceTabList value={workspaceTab} onChange={switchWorkspaceTab} />
            </div>
            <div className="bg-primary-100 px-5 py-3">
              <h4 className="mb-1 text-sm font-medium text-primary-800">Active Trust Centers</h4>
              <p className="text-xs leading-relaxed text-primary-700">
                View currently active Trust Centers. Toggle the trust center on/off to move from Live link back to a preview link.
              </p>
            </div>
            <div className="bg-primary-100">
              <PublishedOverviewSection />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
            <PublishedContentSection />
          </div>
        </>
      )}
    </div>
  );
}

/** Draft / Published underline tabs for the right panel workspace switcher. */
function DesignerWorkspaceTabList({
  value,
  onChange,
}: {
  value: 'draft' | 'published';
  onChange: (tab: 'draft' | 'published') => void;
}) {
  return (
    <div
      className="flex w-full border-b border-primary-400"
      role="tablist"
      aria-label="Designer workspace"
    >
      <button
        type="button"
        role="tab"
        aria-selected={value === 'draft'}
        onClick={() => onChange('draft')}
        className={`relative flex-1 pb-2 pt-1 text-center text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-800/25 ${
          value === 'draft'
            ? 'text-primary-800'
            : 'text-primary-500 hover:text-primary-700'
        }`}
      >
        Draft
        {value === 'draft' ? (
          <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-primary-800" aria-hidden />
        ) : null}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === 'published'}
        onClick={() => onChange('published')}
        className={`relative flex-1 pb-2 pt-1 text-center text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-800/25 ${
          value === 'published'
            ? 'text-primary-800'
            : 'text-primary-500 hover:text-primary-700'
        }`}
      >
        Published
        {value === 'published' ? (
          <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-primary-800" aria-hidden />
        ) : null}
      </button>
    </div>
  );
}

function DraftStagingSection() {
  const { state, setPreviewMode, selectDraft, createDraft, renameDraft, deleteDraft } = useDesigner();
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const atDraftLimit = state.drafts.length >= MAX_DESIGNER_DRAFTS;

  if (state.drafts.length === 0) {
    return (
      <div className="space-y-3 border-b border-primary-400 bg-primary-100 px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-primary-800">Create Draft</p>
            <span className="group/create-draft relative shrink-0">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-[3px] border border-primary-400 bg-white p-1.5 text-primary-700 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.05)] transition-colors hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800/20 active:bg-primary-200/80"
                aria-label="Create new draft"
                onClick={() => createDraft()}
              >
                <FontAwesomeIcon icon={faPlus} className="text-xs" aria-hidden />
              </button>
              <span role="tooltip" className="pointer-events-none absolute right-0 top-full z-50 mt-1 hidden w-max max-w-[160px] group-hover/create-draft:block">
                <span className="block rounded-[3px] bg-primary-900 px-2.5 py-1.5 text-xs font-medium leading-snug text-white">Create New Draft</span>
                <span className="absolute -top-[3px] right-2 h-0 w-0 border-x-[4px] border-b-[4px] border-x-transparent border-b-primary-900" aria-hidden />
              </span>
            </span>
          </div>
          <p className="text-xs leading-relaxed text-primary-700">
            Create a draft to branch from the published Trust Center, then publish when visitors should see your
            updates.
          </p>
        {state.previewLocale !== 'en' ? (
          <p className="text-[11px] leading-snug text-primary-600">
            You are previewing Trust Center copy in{' '}
            <span className="font-medium text-primary-800">{previewLocaleLabel(state.previewLocale)}</span>. Staged
            chrome applies the same across locales here.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-3 border-b border-primary-400 bg-primary-100 px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-primary-800">Create Draft</p>
            <span className="group/create-draft relative shrink-0">
              <button
                type="button"
                disabled={atDraftLimit}
                title={atDraftLimit ? 'Only one draft at a time' : undefined}
                className="inline-flex items-center justify-center rounded-[3px] border border-primary-400 bg-white p-1.5 text-primary-700 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.05)] transition-colors hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800/20 active:bg-primary-200/80 disabled:pointer-events-none disabled:opacity-50"
                aria-label={atDraftLimit ? 'Maximum number of drafts reached' : 'Create new draft'}
                onClick={() => createDraft()}
              >
                <FontAwesomeIcon icon={faPlus} className="text-xs" aria-hidden />
              </button>
              <span role="tooltip" className="pointer-events-none absolute right-0 top-full z-50 mt-1 hidden w-max max-w-[160px] group-hover/create-draft:block">
                <span className="block rounded-[3px] bg-primary-900 px-2.5 py-1.5 text-xs font-medium leading-snug text-white">
                  {atDraftLimit ? 'Only one draft at a time' : 'Create New Draft'}
                </span>
                <span className="absolute -top-[3px] right-2 h-0 w-0 border-x-[4px] border-b-[4px] border-x-transparent border-b-primary-900" aria-hidden />
              </span>
            </span>
          </div>
          <p className="text-[11px] leading-snug text-primary-700">
            Change content like layout, section visibility, brand colors, and fonts. Changes will auto-save.
            Maximum 1 draft.
          </p>

          <div>
            <p className="mb-1.5 text-xs font-medium text-primary-800">Drafts</p>
            <ul className="space-y-2" role="list">
              {state.drafts.map((d) => {
                const isRowActive = d.id === state.activeDraftId;
                const label = d.name;
                const onlyDraft = state.drafts.length === 1;
                const isEditing = editingDraftId === d.id;
                return (
                  <li key={d.id}>
                    <div
                      className={
                        isRowActive
                          ? 'rounded-md border border-brand-400 bg-white shadow-[0px_1px_3px_0px_rgba(0,0,0,0.06)]'
                          : 'rounded-md border border-primary-400 bg-white'
                      }
                    >
                      <div className="flex items-center gap-2 p-2.5">
                        {isEditing ? (
                          <input
                            type="text"
                            autoFocus
                            className="min-w-0 flex-1 rounded border border-primary-400 bg-white px-1.5 py-0.5 text-xs font-medium text-primary-800 outline-none focus:border-link-400 focus:ring-1 focus:ring-link-400"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onBlur={() => {
                              if (editingName.trim()) renameDraft(d.id, editingName);
                              setEditingDraftId(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                if (editingName.trim()) renameDraft(d.id, editingName);
                                setEditingDraftId(null);
                              }
                              if (e.key === 'Escape') {
                                setEditingDraftId(null);
                              }
                            }}
                          />
                        ) : (
                          <button
                            type="button"
                            className="min-w-0 flex-1 cursor-text text-left text-xs font-medium leading-snug text-primary-800 underline-offset-2 transition-colors hover:text-primary-900 hover:underline"
                            title="Click to rename"
                            aria-label={`Rename ${label}`}
                            onClick={() => {
                              selectDraft(d.id);
                              setEditingDraftId(d.id);
                              setEditingName(d.name);
                            }}
                          >
                            {label}
                          </button>
                        )}
                        <div className="flex shrink-0 items-center gap-0.5">
                          <span className="group/preview relative">
                            <a
                              href={`${import.meta.env.BASE_URL}trust-center`}
                              target="_blank"
                              rel="noreferrer"
                              className="block rounded p-1.5 text-primary-600 transition-colors hover:bg-primary-100 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800/25"
                              aria-label={`Open ${label} preview in new tab`}
                              onClick={() => {
                                selectDraft(d.id);
                                setPreviewMode('draft');
                              }}
                            >
                              <ExternalLink size={16} strokeWidth={2} aria-hidden />
                            </a>
                            <span
                              role="tooltip"
                              className="pointer-events-none absolute right-0 top-full z-50 mt-1 hidden w-max max-w-[180px] group-hover/preview:block"
                            >
                              <span className="block rounded-[3px] bg-primary-900 px-2.5 py-1.5 text-xs font-medium leading-snug text-white">
                                Open preview in new tab
                              </span>
                              <span
                                className="absolute -top-[3px] right-2 h-0 w-0 border-x-[4px] border-b-[4px] border-x-transparent border-b-primary-900"
                                aria-hidden
                              />
                            </span>
                          </span>
                          <button
                            type="button"
                            className="rounded p-1.5 text-primary-600 transition-colors hover:bg-primary-100 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800/25"
                            title="Delete draft"
                            aria-label={`Delete ${label}`}
                            onClick={() => {
                              if (
                                onlyDraft &&
                                !window.confirm('Remove this draft and return to published-only view?')
                              ) {
                                return;
                              }
                              if (
                                !onlyDraft &&
                                !window.confirm('Delete this draft? Unpublished changes on this branch will be lost.')
                              ) {
                                return;
                              }
                              deleteDraft(d.id);
                            }}
                          >
                            <Trash2 size={16} strokeWidth={2} aria-hidden />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
      </div>
  );
}

/** Compact visitor-live switch for the single Published-tab Trust Center row (updates published snapshot only). */
function PublishedVisitorLocaleSwitch({
  live,
  'aria-label': ariaLabel,
  onLiveChange,
}: {
  live: boolean;
  'aria-label': string;
  onLiveChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={live}
      aria-label={ariaLabel}
      onClick={() => onLiveChange(!live)}
      className={`relative inline-flex h-3.5 w-[26px] shrink-0 items-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-800/25 ${
        live ? 'bg-brand-400' : 'bg-primary-300'
      }`}
    >
      <span
        className={`pointer-events-none absolute top-1/2 h-[11px] w-[11px] -translate-y-1/2 rounded-full bg-white shadow-sm ${
          live ? 'right-[1px]' : 'left-[1px]'
        }`}
      />
    </button>
  );
}

function formatLanguageList(labels: string[]): string {
  if (labels.length === 0) return '—';
  if (labels.length <= 2) return labels.join(', ');
  return `${labels.length} languages`;
}

function PublishedSnapshot({
  pub,
  liveLocaleLabels,
  changelogNote,
  isVisitorLive,
}: {
  pub: StageablePresentation;
  liveLocaleLabels: string[];
  changelogNote?: string;
  isVisitorLive: boolean;
}) {
  return (
    <div className="space-y-2.5 px-3 py-2.5">
      <dl className="space-y-2.5 text-xs">
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-primary-600">
            {isVisitorLive ? 'Share Link' : 'Preview link'}
          </dt>
          <dd className="min-w-0 text-right">
            <a
              href={isVisitorLive ? 'https://trust.mediacore.com' : 'https://pr-3348.preview.chq'}
              target="_blank"
              rel="noreferrer"
              className="text-link-400 hover:underline break-all"
            >
              {isVisitorLive ? 'trust.mediacore.com' : 'pr-3348.preview.chq'}
            </a>
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-primary-600">Public view</dt>
          <dd className="text-right font-medium text-primary-800">
            {pub.publicView === 'modern' ? 'Modern landing' : 'Simple form'}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-primary-600">Language</dt>
          <dd
            className="text-right font-medium text-primary-800"
            title={liveLocaleLabels.join(', ')}
          >
            {formatLanguageList(liveLocaleLabels)}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-primary-600">Go Live</dt>
          <dd className="text-right font-medium text-primary-800">{pub.isLive ? 'On' : 'Off'}</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-primary-600">Accent</dt>
          <dd className="flex items-center gap-2">
            <span
              className="h-5 w-5 shrink-0 rounded border border-primary-400 shadow-sm"
              style={{ backgroundColor: pub.accentColor }}
              title={pub.accentColor}
            />
            <span className="font-mono text-[10px] text-primary-700">{pub.accentColor}</span>
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-primary-600">Primary</dt>
          <dd className="flex items-center gap-2">
            <span
              className="h-5 w-5 shrink-0 rounded border border-primary-400 shadow-sm"
              style={{ backgroundColor: pub.primaryColor }}
              title={pub.primaryColor}
            />
            <span className="font-mono text-[10px] text-primary-700">{pub.primaryColor}</span>
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-primary-600">Font</dt>
          <dd className="text-right font-medium text-primary-800">{pub.fontFamily || '—'}</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-primary-600">NDA</dt>
          <dd className="text-right">
            <a
              href="#"
              className="text-link-400 hover:underline"
              onClick={(e) => e.preventDefault()}
            >
              Manage NDAs
            </a>
          </dd>
        </div>
      </dl>
      {changelogNote ? (
        <div className="border-t border-primary-200 pt-2">
          <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-600">Changelog</p>
          <p className="text-xs leading-relaxed text-primary-700">{changelogNote}</p>
        </div>
      ) : null}
    </div>
  );
}

function PublishedOverviewSection() {
  const { state, setPreviewLocale, setPreviewMode, setPublishedTrustCenterVisitorLive, setPublishedChangelogNote } =
    useDesigner();
  const pub = getPublishedPresentation(state);
  /** Locales that belong to this Trust Center (draft checkboxes + publish history), not separate published centers. */
  const includedLocales = LANGUAGE_MENU.filter(
    (item) => pub.localeLive[item.locale] || pub.localeEverPublished[item.locale],
  );
  const hasTrustCenter = includedLocales.length > 0;
  const isVisitorLive = LANGUAGE_MENU.some((item) => pub.localeLive[item.locale]);
  const [detailOpen, setDetailOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [changelogModalOpen, setChangelogModalOpen] = useState(false);
  const [changelogDraft, setChangelogDraft] = useState('');
  const defaultTcName = formatTrustCenterName();

  const trustCenterTitle =
    state.publishedTrustCenterNames[PRIMARY_TRUST_CENTER_LOCALE] ||
    LANGUAGE_MENU.map((item) => state.publishedTrustCenterNames[item.locale]).find(Boolean) ||
    defaultTcName;

  const includedLanguageLabels = includedLocales.map((l) => l.label);
  const previewingRow = includedLocales.some((item) => item.locale === state.previewLocale);

  const focusPreviewLocale = () => {
    const firstVisitorLive = includedLocales.find((item) => pub.localeLive[item.locale]);
    const loc = firstVisitorLive?.locale ?? includedLocales[0]?.locale ?? PRIMARY_TRUST_CENTER_LOCALE;
    setPreviewLocale(loc);
    setPreviewMode('published');
  };

  return (
    <div className="px-5 py-4">
      {!hasTrustCenter ? (
        <p className="rounded-lg border border-dashed border-primary-400 bg-primary-100/60 px-3 py-2.5 text-xs text-primary-700">
          No trust centers yet. On the Draft tab, turn languages live and publish.
        </p>
      ) : (
        <ul className="space-y-3" role="list">
          <li>
            <div
              className={`rounded-lg border border-primary-200 bg-white transition-shadow hover:shadow-md ${
                previewingRow ? 'ring-1 ring-brand-400/40' : ''
              }`}
            >
              <div className="flex min-h-[36px] items-stretch border-b border-primary-100">
                <div className="flex shrink-0 items-center border-r border-primary-100 px-2">
                  <PublishedVisitorLocaleSwitch
                    live={isVisitorLive}
                    aria-label={`${trustCenterTitle}: ${
                      isVisitorLive
                        ? 'Live for visitors (all published languages). Click to turn off.'
                        : 'Not live for visitors. Click to turn on for all published languages.'
                    }`}
                    onLiveChange={(next) => {
                      setPublishedTrustCenterVisitorLive(next);
                      if (next) {
                        focusPreviewLocale();
                      }
                    }}
                  />
                </div>
                <button
                  type="button"
                  aria-expanded={detailOpen}
                  aria-label={`${trustCenterTitle}. Click to ${detailOpen ? 'collapse' : 'expand'} details.`}
                  className="flex min-w-0 flex-1 flex-col items-stretch gap-0.5 px-2.5 py-2 text-left transition-colors hover:bg-primary-50"
                  onClick={() => {
                    setDetailOpen(!detailOpen);
                    if (isVisitorLive) {
                      focusPreviewLocale();
                    }
                  }}
                >
                  <span className="min-w-0 truncate text-xs font-medium text-primary-800">{trustCenterTitle}</span>
                  {includedLanguageLabels.length > 0 ? (
                    <span className="truncate text-[10px] font-normal leading-tight text-primary-600">
                      {includedLanguageLabels.join(' · ')}
                    </span>
                  ) : null}
                </button>
                <div className="relative flex shrink-0 items-center border-l border-primary-100 px-1">
                  <button
                    type="button"
                    aria-label={`More actions for ${trustCenterTitle}`}
                    className="rounded p-1 text-primary-700 transition-colors hover:bg-primary-100 hover:text-primary-900"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(!menuOpen);
                    }}
                  >
                    <MoreHorizontal size={15} strokeWidth={2} aria-hidden />
                  </button>
                  {menuOpen ? (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 top-full z-50 mt-1 w-[180px] overflow-hidden rounded-md border border-primary-400 bg-white py-1 shadow-lg">
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-primary-800 hover:bg-primary-100"
                          onClick={() => {
                            setMenuOpen(false);
                            setChangelogDraft(state.publishedChangelogNote);
                            setChangelogModalOpen(true);
                          }}
                        >
                          Edit changelog
                        </button>
                        <a
                          href={`${import.meta.env.BASE_URL}trust-center`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-primary-800 hover:bg-primary-100"
                          onClick={() => setMenuOpen(false)}
                        >
                          Open preview in new tab
                        </a>
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-primary-800 hover:bg-primary-100"
                          onClick={() => setMenuOpen(false)}
                        >
                          Share link
                        </button>
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
              {detailOpen ? (
                <PublishedSnapshot
                  pub={pub}
                  isVisitorLive={isVisitorLive}
                  liveLocaleLabels={includedLanguageLabels}
                  changelogNote={state.publishedChangelogNote}
                />
              ) : null}
            </div>
          </li>
        </ul>
      )}

      {changelogModalOpen ? (
        <div className="fixed inset-0 z-[200]">
          <div className="absolute inset-0 bg-black/20" onClick={() => setChangelogModalOpen(false)} />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-changelog-title"
              className="pointer-events-auto w-full max-w-md rounded-lg border border-primary-400 bg-white shadow-xl"
            >
              <div className="border-b border-primary-400 px-6 py-4">
                <h2 id="edit-changelog-title" className="text-base font-semibold text-primary-800">
                  Published changelog
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-primary-700">
                  Document the most recent changes in this published version. This note is visible on the Published tab.
                </p>
              </div>
              <div className="px-6 py-4">
                {state.publishedChangelogNote ? (
                  <div className="mb-4 rounded border border-primary-200 bg-primary-100/60 px-3 py-2.5">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-primary-600">Current note</p>
                    <p className="text-xs leading-relaxed text-primary-800">{state.publishedChangelogNote}</p>
                  </div>
                ) : null}
                <label htmlFor="edit-changelog-note" className="mb-1.5 block text-xs font-medium text-primary-800">
                  {state.publishedChangelogNote ? 'Update note' : 'Add a note'}
                </label>
                <textarea
                  id="edit-changelog-note"
                  className="w-full rounded border border-primary-400 px-3 py-2 text-xs text-primary-800 placeholder-primary-500 focus:border-link-400 focus:outline-none focus:ring-1 focus:ring-link-400"
                  rows={3}
                  placeholder="Describe what changed and why..."
                  value={changelogDraft}
                  onChange={(e) => setChangelogDraft(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-primary-400 bg-primary-100/40 px-6 py-4">
                <button
                  type="button"
                  className="rounded border border-primary-400 px-3 py-1.5 text-sm font-medium text-primary-800 hover:bg-primary-100"
                  onClick={() => setChangelogModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="rounded bg-brand-400 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
                  onClick={() => {
                    setPublishedChangelogNote(changelogDraft);
                    setChangelogModalOpen(false);
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const DRAFTABLE_CONTENT_ITEMS: { id: string; label: string; editId: string }[] = [
  { id: 'imagery', label: 'Imagery', editId: 'banner' },
  { id: 'branding', label: 'Branding', editId: 'branding' },
];

function DraftableContentSection({ onSwitchToPublished }: { onSwitchToPublished: () => void }) {
  const [expanded, setExpanded] = useState(true);
  const [editingContent, setEditingContent] = useState<string | null>(null);

  return (
    <>
      <div className="border-b border-primary-400 bg-white">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex h-10 w-full items-center px-5 text-left"
        >
          <span className="min-w-0 flex-1 text-sm font-medium leading-[1.35] text-primary-700">Draftable Content</span>
          <span className="shrink-0 text-primary-500">
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>
        {expanded ? (
          <div className="px-5 pb-5 pt-2">
            <p className="mb-2 text-xs leading-relaxed text-primary-700">
              Edit or hover over sections to make drafted changes. Edit live content at{' '}
              <button
                type="button"
                className="text-link-400 hover:underline"
                onClick={onSwitchToPublished}
              >
                Published&gt;Edit Live Content
              </button>
              .
            </p>
            <div>
              {DRAFTABLE_CONTENT_ITEMS.map((item) => (
                <div key={item.id} className="flex h-8 items-center gap-3 px-2">
                  <span className="min-w-0 flex-1 text-xs font-medium leading-[1.35] text-primary-700">{item.label}</span>
                  <button
                    type="button"
                    className="shrink-0 text-xs font-medium leading-[1.35] text-link-400 hover:underline"
                    onClick={() => setEditingContent(item.editId)}
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {editingContent === 'banner' ? (
        <TrustCenterImageryModal onClose={() => setEditingContent(null)} />
      ) : editingContent ? (
        <ContentPlaceholderModal
          title={DRAFTABLE_CONTENT_ITEMS.find((i) => i.editId === editingContent)?.label ?? editingContent}
          onClose={() => setEditingContent(null)}
        />
      ) : null}
    </>
  );
}

function ContentPlaceholderModal({ title, onClose }: { title: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[200]">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          className="pointer-events-auto w-full max-w-md rounded-lg border border-primary-400 bg-white p-6 shadow-xl"
        >
          <h2 className="text-base font-medium text-primary-800">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-primary-600">
            Editor content will go here. Replace this modal when your designs are ready.
          </p>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-primary-400 bg-white px-4 py-2 text-sm font-medium text-primary-800 hover:bg-primary-100"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

type LiveContentItem = {
  id: string;
  label: string;
  editId: string;
  visibilityId?: string;
  /** When set, consecutive items sharing this key collapse into one expandable group row. */
  groupKey?: string;
  /** Heading shown on the group row (only the first item in the group needs to set it). */
  groupLabel?: string;
};

/**
 * Map editId → CSS selector for the section to scroll into view when a user
 * clicks a row's pencil / kebab action in the "Edit Live Content" list.
 * Always the section root so sticky-nav `scroll-mt-20` applies cleanly.
 */
const SCROLL_TARGETS: Record<string, string> = {
  profile: '#section-company-identity',
  'quick-links': '#section-company-identity',
  badges: '#section-badges',
  'quick-summary': '#section-quick-summary',
  philosophy: '#section-philosophy',
  'coming-soon': '#section-philosophy',
  'featured-documents': '#section-featured-documents',
  documents: '#section-find-answer',
  'knowledge-base': '#section-find-answer',
  'announcements-add': '#section-announcements',
  'announcements-update': '#section-announcements',
  'subprocessors-add': '#section-subprocessors',
  'subprocessors-update': '#section-subprocessors',
  'trusted-by': '#section-trusted-by',
  'what-we-offer-add': '#section-what-we-offer',
  'what-we-offer-update': '#section-what-we-offer',
  'video-resources-add': '#section-video-resources',
  'video-resources-update': '#section-video-resources',
};

/**
 * When the section-level scroll target is too broad (e.g. clicking "Quick Links"
 * should glow just the Quick Links card inside `section-company-identity`, not
 * the whole row), override the highlight selector here. TrustCenterEditableRegion
 * exposes `data-editable-region` for this purpose.
 */
const HIGHLIGHT_OVERRIDES: Record<string, string> = {
  profile: '[data-editable-region="profile"]',
  'quick-links': '[data-editable-region="quick-links"]',
  philosophy: '[data-editable-region="philosophy"]',
  'coming-soon': '[data-editable-region="coming-soon"]',
};

/** After smooth-scroll settles, dwell this long before opening the modal — tuned to feel snappy without losing the highlight beat. */
const HIGHLIGHT_DWELL_MS = 80;
/** Hard cap on "wait for scroll to finish" — if we never detect a quiet period we proceed anyway. */
const SCROLL_WAIT_MAX_MS = 1400;
/** Debounce window used to decide scrolling has stopped (no scroll event for this long → settled). */
const SCROLL_SETTLE_MS = 80;
/** How soon to give up waiting when no scroll events fire at all (target already in view). */
const SCROLL_NO_EVENT_MS = 120;
/** Fade-out duration for the highlight (matches .is-editing-target--leaving keyframe). */
const HIGHLIGHT_FADE_OUT_MS = 200;
/** When NOT opening a modal (kebab "Edit on Page"), keep the highlight visible this long so the user registers the section. */
const HIGHLIGHT_KEEP_MS = 500;

/**
 * Walk up the DOM to find the nearest scrollable ancestor of `el`. Falls back
 * to `window` when nothing vertical scrolls between `el` and the document root.
 */
function findScrollContainer(el: Element): Element | Window {
  let parent: HTMLElement | null = el.parentElement;
  while (parent) {
    const style = window.getComputedStyle(parent);
    if (
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      parent.scrollHeight > parent.clientHeight
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return window;
}

/**
 * Resolve once the smooth scroll triggered on `el`'s scroll container has settled,
 * using a debounced `scroll` listener. If no scroll event fires within
 * SCROLL_NO_EVENT_MS, assume the target was already in view and resolve. Always
 * bounded by SCROLL_WAIT_MAX_MS so the modal never stalls.
 */
function waitForScrollEnd(el: Element): Promise<void> {
  return new Promise<void>((resolve) => {
    const scroller = findScrollContainer(el) as (Element & EventTarget) | (Window & EventTarget);
    let settled = false;
    let settleTimer: number | null = null;

    const finish = () => {
      if (settled) return;
      settled = true;
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      window.clearTimeout(hardCap);
      scroller.removeEventListener('scroll', onScroll as EventListener);
      resolve();
    };
    const onScroll = () => {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(finish, SCROLL_SETTLE_MS);
    };

    scroller.addEventListener('scroll', onScroll as EventListener, { passive: true });
    // If no scroll events fire shortly after scrollIntoView, the element was
    // already in view — no need to wait longer.
    settleTimer = window.setTimeout(finish, SCROLL_NO_EVENT_MS);
    // Safety cap so long / janky scrolls can't block the modal forever.
    const hardCap = window.setTimeout(finish, SCROLL_WAIT_MAX_MS);
  });
}

const LIVE_CONTENT_ITEMS: LiveContentItem[] = [
  { id: 'profile', label: 'Company Profile', editId: 'profile', visibilityId: 'company-profile' },
  { id: 'quick-links', label: 'Quick Links', editId: 'quick-links' },
  { id: 'badges', label: 'Certifications', editId: 'badges', visibilityId: 'badges' },
  { id: 'quick-summary', label: 'Quick Summary', editId: 'quick-summary', visibilityId: 'quick-summary' },
  { id: 'philosophy', label: 'Our Philosophy', editId: 'philosophy', visibilityId: 'philosophy' },
  { id: 'coming-soon', label: 'Coming Soon', editId: 'coming-soon', visibilityId: 'philosophy' },
  { id: 'featured-documents', label: 'Featured Documents', editId: 'featured-documents', visibilityId: 'featured-documents' },
  { id: 'documents', label: 'Documents', editId: 'documents', visibilityId: 'find-answer' },
  { id: 'knowledge-base', label: 'Knowledge Base FAQs', editId: 'knowledge-base', visibilityId: 'find-answer' },
  { id: 'announcements-add', label: 'Add Announcement', editId: 'announcements-add', visibilityId: 'announcements', groupKey: 'announcements', groupLabel: 'Announcements' },
  { id: 'announcements-update', label: 'Edit Announcement', editId: 'announcements-update', visibilityId: 'announcements', groupKey: 'announcements' },
  { id: 'subprocessors-add', label: 'Add Subprocessor', editId: 'subprocessors-add', visibilityId: 'subprocessors', groupKey: 'subprocessors', groupLabel: 'Subprocessors' },
  { id: 'subprocessors-update', label: 'Update Subprocessors', editId: 'subprocessors-update', visibilityId: 'subprocessors', groupKey: 'subprocessors' },
  { id: 'trusted-by', label: 'Trusted By', editId: 'trusted-by', visibilityId: 'trusted-by' },
  { id: 'what-we-offer-add', label: 'Add New Product Offering', editId: 'what-we-offer-add', visibilityId: 'what-we-offer', groupKey: 'what-we-offer', groupLabel: 'What we Offer' },
  { id: 'what-we-offer-update', label: 'Update Products', editId: 'what-we-offer-update', visibilityId: 'what-we-offer', groupKey: 'what-we-offer' },
  { id: 'video-resources-add', label: 'Add New Video Resource', editId: 'video-resources-add', visibilityId: 'video-resources', groupKey: 'video-resources', groupLabel: 'Video Resources' },
  { id: 'video-resources-update', label: 'Update Video Resource', editId: 'video-resources-update', visibilityId: 'video-resources', groupKey: 'video-resources' },
];

type LiveContentRow =
  | { kind: 'single'; item: LiveContentItem }
  | {
      kind: 'dual';
      groupKey: string;
      groupLabel: string;
      addItem: LiveContentItem;
      primaryItem: LiveContentItem;
    };

function PublishedContentSection() {
  const { state } = useDesigner();
  const sectionOrder = state.sectionOrder;
  const sectionVisibility = state.sectionVisibility;
  const [expanded, setExpanded] = useState(true);
  const [editingContent, setEditingContent] = useState<string | null>(null);
  // Exploration: Video Resources renders as a kebab menu with two items. This
  // holds which row's popover is open (keyed by groupKey); `null` means closed.
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  /**
   * Scroll the center preview to the target section and tint the exact
   * region being edited (same color as the hover overlay). Wait for the
   * smooth scroll to actually finish, then dwell briefly so the user can
   * register the highlighted section.
   *
   * - `openModal: true` (default) — after the dwell, open the edit modal
   *   on top. Used by every pencil row and by the kebab "Add X" item.
   * - `openModal: false` — skip the modal; just bring the user to the
   *   highlighted section so they can edit inline on the page. Used by the
   *   kebab "Edit X" item (Announcements / Subprocessors / What we Offer /
   *   Video Resources), where the manage list is the page itself.
   *
   * When no target is wired (or the element isn't in the DOM, e.g. a
   * hidden section), fall back to opening the modal immediately — there's
   * nothing to scroll to.
   */
  const focusAndEdit = async (
    editId: string,
    options: { openModal?: boolean } = {},
  ) => {
    const { openModal = true } = options;
    const scrollSel = SCROLL_TARGETS[editId];
    const highlightSel = HIGHLIGHT_OVERRIDES[editId] ?? scrollSel;
    const scrollEl = scrollSel ? document.querySelector(scrollSel) : null;
    const highlightEl = highlightSel ? document.querySelector(highlightSel) : null;

    if (!scrollEl || !highlightEl) {
      if (openModal) setEditingContent(editId);
      return;
    }

    highlightEl.classList.add('is-editing-target');
    scrollEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    await waitForScrollEnd(scrollEl);
    await new Promise<void>((resolve) => window.setTimeout(resolve, HIGHLIGHT_DWELL_MS));

    const cleanupHighlight = () => {
      highlightEl.classList.remove('is-editing-target');
      highlightEl.classList.remove('is-editing-target--leaving');
    };

    if (openModal) {
      // Mount the modal and fade the highlight out simultaneously — the
      // backdrop fade-in (tc-modal-backdrop-enter) covers the dissolve so the
      // user just sees one continuous motion into the dialog.
      setEditingContent(editId);
      highlightEl.classList.add('is-editing-target--leaving');
      window.setTimeout(cleanupHighlight, HIGHLIGHT_FADE_OUT_MS);
    } else {
      // Kebab "Edit on Page" flow: no modal, so let the highlight dwell long
      // enough for the user to see where to click, then fade it out.
      window.setTimeout(() => {
        highlightEl.classList.add('is-editing-target--leaving');
        window.setTimeout(cleanupHighlight, HIGHLIGHT_FADE_OUT_MS);
      }, HIGHLIGHT_KEEP_MS);
    }
  };

  useEffect(() => {
    if (!openMenuKey) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuKey(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuKey(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onEsc);
    };
  }, [openMenuKey]);

  const rows = useMemo<LiveContentRow[]>(() => {
    const layoutIds = new Set<string>(LAYOUT_SECTION_IDS);
    // Hide rows whose backing section has been toggled off via Customize Layout —
    // if the user made it invisible, they shouldn't see an edit row for it.
    const visibleItems = LIVE_CONTENT_ITEMS.filter((item) => {
      if (!item.visibilityId) return true;
      return sectionVisibility[item.visibilityId] !== false;
    });
    const fixed = visibleItems.filter(
      (item) => !item.visibilityId || !layoutIds.has(item.visibilityId),
    );
    const byLayoutId = new Map<string, LiveContentItem[]>();
    visibleItems.forEach((item) => {
      if (item.visibilityId && layoutIds.has(item.visibilityId)) {
        const list = byLayoutId.get(item.visibilityId) ?? [];
        list.push(item);
        byLayoutId.set(item.visibilityId, list);
      }
    });
    const reordered: LiveContentItem[] = [];
    sectionOrder.forEach((id) => {
      const group = byLayoutId.get(id);
      if (group) reordered.push(...group);
    });
    const flat = [...fixed, ...reordered];

    // Collapse consecutive items that share a `groupKey` into one dual-action row.
    const out: LiveContentRow[] = [];
    let i = 0;
    while (i < flat.length) {
      const item = flat[i];
      if (!item.groupKey) {
        out.push({ kind: 'single', item });
        i += 1;
        continue;
      }
      const groupKey = item.groupKey;
      const groupLabel = item.groupLabel ?? groupKey;
      const groupItems: LiveContentItem[] = [];
      while (i < flat.length && flat[i].groupKey === groupKey) {
        groupItems.push(flat[i]);
        i += 1;
      }
      // Each group has exactly one "add" and one "primary" (edit/update).
      const addItem = groupItems.find((g) => g.id.includes('-add')) ?? groupItems[0];
      const primaryItem = groupItems.find((g) => g !== addItem) ?? groupItems[0];
      out.push({ kind: 'dual', groupKey, groupLabel, addItem, primaryItem });
    }
    return out;
  }, [sectionOrder, sectionVisibility]);

  return (
    <>
      <div className="border-b border-primary-400 bg-white">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex h-10 w-full items-center px-5 text-left"
        >
          <span className="min-w-0 flex-1 text-sm font-medium leading-[1.35] text-primary-700">Edit Live Content</span>
          <span className="shrink-0 text-primary-500">
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>
        {expanded ? (
          <div className="px-5 pb-5 pt-2">
            <p className="mb-2 text-xs leading-relaxed text-primary-700">
              Content below will publish live to users on save. Click edit below or hover over the section of the trust center.
            </p>
            <div>
              {rows.map((row) => {
                if (row.kind === 'single') {
                  const editTip = `Edit ${row.item.label}`;
                  return (
                    <div key={row.item.id} className="flex h-8 items-center gap-3 px-2">
                      <span className="min-w-0 flex-1 text-xs font-medium leading-[1.35] text-primary-700">{row.item.label}</span>
                      <button
                        type="button"
                        onClick={() => focusAndEdit(row.item.editId)}
                        aria-label={editTip}
                        title={editTip}
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-primary-600 hover:bg-primary-100 hover:text-primary-800"
                      >
                        <Pencil size={12} strokeWidth={2} aria-hidden />
                      </button>
                    </div>
                  );
                }

                // Dual-action rows render as a kebab menu with two items: "Add X"
                // (opens the Add modal) and "Edit X on Page" (jumps to the section
                // so the user can edit inline via the section's own hover UI).
                const open = openMenuKey === row.groupKey;
                const menuTip = `${row.groupLabel} actions`;
                const editLabel = `Edit ${row.groupLabel} on Page`;
                return (
                  <div key={row.groupKey} className="relative flex h-8 items-center gap-3 px-2">
                    <span className="min-w-0 flex-1 text-xs font-medium leading-[1.35] text-primary-700">
                      {row.groupLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenMenuKey(open ? null : row.groupKey)}
                      aria-label={menuTip}
                      aria-haspopup="menu"
                      aria-expanded={open}
                      title={menuTip}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-primary-600 hover:bg-primary-100 hover:text-primary-800"
                    >
                      <MoreVertical size={14} strokeWidth={2} aria-hidden />
                    </button>
                    {open ? (
                      <div
                        ref={menuRef}
                        role="menu"
                        className="absolute right-2 top-8 z-20 w-52 rounded-md border border-primary-300 bg-white py-1 shadow-lg"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs font-medium text-primary-700 hover:bg-primary-100"
                          onClick={() => {
                            setOpenMenuKey(null);
                            focusAndEdit(row.addItem.editId);
                          }}
                        >
                          <Plus size={12} strokeWidth={2} aria-hidden className="text-primary-600" />
                          {row.addItem.label}
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs font-medium text-primary-700 hover:bg-primary-100"
                          onClick={() => {
                            setOpenMenuKey(null);
                            // Kebab "Edit X" jumps to the section for inline editing —
                            // no modal, unlike the pencil rows.
                            focusAndEdit(row.primaryItem.editId, { openModal: false });
                          }}
                        >
                          <Pencil size={12} strokeWidth={2} aria-hidden className="text-primary-600" />
                          {editLabel}
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {editingContent === 'profile' ? (
        <CompanyProfileModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'quick-links' ? (
        <QuickLinksSettingsModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'badges' ? (
        <BadgesSettingsModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'quick-summary' ? (
        <QuickSummarySettingsModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'featured-documents' ? (
        <FeaturedDocumentsSettingsModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'trusted-by' ? (
        <TrustedBySettingsModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'philosophy' ? (
        <PhilosophySettingsModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'coming-soon' ? (
        <ComingSoonSettingsModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'subprocessors-add' ? (
        <AddSubprocessorModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'subprocessors-update' ? (
        <ManageSubprocessorsModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'what-we-offer-add' ? (
        <AddProductModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'video-resources-add' ? (
        <NewVideoResourceModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'video-resources-update' ? (
        <ManageVideoResourcesModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'documents' ? (
        <ReviewingProductFilterProvider>
          <DocumentsSearchModal
            initialPanelKey="documents"
            onClose={() => setEditingContent(null)}
          />
        </ReviewingProductFilterProvider>
      ) : editingContent === 'knowledge-base' ? (
        <ReviewingProductFilterProvider>
          <DocumentsSearchModal
            initialPanelKey="Overview"
            onClose={() => setEditingContent(null)}
          />
        </ReviewingProductFilterProvider>
      ) : editingContent === 'announcements-add' ? (
        <NewAnnouncementModal onClose={() => setEditingContent(null)} />
      ) : editingContent === 'announcements-update' ? (
        <ManageAnnouncementsModal onClose={() => setEditingContent(null)} />
      ) : editingContent ? (
        <ContentPlaceholderModal
          title={LIVE_CONTENT_ITEMS.find((i) => i.editId === editingContent)?.label ?? editingContent}
          onClose={() => setEditingContent(null)}
        />
      ) : null}
    </>
  );
}

function PublicViewSection({
  publicView,
  onChange,
}: {
  publicView: 'modern' | 'simple';
  onChange: (val: 'modern' | 'simple') => void;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border-b border-primary-400">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-3 flex items-center justify-between"
      >
        <span className="text-sm font-medium text-primary-700">Public View</span>
        {expanded ? (
          <ChevronUp size={14} className="text-primary-500" />
        ) : (
          <ChevronDown size={14} className="text-primary-500" />
        )}
      </button>
      {expanded && (
        <div className="px-5 pb-4">
          <p className="text-xs text-primary-600 mb-3">
            Your trust center link will direct unauthenticated users into the selected experience.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <ViewOption
              label="Modern Landing"
              previewSrc={uiAssets.modernLandingThumb}
              active={publicView === 'modern'}
              onClick={() => onChange('modern')}
            />
            <ViewOption
              label="Simple form"
              previewSrc={uiAssets.simpleFormThumb}
              active={publicView === 'simple'}
              onClick={() => onChange('simple')}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ViewOption({
  label,
  previewSrc,
  active,
  onClick,
}: {
  label: string;
  previewSrc: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-start gap-2 p-0 rounded-md transition-all ${
        active ? '' : 'opacity-70'
      }`}
    >
      <div
        className={`w-full h-[90px] rounded-md border transition-colors overflow-hidden bg-primary-100 ${
          active ? 'border-grey-600' : 'border-primary-400'
        }`}
      >
        <img
          src={previewSrc}
          alt=""
          className="w-full h-full object-cover object-top"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-medium text-primary-800">{label}</span>
        {active && (
          <img src={icons.checkmarkBadge} alt="" className="w-3 h-3" />
        )}
      </div>
    </button>
  );
}

function BrandSettingsSection({
  accentColor,
  primaryColor,
  fontFamily,
  onAccentChange,
  onPrimaryChange,
  onFontChange,
}: {
  accentColor: string;
  primaryColor: string;
  fontFamily: string;
  onAccentChange: (val: string) => void;
  onPrimaryChange: (val: string) => void;
  onFontChange: (val: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border-b border-primary-400">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-5 py-3"
      >
        <span className="text-sm font-medium text-primary-700">Brand Settings</span>
        {expanded ? (
          <ChevronUp size={14} className="text-primary-500" />
        ) : (
          <ChevronDown size={14} className="text-primary-500" />
        )}
      </button>
      {expanded && (
        <div className="space-y-5 px-5 pb-4">
          {/* Accent Color */}
          <div>
            <label className="text-xs font-medium text-primary-800 block mb-1">Accent Color</label>
            <p className="text-xs text-primary-600 mb-2">
              Trust Center: Ask AI Agent button, Documents & FAQs and announcement card top
              accents, topic icons and chip highlights (tints use a low mix of this color).
            </p>
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => onAccentChange(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div
                  className="w-5 h-5 rounded border border-primary-400"
                  style={{ backgroundColor: accentColor }}
                />
              </div>
              <input
                type="text"
                value={accentColor.toUpperCase()}
                onChange={(e) => onAccentChange(e.target.value)}
                className="px-2.5 py-1.5 border border-primary-400 rounded-md text-xs text-primary-800 w-[90px] focus:outline-none focus:border-link-400"
              />
            </div>
          </div>

          {/* Primary Color */}
          <div>
            <label className="text-xs font-medium text-primary-800 block mb-1">Primary Color</label>
            <p className="text-xs text-primary-600 mb-2">
              Trust Center: sticky navigation background and other primary chrome aligned with
              the header.
            </p>
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => onPrimaryChange(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div
                  className="w-5 h-5 rounded border border-primary-400"
                  style={{ backgroundColor: primaryColor }}
                />
              </div>
              <input
                type="text"
                value={primaryColor.toUpperCase()}
                onChange={(e) => onPrimaryChange(e.target.value)}
                className="px-2.5 py-1.5 border border-primary-400 rounded-md text-xs text-primary-800 w-[90px] focus:outline-none focus:border-link-400"
              />
            </div>
          </div>

          <div className="border-t border-primary-400" />

          {/* Fonts */}
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <label className="text-xs font-medium text-primary-800">Customize Fonts</label>
              <Info size={12} className="text-primary-500" />
            </div>
            <p className="text-xs text-primary-600 mb-2">
              Use any{' '}
              <a href="https://fonts.google.com" target="_blank" className="text-link-400 hover:underline">
                Google Font
              </a>{' '}
              by typing the name below and hitting enter or choosing a font from the dropdown.
            </p>
            <input
              type="text"
              placeholder="Choose or type a font name"
              value={fontFamily}
              onChange={(e) => onFontChange(e.target.value)}
              className="w-full px-3 py-2 border border-primary-400 rounded-md text-xs text-primary-800 placeholder-primary-500 focus:outline-none focus:border-link-400"
            />
            <div className="mt-3 bg-primary-300 rounded-md p-3">
              <p className="text-xs font-medium text-primary-800 mb-1">
                Want to bring your own typeface?
              </p>
              <p className="text-[11px] text-primary-700">
                Using fully custom font is included in paid plans. Contact us at{' '}
                <a href="mailto:support@conveyor.com" className="text-link-400 hover:underline">
                  support@conveyor.com
                </a>{' '}
                for details.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function InlineImagerySlot({
  label,
  sizeHint,
  value,
  defaultSrc,
  aspectClass,
  onChange,
}: {
  label: string;
  sizeHint: string;
  value: string | null;
  defaultSrc?: string;
  aspectClass: string;
  onChange: (src: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewSrc = value ?? defaultSrc ?? null;

  const onPick = async (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onChange(dataUrl);
    } catch {
      /* ignore */
    }
  };

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-primary-800">{label}</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          onPick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`relative cursor-pointer overflow-hidden rounded-md border border-dashed border-primary-500 bg-primary-100/40 transition-colors hover:bg-primary-100/80 ${aspectClass} ${
          previewSrc ? 'p-0' : 'flex flex-col items-center justify-center gap-1 px-3 py-4 text-center'
        }`}
      >
        {previewSrc ? (
          <img src={previewSrc} alt="" className="absolute inset-0 block h-full w-full object-cover" />
        ) : (
          <>
            <ImageIcon className="h-5 w-5 text-primary-500" strokeWidth={1.25} aria-hidden />
            <span className="text-[11px] text-primary-600">{sizeHint}</span>
          </>
        )}
      </button>
      {previewSrc ? (
        <p className="mt-1 text-[10px] text-primary-500">{sizeHint} · click to replace</p>
      ) : null}
      {value ? (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="mt-1 text-[10px] font-medium text-link-400 hover:underline"
        >
          Remove
        </button>
      ) : null}
    </div>
  );
}

function ImagerySection() {
  const { state, setSavedTrustCenterImagery } = useDesigner();
  const [expanded, setExpanded] = useState(true);
  const imagery = normalizeTrustCenterImagery(state.savedTrustCenterImagery);

  const update = (patch: Partial<SavedTrustCenterImagery>) => {
    const next = { ...imagery, ...patch };
    const allEmpty = !next.squareLogoSrc && !next.headerImageSrc && !next.thumbnailImageSrc;
    setSavedTrustCenterImagery(allEmpty ? null : next);
  };

  return (
    <div className="border-b border-primary-400">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between px-5 py-3 text-left"
      >
        <span className="text-sm font-medium text-primary-700">Trust Center Imagery</span>
        {expanded ? (
          <ChevronUp size={14} className="text-primary-500" />
        ) : (
          <ChevronDown size={14} className="text-primary-500" />
        )}
      </button>
      {expanded ? (
        <div className="space-y-4 px-5 pb-4">
          <InlineImagerySlot
            label="Square Logo (320x320)"
            sizeHint="320x320 px"
            value={imagery.squareLogoSrc}
            defaultSrc={uiAssets.mediacoreLogo}
            aspectClass="h-[100px] w-[100px]"
            onChange={(src) => update({ squareLogoSrc: src })}
          />
          <InlineImagerySlot
            label="Header Image (1100x200)"
            sizeHint="1100x200 px"
            value={imagery.headerImageSrc}
            defaultSrc={uiAssets.tcBanner}
            aspectClass="aspect-[1100/200] w-full"
            onChange={(src) => update({ headerImageSrc: src })}
          />
          <InlineImagerySlot
            label="Thumbnail (300x150)"
            sizeHint="300x150 px"
            value={imagery.thumbnailImageSrc}
            aspectClass="aspect-[2/1] w-full max-h-[80px]"
            onChange={(src) => update({ thumbnailImageSrc: src })}
          />
        </div>
      ) : null}
    </div>
  );
}

function LocalizationSection() {
  const { state, setPreviewLocale, setPreviewMode, toggleLocaleLive } = useDesigner();
  const [expanded, setExpanded] = useState(true);

  const onPreviewLocale = (locale: PreviewLocale) => {
    setPreviewLocale(locale);
    if (state.drafts.length > 0) {
      setPreviewMode('draft');
    }
  };

  return (
    <div className="border-b border-primary-400">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between px-5 py-3 text-left"
      >
        <span className="text-sm font-medium text-primary-700">Localization</span>
        {expanded ? (
          <ChevronUp size={14} className="text-primary-500" />
        ) : (
          <ChevronDown size={14} className="text-primary-500" />
        )}
      </button>
      {expanded ? (
        <div className="space-y-3 px-5 pb-4">
          <p className="text-[11px] leading-snug text-primary-600">
            Select the language you&apos;d like to preview your trust center in. Check the languages you want to
            publish live for users.
          </p>
          <div>
            <div className="mb-2 flex items-center border-b border-primary-300 pb-2">
              <p className="min-w-0 flex-1 text-[10px] font-semibold uppercase tracking-wide text-primary-600">
                View language
              </p>
              <span className="group/live relative flex shrink-0 items-center gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-primary-600">Enable</span>
                <span className="cursor-help text-primary-500 transition-colors hover:text-primary-700">
                  <Info size={12} aria-hidden />
                </span>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute right-0 top-full z-50 mt-1.5 hidden w-[220px] group-hover/live:block"
                >
                  <span className="block rounded-[3px] bg-primary-900 px-2.5 py-1.5 text-xs font-medium leading-snug text-white">
                    Selecting a language will add a version of your trust center that can be automatically served to
                    visitors with this default language. Optionally, it can be accessed by any visitor via the language
                    switcher.
                  </span>
                  <span
                    className="absolute -top-[3px] right-4 h-0 w-0 border-x-[4px] border-b-[4px] border-x-transparent border-b-primary-900"
                    aria-hidden
                  />
                </span>
              </span>
            </div>
            <ul className="divide-y divide-primary-300">
              {LANGUAGE_MENU.map((item) => (
                <li key={item.locale} className="flex items-center gap-2 py-2.5">
                  <input
                    type="radio"
                    name="designer-localization-preview"
                    id={`loc-preview-${item.locale}`}
                    className="h-3.5 w-3.5 shrink-0 border-primary-400 text-link-400 focus:ring-link-400"
                    checked={state.previewLocale === item.locale}
                    onChange={() => onPreviewLocale(item.locale)}
                  />
                  <label
                    htmlFor={`loc-preview-${item.locale}`}
                    className="min-w-0 flex-1 cursor-pointer text-xs font-medium text-primary-800"
                  >
                    {item.label}
                  </label>
                  <input
                    type="checkbox"
                    id={`loc-live-${item.locale}`}
                    className="h-3.5 w-3.5 shrink-0 rounded border-primary-400 text-brand-400 focus:ring-brand-400"
                    checked={state.localeLive[item.locale]}
                    onChange={() => toggleLocaleLive(item.locale)}
                    aria-label={`Show in trust center: ${item.label}`}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function DropSlotPreview({
  insertBeforeIndex,
  draggingIndex,
  onCommit,
  onClear,
}: {
  insertBeforeIndex: number;
  draggingIndex: number;
  onCommit: (from: number, insertBefore: number) => void;
  onClear: () => void;
}) {
  /** Same flex + padding as a layout row so dashed slot height matches a real row (no extra margin / thick border). */
  return (
    <div
      aria-hidden
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      }}
      onDrop={(e) => {
        e.preventDefault();
        onCommit(draggingIndex, insertBeforeIndex);
        onClear();
      }}
      className="flex shrink-0 items-center gap-2 rounded-md border border-dashed border-primary-500 bg-primary-100/60 px-2 py-2"
    >
      <span className="invisible shrink-0 p-0.5">
        <FontAwesomeIcon icon={faEye} className="right-panel-layout-row-icon" />
      </span>
      <div className="invisible flex min-w-0 flex-1 items-center gap-1.5">
        <span className="truncate text-xs font-medium text-primary-700">.</span>
        <span className="shrink-0 p-0.5">
          <FontAwesomeIcon icon={faLink} className="right-panel-layout-row-icon" />
        </span>
      </div>
      <span className="invisible shrink-0 p-0.5">
        <FontAwesomeIcon icon={faGripLines} className="right-panel-layout-row-icon" />
      </span>
    </div>
  );
}

function FixedSectionTooltip({
  text,
  children,
  position = 'right',
}: {
  text: string;
  children: React.ReactNode;
  position?: 'right' | 'left';
}) {
  const isRight = position === 'right';
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-[9999] whitespace-nowrap rounded-md bg-primary-800 px-2.5 py-1.5 text-[11px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover/tip:opacity-100 ${
          isRight
            ? 'left-full top-1/2 ml-2 -translate-y-1/2'
            : 'right-full top-1/2 mr-2 -translate-y-1/2'
        }`}
      >
        {text}
        <span
          className={`absolute h-0 w-0 ${
            isRight
              ? 'right-full top-1/2 -translate-y-1/2 border-y-[5px] border-r-[5px] border-y-transparent border-r-primary-800'
              : 'left-full top-1/2 -translate-y-1/2 border-y-[5px] border-l-[5px] border-y-transparent border-l-primary-800'
          }`}
          aria-hidden
        />
      </span>
    </span>
  );
}

function FixedHeaderSections() {
  const [quickLinksVisible, setQuickLinksVisible] = useState(true);
  const lockedRows: { label: string; alwaysVisible: boolean }[] = [
    { label: 'Trust Center imagery', alwaysVisible: true },
    { label: 'Company profile', alwaysVisible: true },
    { label: 'Quick links', alwaysVisible: false },
  ];
  return (
    <div className="mb-1">
      {lockedRows.map(({ label, alwaysVisible }) => {
        const isVisible = alwaysVisible || quickLinksVisible;
        return (
          <div
            key={label}
            className="flex items-center gap-2 rounded-md py-2 px-2"
          >
            {alwaysVisible ? (
              <FixedSectionTooltip text="Always visible" position="right">
                <span className="shrink-0 p-0.5 text-primary-400 cursor-not-allowed">
                  <FontAwesomeIcon icon={faEye} className="right-panel-layout-row-icon" />
                </span>
              </FixedSectionTooltip>
            ) : (
              <button
                type="button"
                onClick={() => setQuickLinksVisible(!quickLinksVisible)}
                className="shrink-0 p-0.5 text-primary-700 hover:opacity-80"
                title={isVisible ? `Hide ${label}` : `Show ${label}`}
                aria-label={isVisible ? `Hide ${label}` : `Show ${label}`}
              >
                <FontAwesomeIcon
                  icon={isVisible ? faEye : faEyeSlash}
                  className={`right-panel-layout-row-icon ${isVisible ? 'text-primary-700' : 'text-primary-500 opacity-40'}`}
                />
              </button>
            )}
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <span className="truncate text-xs font-medium text-primary-700">
                {label}
              </span>
              <span className="shrink-0 p-0.5 text-primary-500">
                <FontAwesomeIcon icon={faLink} className="right-panel-layout-row-icon" />
              </span>
            </div>
            <FixedSectionTooltip text="Section cannot be moved" position="left">
              <span className="shrink-0 p-0.5 text-primary-400 cursor-not-allowed">
                <FontAwesomeIcon icon={faGripLines} className="right-panel-layout-row-icon" />
              </span>
            </FixedSectionTooltip>
          </div>
        );
      })}
    </div>
  );
}

function CustomizeLayoutSection({
  sectionOrder,
  sectionVisibility,
  onToggle,
  reorderSections,
}: {
  sectionOrder: string[];
  sectionVisibility: Record<string, boolean>;
  onToggle: (id: string) => void;
  reorderSections: (dragIndex: number, dropIndex: number) => void;
}) {
  const copy = useTrustCenterCopy();
  const [expanded, setExpanded] = useState(true);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  /** Insert before this index in the current list (0 … length). */
  const [dropIndicatorIndex, setDropIndicatorIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const clearDrag = () => {
    setDraggingIndex(null);
    setDropIndicatorIndex(null);
  };

  const updateDropIndicator = (e: React.DragEvent, rowIndex: number) => {
    if (draggingIndex === null) return;
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const mid = rect.top + rect.height / 2;
    let insertBefore = e.clientY < mid ? rowIndex : rowIndex + 1;
    insertBefore = Math.max(0, Math.min(insertBefore, sectionOrder.length));
    if (insertBefore === draggingIndex || insertBefore === draggingIndex + 1) {
      setDropIndicatorIndex(null);
    } else {
      setDropIndicatorIndex(insertBefore);
    }
  };

  const commitReorder = (from: number, insertBefore: number) => {
    const bounded = Math.max(0, Math.min(insertBefore, sectionOrder.length));
    if (bounded === from || bounded === from + 1) return;
    reorderSections(from, bounded);
  };

  return (
    <div className="border-b border-primary-400">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left"
      >
        <span className="text-sm font-medium text-primary-700">Section Layout</span>
        {expanded ? (
          <ChevronUp size={14} className="shrink-0 text-primary-500" />
        ) : (
          <ChevronDown size={14} className="shrink-0 text-primary-500" />
        )}
      </button>
      {expanded && (
        <div className="px-5 pb-4">
          {/* Fixed header/identity sections — not draggable */}
          <FixedHeaderSections />
          <div
            ref={listRef}
            role="list"
            className="space-y-0"
            onDragLeave={(e) => {
              if (draggingIndex === null || !listRef.current) return;
              const related = e.relatedTarget as Node | null;
              if (!related || !listRef.current.contains(related)) {
                setDropIndicatorIndex(null);
              }
            }}
          >
            {sectionOrder.map((id, index) => {
              const label =
                id === 'find-answer'
                  ? copy.documentsFaqsTitle
                  : (LAYOUT_SECTION_LABELS[id as LayoutSectionId] ?? id);
              const visible = sectionVisibility[id] ?? true;
              const isDragging = draggingIndex === index;
              return (
                <Fragment key={id}>
                  {dropIndicatorIndex === index && draggingIndex !== null ? (
                    <DropSlotPreview
                      insertBeforeIndex={index}
                      draggingIndex={draggingIndex}
                      onCommit={commitReorder}
                      onClear={clearDrag}
                    />
                  ) : null}
                  <div
                    role="listitem"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', String(index));
                      setDraggingIndex(index);
                      setDropIndicatorIndex(null);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      updateDropIndicator(e, index);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggingIndex === null) {
                        clearDrag();
                        return;
                      }
                      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      const mid = rect.top + rect.height / 2;
                      let insertBefore = e.clientY < mid ? index : index + 1;
                      insertBefore = Math.max(0, Math.min(insertBefore, sectionOrder.length));
                      commitReorder(draggingIndex, insertBefore);
                      clearDrag();
                    }}
                    onDragEnd={clearDrag}
                    className={`flex items-center gap-2 rounded-md py-2 px-2 select-none transition-shadow ${
                      isDragging
                        ? 'relative z-10 cursor-grabbing bg-white shadow-[0_8px_24px_rgba(0,27,40,0.12)] ring-1 ring-primary-400'
                        : 'cursor-grab hover:bg-primary-100'
                    }`}
                  >
                    <button
                      type="button"
                      draggable={false}
                      onClick={() => onToggle(id)}
                      className="shrink-0 p-0.5 text-primary-700 hover:opacity-80"
                      aria-label={visible ? `Hide ${label}` : `Show ${label}`}
                    >
                      <FontAwesomeIcon
                        icon={visible ? faEye : faEyeSlash}
                        className={`right-panel-layout-row-icon ${visible ? 'text-primary-700' : 'text-primary-500 opacity-40'}`}
                      />
                    </button>
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                      <span className="truncate text-xs font-medium text-primary-700">{label}</span>
                      <button
                        type="button"
                        draggable={false}
                        className="shrink-0 p-0.5 text-primary-500 hover:text-primary-700"
                        aria-label={`Link to ${label}`}
                      >
                        <FontAwesomeIcon icon={faLink} className="right-panel-layout-row-icon" />
                      </button>
                    </div>
                    <span
                      className="shrink-0 p-0.5 text-primary-500 pointer-events-none"
                      aria-hidden
                    >
                      <FontAwesomeIcon icon={faGripLines} className="right-panel-layout-row-icon" />
                    </span>
                  </div>
                </Fragment>
              );
            })}
            {dropIndicatorIndex === sectionOrder.length && draggingIndex !== null ? (
              <DropSlotPreview
                insertBeforeIndex={sectionOrder.length}
                draggingIndex={draggingIndex}
                onCommit={commitReorder}
                onClear={clearDrag}
              />
            ) : null}
          </div>
          <button
            type="button"
            className="mt-4 inline-flex items-center rounded-md border border-primary-400 bg-white px-3 py-2 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-100/80"
          >
            Customize Headers
          </button>
        </div>
      )}
    </div>
  );
}
