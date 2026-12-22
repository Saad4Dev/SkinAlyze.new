const images: Record<string, string> = {
  Cleanser: "gentle-cleanser",
  Moisturizer: "barrier-cream",
  Sunscreen: "sun-fluid",
  Serum: "skincare-still-life",
  Toner: "gentle-cleanser",
  Treatment: "barrier-care",
  Other: "simple-ritual",
};
export default function ProductArtwork({
  category,
  compact = false,
}: {
  category: string;
  compact?: boolean;
}) {
  return (
    <img
      className={compact ? "ritual-product-image" : "shelf-product-image"}
      src={`/images/${images[category] || images.Other}.webp`}
      alt={
        compact
          ? ""
          : `${category} category illustration; not a photo of your specific product`
      }
      loading="lazy"
      width="900"
      height="600"
    />
  );
}
