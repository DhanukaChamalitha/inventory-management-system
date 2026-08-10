package com.example.inventory.producer;

import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class InventoryProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;

    public void sendInventoryUpdateEvent(Long productId, Integer quantity) {
        String message = String.format("Stock Updated\nProduct: %d\nRemaining: %d", productId, quantity);
        kafkaTemplate.send("inventory-events", message);
    }
}
