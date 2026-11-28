package com.example.productmanagementsystem.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.productmanagementsystem.dto.ProductDTO;
import com.example.productmanagementsystem.service.ProductService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // Add Product
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDTO addProduct(@Valid @RequestBody ProductDTO productDTO) {
        return productService.addProduct(productDTO);
    }

    // Get All Products
    @GetMapping
    public List<ProductDTO> getAllProducts() {
        return productService.getAllProducts();
    }

    // Get Product By ID
    @GetMapping("/{productID}")
    public ProductDTO getProductById(@PathVariable Integer productID) {
        return productService.getProductById(productID);
    }

    // Update Product
    @PutMapping("/{productID}")
    public ProductDTO updateProduct(
            @PathVariable Integer productID,
            @Valid @RequestBody ProductDTO productDTO) {
        return productService.updateProduct(productID, productDTO);
    }

    // Delete Product
    @DeleteMapping("/{productID}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduct(@PathVariable Integer productID) {
        productService.deleteProduct(productID);
    }

    // Report: Minimum Price
    @GetMapping("/reports/price")
    public List<ProductDTO> getProductsByMinPrice(
            @RequestParam BigDecimal minPrice) {
        return productService.getProductsByMinPrice(minPrice);
    }

    // Report: Category
    @GetMapping("/reports/category")
    public List<ProductDTO> getProductsByCategory(
            @RequestParam String category) {
        return productService.getProductsByCategory(category);
    }

    // Report: Top Stock
    @GetMapping("/reports/top-stock")
    public List<ProductDTO> getTopStockProducts(
            @RequestParam(defaultValue = "5") int limit) {
        return productService.getTopStockProducts(limit);
    }
}