import React from 'react';
import { Link } from 'react-router-dom';
import { FoodItem } from '../../../types';
import { useAppStore, useSettings } from '../../../store/useAppStore';
import { 
  calculateItemStatus, 
  getRelativeDateString, 
  getStatusColor
} from '../../../utils/dateUtils';

interface FoodItemListProps {
  items: FoodItem[];
}

const FoodItemList: React.FC<FoodItemListProps> = ({ items }) => {
  const deleteItem = useAppStore(state => state.deleteItem);
  const settings = useSettings();

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      await deleteItem(id);
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      dairy: 'local_cafe', // Coffee/dairy icon
      meat: 'outdoor_grill', // Grill/meat icon
      vegetables: 'eco', // Eco/vegetable icon
      fruits: 'apple', // Apple/fruit icon
      grains: 'grass', // Grass/grain icon
      beverages: 'local_bar', // Drink icon
      snacks: 'cookie', // Cookie/snack icon
      frozen: 'ac_unit', // Snowflake/frozen icon
      canned: 'inventory_2', // Box/canned icon
      other: 'category'  // Category icon
    };
    return icons[category] || 'category';
  };

  return (
    <div className="food-item-grid">
      {items.map(item => {
        const status = calculateItemStatus(item.expiryDate, settings.notificationLeadDays);
        const statusColor = getStatusColor(status);
        
        return (
          <div key={item.id} className={`food-item-card ${statusColor}`}>
            <div className="food-item-image">
              <span className="material-icons food-icon">{getCategoryIcon(item.category)}</span>
              <div className="food-item-actions">
                <Link 
                  to={`/edit/${item.id}`}
                  className="action-btn edit-btn"
                  aria-label={`Edit ${item.name}`}
                >
                  <span className="material-icons">edit</span>
                </Link>
                <button
                  className="action-btn delete-btn"
                  onClick={() => handleDelete(item.id, item.name)}
                  aria-label={`Delete ${item.name}`}
                  type="button"
                >
                  <span className="material-icons">delete</span>
                </button>
              </div>
            </div>
            
            <div className="food-item-content">
              <h3 className="food-item-name">{item.name}</h3>
              <div className="food-item-meta">
                <span className="food-item-quantity">Qty: {item.quantity}</span>
                <span className="food-item-category">{item.category}</span>
              </div>
              <div className={`food-item-expiry ${statusColor}`}>
                {getRelativeDateString(item.expiryDate)}
              </div>
              {item.notes && (
                <div className="food-item-notes">{item.notes}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FoodItemList; 