import { FoodCategory } from '../types';

export interface FoodProduct {
  name: string;
  brand?: string;
  category?: FoodCategory;
  imageUrl?: string;
  ingredients?: string;
  nutritionGrade?: string;
  allergens?: string[];
  packageQuantity?: string;
  servingSize?: string;
  rawProductData?: OpenFoodFactsResponse['product'];
}

interface OpenFoodFactsResponse {
  status: number;
  status_verbose: string;
  product?: {
    product_name?: string;
    product_name_en?: string;
    brands?: string;
    categories?: string;
    categories_tags?: string[];
    categories_hierarchy?: string[];
    main_category?: string;
    main_category_en?: string;
    food_groups?: string;
    food_groups_tags?: string[];
    image_url?: string;
    image_front_url?: string;
    ingredients_text?: string;
    ingredients_text_en?: string;
    nutrition_grade_fr?: string;
    allergens?: string;
    allergens_tags?: string[];
    quantity?: string;
    serving_size?: string;
    nutriscore_grade?: string;
    packaging?: string;
    packaging_tags?: string[];
    labels?: string;
    labels_tags?: string[];
    stores?: string;
    expiration_date?: string;
    best_before_date?: string;
    conservation_conditions?: string;
    conservation_conditions_en?: string;
    origins?: string;
    manufacturing_places?: string;
    stores_tags?: string[];
  };
}

export class FoodIdentificationService {
  private readonly baseUrl = 'https://world.openfoodfacts.org/api/v0';

  async identifyFood(barcode: string): Promise<FoodProduct | null> {
    try {
      const response = await fetch(`${this.baseUrl}/product/${barcode}.json`);
      if (!response.ok) return null;
      const data: OpenFoodFactsResponse = await response.json();
      if (data.status !== 1 || !data.product) return null;
      return this.parseProduct(data.product);
    } catch (error) {
      return null;
    }
  }

  private parseProduct(product: OpenFoodFactsResponse['product']): FoodProduct {
    if (!product) throw new Error('No product data');
    const name = product.product_name_en || product.product_name || 'Unknown Product';
    const brand = product.brands?.split(',')[0]?.trim();
    const category = this.mapCategory(product);
    const imageUrl = product.image_front_url || product.image_url;
    const ingredients = product.ingredients_text_en || product.ingredients_text;
    const nutritionGrade = product.nutriscore_grade || product.nutrition_grade_fr;
    const allergens = product.allergens_tags
      ?.map(tag => tag.replace('en:', '').replace('-', ' '))
      .filter(allergen => allergen && allergen !== 'none') || [];
    return {
      name: brand ? `${brand} ${name}` : name,
      brand,
      category,
      imageUrl,
      ingredients,
      nutritionGrade: nutritionGrade?.toUpperCase(),
      allergens,
      packageQuantity: product.quantity,
      servingSize: product.serving_size,
      rawProductData: product
    };
  }

  private mapCategory(product: OpenFoodFactsResponse['product']): FoodCategory {
    if (!product) return FoodCategory.OTHER;
    const allCategories = [
      ...(product.categories_tags || []),
      ...(product.categories_hierarchy || []),
      product.main_category || '',
      product.main_category_en || '',
      product.food_groups || '',
      ...(product.food_groups_tags || []),
      ...(product.packaging_tags || []),
      ...(product.labels_tags || []),
      ...(product.stores_tags || [])
    ].join(' ').toLowerCase();

    if (allCategories.includes('frozen')) return FoodCategory.FROZEN;
    if (allCategories.includes('canned') || allCategories.includes('tinned')) return FoodCategory.CANNED;
    if (allCategories.includes('pasta') || allCategories.includes('noodle') || allCategories.includes('cereal') || allCategories.includes('bread') || allCategories.includes('rice') || allCategories.includes('grain')) return FoodCategory.GRAINS;
    if (allCategories.includes('beverage') || allCategories.includes('drink') || allCategories.includes('juice') || allCategories.includes('soda') || allCategories.includes('water') || allCategories.includes('tea') || allCategories.includes('coffee')) return FoodCategory.BEVERAGES;
    if (allCategories.includes('dairy') || allCategories.includes('milk') || allCategories.includes('cheese') || allCategories.includes('yogurt') || allCategories.includes('butter')) return FoodCategory.DAIRY;
    if (allCategories.includes('meat') || allCategories.includes('fish') || allCategories.includes('seafood') || allCategories.includes('chicken') || allCategories.includes('pork') || allCategories.includes('beef')) return FoodCategory.MEAT;
    if (allCategories.includes('fruit') || allCategories.includes('apple') || allCategories.includes('banana') || allCategories.includes('orange') || allCategories.includes('berry')) return FoodCategory.FRUITS;
    if (allCategories.includes('vegetable') || allCategories.includes('tomato') || allCategories.includes('lettuce') || allCategories.includes('carrot') || allCategories.includes('onion') || allCategories.includes('pepper')) return FoodCategory.VEGETABLES;
    if (allCategories.includes('snack') || allCategories.includes('chocolate') || allCategories.includes('cookie') || allCategories.includes('candy')) return FoodCategory.SNACKS;
    return FoodCategory.OTHER;
  }

  inferExpiryDate(product: OpenFoodFactsResponse['product']): Date | null {
    if (!product) return null;
    if (product.expiration_date) {
      try {
        return new Date(product.expiration_date);
      } catch {}
    }
    if (product.best_before_date) {
      try {
        return new Date(product.best_before_date);
      } catch {}
    }
    return null;
  }

  getSuggestedExpiryDays(product: FoodProduct, rawProduct?: OpenFoodFactsResponse['product']): number {
    if (rawProduct) {
      const actualExpiry = this.inferExpiryDate(rawProduct);
      if (actualExpiry && actualExpiry > new Date()) {
        const daysFromNow = Math.ceil((actualExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        return Math.max(1, daysFromNow);
      }
    }
    switch (product.category) {
      case FoodCategory.DAIRY:
        return 7;
      case FoodCategory.MEAT:
        return 3;
      case FoodCategory.VEGETABLES:
        return 7;
      case FoodCategory.FRUITS:
        return 7;
      case FoodCategory.GRAINS:
        return 365;
      case FoodCategory.BEVERAGES:
        return 365;
      case FoodCategory.SNACKS:
        return 180;
      case FoodCategory.FROZEN:
        return 180;
      case FoodCategory.CANNED:
        return 1460;
      default:
        return 30;
    }
  }
}

export const foodIdentificationService = new FoodIdentificationService();
export default foodIdentificationService;


