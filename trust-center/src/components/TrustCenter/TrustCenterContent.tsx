import { Fragment, useCallback, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGripVertical } from '@fortawesome/free-solid-svg-icons';
import { getDesignerTrustCenterPresentation, getPublishedPresentation, useDesigner } from '../../context/DesignerContext';
import { ProductFilterProvider } from '../../contexts/ProductFilterContext';
import { ReviewingProductFilterProvider } from '../../contexts/ReviewingProductFilterContext';
import { LAYOUT_SECTION_IDS, type LayoutSectionId } from '../../constants/layoutSectionOrder';
import StickyNav from '../Navigation/StickyNav';
import type { SearchItem } from '../../data/searchData';
import HeaderBanner from './HeaderBanner';
import IdentitySection from './IdentitySection';
import CertificationsSection from './CertificationsSection';
import DocumentsFAQsSection from './DocumentsFAQsSection';
import PhilosophySection from './PhilosophySection';
import QuickSummarySection from './QuickSummarySection';
import SubprocessorsSection from './SubprocessorsSection';
import TrustedBySection from './TrustedBySection';
import FeaturedDocumentsSection from './FeaturedDocumentsSection';
import AnnouncementsSection from './AnnouncementsSection';
import WhatWeOfferSection from './WhatWeOfferSection';
import VideoSection from './VideoSection';
import EditSectionPlaceholderModal from './EditSectionPlaceholderModal';
import CompanyProfileModal from './CompanyProfileModal';
import QuickLinksSettingsModal from './QuickLinksSettingsModal';
import TrustCenterImageryModal from './TrustCenterImageryModal';
import BadgesSettingsModal from './BadgesSettingsModal';
import QuickSummarySettingsModal from './QuickSummarySettingsModal';
import FeaturedDocumentsSettingsModal from './FeaturedDocumentsSettingsModal';
import TrustedBySettingsModal from './TrustedBySettingsModal';
import PhilosophySettingsModal from './PhilosophySettingsModal';
import ComingSoonSettingsModal from './ComingSoonSettingsModal';
import type { EditableTrustSectionId } from '../../contexts/TrustCenterSectionEditContext';
import { TrustCenterSectionEditProvider } from '../../contexts/TrustCenterSectionEditContext';

/** Live-edited sections in Published preview: pencil-only hover, no draft tab jump. */
const PUBLISHED_LIVE_EDIT_SECTION_IDS: readonly EditableTrustSectionId[] = ['profile', 'quick-links', 'badges', 'quick-summary', 'featured-documents', 'trusted-by', 'philosophy', 'coming-soon'];

interface TrustCenterContentProps {
  standalone?: boolean;
}

function buildRenderPlan(order: readonly string[]): LayoutSectionId[] {
  return order.filter((id): id is LayoutSectionId =>
    (LAYOUT_SECTION_IDS as readonly string[]).includes(id),
  );
}

