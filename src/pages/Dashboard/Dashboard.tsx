import React from 'react';
import FoodItemList from './components/FoodItemList';
import FilterBar from './components/FilterBar';
import StatusOverview from './components/StatusOverview';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getFilteredItems, useIsLoading, useItems, useSettings, useFilter, useAppStore } from '../../store/useAppStore';

const Dashboard: React.FC = () => {
  const items = useItems();
  const settings = useSettings();
  const filter = useFilter();
  const { sortBy, sortDirection } = useAppStore();
  const isLoading = useIsLoading();
  
  const filteredItems = getFilteredItems(items, filter, sortBy, sortDirection, settings);

  if (isLoading) {
    return <LoadingSpinner message="Loading your food items..." />;
  }

  return (
    <div className="pb-20 space-y-6">
      <StatusOverview />
      {items.length === 0 ? (
        <EmptyState 
          icon="🥗"
          title="No food items yet"
          description="Start tracking your food by adding your first item!"
          actionText="Add First Item"
          actionLink="/add"
        />
      ) : (
        <>
          <div className="bg-white/50 backdrop-blur-sm p-4 rounded-3xl shadow-sm border border-white/60">
             <FilterBar />
          </div>
          
          {filteredItems.length === 0 ? (
            <EmptyState 
              icon="🔍"
              title="No items match your filters"
              description="Try adjusting your search or filter criteria."
            />
          ) : (
            <div className="mt-4">
              <h2 className="text-xl font-bold text-foreground mb-4 px-2">Your Pantry</h2>
              <FoodItemList items={filteredItems} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
