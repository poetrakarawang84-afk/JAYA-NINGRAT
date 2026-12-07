import heroWarehouseImg from '../assets/images/bsm_hero_warehouse_1790577715463.jpg';
import productOilImg from '../assets/images/bsm_product_oil_1790577728878.jpg';
import productPartsImg from '../assets/images/bsm_product_parts_1790577740282.jpg';
import workshopOwnerImg from '../assets/images/bsm_workshop_owner_1790577752304.jpg';
import bsmLogoImg from '../assets/images/pt_bsm_logo_1790669775414.jpg';

const ASSET_MAP: Record<string, string> = {
  '/src/assets/images/bsm_hero_warehouse_1790577715463.jpg': heroWarehouseImg,
  '/src/assets/images/bsm_product_oil_1790577728878.jpg': productOilImg,
  '/src/assets/images/bsm_product_parts_1790577740282.jpg': productPartsImg,
  '/src/assets/images/bsm_workshop_owner_1790577752304.jpg': workshopOwnerImg,
  '/src/assets/images/pt_bsm_logo_1790669775414.jpg': bsmLogoImg
};

export const DEFAULT_WORKSHOP_AVATAR = workshopOwnerImg;

export function resolveAssetUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  return ASSET_MAP[trimmed] || trimmed;
}
