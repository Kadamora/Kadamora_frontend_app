import type { HTBlogPost, HTBlogSection } from '../types/blogs.types';

export const SEED_HT_BLOGS: HTBlogPost[] = [
    {
        id: 'ojude-oba-2025-first-timers-guide',
        slug: 'ojude-oba-2025-first-timers-guide',
        title: "Ojude Oba 2025: A First-Timer's Guide to Nigeria's Most Colourful Festival",
        summary:
            'What to wear, where to sit and how to get there — everything you need before you join thousands in Ijebu-Ode.',
        category: 'Festivals',
        location: 'Ijebu-Ode, Ogun State',
        coverImage: '/assets/images/ht_hero_slide_1.jpg',
        body: `Every year, on the third day after Eid al-Kabir, Ijebu-Ode comes alive for Ojude Oba — a festival that has grown from a simple act of homage to the Awujale into one of Nigeria's biggest cultural gatherings.

Whether it is your first visit or your fifth, a little preparation goes a long way. Here is everything you should know before the drums roll in Ijebu-Ode this year.

## Before you go
Book your tickets early. General admission gets you into the main arena, while VIP and premium tiers add reserved seating, shade and refreshments. Tickets bought on Kadamora are sent to your email and saved under My Bookings so you can breeze straight through the gate.

## On the day
Gates open at 8:00 AM and the arena fills up fast. The age-grade groups (Regberegbe) parade first in matching aso-ebi, greeted by drummers, praise singers and thousands of cheering guests before the famous royal cavalry takes the field.

## What to pack
Bring light breathable fabrics, comfortable walking shoes, a portable phone charger, sunscreen or a hand fan, and your Kadamora booking QR code saved offline.

## Getting there and staying over
Ijebu-Ode is roughly 90 minutes from Lagos via the Lagos–Ibadan or Epe corridor. Plan to arrive the evening before so you avoid festival-morning traffic and have time to explore local spots.`,
        sections: [
            {
                id: 'overview',
                heading: 'Overview',
                paragraphs: [
                    "Every year, on the third day after Eid al-Kabir, Ijebu-Ode comes alive for Ojude Oba — a festival that has grown from a simple act of homage to the Awujale into one of Nigeria's biggest cultural gatherings.",
                    'If this is your first trip, a little preparation turns a hectic festival morning into an unforgettable day of colour, drumming, horsemanship and warm Ijebu hospitality.',
                ],
            },
            {
                id: 'before-you-go',
                heading: 'Before you go',
                paragraphs: [
                    'Book your tickets early. General admission gets you into the main arena, while VIP and premium tiers add reserved seating, shade and refreshments. Tickets bought on Kadamora are sent to your email and saved under My Bookings so you never have to scramble at the gate.',
                ],
                image: {
                    url: '/assets/images/ht_hero_slide_4.png',
                    caption:
                        'Regberegbe age-grade groups arriving in coordinated aso-ebi at the Awujale Pavilion.',
                },
            },
            {
                id: 'on-the-day',
                heading: 'On the day',
                paragraphs: [
                    'Gates open at 8:00 AM and the arena fills up fast. The age-grade groups march first in dazzling parades, followed by traditional music ensembles, royal tributes and the grand Balogun horse riders.',
                ],
                quote: {
                    text: '“The horses come last, and they are worth the wait. When the riders gallop past the royal stand, the whole crowd rises.”',
                    attribution: '— Kadamora Cultural Team',
                },
            },
            {
                id: 'what-to-pack',
                heading: 'What to pack',
                paragraphs: [],
                checklist: [
                    'Your ticket QR code saved offline on your phone',
                    'Light, breathable fabrics — the midday sun can be intense',
                    'Comfortable closed shoes for walking from parking areas',
                    'Small cash for street food, chilled water and local crafts',
                    'A power bank — you will take far more photos than you plan to',
                ],
                imagePair: [
                    {
                        url: '/assets/images/ht_hero_slide_1.jpg',
                        caption: 'Royal procession and colourful fan displays',
                    },
                    {
                        url: '/assets/images/ht_hero_slide_3.png',
                        caption: 'Celebrations continuing across Ijebu-Ode',
                    },
                ],
            },
            {
                id: 'getting-there',
                heading: 'Getting there and staying over',
                paragraphs: [
                    'Ijebu-Ode is roughly 90 minutes from Lagos via the Lekki–Epe or Lagos–Ibadan route. Hotels in town book out weeks ahead, so reserve your stay early or plan an early-morning group ride.',
                ],
                tip: {
                    title: 'Kadamora tip',
                    body: 'Bundle your festival ticket with a verified nearby hotel on Kadamora Explore to lock in stress-free check-in the night before.',
                },
            },
        ],
        tags: ['OjudeOba', 'Festivals', 'IjebuOde', 'OgunState', 'Culture'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Cultural Team',
        authorRole: 'Hospitality & Cultural Editors',
        authorBio:
            'We curate first-hand guides, destination spotlights and festival tips from verified hosts and travellers across Nigeria.',
        authorInitials: 'KC',
        publishedAt: '2025-06-04T10:12:00.000Z',
        updatedAt: '2025-06-04T14:40:00.000Z',
        createdAt: '2025-06-01T09:00:00.000Z',
        views: 2431,
        likes: 248,
        helpfulYes: 48,
        helpfulNo: 2,
        comments: [
            {
                id: 'c-1',
                authorName: 'Tunde Adeyemi',
                authorInitials: 'TA',
                createdAtLabel: '2 days ago',
                body: 'Super helpful breakdown! Does VIP seating include parking close to the pavilion or do we still walk from the main lot?',
                likes: 14,
                replies: [
                    {
                        id: 'r-1',
                        authorName: 'Kadamora Cultural Team',
                        authorInitials: 'KC',
                        isAuthor: true,
                        createdAtLabel: '1 day ago',
                        body: 'Great question — VIP and Premium passes include access to the closer designated parking zone near the east entrance.',
                        likes: 9,
                    },
                ],
            },
            {
                id: 'c-2',
                authorName: 'Amaka Okafor',
                authorInitials: 'AO',
                createdAtLabel: '5 hours ago',
                body: 'Just booked my tickets through Explore! Cannot wait to see the Balogun horse riders live this year.',
                likes: 7,
                replies: [],
            },
        ],
        featuredListing: {
            badge: 'Festival',
            title: 'Ojude Oba Festival 2025',
            dateLabel: 'June 20-21, 2025',
            location: 'Ijebu-Ode, Ogun State',
            priceLabel: '₦15,000',
            image: '/assets/images/ht_hero_slide_1.jpg',
            ctaPath: '/hospitality-tours/explore?category=festival',
            ctaLabel: 'Book ticket',
        },
    },
    {
        id: 'top-5-art-festivals-to-visit',
        slug: 'top-5-art-festivals-to-visit',
        title: 'Top 5 Art Festivals to Visit This Fall',
        summary:
            'From Lagos to Calabar, these festivals bring together the best of Nigerian art, music and culture.',
        category: 'Festivals',
        location: 'Lagos & Calabar',
        coverImage: '/assets/images/ht_hero_slide_4.png',
        body: `Nigeria's cultural calendar peaks in the second half of the year, with galleries, open-air pavilions and street carnivals drawing collectors and first-time travellers alike.

## 1. Lagos Contemporary Art Week
Explore curated exhibitions across Victoria Island and Ikoyi featuring emerging sculptors, digital artists and live studio talks.

## 2. Calabar Cultural Parade
Colour, choreography and heritage merge in Cross River's flagship festival with food markets and night concerts.

## 3. Abuja Craft & Heritage Fair
Discover pottery, hand-woven textiles and wood carvings crafted by artisans from across all 36 states.`,
        tags: ['ArtFestivals', 'Culture', 'Lagos', 'Calabar'],
        status: 'scheduled',
        visibility: 'public',
        authorName: 'Kadamora Cultural Team',
        authorRole: 'Hospitality & Cultural Editors',
        authorBio:
            'We curate first-hand guides, destination spotlights and festival tips from verified hosts and travellers across Nigeria.',
        authorInitials: 'KC',
        scheduledAt: '2025-12-24T09:00:00.000Z',
        updatedAt: '2025-12-16T11:30:00.000Z',
        createdAt: '2025-12-15T10:00:00.000Z',
        emailWhenLive: true,
        views: 0,
        likes: 0,
        helpfulYes: 0,
        helpfulNo: 0,
        comments: [],
    },
    {
        id: 'ultimate-guide-to-island-resorts-in-lagos',
        slug: 'ultimate-guide-to-island-resorts-in-lagos',
        title: 'The Ultimate Guide to Island Resorts in Lagos',
        summary:
            'Where to stay, what to pack and how to get there for a relaxing beach escape close to the city.',
        category: 'Hotels & Resorts',
        location: 'Lagos State',
        coverImage: '/assets/images/ht_hero_slide_2.png',
        body: `You do not need a long flight to trade Lagos city traffic for calm water, swaying palms and sunset dining. From Ilashe to Tarkwa Bay and Lekki's private beachfront villas, island resorts offer effortless weekend resets.

## Getting across the water
Most private island resorts operate scheduled boat shuttles from Victoria Island and Ikoyi jetties. Always confirm departure times when booking your stay.

## Choosing the right resort
Whether you want an intimate beachfront chalet, a family-friendly pool villa or a lively day-club resort, check what is included in the nightly rate — boat transfer, breakfast and water sports vary widely.`,
        tags: ['LagosResorts', 'BeachEscape', 'Hotels', 'WeekendGetaway'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Cultural Team',
        authorRole: 'Hospitality & Cultural Editors',
        authorBio:
            'We curate first-hand guides, destination spotlights and festival tips from verified hosts and travellers across Nigeria.',
        authorInitials: 'KC',
        publishedAt: '2025-10-05T09:30:00.000Z',
        updatedAt: '2025-10-05T09:30:00.000Z',
        createdAt: '2025-10-01T12:00:00.000Z',
        views: 2431,
        likes: 248,
        helpfulYes: 31,
        helpfulNo: 1,
        comments: [
            {
                id: 'c-res-1',
                authorName: 'Damilola Fashola',
                authorInitials: 'DF',
                createdAtLabel: '1 week ago',
                body: 'Ilashe was so peaceful last weekend — great tip about confirming boat transfer times ahead!',
                likes: 8,
                replies: [],
            },
        ],
        featuredListing: {
            badge: 'Hotel & Resort',
            title: 'Lagos Island Beach Resort',
            dateLabel: 'Always Available',
            location: 'Lagos State',
            priceLabel: '₦65,000/night',
            image: '/assets/images/ht_hero_slide_2.png',
            ctaPath: '/hospitality-tours/explore?category=hotel',
            ctaLabel: 'Explore resorts',
        },
    },
    {
        id: 'rise-of-immersive-art-experiences',
        slug: 'rise-of-immersive-art-experiences',
        title: 'The Rise of Immersive Art Experiences',
        summary:
            'How museums and galleries across Nigeria are using technology to bring history and culture to life.',
        category: 'Arts & Culture',
        location: 'Abuja & Lagos',
        coverImage: '/assets/images/ht_hero_slide_3.png',
        body: `Interactive projection rooms, curated audio walks and hands-on craft workshops are turning traditional museums into vibrant social spaces for young travellers and families.

## Storytelling beyond glass cases
Modern venues pair archival artefacts with spatial sound and guided curator sessions so visitors experience the human stories behind every piece.`,
        tags: ['Museums', 'ArtsAndCulture', 'Exhibitions'],
        status: 'draft',
        visibility: 'private',
        authorName: 'Kadamora Cultural Team',
        authorRole: 'Hospitality & Cultural Editors',
        authorBio:
            'We curate first-hand guides, destination spotlights and festival tips from verified hosts and travellers across Nigeria.',
        authorInitials: 'KC',
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        views: 0,
        likes: 0,
        helpfulYes: 0,
        helpfulNo: 0,
        comments: [],
    },
    {
        id: 'weekend-in-akure-parks-hills-food',
        slug: 'weekend-in-akure-parks-hills-food',
        title: 'A Weekend in Akure: Parks, Hills and Local Food',
        summary:
            'Plan two easy days around Ojaja Park, Idanre Hills and the best places to eat in Ondo State.',
        category: 'Destinations',
        location: 'Akure, Ondo State',
        coverImage: '/assets/images/ht_hero_slide_2.png',
        body: `Ondo State is one of Southwest Nigeria's most rewarding weekend road trips — combining dramatic granite hills, family parks and unforgettable pounded yam spots.

## Day 1: Idanre Hills sunrise hike
Start early before the sun climbs high to tackle the famous stone steps and take in panoramic views over the ancient hilltop settlement.

## Day 2: Ojaja Park & local dining
Unwind in Akure with family-friendly attractions, local artisan markets and hearty regional cuisine.`,
        tags: ['OndoState', 'IdanreHills', 'WeekendTrip', 'Destinations'],
        status: 'scheduled',
        visibility: 'public',
        authorName: 'Kadamora Cultural Team',
        authorRole: 'Hospitality & Cultural Editors',
        authorBio:
            'We curate first-hand guides, destination spotlights and festival tips from verified hosts and travellers across Nigeria.',
        authorInitials: 'KC',
        scheduledAt: '2026-01-08T07:30:00.000Z',
        updatedAt: '2025-12-17T10:00:00.000Z',
        createdAt: '2025-12-10T10:00:00.000Z',
        emailWhenLive: true,
        views: 0,
        likes: 0,
        helpfulYes: 0,
        helpfulNo: 0,
        comments: [],
    },
    {
        id: 'luxury-hotels-that-offer-art-classes',
        slug: 'luxury-hotels-that-offer-art-classes',
        title: 'Luxury Hotels That Offer Art Classes & Cultural Tours',
        summary:
            'Boutique stays pairing five-star comfort with hands-on painting, pottery and guided heritage walks.',
        category: 'Hotels & Resorts',
        location: 'Victoria Island, Lagos',
        coverImage: '/assets/images/ht_hero_slide_3.png',
        body: `Today's travellers are looking for more than crisp linens and poolside lounges. Across Lagos, Abuja and Calabar, boutique hotels are partnering with local painters, ceramicists and chefs to offer guests creative afternoon workshops right on property.

## Why creative stays are booming
Experiential travel turns a quick business trip or staycation into a memorable story you bring home — often complete with a hand-painted canvas or pottery piece.`,
        tags: ['LuxuryHotels', 'ArtClasses', 'Staycation'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Cultural Team',
        authorRole: 'Hospitality & Cultural Editors',
        authorBio:
            'We curate first-hand guides, destination spotlights and festival tips from verified hosts and travellers across Nigeria.',
        authorInitials: 'KC',
        publishedAt: '2025-11-12T08:00:00.000Z',
        updatedAt: '2025-11-12T08:00:00.000Z',
        createdAt: '2025-11-10T08:00:00.000Z',
        views: 1580,
        likes: 162,
        helpfulYes: 24,
        helpfulNo: 0,
        comments: [],
    },
];

/**
 * Real-estate landing blog articles adapted into the unified `HTBlogPost` shape
 * so `/blogs/:blogId` and `/hospitality-tours/blogs/:blogId` share the exact same detail view.
 */
export const LANDING_NEWS_BLOGS: HTBlogPost[] = [
    {
        id: 'featured-proptech',
        slug: 'featured-proptech',
        title: 'The Future of PropTech: Where Property Meets Technology',
        summary:
            'How digital platforms are streamlining property discovery, facility management, and trusted transactions across Africa.',
        category: 'Real Estate & Lifestyle',
        location: 'Lagos, Nigeria',
        coverImage:
            'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop',
        body: `Property technology is transforming how landlords, facility managers, agents and everyday residents interact with spaces.

## Seamless digital transparency
From verified listings and instant maintenance tracking to automated rent and utility billing, modern PropTech eliminates manual bottlenecks.

## Building trust at scale
With verified agent identities, transparent service records and integrated payment rails, both property owners and tenants gain confidence at every step of the lifecycle.`,
        tags: ['PropTech', 'RealEstate', 'Innovation'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Editorial Team',
        authorRole: 'PropTech & Operations Editors',
        authorBio:
            'Insights, product guides and industry trends from the team powering real estate, facility management and hospitality on Kadamora.',
        authorInitials: 'KE',
        publishedAt: '2025-06-04T09:00:00.000Z',
        updatedAt: '2025-06-04T09:00:00.000Z',
        createdAt: '2025-06-04T09:00:00.000Z',
        views: 3120,
        likes: 194,
        helpfulYes: 42,
        helpfulNo: 1,
        comments: [],
    },
    {
        id: '1',
        slug: 'how-to-manage-your-construction-project-like-a-pro',
        title: 'How to Manage Your Construction Project Like a Pro',
        summary:
            'From planning to delivery, explore best practices for timely, cost-effective, and quality construction.',
        category: 'Real Estate & Lifestyle',
        location: 'Nigeria',
        coverImage:
            'https://images.unsplash.com/photo-1541888081643-eb04e28ab96d?q=80&w=1200&auto=format&fit=crop',
        body: `Delivering a construction project on budget and on schedule requires structured planning, transparent contractor accountability and disciplined milestone reviews.

## Start with clear scope and bills of quantity
Define material specifications, contingency buffers and approval sign-offs before breaking ground so costly mid-build variations stay minimal.

## Track milestones weekly
Use documented site progress logs, photo updates and staged disbursements tied to inspected deliverables.`,
        tags: ['Construction', 'ProjectManagement', 'RealEstate'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Editorial Team',
        authorRole: 'PropTech & Operations Editors',
        authorBio:
            'Insights, product guides and industry trends from the team powering real estate, facility management and hospitality on Kadamora.',
        authorInitials: 'KE',
        publishedAt: '2025-06-18T04:33:00.000Z',
        updatedAt: '2025-06-18T04:33:00.000Z',
        createdAt: '2025-06-18T04:33:00.000Z',
        views: 1840,
        likes: 112,
        helpfulYes: 27,
        helpfulNo: 1,
        comments: [],
    },
    {
        id: '2',
        slug: 'what-every-resident-should-know-about-facility-services',
        title: 'What Every Resident Should Know About Facility Services',
        summary:
            'Empower residents with insights on their roles, rights, and how to maximize facility services in their community.',
        category: 'Real Estate & Lifestyle',
        location: 'Lagos, Nigeria',
        coverImage:
            'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop',
        body: `Well-run residential estates depend on clear communication between residents and facility management teams.

## Understanding your service charge
Review annual budgets, preventive maintenance schedules, power/water uptime SLAs and emergency response channels when moving in.

## Logging requests efficiently
Submitting detailed maintenance tickets with photos helps technicians arrive prepared and resolve issues on the first visit.`,
        tags: ['FacilityManagement', 'Residents', 'Estates'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Editorial Team',
        authorRole: 'PropTech & Operations Editors',
        authorBio:
            'Insights, product guides and industry trends from the team powering real estate, facility management and hospitality on Kadamora.',
        authorInitials: 'KE',
        publishedAt: '2025-07-25T11:00:00.000Z',
        updatedAt: '2025-07-25T11:00:00.000Z',
        createdAt: '2025-07-25T11:00:00.000Z',
        views: 1420,
        likes: 96,
        helpfulYes: 19,
        helpfulNo: 0,
        comments: [],
    },
    {
        id: '3',
        slug: '5-smart-ways-to-simplify-estate-facility-management',
        title: '5 Smart Ways to Simplify Estate Facility Management',
        summary:
            'Discover practical tips to streamline operations, improve resident satisfaction, and reduce overhead costs.',
        category: 'Real Estate & Lifestyle',
        location: 'Abuja, Nigeria',
        coverImage:
            'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1200&auto=format&fit=crop',
        body: `Managing multi-unit estates manually with spreadsheets and scattered chat threads quickly creates blind spots.

## Centralise requests, billing and vendor tracking
Bring resident tickets, recurring service charges, utility metering and preventive maintenance into one unified workspace.

## Automate reminders and reporting
Automated payment notices and monthly financial statements build resident trust while saving hours of admin work every week.`,
        tags: ['EstateManagement', 'Automation', 'Operations'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Editorial Team',
        authorRole: 'PropTech & Operations Editors',
        authorBio:
            'Insights, product guides and industry trends from the team powering real estate, facility management and hospitality on Kadamora.',
        authorInitials: 'KE',
        publishedAt: '2025-08-12T09:15:00.000Z',
        updatedAt: '2025-08-12T09:15:00.000Z',
        createdAt: '2025-08-12T09:15:00.000Z',
        views: 1690,
        likes: 128,
        helpfulYes: 33,
        helpfulNo: 0,
        comments: [],
    },
    {
        id: '4',
        slug: 'property-listing-tips-to-attract-the-right-buyers-or-tenants',
        title: 'Property Listing Tips to Attract the Right Buyers or Tenants',
        summary:
            'Improve your listings with strategic visuals, descriptions, and pricing to drive faster results.',
        category: 'Real Estate & Lifestyle',
        location: 'Lagos, Nigeria',
        coverImage:
            'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1200&auto=format&fit=crop',
        body: `High-converting property listings answer a prospect's most important questions before they even pick up the phone.

## Invest in bright, honest photography
Shoot during daylight hours, keep rooms uncluttered and include exterior, street and key amenity shots.

## Write specific, benefit-focused descriptions
Highlight exact proximity to transit, schools, power backup, security and transparent fee breakdowns.`,
        tags: ['PropertyListing', 'RealEstateTips', 'Agents'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Editorial Team',
        authorRole: 'PropTech & Operations Editors',
        authorBio:
            'Insights, product guides and industry trends from the team powering real estate, facility management and hospitality on Kadamora.',
        authorInitials: 'KE',
        publishedAt: '2025-07-10T15:00:00.000Z',
        updatedAt: '2025-07-10T15:00:00.000Z',
        createdAt: '2025-07-10T15:00:00.000Z',
        views: 2150,
        likes: 145,
        helpfulYes: 29,
        helpfulNo: 1,
        comments: [],
    },
    {
        id: '5',
        slug: 'why-reliable-logistics-are-key-to-business-growth',
        title: 'Why Reliable Logistics Are Key to Business Growth',
        summary:
            "Delays cost money — find out how efficient logistics can boost your business's reputation and revenue.",
        category: 'Real Estate & Lifestyle',
        location: 'Nigeria',
        coverImage:
            'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop',
        body: `Reliable delivery and supply-chain coordination are no longer back-office details — they directly shape customer retention and brand perception.

## Predictability drives repeat business
Clear delivery windows, proactive tracking notifications and dependable fulfilment partners turn one-time buyers into long-term advocates.`,
        tags: ['Logistics', 'BusinessGrowth', 'Operations'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Editorial Team',
        authorRole: 'PropTech & Operations Editors',
        authorBio:
            'Insights, product guides and industry trends from the team powering real estate, facility management and hospitality on Kadamora.',
        authorInitials: 'KE',
        publishedAt: '2025-08-22T04:15:00.000Z',
        updatedAt: '2025-08-22T04:15:00.000Z',
        createdAt: '2025-08-22T04:15:00.000Z',
        views: 1120,
        likes: 74,
        helpfulYes: 16,
        helpfulNo: 0,
        comments: [],
    },
    {
        id: '6',
        slug: 'do-delivery-services-need-insurance',
        title: "Do Delivery Services Need Insurance? Here's Why It Matters",
        summary:
            'Protect your logistics business from risks and understand the benefits of coverage for every delivery.',
        category: 'Real Estate & Lifestyle',
        location: 'Nigeria',
        coverImage:
            'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1200&auto=format&fit=crop',
        body: `Goods-in-transit coverage shields both merchants and delivery operators from unexpected financial losses caused by accidents, weather or damage.

## Peace of mind for high-value shipments
Offering transparent coverage options reassures enterprise clients and differentiates your service in a crowded market.`,
        tags: ['Insurance', 'Delivery', 'RiskManagement'],
        status: 'published',
        visibility: 'public',
        authorName: 'Kadamora Editorial Team',
        authorRole: 'PropTech & Operations Editors',
        authorBio:
            'Insights, product guides and industry trends from the team powering real estate, facility management and hospitality on Kadamora.',
        authorInitials: 'KE',
        publishedAt: '2025-09-05T11:45:00.000Z',
        updatedAt: '2025-09-05T11:45:00.000Z',
        createdAt: '2025-09-05T11:45:00.000Z',
        views: 980,
        likes: 63,
        helpfulYes: 14,
        helpfulNo: 0,
        comments: [],
    },
];

/**
 * Counts words in plain text or markdown-like story body.
 */
export function countStoryWords(body: string): number {
    const cleaned = body.replace(/[#*_>`-]/g, ' ').trim();
    if (!cleaned) return 0;
    return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Estimates reading time in minutes (minimum 1 min).
 */
export function estimateReadMinutes(body: string): number {
    return Math.max(1, Math.ceil(countStoryWords(body) / 200));
}

/**
 * Parses a markdown-like body (`## Heading`, `> Quote`, `- Bullet`) into structured `HTBlogSection[]`
 * when explicit sections are not supplied.
 */
export function parseBodyToSections(body: string): HTBlogSection[] {
    const lines = body.split('\n');
    const sections: HTBlogSection[] = [];

    let current: HTBlogSection = {
        id: 'overview',
        heading: 'Overview',
        paragraphs: [],
    };

    const flushCurrent = () => {
        if (
            current.paragraphs.length > 0 ||
            (current.checklist && current.checklist.length > 0) ||
            current.quote
        ) {
            sections.push(current);
        }
    };

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;

        if (line.startsWith('## ')) {
            flushCurrent();
            const heading = line.replace(/^##\s+/, '').trim();
            const id =
                heading
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '') || `section-${sections.length + 1}`;
            current = { id, heading, paragraphs: [] };
        } else if (line.startsWith('> ')) {
            current.quote = { text: line.replace(/^>\s+/, '').trim() };
        } else if (line.startsWith('- ') || line.startsWith('* ')) {
            if (!current.checklist) current.checklist = [];
            current.checklist.push(line.replace(/^[-*]\s+/, '').trim());
        } else {
            current.paragraphs.push(line);
        }
    }

    flushCurrent();
    return sections.length > 0
        ? sections
        : [{ id: 'overview', heading: 'Overview', paragraphs: [body] }];
}

export function formatBlogDate(iso?: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric',
    });
}

export function formatScheduledDateTime(iso?: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const datePart = d.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
    });
    const timePart = d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
    return `${datePart} · ${timePart}`;
}

export function formatCompactCount(num: number): string {
    if (num >= 1000) {
        return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    }
    return num.toLocaleString('en-US');
}
