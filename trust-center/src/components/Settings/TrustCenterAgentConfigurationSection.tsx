/**
 * TrustCenterAgentConfigurationSection
 * Draft right panel: ConveyorAI Configuration. Toggle + two capability checkboxes.
 * Values live on the draft snapshot via savedAiAgentConfig.
 * Figma: Trust Center Vision HQ > Designer > Draft > ConveyorAI Configuration
 */
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useDesigner } from '../../context/DesignerContext';
import { mergeSavedAiAgentConfig } from '../../utils/stagingPresentation';

function AgentCheckbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2">
      <span className="relative mt-px flex h-3.5 w-3.5 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={() => onChange(!checked)}
          className="peer sr-only"
        />
        <span
          className={`absolute inset-0 rounded-sm transition-colors ${
            checked
              ? 'border border-primary-500 bg-primary-300'
              : 'border border-primary-400 bg-white'
          }`}
        />
        {checked && (
          <svg
            className="relative z-10 h-2.5 w-2.5 text-primary-700"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="2.5 6.5 5 9 9.5 3.5" />
          </svg>
        )}
      </span>
      <span className="text-xs leading-snug text-primary-800">{label}</span>
    </label>
  );
}

export default function TrustCenterAgentConfigurationSection() {
  const { state, setSavedAiAgentConfig } = useDesigner();
  const [expanded, setExpanded] = useState(true);
  const cfg = mergeSavedAiAgentConfig(state.savedAiAgentConfig);

  return (
    <div className="border-b border-primary-400">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between px-5 py-3 text-left"
      >
        <span className="text-sm font-medium text-primary-700">ConveyorAI Configuration</span>
        {expanded ? (
          <ChevronUp size={14} className="text-primary-500" />
        ) : (
          <ChevronDown size={14} className="text-primary-500" />
        )}
      </button>
      {expanded && (
        <div className="space-y-3 px-5 pb-4">
          {/* Toggle row */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={cfg.askAiEnabled}
              aria-label="Enable Trust Center Agent"
              onClick={() => setSavedAiAgentConfig({ askAiEnabled: !cfg.askAiEnabled })}
              className={`relative inline-flex h-3.5 w-[26px] shrink-0 items-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-800/25 ${
                cfg.askAiEnabled ? 'bg-brand-400' : 'bg-primary-300'
              }`}
            >
              <span
                className={`pointer-events-none absolute top-1/2 h-[11px] w-[11px] -translate-y-1/2 rounded-full bg-white shadow-sm ${
                  cfg.askAiEnabled ? 'right-[1px]' : 'left-[1px]'
                }`}
              />
            </button>
            <span className="text-xs font-medium text-primary-800">Enable Trust Center Agent</span>
          </div>

          <p className="text-xs text-primary-600">
            Configure AI Agent chat to guide visitors and allow for faster self-service.
          </p>

          {/* Checkboxes */}
          <div className="space-y-2.5">
            <AgentCheckbox
              checked={cfg.surfaceDocuments ?? true}
              onChange={(next) => setSavedAiAgentConfig({ surfaceDocuments: next })}
              label="Surface and bundle relevant documents and Provide accurate answers with citations"
            />

            <AgentCheckbox
              checked={cfg.allowQuestionnaire ?? false}
              onChange={(next) => setSavedAiAgentConfig({ allowQuestionnaire: next })}
              label="Allow questionnaire and bulk question support"
            />
          </div>
        </div>
      )}
    </div>
  );
}
