
package com.example.productmanagementsystem.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.productmanagementsystem.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Integer> {

    // Filter by minimum price
    List<Product> findByPriceGreaterThanEqual(BigDecimal minPrice);

    // Filter by category
    List<Product> findByCategoryIgnoreCase(String category);

    // Get top stock products
    @Query("SELECT p FROM Product p ORDER BY p.quantity DESC")
    List<Product> findTopNByOrderByQuantityDesc(Pageable pageable);

    // Get the next MySQL AUTO_INCREMENT Product ID
    @Query(value = "SELECT AUTO_INCREMENT " +
            "FROM information_schema.TABLES " +
            "WHERE TABLE_SCHEMA = DATABASE() " +
            "AND TABLE_NAME = 'Products'",
            nativeQuery = true)
    Long findNextProductId();
}
