import type { Category, HeroSlide, Product, Testimonial } from '~/types'

export const heroSlides: HeroSlide[] = [
  { id: 'express', enabled: true, eyebrow: 'Express Tradecom', headline: 'Modern Solutions for', highlightedText: 'Brighter Spaces.', copy: 'Explore lighting, ceiling fans, home automation and electrical products for homes and workplaces.', ctaLabel: 'Explore Products', destination: '/products', image: '/images/home/hero-1-express.png', alt: 'Modern living room with ring pendant lights', mobileImagePosition: 'right center' },
  { id: 'ambiance', enabled: true, eyebrow: 'Ambiance', headline: 'Decorative Lighting by', highlightedText: 'Ambiance', copy: 'Discover lighting that brings character to living rooms, dining areas and hospitality interiors.', ctaLabel: 'Explore Ambiance', destination: '/ambiance', image: '/images/home/hero-2-ambiance.png', alt: 'Amber glass pendants over a dining table', mobileImagePosition: 'right center' },
  { id: 'fans', enabled: true, eyebrow: 'Ceiling Fans', headline: 'Ceiling Fans for', highlightedText: 'Modern Interiors', copy: 'Browse ceiling fan designs for living spaces and workplaces.', ctaLabel: 'Explore Ceiling Fans', destination: '/products/ceiling-fans', image: '/images/home/hero-3-fans.png', alt: 'Black ceiling fan in a modern living room', mobileImagePosition: 'right center' },
  { id: 'electrical', enabled: true, eyebrow: 'Electrical Products', headline: 'Switches, Switchgear &', highlightedText: 'Electrical Products', copy: 'Explore switches, switchgear and other electrical products for your project.', ctaLabel: 'Browse Electrical Products', destination: '/products/electrical-products', image: '/images/home/hero-4-electrical.png', alt: 'Switch plate, MCB and socket on a stone shelf', mobileImagePosition: 'right center' },
  { id: 'automation', enabled: true, eyebrow: 'Home Automation', headline: 'Home Automation for', highlightedText: 'Everyday Control', copy: 'Discover controls for lighting and other connected features in your space.', ctaLabel: 'Explore Home Automation', destination: '/products/home-automation', image: '/images/home/hero-5-automation.png', alt: 'Wall-mounted home automation touch control panel', mobileImagePosition: 'right center' }
]

export const categories: Category[] = [
  { id: '1', name: 'Lighting', slug: 'lighting', image: '/images/home/hero-1-express.png', subcategories: [{ id: '11', name: 'Indoor', slug: 'indoor' }, { id: '12', name: 'Outdoor', slug: 'outdoor' }] },
  { id: '2', name: 'Decorative Lighting', slug: 'decorative-lighting', image: '/images/home/hero-2-ambiance.png', subcategories: [{ id: '21', name: 'Pendant', slug: 'pendant' }] },
  { id: '3', name: 'Ceiling Fans', slug: 'ceiling-fans', image: '/images/home/hero-3-fans.png', subcategories: [{ id: '31', name: 'Designer', slug: 'designer' }] },
  { id: '4', name: 'Home Automation', slug: 'home-automation', image: '/images/home/hero-5-automation.png', subcategories: [{ id: '41', name: 'Controls', slug: 'controls' }] },
  { id: '5', name: 'Switchgears', slug: 'switchgears', image: '/images/home/hero-4-electrical.png', subcategories: [{ id: '51', name: 'MCB', slug: 'mcb' }] },
  { id: '6', name: 'Electrical Products', slug: 'electrical-products', image: '/images/home/hero-4-electrical.png', subcategories: [{ id: '61', name: 'Switches', slug: 'switches' }] }
]

