package com.ayurai.foodaiservice.repository;

import com.ayurai.foodaiservice.entity.Food;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FoodRepository extends JpaRepository<Food, Long> {
    
    @Query("SELECT f FROM Food f ORDER BY f.id ASC")
    List<Food> findLimitedFoods(Pageable pageable);
    
    List<Food> findByRecipeNameContainingIgnoreCase(String name, Pageable pageable);
    
    List<Food> findByVegNonVegIgnoreCase(String vegNonVeg, Pageable pageable);

    @Query("SELECT f FROM Food f WHERE " +
           "(:vegNonVeg IS NULL OR f.vegNonVeg = :vegNonVeg) AND " +
           "(:mealType IS NULL OR f.mealType = :mealType) " +
           "ORDER BY f.id ASC")
    List<Food> findFilteredFoods(String vegNonVeg, String mealType, Pageable pageable);
}
