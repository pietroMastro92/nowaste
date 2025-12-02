import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FoodCategory, UnitOfMeasure } from '../../types';
import { useAppStore, useSettings } from '../../store/useAppStore';
import { getDefaultExpiryDate, formatInputDate } from '../../utils/dateUtils';
import { useI18n } from '../../i18n';
import BarcodeScanner from './components/BarcodeScanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import foodIdentificationService, { FoodProduct } from '../../services/foodIdentification';

const AddItem: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  
  const { items, addItem, updateItem, isLoading } = useAppStore();
  const settings = useSettings();
  const { t } = useI18n();
  
  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    quantity: settings.defaultQuantity,
    unit: 'pcs' as UnitOfMeasure,
    category: FoodCategory.OTHER,
    purchaseDate: '',
    expiryDate: formatInputDate(getDefaultExpiryDate()),
    notes: ''
  });
  
  const [showScanner, setShowScanner] = useState(false);
  const [isLookingUpFood, setIsLookingUpFood] = useState(false);
  const [lookupResult, setLookupResult] = useState<{ 
    success: boolean; 
    product?: FoodProduct; 
    message: string; 
  } | null>(null);

  useEffect(() => {
    if (isEditing && id) {
      const item = items.find(item => item.id === id);
      if (item) {
        setFormData({
          name: item.name,
          barcode: item.barcode || '',
          quantity: item.quantity,
          unit: item.unit || 'pcs',
          category: item.category,
          purchaseDate: item.purchaseDate ? formatInputDate(item.purchaseDate) : '',
          expiryDate: formatInputDate(item.expiryDate),
          notes: item.notes || ''
        });
      }
    }
  }, [isEditing, id, items]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 0 : value
    }));
  };

  const handleBarcodeScanned = async (barcode: string) => {
    setFormData(prev => ({ ...prev, barcode }));
    setShowScanner(false);
    setIsLookingUpFood(true);
    setLookupResult(null);
    try {
      const product = await foodIdentificationService.identifyFood(barcode);
      if (product) {
        const daysToAdd = foodIdentificationService.getSuggestedExpiryDays(product, product.rawProductData);
        const suggestedExpiry = new Date();
        suggestedExpiry.setDate(suggestedExpiry.getDate() + daysToAdd);
        setFormData(prev => ({
          ...prev,
          name: product.name,
          category: product.category || FoodCategory.OTHER,
          expiryDate: formatInputDate(suggestedExpiry),
          notes: [
            product.brand ? `Brand: ${product.brand}` : '',
            product.nutritionGrade ? `Nutri-Score: ${product.nutritionGrade}` : '',
            product.allergens?.length ? `Allergens: ${product.allergens.join(', ')}` : '',
            product.packageQuantity ? `Package: ${product.packageQuantity}` : '',
            'Auto-identified from barcode'
          ].filter(Boolean).join('\n')
        }));
        setLookupResult({ success: true, product, message: `Found: ${product.name}` });
      } else {
        setLookupResult({ success: false, message: 'Product not found in database. Please fill details manually.' });
      }
    } catch (error) {
      setLookupResult({ success: false, message: 'Failed to look up product. Please fill details manually.' });
    } finally {
      setIsLookingUpFood(false);
      setTimeout(() => setLookupResult(null), 5000);
    }
  };

  const handleStartScanning = () => {
    try {
      setShowScanner(true);
    } catch (error) {
      console.error('Failed to start barcode scanner:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const itemData = {
      name: formData.name.trim(),
      barcode: formData.barcode.trim() || undefined,
      quantity: formData.quantity,
      unit: formData.unit,
      category: formData.category,
      purchaseDate: formData.purchaseDate ? new Date(formData.purchaseDate) : undefined,
      expiryDate: new Date(formData.expiryDate),
      notes: formData.notes.trim() || undefined
    };
    try {
      if (isEditing && id) {
        await updateItem(id, itemData);
      } else {
        await addItem(itemData);
      }
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to save item:', error);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message={isEditing ? 'Loading item...' : 'Saving item...'} />;
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="grid gap-3">
        <div className="grid gap-1">
          <label htmlFor="name" className="text-sm">{t('foodName')} *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary/30"
            required
            placeholder="e.g., Milk, Bread, Apples"
          />
        </div>

        <div className="grid gap-1">
          <label htmlFor="barcode" className="text-sm">{t('barcode')}</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              id="barcode"
              name="barcode"
              value={formData.barcode}
              onChange={handleInputChange}
              className="px-3 py-2 rounded-md border flex-1 focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Scan or enter barcode"
            />
            <button
              type="button"
              className="px-3 py-2 rounded-md border hover:bg-accent"
              onClick={handleStartScanning}
            >
              {t('scan')}
            </button>
            {formData.barcode && !isLookingUpFood && (
              <button
                type="button"
                className="px-3 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90"
                onClick={() => handleBarcodeScanned(formData.barcode)}
                title="Look up product information"
              >
                Identify
              </button>
            )}
          </div>
          {isLookingUpFood && (
            <div className="text-sm opacity-80">Looking up product information...</div>
          )}
          {lookupResult && (
            <div className={`text-sm ${lookupResult.success ? 'text-green-600' : 'text-destructive'}`}>
              <span>{lookupResult.message}</span>
            </div>
          )}
        </div>

        <div className="grid gap-1">
          <label htmlFor="category" className="text-sm">{t('category')} *</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            className="px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary/30"
            required
          >
            <option value={FoodCategory.DAIRY}>Dairy</option>
            <option value={FoodCategory.MEAT}>Meat</option>
            <option value={FoodCategory.VEGETABLES}>Vegetables</option>
            <option value={FoodCategory.FRUITS}>Fruits</option>
            <option value={FoodCategory.GRAINS}>Grains</option>
            <option value={FoodCategory.BEVERAGES}>Beverages</option>
            <option value={FoodCategory.SNACKS}>Snacks</option>
            <option value={FoodCategory.FROZEN}>Frozen</option>
            <option value={FoodCategory.CANNED}>Canned</option>
            <option value={FoodCategory.OTHER}>Other</option>
          </select>
        </div>

        <div className="grid gap-1">
          <label htmlFor="quantity" className="text-sm">{t('quantity')} *</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              id="quantity"
              name="quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              className="px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary/30 w-full"
              min="0"
              step="0.01"
              required
            />
            <select
              id="unit"
              name="unit"
              value={formData.unit}
              onChange={handleInputChange}
              className="px-2 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="pcs">pcs</option>
              <option value="g">g</option>
              <option value="kg">kg</option>
              <option value="oz">oz</option>
              <option value="lb">lb</option>
              <option value="ml">ml</option>
              <option value="l">l</option>
            </select>
          </div>
        </div>

        <div className="grid gap-1">
          <label htmlFor="purchaseDate" className="text-sm">{t('purchaseDate')}</label>
          <input
            type="date"
            id="purchaseDate"
            name="purchaseDate"
            value={formData.purchaseDate}
            onChange={handleInputChange}
            className="px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div className="grid gap-1">
          <label htmlFor="expiryDate" className="text-sm">{t('expiryDate')} *</label>
          <input
            type="date"
            id="expiryDate"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleInputChange}
            className="px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary/30"
            required
          />
        </div>

        <div className="grid gap-1">
          <label htmlFor="notes" className="text-sm">{t('notes')}</label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            className="px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary/30"
            rows={3}
            placeholder="Any additional notes..."
          />
        </div>

        <div className="flex items-center gap-2">
          <button type="submit" className="px-3 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90">
            {isEditing ? 'Update Item' : t('addButton')}
          </button>
          <button 
            type="button" 
            className="px-3 py-2 rounded-md border hover:bg-accent"
            onClick={() => navigate('/dashboard')}
          >
            {t('cancel')}
          </button>
        </div>
      </form>

      {showScanner && (
        <BarcodeScanner 
          onScan={handleBarcodeScanned}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
};

export default AddItem;


