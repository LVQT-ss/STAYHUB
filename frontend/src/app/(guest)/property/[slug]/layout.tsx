import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const title = slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    title: title,
    description: `Book ${title} on StayHub. View photos, amenities, reviews, and room prices.`,
    openGraph: {
      title: `${title} | StayHub`,
      description: `Book ${title} on StayHub. View photos, amenities, reviews, and room prices.`,
      type: "website",
    },
  };
}

export default function PropertyLayout({ children }: Props) {
  return children;
}
