import React, {useState} from 'react';
import {ArrowLeft} from 'lucide-react';
import {CrescentMark, GoldOrnamentDivider} from './IslamicDecor';

interface SplashScreenProps {
  onStart: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({onStart}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#100019] text-white flex flex-col">
      {/* Full-bleed generated open Quran, crescent moon & lanterns artwork */}
      {!imgFailed ? (
        <img
          src="/src/assets/images/splash_hero_quran_1798488005383.jpg"
          alt="مصحف مفتوح تحيط به فوانيس ذهبية وهلال مضيء"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center lg:object-[center_45%]"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, #7200D8 0%, #240044 45%, #100019 100%)',
          }}
        />
      )}

      {/* Measured contrast scrim so white & gold typography stays crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,0,25,0.68) 0%, rgba(16,0,25,0.22) 38%, rgba(16,0,25,0.55) 70%, rgba(16,0,25,0.96) 100%)',
        }}
      />

      {/* Content overlay */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-6 py-10 sm:py-14 max-w-4xl mx-auto w-full text-center">
        {/* Top brand mark */}
        <div className="flex flex-col items-center gap-3 pt-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FFD700]/45 bg-[#240044]/70 backdrop-blur-md text-[#FFD700] shadow-lg shadow-[#100019]/60">
            <CrescentMark className="h-6 w-6" />
          </div>
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight gold-text-gradient"
            style={{textWrap: 'balance'}}
          >
            القرآن الكريم
          </h1>
          <p className="text-sm sm:text-base tracking-wide text-[#E7D4FF] font-medium">
            Al Quran · بالرسم العثماني الموثوق
          </p>
        </div>

        {/* Bottom phrase & primary CTA */}
        <div className="w-full max-w-md flex flex-col items-center gap-6 pb-4">
          <div className="w-full">
            <GoldOrnamentDivider className="mb-4" />
            <p className="font-quran text-2xl sm:text-3xl text-[#FFD700] leading-relaxed">
              نور قلبك بالقرآن
            </p>
            <p className="mt-2 text-sm text-[#E7D4FF]/90">
              المصحف الشريف كاملًا مع التلاوة، الأذكار، السبحة، مواقيت الصلاة واتجاه القبلة
            </p>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="w-full min-h-[54px] rounded-2xl bg-gradient-to-l from-[#FFD700] via-[#F2C94C] to-[#D4AF37] px-8 py-3.5 text-lg font-bold text-[#100019] shadow-[0_12px_36px_rgba(255,215,0,0.28)] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
          >
            <span>ابدأ</span>
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
