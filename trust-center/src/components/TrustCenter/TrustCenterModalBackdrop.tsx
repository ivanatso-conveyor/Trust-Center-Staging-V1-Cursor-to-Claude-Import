/** Full-viewport scrim: #001B28 @ 25% + blur (Trust Center modals). */
export default function TrustCenterModalBackdrop({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      className="absolute inset-0 backdrop-blur-[6px]"
      style={{ backgroundColor: 'rgba(0, 27, 40, 0.25)' }}
      onClick={onClose}
      aria-label="Close dialog"
    />
  );
}