export default function TrustCenterContent({ standalone = false }: TrustCenterContentProps) {
  const [editSection, setEditSection] = useState<EditableTrustSectionId | null>(null);
  const { state, openDraftWorkspaceFromPublishedPreview, reorderSections } = useDesigner();
  /** Preview-side DnD (draft mode only). Indices are into the rendered `plan`. */
  const [draggingPlanIndex, setDraggingPlanIndex] = useState<number | null>(null);
  const [dropIndicatorPlanIndex, setDropIndicatorPlanIndex] = useState<number | null>(null);
  const presentation = useMemo(
    () =>
      standalone ? getPublishedPresentation(state) : getDesignerTrustCenterPresentation(state),
    [standalone, state],
  );
  const v = presentation.sectionVisibility;
  /** Public `/trust-center` ignores designer hide toggles so the page always shows full content. */
  const show = (id: string) => standalone || (v[id] ?? true);
  const sectionOrder = presentation.sectionOrder;

  const onSectionClick = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const onDocumentClick = (_item: SearchItem) => {
    /* Prototype: document viewer not wired */
  };

  const onAskAI = (_query: string) => {
    /* Prototype: chat not wired */
  };

  const plan = buildRenderPlan(sectionOrder).filter((id) => show(id));

  /** DnD is only offered in the designer's draft preview; public page and published preview stay static. */
  const canReorder = !standalone && state.previewMode === 'draft';

  const clearDrag = useCallback(() => {
    setDraggingPlanIndex(null);
    setDropIndicatorPlanIndex(null);
  }, []);

  const commitReorder = useCallback(
    (fromPlanIdx: number, insertBeforePlanIdx: number) => {
      if (fromPlanIdx < 0 || fromPlanIdx >= plan.length) return;
      const bounded = Math.max(0, Math.min(insertBeforePlanIdx, plan.length));
      if (bounded === fromPlanIdx || bounded === fromPlanIdx + 1) return;
      const draggedId = plan[fromPlanIdx];
      const fromSectionIdx = sectionOrder.indexOf(draggedId);
      if (fromSectionIdx < 0) return;
      const insertBeforeSectionIdx =
        bounded >= plan.length
          ? sectionOrder.length
          : sectionOrder.indexOf(plan[bounded]);
      if (insertBeforeSectionIdx < 0) return;
      reorderSections(fromSectionIdx, insertBeforeSectionIdx);
    },
    [plan, sectionOrder, reorderSections],
  );

  const brandVars = {
    '--trust-center-header-color': presentation.primaryColor,
    '--trust-center-accent-color': presentation.accentColor,
    '--color-trust-icon': presentation.accentColor,
  } as CSSProperties;

  const onSectionEdit = useCallback(
    (id: EditableTrustSectionId) => {
      if (!standalone && state.previewMode === 'published') {
        if (!PUBLISHED_LIVE_EDIT_SECTION_IDS.includes(id)) {
          openDraftWorkspaceFromPublishedPreview();
        }
        setEditSection(id);
        return;
      }
      setEditSection(id);
    },
    [standalone, state.previewMode, openDraftWorkspaceFromPublishedPreview],
  );

  const sectionEditValue = useMemo(
    () => ({
      enabled: !standalone,
      previewMode: standalone ? ('published' as const) : state.previewMode,
      onSectionEdit,
    }),
    [standalone, state.previewMode, onSectionEdit],
  );

  const renderSection = (id: LayoutSectionId) => {
    switch (id) {
      case 'badges':
        return <CertificationsSection />;
      case 'find-answer':
        return <DocumentsFAQsSection />;
      case 'philosophy':
        return <PhilosophySection />;
      case 'quick-summary':
        return <QuickSummarySection />;
      case 'subprocessors':
        return <SubprocessorsSection />;
      case 'trusted-by':
        return <TrustedBySection />;
      case 'featured-documents':
        return <FeaturedDocumentsSection />;
      case 'announcements':
        return <AnnouncementsSection />;
      case 'what-we-offer':
        return <WhatWeOfferSection />;
      case 'video-resources':
        return <VideoSection />;
      default:
        return null;
    }
  };

  return (
    <ProductFilterProvider>
      <ReviewingProductFilterProvider>
        <div
          className={`min-w-0 bg-primary-200 ${
            standalone ? 'min-h-screen' : 'min-h-0 w-full flex-1 overflow-y-auto'
          }`}
          style={brandVars}
        >
          <TrustCenterSectionEditProvider value={sectionEditValue}>
            <StickyNav
              onSectionClick={onSectionClick}
              onDocumentClick={onDocumentClick}
              onAskAI={onAskAI}
              savedTrustCenterImageryOverride={presentation.savedTrustCenterImagery}
            />
            {/* Grey page shell; Trust Center sits in a centered white card (designer preview matches public page). */}
            <div className="px-4 pb-10 pt-0 sm:px-6 md:px-8">
              <div className="mx-auto max-w-[1360px] overflow-hidden rounded-t-none rounded-b-xl bg-white shadow-sm ring-1 ring-primary-400/50">
                <HeaderBanner savedTrustCenterImageryOverride={presentation.savedTrustCenterImagery} />

                <div id="section-just-for-you" className="scroll-mt-20 h-px w-full shrink-0" aria-hidden />

                {(standalone || show('company-profile')) ? <IdentitySection /> : null}

                {(standalone || show('company-profile')) ? <Divider /> : null}

                {plan.map((id, idx) => (
                  <Fragment key={id}>
                    {canReorder &&
                    dropIndicatorPlanIndex === idx &&
                    draggingPlanIndex !== null &&
                    draggingPlanIndex !== idx &&
                    draggingPlanIndex !== idx - 1 ? (
                      <SectionDropIndicator />
                    ) : null}
                    <SectionDnDWrapper
                      canReorder={canReorder}
                      index={idx}
                      isDragging={draggingPlanIndex === idx}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', String(idx));
                        setDraggingPlanIndex(idx);
                        setDropIndicatorPlanIndex(null);
                      }}
                      onDragOver={(e) => {
                        if (draggingPlanIndex === null) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                        const mid = rect.top + rect.height / 2;
                        let insertBefore = e.clientY < mid ? idx : idx + 1;
                        insertBefore = Math.max(0, Math.min(insertBefore, plan.length));
                        if (insertBefore === draggingPlanIndex || insertBefore === draggingPlanIndex + 1) {
                          setDropIndicatorPlanIndex(null);
                        } else {
                          setDropIndicatorPlanIndex(insertBefore);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggingPlanIndex === null) {
                          clearDrag();
                          return;
                        }
                        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                        const mid = rect.top + rect.height / 2;
                        let insertBefore = e.clientY < mid ? idx : idx + 1;
                        insertBefore = Math.max(0, Math.min(insertBefore, plan.length));
                        commitReorder(draggingPlanIndex, insertBefore);
                        clearDrag();
                      }}
                      onDragEnd={clearDrag}
                    >
                      {renderSection(id)}
                    </SectionDnDWrapper>
                    {idx < plan.length - 1 ? <Divider /> : null}
                  </Fragment>
                ))}
                {canReorder &&
                dropIndicatorPlanIndex === plan.length &&
                draggingPlanIndex !== null &&
                draggingPlanIndex !== plan.length - 1 ? (
                  <SectionDropIndicator />
                ) : null}
              </div>
            </div>
            {editSection === 'quick-links' ? (
              <QuickLinksSettingsModal onClose={() => setEditSection(null)} />
            ) : editSection === 'profile' ? (
              <CompanyProfileModal onClose={() => setEditSection(null)} />
            ) : editSection === 'banner' || editSection === 'nav-brand' ? (
              <TrustCenterImageryModal onClose={() => setEditSection(null)} />
            ) : editSection === 'badges' ? (
              <BadgesSettingsModal onClose={() => setEditSection(null)} />
            ) : editSection === 'quick-summary' ? (
              <QuickSummarySettingsModal onClose={() => setEditSection(null)} />
            ) : editSection === 'featured-documents' ? (
              <FeaturedDocumentsSettingsModal onClose={() => setEditSection(null)} />
            ) : editSection === 'trusted-by' ? (
              <TrustedBySettingsModal onClose={() => setEditSection(null)} />
            ) : editSection === 'philosophy' ? (
              <PhilosophySettingsModal onClose={() => setEditSection(null)} />
            ) : editSection === 'coming-soon' ? (
              <ComingSoonSettingsModal onClose={() => setEditSection(null)} />
            ) : (
              <EditSectionPlaceholderModal section={editSection} onClose={() => setEditSection(null)} />
            )}
          </TrustCenterSectionEditProvider>
        </div>
      </ReviewingProductFilterProvider>
    </ProductFilterProvider>
  );
}

