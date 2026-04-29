import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';
import { getImageUrl } from '../../utils/helpers';
import { TYPE_ICONS } from '../../utils/constants';

export default function BannerSlider({ images = [], name = '', type = '' }) {
  if (!images.length) {
    return (
      <div className="h-[420px] md:h-[520px] bg-gradient-to-br from-amber-50 to-saffron-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-8xl mb-4">{TYPE_ICONS[type] || '🍽️'}</div>
          <p className="font-display text-2xl text-stone-400">{name}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <Swiper
        modules={[Autoplay, Pagination, Navigation, EffectFade]}
        effect="fade"
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation
        loop={images.length > 1}
        className="h-[420px] md:h-[520px]"
      >
        {images.slice(0, 6).map((img, i) => (
          <SwiperSlide key={i}>
            <div className="relative h-full">
              <img
                src={getImageUrl(img.url || img)}
                alt={img.alt || `${name} image ${i + 1}`}
                className="w-full h-full object-cover"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Image count badge */}
      {images.length > 1 && (
        <div className="absolute top-4 right-4 z-10 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm font-medium">
          📷 {images.length} photos
        </div>
      )}
    </div>
  );
}
