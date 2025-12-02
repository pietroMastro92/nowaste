import React from 'react';
import { useFilter, useAppStore } from '../../../store/useAppStore';
import { FoodCategory, ItemStatus } from '../../../types';

const FilterBar: React.FC = () => {
  const filter = useFilter();
  const setFilter = useAppStore(state => state.setFilter);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter({ searchTerm: e.target.value });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter({ status: e.target.value as ItemStatus | 'all' });
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter({ category: e.target.value as FoodCategory | 'all' });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <input
        type="text"
        placeholder="Search food items..."
        value={filter.searchTerm}
        onChange={handleSearchChange}
        className="px-4 py-3 rounded-full border-2 border-primary/20 bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
        aria-label="Search food items"
      />
      <select
        value={filter.status}
        onChange={handleStatusChange}
        className="px-4 py-3 rounded-full border-2 border-primary/20 bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm appearance-none cursor-pointer"
        aria-label="Filter by status"
      >
        <option value="all">All Status</option>
        <option value={ItemStatus.FRESH}>Fresh</option>
        <option value={ItemStatus.EXPIRING_SOON}>Expiring Soon</option>
        <option value={ItemStatus.EXPIRED}>Expired</option>
      </select>
      <select
        value={filter.category}
        onChange={handleCategoryChange}
        className="px-4 py-3 rounded-full border-2 border-primary/20 bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm appearance-none cursor-pointer"
        aria-label="Filter by category"
      >
        <option value="all">All Categories</option>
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
  );
};

export default FilterBar;
