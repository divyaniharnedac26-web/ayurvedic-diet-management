package com.ayurai.prescriptionservice.repository;

import com.ayurai.prescriptionservice.entity.PrescriptionFoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PrescriptionFoodItemRepository extends JpaRepository<PrescriptionFoodItem, Long> {
    List<PrescriptionFoodItem> findByPrescriptionId(Long prescriptionId);
}
