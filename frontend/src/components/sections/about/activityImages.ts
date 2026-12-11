import tecRecruitment from '../../../assets/images/aboutme/tec-recruitment.webp';
import tecComvis from '../../../assets/images/aboutme/tec-comvis.webp';
import hmifWispril from '../../../assets/images/aboutme/hmif-wispril.webp';
import oskmLapangan from '../../../assets/images/aboutme/oskm-lapangan.webp';
import hmifComvis from '../../../assets/images/aboutme/hmif-comvis.webp';
import tecComvisMicrosoft from '../../../assets/images/aboutme/tec-comvis-microsoft.webp';
import itbAsprak from '../../../assets/images/aboutme/itb-asprak.webp';

// Intrinsic dimensions after image optimisation (used as width/height hints).
const ACTIVITY_IMAGE_SIZE: Record<string, { width: number; height: number }> = {
  [tecRecruitment]: { width: 488, height: 868 },
  [tecComvis]: { width: 488, height: 276 },
  [hmifWispril]: { width: 488, height: 651 },
  [oskmLapangan]: { width: 488, height: 868 },
  [hmifComvis]: { width: 488, height: 651 },
  [tecComvisMicrosoft]: { width: 488, height: 651 },
  [itbAsprak]: { width: 488, height: 651 },
};

export function activityImageSize(src: string) {
  return ACTIVITY_IMAGE_SIZE[src] ?? { width: 488, height: 651 };
}
