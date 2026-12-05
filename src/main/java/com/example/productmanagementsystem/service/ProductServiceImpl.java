
package com.example.productmanagementsystem.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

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

    private ProductDTO convertToDTO(Product product) {

        ProductDTO dto = new ProductDTO();

        dto.setProductID(product.getProductID());
        dto.setProductName(product.getProductName());
        dto.setCategory(product.getCategory());
        dto.setPrice(product.getPrice());
        dto.setQuantity(product.getQuantity());

        return dto;
    }

    private Product convertToEntity(ProductDTO dto) {

        Product product = new Product();

        product.setProductName(dto.getProductName());
        product.setCategory(dto.getCategory());
        product.setPrice(dto.getPrice());
        product.setQuantity(dto.getQuantity());

        return product;
    }

    private void validateProduct(ProductDTO dto) {

        if (dto.getProductName() == null ||
                dto.getProductName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Product name is required");
        }

        if (dto.getProductName().length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Product name is too long");
        }

        if (dto.getCategory() == null ||
                dto.getCategory().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Category is required");
        }

        if (dto.getCategory().length() > 50) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Category is too long");
        }

        if (dto.getPrice() == null ||
                dto.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Price must be greater than 0");
        }

        if (dto.getQuantity() == null || dto.getQuantity() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than or equal to 0");
        }
    }

    @Override
    public ProductDTO addProduct(ProductDTO dto) {

        validateProduct(dto);

        Product saved = productRepository.save(convertToEntity(dto));

        return convertToDTO(saved);
    }

    @Override
    public List<ProductDTO> getAllProducts() {

        return productRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ProductDTO getProductById(Integer productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        return convertToDTO(product);
    }

    @Override
    public ProductDTO updateProduct(Integer productId, ProductDTO dto) {

        validateProduct(dto);

        Product existing = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        existing.setProductName(dto.getProductName());
        existing.setCategory(dto.getCategory());
        existing.setPrice(dto.getPrice());
        existing.setQuantity(dto.getQuantity());

        return convertToDTO(productRepository.save(existing));
    }

    @Override
    public void deleteProduct(Integer productId) {

        if (!productRepository.existsById(productId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Product not found");
        }

        productRepository.deleteById(productId);
    }

    @Override
    public List<ProductDTO> filterByPrice(BigDecimal minPrice) {

        if (minPrice == null ||
                minPrice.compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Minimum price cannot be negative");
        }

        return productRepository.findByPriceGreaterThanEqual(minPrice)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductDTO> filterByCategory(String category) {

        if (category == null || category.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Category is required");
        }

        return productRepository.findByCategoryIgnoreCase(category.trim())
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductDTO> getTopStockProducts(int limit) {

        if (limit < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Limit must be greater than 0");
        }

        return productRepository
                .findTopNByOrderByQuantityDesc(PageRequest.of(0, limit))
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get the next automatic Product ID
    @Override
    public Integer getNextProductId() {

        Long nextId = productRepository.findNextProductId();

        if (nextId == null) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to retrieve the next Product ID");
        }

        return Math.toIntExact(nextId);
    }
}
