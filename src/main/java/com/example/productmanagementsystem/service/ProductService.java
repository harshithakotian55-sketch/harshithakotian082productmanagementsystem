
package com.example.productmanagementsystem.service;

import java.math.BigDecimal;
import java.util.List;

import com.example.productmanagementsystem.dto.ProductDTO;

public interface ProductService {

    // Add product
    ProductDTO addProduct(ProductDTO productDTO);

    // Display all products
    List<ProductDTO> getAllProducts();

    // Get product by ID
    ProductDTO getProductById(Integer productID);

    // Update product
    ProductDTO updateProduct(Integer productID, ProductDTO productDTO);

    // Delete product
    void deleteProduct(Integer productID);

    // Filter products by minimum price
    List<ProductDTO> getProductsByMinPrice(BigDecimal minPrice);

    // Filter products by category
    List<ProductDTO> getProductsByCategory(String category);

    // Get top stock products
    List<ProductDTO> getTopStockProducts(int limit);
}
