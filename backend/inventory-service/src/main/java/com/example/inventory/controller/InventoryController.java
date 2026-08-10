package com.example.inventory.controller;

import com.example.common.dto.ApiResponse;
import com.example.inventory.entity.Inventory;
import com.example.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping("/{productId}/init")
    public ResponseEntity<ApiResponse<Inventory>> initializeStock(@PathVariable Long productId, @RequestParam Integer initialStock) {
        Inventory inventory = inventoryService.initializeStock(productId, initialStock);
        return new ResponseEntity<>(ApiResponse.success(inventory), HttpStatus.CREATED);
    }

    @PutMapping("/{productId}/add")
    public ResponseEntity<ApiResponse<Inventory>> addStock(@PathVariable Long productId, @RequestParam Integer amount) {
        Inventory inventory = inventoryService.addStock(productId, amount);
        return ResponseEntity.ok(ApiResponse.success(inventory));
    }

    @PutMapping("/{productId}/remove")
    public ResponseEntity<ApiResponse<Inventory>> removeStock(@PathVariable Long productId, @RequestParam Integer amount) {
        Inventory inventory = inventoryService.removeStock(productId, amount);
        return ResponseEntity.ok(ApiResponse.success(inventory));
    }

    @GetMapping("/{productId}")
    public ResponseEntity<ApiResponse<Inventory>> getStock(@PathVariable Long productId) {
        Inventory inventory = inventoryService.getInventoryByProductId(productId);
        return ResponseEntity.ok(ApiResponse.success(inventory));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Inventory>>> getAllInventory() {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getAllInventory()));
    }
}
