/**
 * BICA Global Product Image Placeholder
 * Use this wherever a product image is displayed.
 * Never show broken images.
 */

// Inline SVG as a data URL — no external dependency, always works
export const DEFAULT_PRODUCT_IMAGE_URL =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23F4F4F4'/%3E%3Crect x='20' y='20' width='360' height='360' rx='12' fill='white' stroke='%23E0E0E0' stroke-width='1.5'/%3E%3Cg transform='translate(130,100)'%3E%3Crect x='10' y='30' width='120' height='90' rx='6' fill='%23E8EEF4' stroke='%23B0C4D8' stroke-width='1.5'/%3E%3Crect x='0' y='20' width='140' height='12' rx='4' fill='%23C8D8E8'/%3E%3Crect x='20' y='120' width='100' height='8' rx='3' fill='%23D0DCE8'/%3E%3Crect x='35' y='50' width='70' height='50' rx='4' fill='%23D8E6F0'/%3E%3Ccircle cx='20' cy='130' r='8' fill='%23A0B8CC'/%3E%3Ccircle cx='120' cy='130' r='8' fill='%23A0B8CC'/%3E%3C/g%3E%3Ctext x='200' y='265' text-anchor='middle' font-family='Arial,sans-serif' font-size='11' fill='%236B6B6B' font-weight='600' letter-spacing='1'%3EPRODUCT IMAGE COMING SOON%3C/text%3E%3Ctext x='200' y='310' text-anchor='middle' font-family='Arial,sans-serif' font-size='22' font-weight='900' fill='%23003A70'%3EBICA%3C/text%3E%3Ctext x='223' y='310' text-anchor='middle' font-family='Arial,sans-serif' font-size='22' font-weight='900' fill='%23FFD100'%3E.%3C/text%3E%3Ctext x='200' y='328' text-anchor='middle' font-family='Arial,sans-serif' font-size='9' fill='%23A0A0A0' letter-spacing='2'%3EAUTOMOTIVE CARE%3C/text%3E%3C/svg%3E";

/**
 * Returns the best available image URL for a product.
 * Falls back to the BICA placeholder if no valid image exists.
 */
export function getProductImageUrl(product) {
  if (!product) return DEFAULT_PRODUCT_IMAGE_URL;
  if (product.image_url && !product.image_url.includes('via.placeholder.com')) {
    return product.image_url;
  }
  if (product.images?.length > 0) return product.images[0];
  return DEFAULT_PRODUCT_IMAGE_URL;
}

/**
 * Returns true if the product is using the placeholder (no real image).
 */
export function isUsingPlaceholder(product) {
  if (!product) return true;
  if (product.image_url && !product.image_url.includes('via.placeholder.com')) return false;
  if (product.images?.length > 0) return false;
  return true;
}