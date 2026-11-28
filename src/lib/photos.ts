/**
 * Editorial image selection for destination cards.
 *
 * Photography is credited and locally hosted (see public/images/CREDITS.md).
 * Mapping by slug keeps the seed data clean: a destination's image is a
 * presentation concern, and an unmapped destination still renders correctly
 * with no image rather than showing a broken placeholder.
 */
import type { StaticImageData } from "next/image";
import heroHimalaya from "../../public/images/hero-himalaya.webp";
import pokhara from "../../public/images/pokhara.webp";
import kathmandu from "../../public/images/kathmandu.webp";
import chitwan from "../../public/images/chitwan.webp";
import lumbini from "../../public/images/lumbini.webp";
import mustang from "../../public/images/mustang.webp";
import everest from "../../public/images/everest.webp";
import festival from "../../public/images/festival.webp";
import karnali from "../../public/images/karnali.webp";
import trekking from "../../public/images/trekking.webp";

export const HERO_IMAGE = heroHimalaya;

/** Alt text is edited, not generated from filenames. */
export const IMAGE_ALT: Record<string, string> = {
  "/images/hero-himalaya.webp": "Snow peaks of the Annapurna range rising above a green valley",
  "/images/pokhara.webp": "Phewa Lake at dawn with the Annapurna range behind Pokhara",
  "/images/kathmandu.webp": "Temples and busy streets in the Kathmandu valley",
  "/images/chitwan.webp": "A wild elephant in the grasslands of Chitwan National Park",
  "/images/lumbini.webp": "The sacred gardens and monument at Lumbini",
  "/images/mustang.webp": "The arid high-altitude landscape of Upper Mustang",
  "/images/everest.webp": "A glaciated Himalayan peak in the Everest region",
  "/images/festival.webp": "Akash Bhairab during the Indra Jatra festival in Kathmandu",
  "/images/karnali.webp": "Rara Lake reflecting the sky in Karnali province",
  "/images/trekking.webp": "A mountain valley and village on a Nepal trekking route",
};

/** Slug or district -> local image. Keys match the seed slugs where possible. */
const BY_SLUG: Record<string, StaticImageData> = {
  pokhara: pokhara,
  "kathmandu-valley": kathmandu,
  "mustang-lo manthang": mustang,
  "rara-tal": karnali,
  lumbini: lumbini,
  "shey-phoksundo": trekking,
  "tsum-valley": trekking,
  "nar-phu": trekking,
};

const BY_DISTRICT: Record<string, StaticImageData> = {
  KASKI: pokhara,
  KATHMANDU: kathmandu,
  MUSTANG: mustang,
  MUGU: karnali,
  RUPANDEHI: lumbini,
  CHITWAN: chitwan,
  SOLUKHUMBU: everest,
};

export function imageFor(slug: string, district: string): StaticImageData | undefined {
  return BY_SLUG[slug] ?? BY_DISTRICT[district] ?? undefined;
}

export const INSPIRATION_IMAGES = [karnali, festival, trekking] as const;
export const PLACE_IMAGES = [pokhara, kathmandu, chitwan, lumbini] as const;

export function imageSrc(image: StaticImageData): string {
  return image.src;
}
