
package com.example.productmanagementsystem.service;

import java.math.BigDecimal;
import java.util.List;

import com.example.productmanagementsystem.dto.ProductDTO;

public interface ProductService {

    ProductDTO addProduct(ProductDTO productDTO);

    List<ProductDTO> getAllProducts();

    ProductDTO getProductById(Integer productId);

    ProductDTO updateProduct(Integer productId, ProductDTO productDTO);

    void deleteProduct(Integer productId);

    List<ProductDTO> filterByPrice(BigDecimal minPrice);

    List<ProductDTO> filterByCategory(String category);

    List<ProductDTO> getTopStockProducts(int limit);

    // Get the next automatic Product ID
    Integer getNextProductId();
}
