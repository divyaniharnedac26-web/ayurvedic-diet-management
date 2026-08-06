package com.ayurai.foodaiservice.repository;

import com.ayurai.foodaiservice.entity.KnowledgeEdgeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface KnowledgeEdgeRepository extends JpaRepository<KnowledgeEdgeEntity, Long> {
    List<KnowledgeEdgeEntity> findBySourceNodeId(Long sourceNodeId);
    List<KnowledgeEdgeEntity> findByTargetNodeId(Long targetNodeId);
    Optional<KnowledgeEdgeEntity> findBySourceNodeIdAndTargetNodeIdAndRelationshipType(Long sourceNodeId, Long targetNodeId, String relationshipType);
}
