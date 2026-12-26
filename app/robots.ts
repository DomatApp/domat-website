import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/api/", "/admin/", "/szkola/"],
    },
    sitemap: "https://do-mat.pl/sitemap.xml",
  };
}
