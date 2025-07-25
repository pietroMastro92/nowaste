import React from 'react';
import FoodItemList from './components/FoodItemList';
import FilterBar from './components/FilterBar';
import StatusOverview from './components/StatusOverview';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useFilteredItems, useIsLoading, useItems } from '../../store/useAppStore';

const Dashboard: React.FC = () => {
  const items = useItems();
  const filteredItems = useFilteredItems();
  const isLoading = useIsLoading();

  if (isLoading) {
    return <LoadingSpinner message="Loading your food items..." />;
  }

  return (
    <div className="dashboard">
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
          <FilterBar />
          {filteredItems.length === 0 ? (
            <EmptyState 
              icon="search"
              title="No items match your filters"
              description="Try adjusting your search or filter criteria."
            />
          ) : (
            <FoodItemList items={filteredItems} />
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard; 