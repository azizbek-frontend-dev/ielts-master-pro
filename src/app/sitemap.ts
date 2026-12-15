import type { MetadataRoute } from "next";

const BASE_URL = "https://www.ielts-pro-ai.uz";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${BASE_URL}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/login`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}