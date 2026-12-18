import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { FiExternalLink } from 'react-icons/fi';

interface HTListingAboutSectionProps {
    title?: string;
    paragraphs: string[];
    featuresTitle?: string;
    features?: string[];
    socialLinks?: {
        facebookUrl?: string;
        instagramUrl?: string;
        twitterUrl?: string;
    };
    locationMap?: {
        address: string;
        mapImageUrl?: string;
        latitude?: number | null;
        longitude?: number | null;
    };
}

export default function HTListingAboutSection({
    title = 'About This Destination',
    paragraphs,
    featuresTitle = 'Amenities & Features',
    features,
    socialLinks,
    locationMap,
}: HTListingAboutSectionProps) {
    const lat = locationMap?.latitude;
    const lng = locationMap?.longitude;
    const hasValidCoords =
        typeof lat === 'number' &&
        typeof lng === 'number' &&
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        (lat !== 0 || lng !== 0);

    const osmEmbedUrl = hasValidCoords
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.02}%2C${lat - 0.015}%2C${lng + 0.02}%2C${lat + 0.015}&layer=mapnik&marker=${lat}%2C${lng}`
        : null;

    const availableSocials = [
        socialLinks?.facebookUrl
            ? {
                  key: 'facebook',
                  label: 'Facebook',
                  url: socialLinks.facebookUrl,
                  icon: <FaFacebookF className="h-4 w-4" />,
                  styleClass:
                      'bg-[#EFF6FF] text-[#1877F2] border-[#BFDBFE] hover:bg-[#DBEAFE]',
              }
            : null,
        socialLinks?.instagramUrl
            ? {
                  key: 'instagram',
                  label: 'Instagram',
                  url: socialLinks.instagramUrl,
                  icon: <FaInstagram className="h-4 w-4" />,
                  styleClass:
                      'bg-[#FDF2F8] text-[#E1306C] border-[#FBCFE8] hover:bg-[#FCE7F3]',
              }
            : null,
        socialLinks?.twitterUrl
            ? {
                  key: 'twitter',
                  label: 'X (Twitter)',
                  url: socialLinks.twitterUrl,
                  icon: <FaXTwitter className="h-4 w-4" />,
                  styleClass:
                      'bg-[#F4F4F5] text-[#09090B] border-[#E4E4E7] hover:bg-[#E4E4E7]',
              }
            : null,
    ].filter((item): item is NonNullable<typeof item> => item !== null);

    return (
        <div className="space-y-6">
            {/* About Card */}
            <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-4">
                <h3 className="text-lg sm:text-xl font-bold text-[#002E62]">{title}</h3>
                <div className="space-y-4 text-xs sm:text-sm text-[#52525B] leading-relaxed">
                    {paragraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                    ))}
                </div>
            </div>

            {/* Features & Amenities */}
            {features && features.length > 0 && (
                <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-4">
                    <h3 className="text-lg sm:text-xl font-bold text-[#002E62]">{featuresTitle}</h3>
                    <div className="flex flex-wrap gap-2">
                        {features.map((feat, idx) => (
                            <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F4F5] text-xs font-medium text-[#27272A]"
                            >
                                <span className="h-1.5 w-1.5 rounded-full bg-[#00A63E]" />
                                {feat}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Social Media Links (rendered only when at least one URL exists) */}
            {availableSocials.length > 0 && (
                <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-4">
                    <h3 className="text-lg sm:text-xl font-bold text-[#002E62]">Social Media</h3>
                    <div className="flex flex-wrap gap-3">
                        {availableSocials.map((social) => (
                            <a
                                key={social.key}
                                href={social.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${social.styleClass}`}
                            >
                                {social.icon}
                                <span>{social.label}</span>
                                <FiExternalLink className="h-3.5 w-3.5 opacity-70" />
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {/* Location Map Card */}
            <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-4">
                <h3 className="text-lg sm:text-xl font-bold text-[#002E62]">Location</h3>
                <div className="w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-slate-200 relative bg-slate-100">
                    {osmEmbedUrl ? (
                        <iframe
                            title={`Map of ${locationMap?.address || title}`}
                            src={osmEmbedUrl}
                            className="w-full h-full border-0"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    ) : (
                        <img
                            src={
                                locationMap?.mapImageUrl ||
                                'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80'
                            }
                            alt="Location Map"
                            className="w-full h-full object-cover"
                        />
                    )}
                    <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-[#101828] shadow-xs max-w-[90%] truncate">
                        📍 {locationMap?.address || 'Nigeria'}
                    </div>
                </div>
            </div>
        </div>
    );
}
