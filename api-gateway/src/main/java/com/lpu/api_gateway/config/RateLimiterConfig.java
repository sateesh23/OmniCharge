package com.lpu.api_gateway.config;

import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;

@Configuration
public class RateLimiterConfig {

    /**
     * Define a KeyResolver for the Redis Rate Limiter.
     * We limit based on the client IP address. You could also extract 
     * the deeply nested "Authorization" header to rate limit per user.
     */
    @Bean
    public KeyResolver ipKeyResolver() {
        return exchange -> {
            // Retrieve IP address from headers or remote address
            String xForwaredFor = exchange.getRequest().getHeaders().getFirst("X-Forwarded-For");
            if (xForwaredFor != null && !xForwaredFor.isEmpty()) {
                return Mono.just(xForwaredFor.split(",")[0].trim());
            }
            
            InetSocketAddress remoteAddress = exchange.getRequest().getRemoteAddress();
            String ip = (remoteAddress != null) ? remoteAddress.getAddress().getHostAddress() : "unknown-client";
            return Mono.just(ip);
        };
    }
}
