
package com.example.productmanagementsystem.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.productmanagementsystem.dto.ProductDTO;
import com.example.productmanagementsystem.service.ProductService;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // ADD PRODUCT
    @PostMapping
    public ResponseEntity<ProductDTO> addProduct(
            @RequestBody ProductDTO dto) {

        return new ResponseEntity<>(
                productService.addProduct(dto), HttpStatus.CREATED);
    }

    // DISPLAY ALL PRODUCTS
    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAllProducts() {

        return ResponseEntity.ok(productService.getAllProducts());
    }

    // GET PRODUCT BY ID
    @GetMapping("/{productId}")
    public ResponseEntity<ProductDTO> getProductById(
            @PathVariable Integer productId) {

        return ResponseEntity.ok(
                productService.getProductById(productId));
    }

    // UPDATE PRODUCT
    @PutMapping("/{productId}")
    public ResponseEntity<ProductDTO> updateProduct(
            @PathVariable Integer productId,
            @RequestBody ProductDTO dto) {

        return ResponseEntity.ok(
                productService.updateProduct(productId, dto));
    }

    // DELETE PRODUCT
    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Integer productId) {

        productService.deleteProduct(productId);

        return ResponseEntity.noContent().build();
    }

    // FILTER BY PRICE
    @GetMapping("/reports/price")
    public ResponseEntity<List<ProductDTO>> filterByPrice(
            @RequestParam BigDecimal minPrice) {

        return ResponseEntity.ok(
                productService.filterByPrice(minPrice));
    }

    // FILTER BY CATEGORY
    @GetMapping("/reports/category")
    public ResponseEntity<List<ProductDTO>> filterByCategory(
            @RequestParam String category) {

        return ResponseEntity.ok(
                productService.filterByCategory(category));
    }

    // TOP STOCK PRODUCTS
    @GetMapping("/reports/top-stock")
    public ResponseEntity<List<ProductDTO>> getTopStock(
            @RequestParam(defaultValue = "5") int limit) {

        return ResponseEntity.ok(
                productService.getTopStockProducts(limit));
    }

    // GET NEXT AUTOMATIC PRODUCT ID
    @GetMapping("/next-id")
    public ResponseEntity<Integer> getNextProductId() {

        return ResponseEntity.ok(
                productService.getNextProductId());
    }
}
