package com.example.productmanagementsystem.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.productmanagementsystem.dto.ProductDTO;
import com.example.productmanagementsystem.entity.Product;
import com.example.productmanagementsystem.repository.ProductRepository;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;

    public ProductServiceImpl(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // Add Product
    @Override
    public ProductDTO addProduct(ProductDTO productDTO) {

        validateProduct(productDTO);

        Product product = convertToEntity(productDTO);

        Product savedProduct = productRepository.save(product);

        return convertToDTO(savedProduct);
    }

    // Get All Products
    @Override
    public List<ProductDTO> getAllProducts() {

        return productRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Get Product By ID
    @Override
    public ProductDTO getProductById(Integer productID) {

        Product product = productRepository.findById(productID)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found with ID: " + productID));

        return convertToDTO(product);
    }

    // Update Product
    @Override
    public ProductDTO updateProduct(Integer productID, ProductDTO productDTO) {

        validateProduct(productDTO);

        Product existingProduct = productRepository.findById(productID)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found with ID: " + productID));

        existingProduct.setProductName(productDTO.getProductName());
        existingProduct.setCategory(productDTO.getCategory());
        existingProduct.setPrice(productDTO.getPrice());
        existingProduct.setQuantity(productDTO.getQuantity());

        Product updatedProduct = productRepository.save(existingProduct);

        return convertToDTO(updatedProduct);
    }

    // Delete Product
    @Override
    public void deleteProduct(Integer productID) {

        if (!productRepository.existsById(productID)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found with ID: " + productID);
        }

        productRepository.deleteById(productID);
    }

    // Filter by Minimum Price
    @Override
    public List<ProductDTO> getProductsByMinPrice(BigDecimal minPrice) {

        if (minPrice == null || minPrice.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Minimum price cannot be negative");
        }

        return productRepository.findByPriceGreaterThanEqual(minPrice)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Filter by Category
    @Override
    public List<ProductDTO> getProductsByCategory(String category) {

        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException("Category cannot be empty");
        }

        return productRepository.findByCategoryIgnoreCase(category.trim())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Get Top Stock Products
    @Override
    public List<ProductDTO> getTopStockProducts(int limit) {

        if (limit <= 0) {
            throw new IllegalArgumentException("Limit must be greater than zero");
        }

        return productRepository.findByOrderByQuantityDesc(PageRequest.of(0, limit))
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Validate Product
    private void validateProduct(ProductDTO productDTO) {

        if (productDTO == null) {
            throw new IllegalArgumentException("Product details cannot be empty");
        }

        if (productDTO.getProductName() == null
                || productDTO.getProductName().isBlank()) {
            throw new IllegalArgumentException("Product name is required");
        }

        if (productDTO.getProductName().length() > 100) {
            throw new IllegalArgumentException("Product name cannot exceed 100 characters");
        }

        if (productDTO.getCategory() == null
                || productDTO.getCategory().isBlank()) {
            throw new IllegalArgumentException("Category is required");
        }

        if (productDTO.getCategory().length() > 50) {
            throw new IllegalArgumentException("Category cannot exceed 50 characters");
        }

        if (productDTO.getPrice() == null
                || productDTO.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Price must be greater than zero");
        }

        if (productDTO.getQuantity() == null
                || productDTO.getQuantity() < 0) {
            throw new IllegalArgumentException("Quantity cannot be negative");
        }
    }

    // Convert DTO to Entity
    private Product convertToEntity(ProductDTO productDTO) {

        Product product = new Product();

        product.setProductName(productDTO.getProductName());
        product.setCategory(productDTO.getCategory());
        product.setPrice(productDTO.getPrice());
        product.setQuantity(productDTO.getQuantity());

        return product;
    }

    // Convert Entity to DTO
    private ProductDTO convertToDTO(Product product) {

        ProductDTO productDTO = new ProductDTO();

        productDTO.setProductID(product.getProductID());
        productDTO.setProductName(product.getProductName());
        productDTO.setCategory(product.getCategory());
        productDTO.setPrice(product.getPrice());
        productDTO.setQuantity(product.getQuantity());

        return productDTO;
    }
}