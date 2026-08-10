package com.example.notification.consumer;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class InventoryEventConsumer {

    @KafkaListener(topics = "inventory-events", groupId = "notification-group")
    public void consumeInventoryEvent(String message) {
        System.out.println("=========================================");
        System.out.println("Received Notification:");
        System.out.println(message);
        System.out.println("=========================================");
    }
}
