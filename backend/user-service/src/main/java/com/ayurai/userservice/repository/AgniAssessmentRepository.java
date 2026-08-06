package com.ayurai.userservice.repository;

import com.ayurai.userservice.entity.AgniAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AgniAssessmentRepository extends JpaRepository<AgniAssessment, Long> {
    List<AgniAssessment> findByUserIdOrderByCreatedAtDesc(Long userId);

    default Optional<AgniAssessment> findLatestByUserId(Long userId) {
        return findByUserIdOrderByCreatedAtDesc(userId).stream().findFirst();
    }
}
