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
  rawProductData?: OpenFoodFactsResponse['product']; // Store raw data for advanced processing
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

  /**
   * Look up food product by barcode
   */
  async identifyFood(barcode: string): Promise<FoodProduct | null> {
    try {
      console.log('🔍 Looking up food product for barcode:', barcode);
      
      const response = await fetch(`${this.baseUrl}/product/${barcode}.json`);
      
      if (!response.ok) {
        console.warn(`❌ API request failed: ${response.status}`);
        return null;
      }

      const data: OpenFoodFactsResponse = await response.json();
      
      if (data.status !== 1 || !data.product) {
        console.log('ℹ️ Product not found in database');
        return null;
      }

      console.log('✅ Product found:', data.product);
      
      return this.parseProduct(data.product);
    } catch (error) {
      console.error('❌ Error identifying food:', error);
      return null;
    }
  }

  /**
   * Parse Open Food Facts product data into our format
   */
  private parseProduct(product: OpenFoodFactsResponse['product']): FoodProduct {
    if (!product) throw new Error('No product data');

    // Get best available name
    const name = product.product_name_en || product.product_name || 'Unknown Product';
    
    // Get brand
    const brand = product.brands?.split(',')[0]?.trim();
    
    // Determine category from Open Food Facts categories
    const category = this.mapCategory(product);
    
    // Get best image URL
    const imageUrl = product.image_front_url || product.image_url;
    
    // Get ingredients
    const ingredients = product.ingredients_text_en || product.ingredients_text;
    
    // Get nutrition grade
    const nutritionGrade = product.nutriscore_grade || product.nutrition_grade_fr;
    
    // Parse allergens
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
      rawProductData: product // Store raw data for advanced processing
    };
  }

  /**
   * Map Open Food Facts categories to our FoodCategory enum using multiple data sources
   */
  private mapCategory(product: OpenFoodFactsResponse['product']): FoodCategory {
    if (!product) return FoodCategory.OTHER;

    // Collect all category information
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

    console.log('🏷️ Category analysis for', product.product_name, ':', {
      categories_tags: product.categories_tags,
      main_category: product.main_category_en || product.main_category,
      food_groups: product.food_groups,
      packaging: product.packaging_tags,
      full_analysis: allCategories
    });

    // Priority-based category detection
    
    // 1. Check packaging first (most reliable for frozen/canned)
    if (allCategories.includes('frozen') || allCategories.includes('surgelé')) {
      console.log('✅ Category: FROZEN (packaging-based)');
      return FoodCategory.FROZEN;
    }
    
    if (allCategories.includes('canned') || allCategories.includes('tinned') || 
        allCategories.includes('conserve') || allCategories.includes('en-boite') ||
        allCategories.includes('preserved') || allCategories.includes('en-bocal')) {
      console.log('✅ Category: CANNED (packaging-based)');
      return FoodCategory.CANNED;
    }

    // 2. Grains and cereals (CHECK EARLY - especially pasta)
    if (allCategories.includes('pasta') || allCategories.includes('pâte') ||
        allCategories.includes('en-pasta') || allCategories.includes('en-pastas') ||
        allCategories.includes('noodle') || allCategories.includes('nouille') ||
        allCategories.includes('spaghetti') || allCategories.includes('penne') ||
        allCategories.includes('fusilli') || allCategories.includes('macaroni') ||
        allCategories.includes('linguine') || allCategories.includes('tagliatelle') ||
        allCategories.includes('cereals-and-potatoes') || 
        allCategories.includes('en-cereals-and-potatoes') ||
        allCategories.includes('en-cereals-and-their-products') ||
        allCategories.includes('cereal') || allCategories.includes('céréale') ||
        allCategories.includes('bread') || allCategories.includes('pain') ||
        allCategories.includes('rice') || allCategories.includes('riz') ||
        allCategories.includes('grain') || allCategories.includes('grains') ||
        allCategories.includes('flour') || allCategories.includes('farine') ||
        allCategories.includes('oat') || allCategories.includes('avoine') ||
        allCategories.includes('wheat') || allCategories.includes('blé') ||
        allCategories.includes('en-breakfast-cereals') ||
        allCategories.includes('en-breads') || allCategories.includes('en-rices')) {
      console.log('✅ Category: GRAINS (grain/pasta-based)');
      return FoodCategory.GRAINS;
    }

    // 3. Beverages (more specific detection)
    if ((allCategories.includes('beverage') || allCategories.includes('drink') || 
         allCategories.includes('boisson') || allCategories.includes('en-beverages')) &&
        !allCategories.includes('food') && // Exclude if it's primarily food
        (allCategories.includes('juice') || allCategories.includes('jus') || 
         allCategories.includes('soda') || allCategories.includes('soft-drink') ||
         allCategories.includes('water') || allCategories.includes('eau') ||
         allCategories.includes('tea') || allCategories.includes('thé') ||
         allCategories.includes('coffee') || allCategories.includes('café') ||
         allCategories.includes('wine') || allCategories.includes('beer') ||
         allCategories.includes('alcohol') || allCategories.includes('en-alcoholic-beverages') ||
         allCategories.includes('en-non-alcoholic-beverages') ||
         allCategories.includes('milk-beverages') || allCategories.includes('energy-drinks'))) {
      console.log('✅ Category: BEVERAGES (beverage-specific)');
      return FoodCategory.BEVERAGES;
    }

    // 4. Dairy products (very specific keywords)
    if (allCategories.includes('dairy') || allCategories.includes('produits-laitiers') ||
        allCategories.includes('milk') || allCategories.includes('lait') ||
        allCategories.includes('cheese') || allCategories.includes('fromage') ||
        allCategories.includes('yogurt') || allCategories.includes('yoghurt') ||
        allCategories.includes('yaourt') || allCategories.includes('butter') ||
        allCategories.includes('beurre') || allCategories.includes('cream') ||
        allCategories.includes('crème') || allCategories.includes('en-fermented-milk-products') ||
        allCategories.includes('en-cheeses') || allCategories.includes('en-fresh-cheeses')) {
      console.log('✅ Category: DAIRY (dairy-specific)');
      return FoodCategory.DAIRY;
    }

    // 5. Meat and seafood
    if (allCategories.includes('meat') || allCategories.includes('viande') ||
        allCategories.includes('beef') || allCategories.includes('bœuf') ||
        allCategories.includes('pork') || allCategories.includes('porc') ||
        allCategories.includes('chicken') || allCategories.includes('poulet') ||
        allCategories.includes('turkey') || allCategories.includes('dinde') ||
        allCategories.includes('fish') || allCategories.includes('poisson') ||
        allCategories.includes('seafood') || allCategories.includes('fruits-de-mer') ||
        allCategories.includes('sausage') || allCategories.includes('saucisse') ||
        allCategories.includes('en-meats') || allCategories.includes('en-fishes') ||
        allCategories.includes('en-prepared-meats') || allCategories.includes('en-poultry')) {
      console.log('✅ Category: MEAT (meat/seafood-specific)');
      return FoodCategory.MEAT;
    }

    // 6. Fruits (before vegetables to avoid conflicts)
    if (allCategories.includes('fruit') || allCategories.includes('fruits') ||
        allCategories.includes('apple') || allCategories.includes('pomme') ||
        allCategories.includes('banana') || allCategories.includes('banane') ||
        allCategories.includes('orange') || allCategories.includes('berry') ||
        allCategories.includes('baie') || allCategories.includes('citrus') ||
        allCategories.includes('agrume') || allCategories.includes('en-fresh-fruits') ||
        allCategories.includes('en-tropical-fruits') || allCategories.includes('en-stone-fruits')) {
      console.log('✅ Category: FRUITS (fruit-specific)');
      return FoodCategory.FRUITS;
    }

    // 7. Vegetables
    if (allCategories.includes('vegetable') || allCategories.includes('légume') ||
        allCategories.includes('légumes') || allCategories.includes('tomato') ||
        allCategories.includes('tomate') || allCategories.includes('lettuce') ||
        allCategories.includes('salade') || allCategories.includes('carrot') ||
        allCategories.includes('carotte') || allCategories.includes('potato') ||
        allCategories.includes('pomme-de-terre') || allCategories.includes('onion') ||
        allCategories.includes('oignon') || allCategories.includes('pepper') ||
        allCategories.includes('poivron') || allCategories.includes('en-fresh-vegetables') ||
        allCategories.includes('en-root-vegetables') || allCategories.includes('en-leafy-greens')) {
      console.log('✅ Category: VEGETABLES (vegetable-specific)');
      return FoodCategory.VEGETABLES;
    }

    // 8. Snacks and sweets
    if (allCategories.includes('snack') || allCategories.includes('grignotage') ||
        allCategories.includes('chip') || allCategories.includes('chocolat') ||
        allCategories.includes('chocolate') || allCategories.includes('cookie') ||
        allCategories.includes('biscuit') || allCategories.includes('candy') ||
        allCategories.includes('bonbon') || allCategories.includes('sweet') ||
        allCategories.includes('sucré') || allCategories.includes('dessert') ||
        allCategories.includes('en-sweet-snacks') || allCategories.includes('en-salty-snacks') ||
        allCategories.includes('en-biscuits-and-cakes') || allCategories.includes('en-chocolates')) {
      console.log('✅ Category: SNACKS (snack/sweet-specific)');
      return FoodCategory.SNACKS;
    }

    console.log('⚠️ No specific category found, defaulting to OTHER');
    return FoodCategory.OTHER;
  }

  /**
   * Try to infer actual expiry date from barcode/product data
   */
  inferExpiryDate(product: OpenFoodFactsResponse['product']): Date | null {
    if (!product) return null;

    // Check if the product has actual expiry date information
    if (product.expiration_date) {
      console.log('📅 Found actual expiry date:', product.expiration_date);
      try {
        return new Date(product.expiration_date);
      } catch (error) {
        console.warn('❌ Invalid expiry date format:', product.expiration_date);
      }
    }

    if (product.best_before_date) {
      console.log('📅 Found best before date:', product.best_before_date);
      try {
        return new Date(product.best_before_date);
      } catch (error) {
        console.warn('❌ Invalid best before date format:', product.best_before_date);
      }
    }

    // No actual expiry date found
    return null;
  }

  /**
   * Get suggested expiry days based on category and detailed product info
   */
  getSuggestedExpiryDays(product: FoodProduct, rawProduct?: OpenFoodFactsResponse['product']): number {
    // First, try to infer actual expiry date
    if (rawProduct) {
      const actualExpiry = this.inferExpiryDate(rawProduct);
      if (actualExpiry && actualExpiry > new Date()) {
        const daysFromNow = Math.ceil((actualExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        console.log('✅ Using actual expiry date, days from now:', daysFromNow);
        return Math.max(1, daysFromNow); // At least 1 day
      }
    }

    // Fallback to sophisticated category-based logic
    console.log('📊 Using category-based expiry estimation for:', product.category);

    // Enhanced logic based on packaging and storage
    const packaging = rawProduct?.packaging?.toLowerCase() || '';
    const labels = (rawProduct?.labels_tags || []).join(' ').toLowerCase();
    const conservationConditions = rawProduct?.conservation_conditions_en?.toLowerCase() || 
                                 rawProduct?.conservation_conditions?.toLowerCase() || '';

    switch (product.category) {
      case FoodCategory.DAIRY:
        // Fresh dairy vs UHT vs powdered
        if (packaging.includes('fresh') || labels.includes('fresh')) return 5; // Fresh dairy: 5 days
        if (packaging.includes('uht') || labels.includes('uht')) return 90; // UHT: 3 months
        if (packaging.includes('powder') || product.name.toLowerCase().includes('powder')) return 365; // Powdered: 1 year
        return 7; // Default dairy: 1 week

      case FoodCategory.MEAT:
        // Fresh vs processed vs dried
        if (labels.includes('fresh') || packaging.includes('fresh')) return 2; // Fresh meat: 2 days
        if (packaging.includes('vacuum') || labels.includes('vacuum')) return 5; // Vacuum packed: 5 days
        if (product.name.toLowerCase().includes('jerky') || 
            product.name.toLowerCase().includes('dried') ||
            labels.includes('dried')) return 180; // Dried meat: 6 months
        return 3; // Default meat: 3 days

      case FoodCategory.VEGETABLES:
        // Fresh vs root vegetables vs leafy greens
        if (product.name.toLowerCase().includes('potato') || 
            product.name.toLowerCase().includes('onion') ||
            product.name.toLowerCase().includes('carrot')) return 14; // Root vegetables: 2 weeks
        if (product.name.toLowerCase().includes('lettuce') ||
            product.name.toLowerCase().includes('spinach') ||
            labels.includes('leafy')) return 3; // Leafy greens: 3 days
        return 7; // Default vegetables: 1 week

      case FoodCategory.FRUITS:
        // Different fruits have different shelf lives
        if (product.name.toLowerCase().includes('banana')) return 5; // Bananas: 5 days
        if (product.name.toLowerCase().includes('apple') ||
            product.name.toLowerCase().includes('orange')) return 14; // Apples/oranges: 2 weeks
        if (product.name.toLowerCase().includes('berry') ||
            product.name.toLowerCase().includes('grape')) return 4; // Berries: 4 days
        return 7; // Default fruits: 1 week

      case FoodCategory.GRAINS:
        // Bread vs pasta vs rice
        if (product.name.toLowerCase().includes('bread') ||
            product.name.toLowerCase().includes('pain')) return 5; // Fresh bread: 5 days
        if (packaging.includes('dried') || labels.includes('dried')) return 730; // Dried grains: 2 years
        return 365; // Default grains: 1 year

      case FoodCategory.BEVERAGES:
        // Fresh juice vs shelf-stable vs alcohol
        if (labels.includes('fresh') || packaging.includes('fresh')) return 3; // Fresh juice: 3 days
        if (product.name.toLowerCase().includes('wine') ||
            product.name.toLowerCase().includes('beer') ||
            labels.includes('alcohol')) return 365; // Alcohol: 1 year
        if (packaging.includes('plastic')) return 180; // Plastic bottles: 6 months
        return 365; // Default beverages: 1 year

      case FoodCategory.SNACKS:
        // Cookies vs chips vs chocolate
        if (product.name.toLowerCase().includes('chocolate')) return 365; // Chocolate: 1 year
        if (packaging.includes('resealable') || labels.includes('crispy')) return 90; // Chips: 3 months
        return 180; // Default snacks: 6 months

      case FoodCategory.FROZEN:
        // Different frozen foods have different freezer life
        if (product.name.toLowerCase().includes('ice cream')) return 180; // Ice cream: 6 months
        if (product.name.toLowerCase().includes('vegetable')) return 365; // Frozen vegetables: 1 year
        if (product.name.toLowerCase().includes('meat')) return 270; // Frozen meat: 9 months
        return 180; // Default frozen: 6 months

      case FoodCategory.CANNED:
        // Most canned goods last very long
        if (product.name.toLowerCase().includes('tomato')) return 1095; // Canned tomatoes: 3 years
        return 1460; // Default canned: 4 years

      default:
        return 30; // Default: 1 month
    }
  }
}

export const foodIdentificationService = new FoodIdentificationService();
export default foodIdentificationService; 