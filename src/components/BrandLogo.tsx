const LOGO_SRC = '/assets/aistudio/HarryFit_Dynamic_Fitness_Logo_c17904c4.png';

interface BrandLogoProps {
  variant?: 'compact' | 'drawer' | 'showcase' | 'footer';
  className?: string;
}

export function BrandLogo({ variant = 'compact', className = '' }: BrandLogoProps) {
  if (variant === 'showcase') {
    return (
      <div className={`relative overflow-hidden rounded-2xl bg-[#0B0F14] border border-dark-outline-variant shadow-2xl ${className}`}>
        <img
          src={LOGO_SRC}
          alt="HarryFit — Be Fit, Be Healthy, Be Happy"
          className="w-full h-auto block object-cover object-[42%_center] scale-[1.06]"
        />
        {/* Soft vignette to blend edges smoothly into dark charcoal */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to left, #0B0F14 0%, transparent 14%), linear-gradient(to right, #0B0F14 0%, transparent 6%), linear-gradient(to top, #0B0F14 0%, transparent 12%), linear-gradient(to bottom, #0B0F14 0%, transparent 8%)',
          }}
          aria-hidden="true"
        />
      </div>
    );
  }

  const sizeClasses =
    variant === 'footer'
      ? 'w-12 h-8'
      : variant === 'drawer'
      ? 'w-12 h-8'
      : 'w-12 h-8';

  const textSize = variant === 'footer' ? 'text-lg' : 'text-xl';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`relative ${sizeClasses} rounded-lg overflow-hidden bg-[#0B0F14] border border-white/10 shrink-0 flex items-center justify-center`}
      >
        <img
          src={LOGO_SRC}
          alt="HarryFit logo"
          className="w-full h-full object-cover object-[40%_32%] scale-[1.28]"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-headline font-bold italic tracking-tight ${textSize} text-white`}>
          Harry<span className="text-lime-brand">Fit</span>
        </span>
        <span className="text-[8.5px] font-label font-semibold tracking-[0.12em] text-dark-primary mt-0.5 uppercase">
          Be Fit &bull; Healthy &bull; Happy
        </span>
      </span>
    </span>
  );
}
