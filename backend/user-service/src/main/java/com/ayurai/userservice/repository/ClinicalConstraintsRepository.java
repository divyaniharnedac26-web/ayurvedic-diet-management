package com.ayurai.userservice.repository;

import com.ayurai.userservice.entity.ClinicalConstraints;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface ClinicalConstraintsRepository extends JpaRepository<ClinicalConstraints, Long> {
    Optional<ClinicalConstraints> findByUserId(Long userId);
}
