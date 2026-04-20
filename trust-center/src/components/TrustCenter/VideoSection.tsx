import { Play } from 'lucide-react';
import { useTrustCenterCopy } from '../../hooks/useTrustCenterCopy';

export default function VideoSection() {
  const copy = useTrustCenterCopy();
  return (
    <div id="section-video-resources" className="mx-10 py-8 scroll-mt-20">
      <div className="bg-white rounded-lg p-5">
        <h2
          className="text-base mb-5 text-primary-700"
          style={{ fontFamily: "'Neue Montreal', sans-serif", fontWeight: 500 }}
        >{copy.videoTitle}</h2>
        <div className="w-[410px] h-[198px] bg-primary-800 rounded-lg flex items-center justify-center cursor-pointer group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-900/80 to-primary-800/60" />
          <button className="relative w-14 h-14 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors backdrop-blur-sm">
            <Play size={24} className="text-white ml-1" fill="white" />
          </button>
        </div>
      </div>
    </div>
  );
}