export const products: Product[] = [
  {
    id: '1', name: 'Halo Ring Pendant', slug: 'halo-ring-pendant', category: 'Decorative Lighting', subcategory: 'Pendant',
    image: '/images/home/hero-2-ambiance.png', gallery: ['/images/home/hero-2-ambiance.png'], brand: 'Ambiance',
    description: 'A sculptural statement pendant for refined contemporary interiors.',
    overview: 'Halo Ring Pendant combines efficient illumination with a clean geometric profile. Designed for hospitality and residential projects, it creates balanced ambient light while acting as a visual focal point.',
    application: ['Residential', 'Commercial', 'Hospitality'], finish: ['Black', 'Brass'], features: ['Energy Efficient LED', 'Easy Installation', 'Modern Design', 'Ideal for Multiple Spaces'],
    specs: { Brand: 'Ambiance', Category: 'Decorative Lighting', Application: 'Residential / Hospitality', 'Mounting Type': 'Suspended', Material: 'Metal / Acrylic', Finish: 'Black / Brass' },
    variants: [{ name: 'Finish', value: 'Black' }, { name: 'Finish', value: 'Brass' }],
    documents: [{ name: 'Halo Ring Datasheet', url: '/documents/halo-ring.pdf', type: 'Datasheet' }],
    isAmbiance: true, createdAt: '2026-01-12'
  },
  {
    id: '2', name: 'Aero Designer Fan', slug: 'aero-designer-fan', category: 'Ceiling Fans', subcategory: 'Designer',
    image: '/images/home/hero-3-fans.png', gallery: ['/images/home/hero-3-fans.png'], brand: 'Express',
    description: 'A slim three-blade fan with quiet, efficient operation.',
    overview: 'Aero Designer Fan is engineered for comfortable airflow and a minimal modern appearance.',
    application: ['Residential', 'Commercial'], finish: ['Black', 'White'], features: ['Energy Efficient', 'Quiet Operation', 'Remote Ready', 'Modern Design'],
    specs: { Brand: 'Express', Category: 'Ceiling Fans', Application: 'Residential / Commercial', 'Mounting Type': 'Ceiling', Material: 'Metal / ABS', Finish: 'Black / White' },
    variants: [{ name: 'Blade Finish', value: 'Black' }], documents: [], createdAt: '2026-02-08'
  },
  {
    id: '3', name: 'Smart Home Panel', slug: 'smart-home-panel', category: 'Home Automation', subcategory: 'Controls',
    image: '/images/home/hero-5-automation.png', gallery: ['/images/home/hero-5-automation.png'], brand: 'Express',
    description: 'A clean wall-mounted panel for everyday smart home controls.',
    overview: 'Smart Home Panel brings key connected controls together in a simple, modern interface.',
    application: ['Residential', 'Hospitality'], finish: ['Black'], features: ['Touch Control', 'Scene Settings', 'Modern Design', 'Easy Installation'],
    specs: { Brand: 'Express', Category: 'Home Automation', Application: 'Residential / Hospitality', 'Mounting Type': 'Wall mounted', Material: 'Glass', Finish: 'Black' },
    variants: [{ name: 'Finish', value: 'Black' }], documents: [], createdAt: '2026-02-15'
  },
  {
    id: '4', name: 'Track Light', slug: 'track-light', category: 'Decorative Lighting', subcategory: 'Indoor',
    image: '/images/home/hero-2-ambiance.png', gallery: ['/images/home/hero-2-ambiance.png'], brand: 'Express',
    description: 'Directional lighting for highlighting interiors and displays.',
    overview: 'Track Light offers flexible directional illumination for residential and commercial applications.',
    application: ['Residential', 'Commercial', 'Hospitality'], finish: ['Black'], features: ['Directional Beam', 'LED Compatible', 'Flexible Placement', 'Modern Design'],
    specs: { Brand: 'Express', Category: 'Decorative Lighting', Application: 'Residential / Commercial', 'Mounting Type': 'Track mounted', Material: 'Aluminium', Finish: 'Black' },
    variants: [{ name: 'Finish', value: 'Black' }], documents: [], createdAt: '2026-02-16'
  },
  {
    id: '5', name: 'MCB - 32A', slug: 'mcb-32a', category: 'Switchgears', subcategory: 'MCB',
    image: '/images/home/hero-4-electrical.png', gallery: ['/images/home/hero-4-electrical.png'], brand: 'Express',
    description: 'A compact circuit protection solution for electrical installations.',
    overview: 'This miniature circuit breaker is designed for dependable protection in compatible electrical installations.',
    application: ['Residential', 'Commercial'], finish: ['White'], features: ['Circuit Protection', 'Compact Design', 'Easy Installation', 'Reliable Operation'],
    specs: { Brand: 'Express', Category: 'Switchgears', Application: 'Residential / Commercial', 'Mounting Type': 'DIN rail', Material: 'Electrical grade polymer', Finish: 'White' },
    variants: [{ name: 'Rating', value: '32A' }], documents: [], createdAt: '2026-02-17'
  },
  {
    id: '6', name: 'Modular Switch - 6M', slug: 'modular-switch-6m', category: 'Electrical Products', subcategory: 'Switches',
    image: '/images/home/hero-4-electrical.png', gallery: ['/images/home/hero-4-electrical.png'], brand: 'Express',
    description: 'A modular switch for a clean, contemporary electrical finish.',
    overview: 'Modular Switch - 6M is designed for coordinated installation with compatible modular plates and accessories.',
    application: ['Residential', 'Commercial', 'Hospitality'], finish: ['White'], features: ['Modular Format', 'Smooth Operation', 'Clean Finish', 'Easy Installation'],
    specs: { Brand: 'Express', Category: 'Electrical Products', Application: 'Residential / Commercial', 'Mounting Type': 'Wall mounted', Material: 'Electrical grade polymer', Finish: 'White' },
    variants: [{ name: 'Module', value: '6M' }], documents: [], createdAt: '2026-02-18'
  }
]

// Placeholder testimonials, hard-coded until real ones are available. Replace the text and names here.
export const testimonials: Testimonial[] = [
  { id: '1', author: 'Rajesh Sharma', designation: 'Owner', company: 'Sharma Electricals, Raipur', text: 'We have been sourcing switches and lighting from Express Tradecom for years. The range is wide, the quality is dependable and deliveries are always on time.' },
  { id: '2', author: 'Priya Verma', designation: 'Interior Designer', company: 'Verma Design Studio', text: 'Their decorative lighting collection made it easy to find the right fit for my clients. The team understands project needs and responds quickly.' },
  { id: '3', author: 'Amit Agrawal', designation: 'Contractor', company: 'Agrawal Projects', text: 'For large site orders, Express Tradecom has been a reliable partner. Good pricing, genuine products and helpful support whenever we need it.' },
  { id: '4', author: 'Neha Singh', designation: 'Homeowner', company: 'Bhilai', text: 'I upgraded my home with ceiling fans and smart controls from here. The staff guided me well and the installation advice was very useful.' },
  { id: '5', author: 'Sandeep Jain', designation: 'Retailer', company: 'Jain Hardware & Electricals', text: 'Stocking their products has been good for my business. Customers trust the brands and the after-sales support is quick and honest.' },
  { id: '6', author: 'Kavita Patel', designation: 'Architect', company: 'Patel & Associates', text: 'Clear catalogues, genuine specifications and a team that follows up. It makes specifying electrical and lighting products much simpler.' }
]
