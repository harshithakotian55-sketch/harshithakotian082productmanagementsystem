



 deploy link : https://harshithakotian082productmanagementsystem-production-f241a6f1.up.railway.app/   


 Product Management System 




# Product Management System

## 1. Project Overview

The **Product Management System** is a web-based application developed using Spring Boot, Java, MySQL, HTML, CSS, and JavaScript.

It helps users manage product information efficiently by providing features to add, view, update, delete, and filter products. It also generates stock reports and displays product summary information.

## 2. Key Features

- Add Product
- View All Products
- Update Product
- Delete Product
- Filter Products by Category
- Filter Products by Minimum Price
- Top Stock Report
- Product Summary Dashboard
- Low Stock Information
- Responsive User Interface

## 3. Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Bootstrap 5.3.3
- Bootstrap Icons
- Fetch API

### Backend
- Java 21
- Spring Boot 3.5.16
- Spring Data JPA
- Hibernate
- Spring MVC
- Apache Tomcat

### Database
- MySQL 8.0.45

### Development Tools
- Eclipse IDE
- Maven
- Git
- GitHub
- Railway

## 4. Project Architecture

The application follows a layered architecture.

**Entity Layer:** Represents the Product database entity and its attributes.

**Repository Layer:** Performs database operations using Spring Data JPA.

**Service Layer:** Contains business logic, validations, and application operations.

**Controller Layer:** Handles HTTP requests and provides REST API responses.

**Frontend Layer:** Provides the user interface using HTML, CSS, Bootstrap, and JavaScript.

## 5. Database Structure

### Table Name: Products

| Column Name | Data Type | Description |
|---|---|---|
| ProductID | INT | Primary Key, Auto Increment |
| ProductName | VARCHAR(100) | Name of the product |
| Category | VARCHAR(50) | Product category |
| Price | DECIMAL(10,2) | Product price |
| Quantity | INT | Available stock quantity |

## 6. How to Run the Application

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open the Project

Open the project in Eclipse IDE.

### Step 3: Configure MySQL

Make sure MySQL is running and configure the database connection in `application.properties`.

### Step 4: Run the Application

Run the main Spring Boot application class from Eclipse.

### Step 5: Open the Application

Open your browser and visit:

http://localhost:8080/

## 7. REST API Endpoints

**Base URL:**

```text
/api/v1/products
```

### 7.1 Add a New Product

- **Method:** POST
- **Endpoint:** `/api/v1/products`
- **Description:** Adds a new product to the database.

Request Body:

```json
{
  "productName": "Laptop",
  "category": "Electronics",
  "price": 55000.00,
  "quantity": 10
}
```

### 7.2 View All Products

- **Method:** GET
- **Endpoint:** `/api/v1/products`
- **Description:** Retrieves all products from the database.

### 7.3 View Product by ID

- **Method:** GET
- **Endpoint:** `/api/v1/products/{productId}`
- **Description:** Retrieves a particular product using its ID.

Example:

```text
/api/v1/products/1
```

### 7.4 Update Product

- **Method:** PUT
- **Endpoint:** `/api/v1/products/{productId}`
- **Description:** Updates the details of an existing product.

Example:

```text
/api/v1/products/1
```

Request Body:

```json
{
  "productName": "Laptop",
  "category": "Electronics",
  "price": 60000.00,
  "quantity": 15
}
```

### 7.5 Delete Product

- **Method:** DELETE
- **Endpoint:** `/api/v1/products/{productId}`
- **Description:** Deletes a product using its ID.

Example:

```text
/api/v1/products/1
```

### 7.6 Filter Products by Minimum Price

- **Method:** GET
- **Endpoint:** `/api/v1/products/reports/price`
- **Query Parameter:** `minPrice`
- **Description:** Retrieves products whose price is greater than or equal to the specified minimum price.

Example:

```text
/api/v1/products/reports/price?minPrice=1000
```

### 7.7 Filter Products by Category

- **Method:** GET
- **Endpoint:** `/api/v1/products/reports/category`
- **Query Parameter:** `category`
- **Description:** Retrieves products belonging to the selected category.

Example:

```text
/api/v1/products/reports/category?category=Electronics
```

### 7.8 Top Stock Report

- **Method:** GET
- **Endpoint:** `/api/v1/products/reports/top-stock`
- **Query Parameter:** `limit`
- **Description:** Retrieves the specified number of products with the highest stock quantities.

Example:

```text
/api/v1/products/reports/top-stock?limit=5
```

## 8. Complete API Endpoint Summary

| HTTP Method | Endpoint | Operation |
|---|---|---|
| POST | `/api/v1/products` | Add Product |
| GET | `/api/v1/products` | View All Products |
| GET | `/api/v1/products/{productId}` | View Product by ID |
| PUT | `/api/v1/products/{productId}` | Update Product |
| DELETE | `/api/v1/products/{productId}` | Delete Product |
| GET | `/api/v1/products/reports/price?minPrice=1000` | Filter by Minimum Price |
| GET | `/api/v1/products/reports/category?category=Electronics` | Filter by Category |
| GET | `/api/v1/products/reports/top-stock?limit=5` | Top Stock Report |

## 9. Application Validation

The application includes basic product validations:

- Product name is required.
- Category is required.
- Price must be greater than 0.
- Quantity must be greater than or equal to 0.
- Product information is stored in the MySQL database.

## 10. Conclusion

The Product Management System provides an efficient way to manage product information and stock details. It combines a responsive frontend with a Spring Boot backend and MySQL database. The application demonstrates CRUD operations, REST API development, database connectivity, and layered architecture.

output link: 

<img width="933" height="458" alt="minifront" src="https://github.com/user-attachments/assets/40c2e067-7166-40a0-88b3-09360a66fea5" />

<img width="578" height="432" alt="miniprodele" src="https://github.com/user-attachments/assets/c94d3bb0-e758-49ed-8451-61c24e35612b" />



<img width="929" height="466" alt="miniprof" src="https://github.com/user-attachments/assets/1575fb4c-85b9-455d-98ec-d7f1c45b5b68" />

<img width="904" height="349" alt="sb11" src="https://github.com/user-attachments/assets/7b73871d-ecf6-4082-a2ec-c9ef69e2a127" />

<img width="937" height="461" alt="sb12" src="https://github.com/user-attachments/assets/d66fb5e1-d30e-4e16-a594-0ebdd163cb07" />

<img width="929" height="346" alt="sb21" src="https://github.com/user-attachments/assets/d3dc29f4-6329-4bf8-86d0-5e881dba073a" />

<img width="881" height="286" alt="sb22" src="https://github.com/user-attachments/assets/90c6cbbd-5813-40dd-966a-80bf7ff77276" />

<img width="844" height="211" alt="sb31" src="https://github.com/user-attachments/assets/36734402-6314-432e-8951-ce075877aead" />

<img width="893" height="415" alt="sb32" src="https://github.com/user-attachments/assets/111978f3-2117-4511-bb60-feb277e400ba" />

<img width="897" height="402" alt="sb4" src="https://github.com/user-attachments/assets/bdb7c3d2-43cd-4f70-bba0-ba681eedeab7" />

<img width="914" height="410" alt="sb5" src="https://github.com/user-attachments/assets/6afac821-3d19-40c5-b355-b76965594ccc" />





















https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/minifront.png  and 


https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/sb11.png and  
https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/sb12.png and 
https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/sb21.png and 
https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/sb22.png and 
https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/sb31.png and  
https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/sb32.png  and 
https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/sb5.png and 
https://github.com/harshithakotian55-sketch/harshithakotian082productmanagementsystem/blob/product-management-system/miniprodele.png







  
 

