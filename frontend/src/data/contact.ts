export interface SocialLink {
  name: string;
  url: string;
}

export interface ContactInfo {
  email: string;
  instagramHandle: string;
  instagramLabel: string;
  portfolioUrl: string;
  socials: SocialLink[];
}

export const contactData: ContactInfo = {
  email: "vaibhavarya338@gmail.com",
  instagramHandle: "@vaibhav.aryaa",
  instagramLabel: "Instagram: @vaibhav.aryaa",
  portfolioUrl: "https://vaibhavarya.is-a.dev",
  socials: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/vaibhav-arya-737772324" },
    { name: "GitHub", url: "https://github.com/vaibhav-aryaaa" },
    { name: "Discord", url: "https://discord.com/users/1014795219830583356" },
    { name: "Instagram", url: "https://instagram.com/vaibhav.aryaa" }
  ]
};
