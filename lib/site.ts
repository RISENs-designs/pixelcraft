// Phase 1 content lives here. Phase 2 moves it into the database so the owner can edit it.
export const SITE = {
  name: "Pixel Craft",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "pixelcraftsdesignstudio@gmail.com",
  phone: "+91 8848913042",
  whatsapp:
    "https://wa.me/918848913042?text=" +
    encodeURIComponent("Hello Pixel Craft! I'm interested in your services. I would like to discuss a project."),
};

export const mailto = (subject: string) => `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`;
export const waAbout = (topic: string) =>
  "https://wa.me/918848913042?text=" + encodeURIComponent(`Hello Pixel Craft! I would like to discuss ${topic}.`);

export const NAV = [
  ["Home", "/#home"], ["About", "/#about"], ["Services", "/services"],
  ["Our Work", "/#work"], ["Contact", "/#contact"],
] as const;

export const SERVICES = [
  { name: "Video Editing", line: "Cuts with rhythm, colour and story.", items: ["Cinematic editing", "Promotional videos", "Music videos", "Wedding films", "Social media reels", "YouTube videos", "Lyric videos", "Commercial ads", "Motion graphics", "Colour grading"] },
  { name: "Graphic Design & Posters", line: "Visuals that get noticed and remembered.", items: ["Promotional posters", "Event posters", "Church posters", "Business ads", "Social media designs", "Branding materials", "Festival posters", "Digital invitations", "Creative campaigns"] },
  { name: "Momentos & Custom Designs", line: "Keepsakes designed around the occasion.", items: ["Custom momentos", "Trophies and awards", "Event souvenirs", "Certificates", "Personalised gifts", "Commemorative designs", "Custom printing designs"] },
  { name: "Web Development", line: "Fast, responsive sites and applications.", items: ["Business websites", "Portfolio websites", "E-commerce", "Landing pages", "Web applications", "Custom solutions", "UI/UX design"] },
  { name: "Cybersecurity", line: "Practical security work and awareness.", items: ["Security awareness", "Assessment demonstrations", "Website security solutions", "Security research", "Network security demonstrations", "Educational projects"] },
  { name: "AI Generation", line: "AI-assisted ideas, directed by people.", items: ["AI images", "AI video", "AI advertisements", "Creative campaigns", "Visual concepts", "Branding concepts", "Content creation"] },
];

export const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
