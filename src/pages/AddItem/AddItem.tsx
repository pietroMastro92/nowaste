import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FoodCategory } from '../../types';
import { useAppStore, useSettings } from '../../store/useAppStore';
import { getDefaultExpiryDate, formatInputDate } from '../../utils/dateUtils';
import BarcodeScanner from './components/BarcodeScanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import foodIdentificationService, { FoodProduct } from '../../services/foodIdentification';

const AddItem: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  
  const { items, addItem, updateItem, isLoading } = useAppStore();
  const settings = useSettings();
  
  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    quantity: settings.defaultQuantity,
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
    // First, set the barcode in the form
    setFormData(prev => ({ ...prev, barcode }));
    setShowScanner(false);
    
    // Start food lookup
    setIsLookingUpFood(true);
    setLookupResult(null);
    
    try {
      console.log('🔍 Starting food identification for barcode:', barcode);
      const product = await foodIdentificationService.identifyFood(barcode);
      
      if (product) {
        // Calculate suggested expiry date (try to infer from barcode data first)
        const daysToAdd = foodIdentificationService.getSuggestedExpiryDays(product, product.rawProductData);
        const suggestedExpiry = new Date();
        suggestedExpiry.setDate(suggestedExpiry.getDate() + daysToAdd);
        
        // Update form with identified product data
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
        
        setLookupResult({
          success: true,
          product,
          message: `✅ Found: ${product.name}`
        });
        
        console.log('✅ Food identified successfully:', product);
      } else {
        setLookupResult({
          success: false,
          message: '❌ Product not found in database. Please fill details manually.'
        });
        console.log('ℹ️ Product not found, user will need to fill manually');
      }
    } catch (error) {
      console.error('❌ Error during food identification:', error);
      setLookupResult({
        success: false,
        message: '⚠️ Failed to look up product. Please fill details manually.'
      });
    } finally {
      setIsLookingUpFood(false);
      
      // Clear lookup result after 5 seconds
      setTimeout(() => {
        setLookupResult(null);
      }, 5000);
    }
  };

  const handleStartScanning = () => {
    try {
      setShowScanner(true);
    } catch (error) {
      console.error('Failed to start barcode scanner:', error);
      // Just don't show the scanner if it fails
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const itemData = {
      name: formData.name.trim(),
      barcode: formData.barcode.trim() || undefined,
      quantity: formData.quantity,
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
      // Error handling is done in the store
      console.error('Failed to save item:', error);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message={isEditing ? 'Loading item...' : 'Saving item...'} />;
  }

  return (
    <div className="add-item">
      <form onSubmit={handleSubmit} className="add-item-form">
        <div className="form-group">
          <label htmlFor="name" className="form-label">
            Food Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="form-input"
            required
            placeholder="e.g., Milk, Bread, Apples"
          />
        </div>

        <div className="form-group">
          <label htmlFor="barcode" className="form-label">
            Barcode
          </label>
          <div className="barcode-input-group">
            <input
              type="text"
              id="barcode"
              name="barcode"
              value={formData.barcode}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Scan or enter barcode"
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleStartScanning}
            >
              <span className="material-icons">qr_code_scanner</span>
              Scan
            </button>
            {formData.barcode && !isLookingUpFood && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleBarcodeScanned(formData.barcode)}
                title="Look up product information"
              >
                <span className="material-icons">search</span>
                Identify
              </button>
            )}
          </div>
          
          {/* Food identification status */}
          {isLookingUpFood && (
            <div className="food-lookup-status loading">
              <span className="material-icons rotating">search</span>
              <span>Looking up product information...</span>
            </div>
          )}
          
          {lookupResult && (
            <div className={`food-lookup-status ${lookupResult.success ? 'success' : 'error'}`}>
              <span className="material-icons">
                {lookupResult.success ? 'check_circle' : 'error'}
              </span>
              <span>{lookupResult.message}</span>
              {lookupResult.success && lookupResult.product?.imageUrl && (
                <img 
                  src={lookupResult.product.imageUrl} 
                  alt={lookupResult.product.name}
                  className="product-image-preview"
                />
              )}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category" className="form-label">
            Category *
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            className="form-select"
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

        <div className="form-group">
          <label htmlFor="quantity" className="form-label">
            Quantity *
          </label>
          <input
            type="number"
            id="quantity"
            name="quantity"
            value={formData.quantity}
            onChange={handleInputChange}
            className="form-input"
            min="1"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="purchaseDate" className="form-label">
            Purchase Date
          </label>
          <input
            type="date"
            id="purchaseDate"
            name="purchaseDate"
            value={formData.purchaseDate}
            onChange={handleInputChange}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="expiryDate" className="form-label">
            Expiry Date *
          </label>
          <input
            type="date"
            id="expiryDate"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleInputChange}
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes" className="form-label">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            className="form-textarea"
            rows={3}
            placeholder="Any additional notes..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-large">
            {isEditing ? 'Update Item' : 'Add Item'}
          </button>
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </button>
          
          {/* Test barcodes for debugging */}
          {process.env.NODE_ENV === 'development' && (
            <div className="test-barcodes" style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px' }}>
              <h4>🧪 Test Barcodes (Dev Only)</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-small"
                  onClick={() => handleBarcodeScanned('3017620422003')}
                >
                  🥜 Nutella
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-small"
                  onClick={() => handleBarcodeScanned('5449000000996')}
                >
                  🥤 Coca-Cola
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-small"
                  onClick={() => handleBarcodeScanned('8076809513821')}
                  style={{ backgroundColor: '#ff6b6b', color: 'white' }}
                >
                  🍝 Barilla Pasta (FIXED)
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-small"
                  onClick={() => handleBarcodeScanned('3274080005003')}
                >
                  🧀 President Cheese
                </button>
              </div>
            </div>
          )}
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