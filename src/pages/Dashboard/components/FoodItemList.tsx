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

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map(item => {
        const status = calculateItemStatus(item.expiryDate, settings.notificationLeadDays);
        const statusColor = getStatusColor(status);
        
        // Map category to emoji (simple version)
        const getIcon = (cat: string) => {
            switch(cat) {
                case 'Fruits': return '🍎';
                case 'Vegetables': return '🥦';
                case 'Meat': return '🥩';
                case 'Dairy': return '🥛';
                case 'Beverages': return '🥤';
                default: return '🥫';
            }
        }

        return (
          <div key={item.id} className="group relative bg-card rounded-3xl p-5 shadow-sm border border-transparent hover:border-primary/30 hover:shadow-md transition-all duration-300">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm ring-1 ring-black/5">
                {getIcon(item.category)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg text-foreground truncate pr-2">{item.name}</h3>
                    <div className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${statusColor.replace('text-', 'bg-').replace('700', '100')} ${statusColor}`}>
                        {getRelativeDateString(item.expiryDate)}
                    </div>
                </div>
                
                <p className="text-sm text-muted-foreground mt-1">
                  {item.quantity} {item.unit} • {item.category}
                </p>
                
                {item.notes && (
                  <p className="text-xs text-muted-foreground/70 mt-2 line-clamp-1 italic">
                    "{item.notes}"
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-3 pt-3 border-t border-dashed border-gray-100">
                <Link 
                  to={`/edit/${item.id}`}
                  className="px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold hover:bg-primary hover:text-white transition-colors"
                >
                  Edit
                </Link>
                <button
                  className="px-4 py-2 rounded-full bg-destructive/10 text-destructive text-xs font-bold hover:bg-destructive hover:text-white transition-colors"
                  onClick={() => handleDelete(item.id, item.name)}
                  type="button"
                >
                  Delete
                </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FoodItemList;
