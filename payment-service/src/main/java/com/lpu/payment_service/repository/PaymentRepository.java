package com.lpu.payment_service.repository;

import com.lpu.payment_service.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    org.springframework.data.domain.Page<Payment> findByUserId(Long userId, org.springframework.data.domain.Pageable pageable);

    Optional<Payment> findByTransactionId(String transactionId);

    Optional<Payment> findByRechargeId(Long rechargeId);

    org.springframework.data.domain.Page<Payment> findByStatus(Payment.PaymentStatus status, org.springframework.data.domain.Pageable pageable);

    org.springframework.data.domain.Page<Payment> findByPaymentMethod(Payment.PaymentMethod method, org.springframework.data.domain.Pageable pageable);

    long countByStatus(Payment.PaymentStatus status);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status = 'SUCCESS'")
    double sumRevenueBySuccessStatus();
}
