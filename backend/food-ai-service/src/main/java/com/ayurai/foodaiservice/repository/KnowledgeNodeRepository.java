package com.ayurai.foodaiservice.repository;

import com.ayurai.foodaiservice.entity.KnowledgeNodeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface KnowledgeNodeRepository extends JpaRepository<KnowledgeNodeEntity, Long> {
    Optional<KnowledgeNodeEntity> findByNodeTypeAndName(String nodeType, String name);
    Optional<KnowledgeNodeEntity> findByNodeTypeAndReferenceId(String nodeType, String referenceId);
}
