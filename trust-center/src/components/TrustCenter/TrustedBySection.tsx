import { trustedByLogos } from '../../constants/data';
import { useTrustCenterCopy } from '../../hooks/useTrustCenterCopy';
import { useTrustCenterSectionEdit } from '../../contexts/TrustCenterSectionEditContext';
import TrustCenterEditableRegion from './TrustCenterEditableRegion';

import stripeLogo from '../../assets/logos/stripe.png';
import shopifyLogo from '../../assets/logos/shopify.png';
import notionLogo from '../../assets/logos/notion.png';
import slackLogo from '../../assets/logos/slack.png';
import hubspotLogo from '../../assets/logos/hubspot.png';
import atlassianLogo from '../../assets/logos/atlassian.png';
import datadogLogo from '../../assets/logos/datadoghq.png';
import twilioLogo from '../../assets/logos/twilio.png';
import oktaLogo from '../../assets/logos/okta.png';
import zoomLogo from '../../assets/logos/zoom.png';

const localLogos: Record<string, string> = {
  'stripe.com': stripeLogo,
  'shopify.com': shopifyLogo,
  'notion.so': notionLogo,
  'slack.com': slackLogo,
  'hubspot.com': hubspotLogo,
  'atlassian.com': atlassianLogo,
  'datadoghq.com': datadogLogo,
  'twilio.com': twilioLogo,
  'okta.com': oktaLogo,
  'zoom.us': zoomLogo,
};

export default function TrustedBySection() {
  const copy = useTrustCenterCopy();
  const { enabled, previewMode, onSectionEdit } = useTrustCenterSectionEdit();

  return (
    <div id="section-trusted-by" className="mx-10 py-8 scroll-mt-20">
      <TrustCenterEditableRegion
        sectionId="trusted-by"
        enabled={enabled}
        previewMode={previewMode}
        editableInDraft={false}
        draftLockedHint="Switch to publish to edit."
        publishedOverlay="pencil-only"
        onEditClick={onSectionEdit}
      >
        <h2
          className="text-base mb-6 text-primary-700"
          style={{ fontFamily: "'Neue Montreal', sans-serif", fontWeight: 500 }}
        >{copy.trustedByTitle}</h2>
        <div className="flex items-center justify-center gap-3 py-4 bg-primary-100 border border-primary-400 rounded-lg">
          {trustedByLogos.map((logo) => (
            <div
              key={logo.id}
              className="h-[60px] w-[60px] shrink-0 overflow-hidden rounded-full border border-grey-1"
              style={{ backgroundColor: logo.circleBg }}
            >
              <img
                src={localLogos[logo.domain]}
                alt={`${logo.name} logo`}
                width={60}
                height={60}
                className="h-full w-full object-contain shrink-0"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </TrustCenterEditableRegion>
    </div>
  );
}
