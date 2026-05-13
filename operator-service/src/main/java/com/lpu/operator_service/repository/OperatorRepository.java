package com.lpu.operator_service.repository;

import com.lpu.operator_service.entity.Operator;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OperatorRepository extends JpaRepository<Operator, Long> {

    org.springframework.data.domain.Page<Operator> findByActiveTrue(org.springframework.data.domain.Pageable pageable);

    org.springframework.data.domain.Page<Operator> findByNameContainingIgnoreCase(String name, org.springframework.data.domain.Pageable pageable);

    long countByActiveTrue();
}
