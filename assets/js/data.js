// Ajay's Art - Static fallback data
// Used when Supabase is not configured or for demo/preview purposes.

export const FALLBACK_PRODUCTS = [
  {
    id: 'p1',
    title: 'Sunset in Ochre',
    description: 'Original acrylic on canvas. Warm tones capturing a golden hour landscape.',
    price: 450,
    category: 'Original Paintings',
    image_url: 'assets/img/placeholder-art-1.jpg',
    status: 'active',
  },
  {
    id: 'p2',
    title: 'Blue Reverie',
    description: 'Watercolour study on archival paper. Limited edition print available.',
    price: 180,
    category: 'Prints',
    image_url: 'assets/img/placeholder-art-2.jpg',
    status: 'active',
  },
  {
    id: 'p3',
    title: 'The Still Garden',
    description: 'Ink and wash on watercolour paper. Framed, ready to hang.',
    price: 320,
    category: 'Original Paintings',
    image_url: 'assets/img/placeholder-art-3.jpg',
    status: 'active',
  },
  {
    id: 'p4',
    title: 'Terracotta Study No. 3',
    description: 'Mixed media on board. Textured surface with earthy tones.',
    price: 520,
    category: 'Original Paintings',
    image_url: 'assets/img/placeholder-art-1.jpg',
    status: 'active',
  },
  {
    id: 'p5',
    title: 'Morning Light Print',
    description: 'Giclée print on fine art paper. Numbered edition of 50.',
    price: 95,
    category: 'Prints',
    image_url: 'assets/img/placeholder-art-2.jpg',
    status: 'active',
  },
  {
    id: 'p6',
    title: 'Beginner Watercolour Kit',
    description: 'Curated set of paints, brushes, and paper for beginners. As used in class.',
    price: 65,
    category: 'Art Supplies',
    image_url: 'assets/img/placeholder-art-3.jpg',
    status: 'active',
  },
];

export const CLASSES = [
  {
    title: 'Watercolour Foundations',
    description: 'Learn the fundamentals of watercolour: colour mixing, wet-on-wet, and composition basics.',
    schedule: 'Tuesday & Thursday, 10am – 12pm',
    duration: '8 weeks',
    price: 320,
    level: 'Beginner',
    spots: 8,
  },
  {
    title: 'Acrylic Painting',
    description: 'Explore acrylics from basic techniques to layering, texture, and bold expression.',
    schedule: 'Wednesday, 6pm – 8:30pm',
    duration: '8 weeks',
    price: 320,
    level: 'All Levels',
    spots: 10,
  },
  {
    title: 'Drawing & Sketching',
    description: 'Build confident drawing skills — line, tone, perspective, and observational drawing.',
    schedule: 'Saturday, 9am – 11:30am',
    duration: '6 weeks',
    price: 240,
    level: 'Beginner to Intermediate',
    spots: 12,
  },
  {
    title: 'Kids Creative Art',
    description: 'Fun, structured art classes for children aged 6–12. Mixed media and imaginative projects.',
    schedule: 'Saturday, 1pm – 2:30pm',
    duration: 'Term-based (10 weeks)',
    price: 280,
    level: 'Children (6–12)',
    spots: 8,
  },
];

export const WORKSHOPS = [
  {
    title: 'Portrait in Watercolour',
    date: 'Saturday 19 July 2025',
    time: '10am – 4pm',
    price: 120,
    description: 'A full-day workshop exploring portraiture in watercolour. All materials provided.',
    spots: 8,
  },
  {
    title: 'Botanical Illustration',
    date: 'Sunday 3 August 2025',
    time: '10am – 2pm',
    price: 95,
    description: 'Learn to capture the detail and delicacy of botanical subjects with pen and watercolour.',
    spots: 10,
  },
  {
    title: 'Landscape in Acrylics',
    date: 'Saturday 23 August 2025',
    time: '9am – 3pm',
    price: 110,
    description: 'Paint an expressive landscape using palette knives and brushwork. Beginner friendly.',
    spots: 10,
  },
];

export const TESTIMONIALS = [
  {
    name: 'Sarah M.',
    text: 'Ajay is a wonderful teacher — patient, encouraging, and genuinely talented. I went from complete beginner to finishing pieces I am proud of in just one term.',
  },
  {
    name: 'Tom K.',
    text: 'The watercolour workshop was one of the best days I have had in years. Small group, beautiful studio, and real skill shared. Highly recommend.',
  },
  {
    name: 'Priya R.',
    text: 'My daughter has been attending the kids class for two terms. She absolutely loves it and her confidence has grown so much. Thank you Ajay!',
  },
];

export const GALLERY_IMAGES = [
  { src: 'assets/img/placeholder-art-1.jpg', title: 'Sunset in Ochre', medium: 'Acrylic on canvas' },
  { src: 'assets/img/placeholder-art-2.jpg', title: 'Blue Reverie', medium: 'Watercolour on paper' },
  { src: 'assets/img/placeholder-art-3.jpg', title: 'The Still Garden', medium: 'Ink and wash' },
  { src: 'assets/img/placeholder-art-1.jpg', title: 'Terracotta Study', medium: 'Mixed media' },
  { src: 'assets/img/placeholder-art-2.jpg', title: 'Morning Light', medium: 'Watercolour' },
  { src: 'assets/img/placeholder-art-3.jpg', title: 'River Study', medium: 'Ink on paper' },
  { src: 'assets/img/placeholder-art-1.jpg', title: 'Golden Field', medium: 'Acrylic on board' },
  { src: 'assets/img/placeholder-art-2.jpg', title: 'Urban Sketch', medium: 'Pen and wash' },
  { src: 'assets/img/placeholder-art-3.jpg', title: 'Still Life', medium: 'Oil on canvas' },
];
