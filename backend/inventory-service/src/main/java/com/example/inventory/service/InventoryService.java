package com.example.inventory.service;

import com.example.common.exception.ResourceNotFoundException;
import com.example.inventory.entity.Inventory;
import com.example.inventory.producer.InventoryProducer;
import com.example.inventory.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final InventoryProducer inventoryProducer;

    @Transactional
    public Inventory initializeStock(Long productId, Integer initialStock) {
        Inventory inventory = Inventory.builder()
                .productId(productId)
                .quantity(initialStock)
                .build();
        return inventoryRepository.save(inventory);
    }

    @Transactional
    public Inventory addStock(Long productId, Integer amount) {
        Inventory inventory = getInventoryByProductId(productId);
        inventory.setQuantity(inventory.getQuantity() + amount);
        Inventory updated = inventoryRepository.save(inventory);
        inventoryProducer.sendInventoryUpdateEvent(productId, updated.getQuantity());
        return updated;
    }

    @Transactional
    public Inventory removeStock(Long productId, Integer amount) {
        Inventory inventory = getInventoryByProductId(productId);
        if (inventory.getQuantity() < amount) {
            throw new IllegalArgumentException("Insufficient stock");
        }
        inventory.setQuantity(inventory.getQuantity() - amount);
        Inventory updated = inventoryRepository.save(inventory);
        inventoryProducer.sendInventoryUpdateEvent(productId, updated.getQuantity());
        
        if (updated.getQuantity() < 10) {
            System.out.println("Low stock warning for product: " + productId);
        }
        
        return updated;
    }

    public Inventory getInventoryByProductId(Long productId) {
        return inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));
    }

    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }
}
