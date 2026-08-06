package com.ayurai.userservice.repository;

import com.ayurai.userservice.entity.VikritiAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface VikritiAssessmentRepository extends JpaRepository<VikritiAssessment, Long> {
    List<VikritiAssessment> findByUserIdOrderByCreatedAtDesc(Long userId);

    default Optional<VikritiAssessment> findLatestByUserId(Long userId) {
        return findByUserIdOrderByCreatedAtDesc(userId).stream().findFirst();
    }
}
