package com.ayurai.userservice.repository;

import com.ayurai.userservice.entity.PrakritiAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PrakritiAssessmentRepository extends JpaRepository<PrakritiAssessment, Long> {
    List<PrakritiAssessment> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    default Optional<PrakritiAssessment> findLatestByUserId(Long userId) {
        return findByUserIdOrderByCreatedAtDesc(userId).stream().findFirst();
    }
}
