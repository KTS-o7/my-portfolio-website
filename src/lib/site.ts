import contactData from "@/data/contact.json";
import heroData from "@/data/hero.json";

const social = (platform: string) =>
  contactData.socialMedia.find((item) => item.platform === platform)?.url ?? "";

// Contact and profile links used across the shell and pages.
export const SITE = {
  name: heroData.name,
  email: contactData.email,
  bookingUrl: contactData.bookingUrl,
  resumeUrl: contactData.resumeUrl,
  phone: contactData.phone,
  whatsapp: contactData.whatsapp,
  github: social("github"),
  twitter: social("twitter"),
  linkedin: social("linkedin"),
};

export const NAV = [
  { title: "Projects", href: "/projects", match: ["/projects", "/work"] },
  { title: "Experience", href: "/experience", match: ["/experience"] },
  { title: "Writing", href: "/blog", match: ["/blog"] },
  { title: "About", href: "/about", match: ["/about"] },
  { title: "Lab", href: "/lab", match: ["/lab"] },
];

export type HubLink = { href: string; label: string };
