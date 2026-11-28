
package com.example.productmanagementsystem.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.example.productmanagementsystem.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Integer> {

    // Find products with price greater than or equal to minimum price
    List<Product> findByPriceGreaterThanEqual(BigDecimal minPrice);

    // Find products by category (case-insensitive)
    List<Product> findByCategoryIgnoreCase(String category);

    // Find top products based on quantity (highest stock first)
    List<Product> findByOrderByQuantityDesc(Pageable pageable);

}
