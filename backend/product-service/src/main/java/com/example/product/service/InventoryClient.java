package com.example.product.service;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.product.config.FeignConfig;

@FeignClient(name = "inventory-service", url = "${inventory-service.url}", configuration = FeignConfig.class)
public interface InventoryClient {

    @PostMapping("/api/inventory/{productId}/init")
    void initializeStock(@PathVariable("productId") Long productId, @RequestParam("initialStock") Integer initialStock);
}