function Divider() {
  return <div className="mx-10 my-10 border-t border-primary-400" />;
}

/**
 * Drag-and-drop wrapper for a Trust Center section in the designer draft preview.
 * Shows a grip handle on hover; the handle is the draggable element so text selection
 * inside the section stays intact. Drop target is the whole section.
 */
function SectionDnDWrapper({
  canReorder,
  index,
  isDragging,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  children,
}: {
  canReorder: boolean;
  index: number;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  children: ReactNode;
}) {
  if (!canReorder) {
    return <>{children}</>;
  }
  return (
    <div
      className={`group/tc-drag relative transition-opacity ${
        isDragging ? 'opacity-40' : ''
      }`}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <span
        draggable
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        role="button"
        tabIndex={0}
        aria-label={`Drag to reorder section ${index + 1}`}
        className="absolute left-1 top-8 z-30 flex h-7 w-5 cursor-grab items-center justify-center rounded border border-primary-400 bg-white text-primary-600 opacity-0 shadow-sm transition-opacity hover:text-primary-800 active:cursor-grabbing group-hover/tc-drag:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link-400"
      >
        <FontAwesomeIcon icon={faGripVertical} className="h-3 w-3" aria-hidden />
      </span>
      {children}
    </div>
  );
}

/** Blue indicator line that appears between sections while dragging, showing where the drop will land. */
function SectionDropIndicator() {
  return (
    <div className="mx-10 my-3 h-1 rounded-full bg-link-400" aria-hidden />
  );
}
