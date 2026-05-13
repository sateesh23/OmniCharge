package com.lpu.recharge_service.repository;

import com.lpu.recharge_service.entity.Recharge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RechargeRepository extends JpaRepository<Recharge, Long> {

    org.springframework.data.domain.Page<Recharge> findByUserId(Long userId, org.springframework.data.domain.Pageable pageable);

    org.springframework.data.domain.Page<Recharge> findByMobileNumber(String mobileNumber, org.springframework.data.domain.Pageable pageable);

    org.springframework.data.domain.Page<Recharge> findByStatus(Recharge.RechargeStatus status, org.springframework.data.domain.Pageable pageable);

    org.springframework.data.domain.Page<Recharge> findByOperatorNameContainingIgnoreCase(String operatorName, org.springframework.data.domain.Pageable pageable);

    List<Recharge> findTop10ByOrderByRechargeDateDesc();

    List<Recharge> findByStatusAndRechargeDateBefore(Recharge.RechargeStatus status, java.time.LocalDateTime date);

    long countByStatus(Recharge.RechargeStatus status);

    @Query("SELECT COALESCE(SUM(r.amount), 0) FROM Recharge r WHERE r.status = 'SUCCESS'")
    double sumRevenueBySuccessStatus();
}
