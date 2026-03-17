import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/host/", "/account/", "/api/"],
    },
    sitemap: "https://stayhub.vn/sitemap.xml",
  };
}
