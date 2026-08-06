package com.ayurai.foodaiservice.repository;

import com.ayurai.foodaiservice.entity.ViruddhaCombination;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ViruddhaCombinationRepository extends JpaRepository<ViruddhaCombination, Long> {
    List<ViruddhaCombination> findByFoodAOrFoodB(String foodA, String foodB);
}
