package com.lpu.recharge_service.scheduler;

import com.lpu.recharge_service.entity.Recharge;
import com.lpu.recharge_service.repository.RechargeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class RechargeScheduler {

    private final RechargeRepository rechargeRepository;

    /**
     * Periodically finds PENDING recharges that have been waiting 
     * for more than 2 hours (likely due to an abandoned OTP payment step)
     * and fails them automatically to clean up state.
     * Runs every hour.
     */
    @Scheduled(fixedRateString = "${scheduler.stale-recharge.fixed-rate:3600000}")
    @Transactional
    public void autoFailStalePendingRecharges() {
        log.info("[RechargeScheduler] Running task: Auto-fail stale PENDING recharges...");
        LocalDateTime threshold = LocalDateTime.now().minusHours(2);
        
        List<Recharge> staleRecharges = rechargeRepository.findByStatusAndRechargeDateBefore(
                Recharge.RechargeStatus.PENDING, threshold);

        if (!staleRecharges.isEmpty()) {
            staleRecharges.forEach(recharge -> recharge.setStatus(Recharge.RechargeStatus.FAILED));
            rechargeRepository.saveAll(staleRecharges);
            log.info("[RechargeScheduler] Fixed {} stale recharges to FAILED.", staleRecharges.size());
        } else {
            log.trace("[RechargeScheduler] No stale PENDING recharges found.");
        }
    }

    /**
     * Daily audit job to summarize the revenue metrics for the day.
     * Runs at 11:59 PM every day.
     */
    @Scheduled(cron = "${scheduler.daily-audit.cron:0 59 23 * * ?}")
    @Transactional(readOnly = true)
    public void dailyRevenueAudit() {
        log.info("[RechargeScheduler] Running daily revenue snapshot audit log...");
        try {
            double revenue = rechargeRepository.sumRevenueBySuccessStatus();
            long successCount = rechargeRepository.countByStatus(Recharge.RechargeStatus.SUCCESS);
            long failedCount = rechargeRepository.countByStatus(Recharge.RechargeStatus.FAILED);
            
            log.info("[RechargeScheduler] >> Daily Audit Metrics: Successful Recharges = {}, Failed = {}, Total Captured Revenue = ${}", 
                successCount, failedCount, revenue);
        } catch (Exception e) {
            log.error("[RechargeScheduler] Failed to execute daily audit task: {}", e.getMessage());
        }
    }
}
