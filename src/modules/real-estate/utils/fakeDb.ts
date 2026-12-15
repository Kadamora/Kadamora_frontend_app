export const fakeDb = {
  services: [
    {
      id: 1,
      title: "Property Management",
      description: "Our platform empowers property managers to efficiently oversee and optimize residential, commercial, and mixed-use properties for maximum returns.",
      image: "/assets/images/service_data_1.png",
      path: "/pricing"
    },
    {
      id: 2,
      title: "Property Listing",
      description: "This allows agents, developers, and property owners to showcase residential, commercial, or short-let properties to a wide audience with ease.",
      image: "/assets/images/service_data_2.png",
      path: "/property-listing"
    },
    {
      id: 3,
      title: "Hospitality and Tours",
      description: "Discover and book unforgettable hotels, resorts, cultural festivals, and curated tour experiences across Nigeria with seamless stay and event management.",
      image: "/assets/images/ht_hero_slide_4.png",
      path: "/hospitality-tours"
    },
    {
      id: 4,
      title: "Facility Management",
      description: "Involves the effective coordination of people, processes, and physical spaces to ensure that buildings and infrastructure operate efficiently.",
      image: "/assets/images/service_data_3.png",
      path: "/facility-management"
    },
  ],
  listings: [
    {
      id: 1,
      name: "Bentley Estate",
      type: "Villa",
      price: "₦ 14,999,732.00",
      beds: 4,
      baths: 3,
      location: "Kigali",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi arut sed cursibhur auismod a odio magna condimentum.",
      category: "Sell",
      subCategory: "Luxurious",
      image: "/assets/images/listing_data_1.png"
    },
    {
      id: 2,
      name: "Ambassador",
      type: "Villa",
      price: "₦ 22,999,732.00",
      beds: 3,
      baths: 2,
      location: "Kigali",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi arut sed cursibhur auismod a odio magna condimentum.",
      category: "Lease",
      subCategory: "Luxurious",
      image: "/assets/images/listing_data_2.png"
    },
    {
      id: 3,
      name: "Ambassador",
      type: "Apartment",
      price: "₦ 29,999,732.00",
      beds: 2,
      baths: 2,
      location: "Kigali",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi arut sed cursibhur auismod a odio magna condimentum.",
      category: "Lease",
      subCategory: "Luxurious",
      image: "/assets/images/listing_data_3.png"
    },
    {
      id: 4,
      name: "Bentley Estate",
      type: "Villa",
      price: "₦ 14,999,732.00",
      beds: 4,
      baths: 3,
      location: "Kigali",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi arut sed cursibhur auismod a odio magna condimentum.",
      category: "Rent",
      subCategory: "Ultra-Luxurious",
      image: "/assets/images/listing_data_4.png"
    },
    {
      id: 5,
      name: "Bentley Estate",
      type: "House",
      price: "₦ 14,999,732.00",
      beds: 3,
      baths: 2,
      location: "Kigali",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi arut sed cursibhur auismod a odio magna condimentum.",
      category: "Rent",
      subCategory: "Ultra-Luxurious",
      image: "/assets/images/listing_data_5.png"
    },
    {
      id: 6,
      name: "Bentley Estate",
      type: "Villa",
      price: "₦ 14,999,732.00",
      beds: 4,
      baths: 3,
      location: "Kigali",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi arut sed cursibhur auismod a odio magna condimentum.",
      category: "Rent",
      subCategory: "Ultra-Luxurious",
      image: "/assets/images/listing_data_6.png"
    },
    {
      id: 7,
      name: "Bentley Estate",
      type: "Apartment",
      price: "₦ 14,999,732.00",
      beds: 2,
      baths: 2,
      location: "Kigali",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi arut sed cursibhur auismod a odio magna condimentum.",
      category: "Rent",
      subCategory: "Ultra-Luxurious",
      image: "/assets/images/listing_data_7.png"
    },
    {
      id: 8,
      name: "Bentley Estate",
      type: "Villa",
      price: "₦ 14,999,732.00",
      beds: 4,
      baths: 3,
      location: "Kigali",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi arut sed cursibhur auismod a odio magna condimentum.",
      category: "Sell",
      subCategory: "Luxurious",
      image: "/assets/images/listing_data_8.png"
    }
  ],
  propertyMedia: [
    {
      listingId: 1,
      media: [
        {
          id: 'img-0',
          url: '/fakeDB/listing_data_1.png',
          thumbnail: '/fakeDB/listing_data_1.png',
          mediaType: 'image',
          title: '',
        },
        {
          id: 'img-1',
          url: '/fakeDB/listing_data_2.png',
          thumbnail: '/fakeDB/listing_data_2.png',
          mediaType: 'image',
          title: '',
        },
        {
          id: 'img-2',
          url: '/fakeDB/listing_data_3.png',
          thumbnail: '/fakeDB/listing_data_3.png',
          mediaType: 'image',
          title: '',
        },
        {
          id: 'img-3',
          url: '/fakeDB/listing_data_4.png',
          thumbnail: '/fakeDB/listing_data_4.png',
          mediaType: 'image',
          title: '',
        },
        {
          id: 'vid-1',
          url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
          thumbnail: '/fakeDB/listing_data_1.png',
          mediaType: 'video',
          title: 'Hillary Court Lagos Walkthrough',
        },
        {
          id: 'vid-2',
          url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
          thumbnail: '/fakeDB/listing_data_2.png',
          mediaType: 'video',
          title: 'Amenities Tour',
        },
      ],
    },
  ],
  faqs: [
    {
      id: 1,
      question: "Who can use this platform?",
      answer: "Our platform is designed for residents, property developers, agents, facility managers, logistics providers, event organizers, and more— connecting them to services, listings, and project opportunities."
    },
    {
      id: 2,
      question: "Is subscription required for all services?",
      answer: "No, basic services are free to use. However, premium features like advanced project management tools, priority listing placement, and investment analytics require a subscription for enhanced functionality and exclusive access."
    },
    {
      id: 3,
      question: "Can I manage multiple services under one account?",
      answer: "Yes, absolutely! You can manage multiple services including property listings, facility management, project management, and event coordination all from a single dashboard with your unified account."
    },
    {
      id: 4,
      question: "How do I create a wallet?",
      answer: "Creating a wallet is simple. Go to your account settings, click on 'Payment & Wallet', then 'Create Wallet'. Follow the verification steps, and you'll be ready to make secure transactions on the platform."
    },
    {
      id: 5,
      question: "Who are the users of the Facility Management service?",
      answer: "Facility Management service is used by property owners, building managers, maintenance teams, tenants, and service providers who need to coordinate building operations, maintenance schedules, and facility resources efficiently."
    },
    {
      id: 6,
      question: "Is project management available now?",
      answer: "Yes, our project management feature is fully available! You can create projects, track progress, manage teams, allocate resources, and monitor timelines. Both basic and advanced project management tools are ready to use."
    },
    {
      id: 7,
      question: "Can I list my property on the platform?",
      answer: "Absolutely! Property listing is one of our core features. You can list residential, commercial, or short-let properties with detailed descriptions, photos, pricing, and availability. Our platform connects you with potential buyers, renters, and investors."
    }
  ],
  testimonials: [
    {
      id: 1,
      text: "Managing my residential estate has never been easier. The facility management feature helps us stay organized and responsive—residents are happier too!",
      author: "Daniel Samuel",
      role: "Estate Manager",
      avatar: "/assets/avatars/daniel.jpg"
    },
    {
      id: 2,
      text: "I use the logistics module for my delivery business, and the integrated insurance gives me peace of mind on every trip",
      author: "Fatima Y",
      role: "Logistics Manager",
      avatar: "/assets/avatars/fatima.jpg"
    },
    {
      id: 3,
      text: "The project management tools streamline communication between our teams and make project timelines so much more transparent.",
      author: "Emeka",
      role: "Construction Manager",
      avatar: "/assets/avatars/emeka.jpg"
    },
    {
      id: 4,
      text: "Amazing property management that has made my life so much easier. The team is professional and responsive to all needs.",
      author: "Sarah Johnson",
      role: "Property Owner",
      avatar: "/assets/avatars/sarah.jpg"
    },
    {
      id: 5,
      text: "The platform's event management features helped us organize our cultural festival seamlessly. Everything was coordinated perfectly!",
      author: "Kwame Asante",
      role: "Event Organizer",
      avatar: "/assets/avatars/kwame.jpg"
    },
    {
      id: 6,
      text: "As a real estate agent, the listing tools and lead management system have significantly improved my business efficiency.",
      author: "Aisha Okafor",
      role: "Real Estate Agent",
      avatar: "/assets/avatars/aisha.jpg"
    }
  ],
  teams: [
    {
      id: 1,
      name: "Mrs Charles John",
      role: "Chairman/Chief Executive Officer",
      image: "/assets/images/charles.png",
      bio: "Lorem ipsum dolor sit amet consectetur. Rhoncus scelerisque mollis mauris faucibus. Id magna rhoncus magna sagittis tristique pretium mauris libero. Fermentum sed posuere sit volutpate amet. Eget dis proin nunc mollibitum quis dignissim nulla cursus magna. Interdum scelerisque sed elit tempus in nunc nulla dolor sem. Ut nunc aliquam arcu amet nisl neque commodo ut vestibulum. Tellus velit lacus tristique leo eisu elit. Auctor suscipit elit tincidunt molestae ut magna vel ultrices ante. Facilisi cursus lorem sit placis. A nisl tincidunt lacus venenatis arcs. Nisl id ante nibsan purus pretium risqui condimentum blandit. Tempus faucibus imperdiet odio enus cursus elementum. Justo nibh blandit donec ullamcorper massa nu quentla libero. In ex est magna ullam lacells volutpate odales nunc nulla. Mauris elementum vivulo ipsum et libero cursque molid artu."
    },
    {
      id: 2,
      name: "Mr Samuel Nuel",
      role: "Chairman/Chief Executive Officer",
      image: "/assets/images/samuel.png",
      bio: "Lorem ipsum dolor sit amet consectetur. Rhoncus scelerisque mollis mauris faucibus. Id magna rhoncus magna sagittis tristique pretium mauris libero. Fermentum sed posuere sit volutpate amet. Eget dis proin nunc mollibitum quis dignissim nulla cursus magna. Interdum scelerisque sed elit tempus in nunc nulla dolor sem. Ut nunc aliquam arcu amet nisl neque commodo ut vestibulum. Tellus velit lacus tristique leo eisu elit. Auctor suscipit elit tincidunt molestae ut magna vel ultrices ante. Facilisi cursus lorem sit placis. A nisl tincidunt lacus venenatis arcs. Nisl id ante nibsan purus pretium risqui condimentum blandit. Tempus faucibus imperdiet odio enus cursus elementum. Justo nibh blandit donec ullamcorper massa nu quentla libero. In ex est magna ullam lacells volutpate odales nunc nulla. Mauris elementum vivulo ipsum et libero cursque molid artu."
    }
  ],
  stats: [
    {
      id: 1,
      value: "1000+",
      label: "Homes Built",
      icon: "/assets/icons/home.png"
    },
    {
      id: 2,
      value: "100+",
      label: "Projects",
      icon: "/assets/icons/project.png"
    },
    {
      id: 3,
      value: "1000+",
      label: "Global Clients",
      icon: "/assets/icons/client.png"
    },
    {
      id: 4,
      value: "100+",
      label: "Businesses",
      icon: "/assets/icons/business.png"
    }
  ],
  timelinePosts: [
    {
      id: 1,
      user: {
        name: "Charles Bankole",
        avatar: "/assets/images/samuel.png", // Using existing placeholder for now or consistent ones
        role: "Property Manager"
      },
      content: "Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum. erat sed curabitur euismod a odio magna condimentum.amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.",
      timestamp: "2025-05-20T10:30:00Z",
      likes: 1200,
      comments: [
        {
          id: 1,
          user: { 
            name: 'Benita Hellen', 
            avatar: '/assets/images/charles.png' 
          },
          date: '2025-06-16T11:00:00Z',
          content: 'Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.amet eget aliquam cursus placerat.',
          likes: 20,
          replies: 2,
          showLike: true,
          showHeart: true,
        },
        {
          id: 2,
          user: { 
            name: 'Janeth Felix', 
            avatar: '/assets/images/charles.png' 
          },
          date: '2025-06-16T12:30:00Z',
          content: 'Risus morbi erat sed curabitur euismod a odio magna condimentum.',
          likes: 8,
          replies: 0,
          showLike: false,
          showHeart: true,
        }
      ],
      shares: 240,
      image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1471&auto=format&fit=crop",
      type: "property_update"
    },
    {
      id: 2,
      user: {
        name: "Bonita Hellen",
        avatar: "/assets/images/charles.png",
        role: "Real Estate Agent"
      },
      content: "Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.amet eget aliquam cursus placerat.",
      timestamp: "2025-06-16T15:45:00Z",
      likes: 15000,
      comments: [
        {
          id: 3,
          user: { 
            name: 'Charles Bankole', 
            avatar: '/assets/images/samuel.png' 
          },
          date: '2025-06-16T16:00:00Z',
          content: 'Wow, this is stunning!',
          likes: 55,
          replies: 1,
          showLike: true,
          showHeart: false,
        }
      ],
      shares: 240,
      image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?q=80&w=1470&auto=format&fit=crop",
      type: "new_listing"
    },
    {
      id: 3,
      user: {
        name: "Bonita Hellen",
        avatar: "/assets/images/charles.png",
        role: "Construction Manager"
      },
      content: "Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.amet eget aliquam cursus placerat.",
      timestamp: "2025-06-16T09:15:00Z",
      likes: 1200,
      comments: [],
      shares: 240,
      images: [
        "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1470&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1470&auto=format&fit=crop", 
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1470&auto=format&fit=crop", 
      ],
      type: "project_update"
    },
    {
      id: 4,
      user: {
        name: "Bonita Hellen",
        avatar: "/assets/avatars/benita.jpg",
        role: "Logistics Manager"
      },
      content: "Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.amet eget aliquam cursus placerat.",
      timestamp: "2025-06-16T16:20:00Z",
      likes: 1400,
      comments: [],
      shares: 240,
      type: "logistics_update"
      // No images, text only
    },
    {
      id: 5,
      user: {
        name: "Michael Chen",
        avatar: "/assets/avatars/michael.jpg",
        role: "Facility Manager"
      },
      content: "Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.amet eget aliquam cursus placerat.",
      timestamp: "2025-06-15T11:00:00Z",
      likes: 3100,
      comments: [],
      shares: 50,
      images: [
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1470&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1453&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1470&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1470&auto=format&fit=crop",
           "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?q=80&w=1470&auto=format&fit=crop"
      ],
      type: "maintenance_update"
    },
    {
        id: 6,
        user: {
            name: "Charles Bankole",
            avatar: "/assets/images/samuel.png",
            role: "User"
        },
        content: "Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.",
        timestamp: "2025-05-20T12:00:00Z",
        likes: 85,
        comments: [],
        shares: 10,
        images: [
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1470&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1470&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1470&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1470&auto=format&fit=crop",
        ],
        type: "general"
    }
  ],
  postComments: {}, // Removed usage of this separate object in favor of nested comments in timelinePosts for simplicity as per new structure
  ads: [
    {
      id: 1,
      title: "Sunflower Oil",
      price: "₦5,732.00",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1470&auto=format&fit=crop",
      badge: "Ads"
    },
    {
      id: 2,
      title: "5 Bedroom Terrace",
      price: "₦90,000,000.00",
      description: "Felis sed amet eget aliquam cursus placerat. Risus morbi erat sed curabitur euismod a odio magna condimentum.",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1470&auto=format&fit=crop",
      tag: "Sell",
      badge: "Ads"
    },
    {
      id: 3,
      title: "Luxury Sofa Set",
      price: "₦450,000.00",
      description: "Experience comfort and style with our premium velvet sofa set. Perfect for your modern living room.",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1470&auto=format&fit=crop",
      badge: "Ads"
    },
    {
      id: 4,
      title: "Duplex in Lekki",
      price: "₦120,000,000.00",
      description: "A stunning 4-bedroom duplex with swimming pool and gym. Secure environment.",
      image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1453&auto=format&fit=crop",
      tag: "Rent",
      badge: "Ads"
    },
    {
      id: 5,
      title: "Smart 4k TV",
      price: "₦285,000.00",
      description: "Watch your favorite movies in crystal clear resolution. Smart features included.",
      image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=1470&auto=format&fit=crop",
      badge: "Ads"
    },
    {
      id: 6,
      title: "Office Complex",
      price: "₦850,000,000.00",
      description: "Prime office space in the heart of the business district. Ample parking.",
      image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1470&auto=format&fit=crop",
      tag: "Lease",
      badge: "Ads"
    }
  ]
};
