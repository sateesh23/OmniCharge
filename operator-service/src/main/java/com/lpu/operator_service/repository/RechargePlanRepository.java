package com.lpu.operator_service.repository;

import com.lpu.operator_service.entity.RechargePlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RechargePlanRepository extends JpaRepository<RechargePlan, Long> {

    org.springframework.data.domain.Page<RechargePlan> findByOperatorIdAndActiveTrue(Long operatorId, org.springframework.data.domain.Pageable pageable);

    org.springframework.data.domain.Page<RechargePlan> findByActiveTrue(org.springframework.data.domain.Pageable pageable);
}
