import { Fragment, useCallback, useMemo, useState, type CSSProperties } from 'react';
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
  const { state, openDraftWorkspaceFromPublishedPreview } = useDesigner();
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
                    {renderSection(id)}
                    {idx < plan.length - 1 ? <Divider /> : null}
                  </Fragment>
                ))}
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
