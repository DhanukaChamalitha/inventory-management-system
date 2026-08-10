package com.example.product.service.impl;

import com.example.common.exception.ResourceNotFoundException;
import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import com.example.product.service.InventoryClient;
import com.example.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final InventoryClient inventoryClient;

    @Override
    @Transactional
    public Product createProduct(Product product) {
        Product savedProduct = productRepository.save(product);
        // Call Inventory Service via OpenFeign to initialize stock
        try {
            inventoryClient.initializeStock(savedProduct.getId(), 0);
        } catch (Exception e) {
            // In a real app we might want to handle this with fallback or retry
            System.err.println("Failed to initialize stock: " + e.getMessage());
        }
        return savedProduct;
    }

    @Override
    @Transactional
    public Product updateProduct(Long id, Product productDetails) {
        Product product = getProductById(id);
        product.setName(productDetails.getName());
        product.setDescription(productDetails.getDescription());
        product.setPrice(productDetails.getPrice());
        product.setCategory(productDetails.getCategory());
        return productRepository.save(product);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        productRepository.delete(product);
    }

    @Override
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    @Override
    public Page<Product> getAllProducts(Pageable pageable) {
        return productRepository.findAll(pageable);
    }

    @Override
    public List<Product> searchProducts(String query) {
        return productRepository.findByNameContainingIgnoreCase(query);
    }
}
