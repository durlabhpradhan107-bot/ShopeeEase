
# 🛍️ ShopeeEase - Full Stack E-Commerce Website

ShopeeEase is a full-stack e-commerce web application built using React.js, Django REST Framework, and MySQL.

It allows users to browse products, search products, manage a shopping cart, and perform product management operations.

## 🚀 Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Axios
- React Icons
- Vite

### Backend
- Python
- Django
- Django REST Framework
- MySQL
- Django REST API

## ✨ Features

- Professional and responsive UI
- Royal Blue color theme
- Home page
- Product listing
- Product search
- Category filtering
- Add new products
- Edit products
- Delete products
- Product image preview
- Shopping cart
- Quantity management
- Cart total calculation
- REST API integration
- MySQL database connectivity

## 📁 Project Structure

```text
ShopeeEase/
│
├── backend/
│   ├── config/
│   ├── store/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ShopeeEase.git
```

### 2. Backend Setup

```bash
cd ShopeeEase/backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure MySQL

Create a MySQL database:

```sql
CREATE DATABASE shopeease_db;
```

Create a `.env` file inside the backend folder:

```env
DB_NAME=shopeease_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
```

### 4. Run Database Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Start Django Backend

```bash
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

API URL:

http://127.0.0.1:8000/api/products/

### 6. Frontend Setup

Open another terminal:

```bash
cd ShopeeEase/frontend
```

Install packages:

```bash
npm install
```

Start React:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173/

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/products/ | Get all products |
| POST | /api/products/ | Add a product |
| GET | /api/products/1/ | Get a product |
| PUT | /api/products/1/ | Update a product |
| PATCH | /api/products/1/ | Partially update a product |
| DELETE | /api/products/1/ | Delete a product |

## 👨‍💻 Developer

**ShopeeEase**

Full Stack E-Commerce Project

Built with React.js, Django REST Framework, and MySQL.

---

⭐ If you like this project, don't forget to star the repository!
