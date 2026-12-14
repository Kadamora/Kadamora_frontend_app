import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import { ContactSEO } from '@shared/components/SEO/SEO';
import ContactForm from '@modules/real-estate/components/ContactForm';
import FAQ from '@modules/real-estate/components/FAQ';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';

export default function HTContactPage() {
    return (
        <>
            <ContactSEO />
            <LandingPageContainer headerTheme="light" navLinks={HT_NAV_LINKS}>
                <ContactForm source="hospitality-tours-contact-page" />
                <div className="bg-white">
                    <FAQ />
                </div>
            </LandingPageContainer>
        </>
    );
}
