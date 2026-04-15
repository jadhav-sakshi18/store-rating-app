# Store Rating Application

A full-stack web application that allows users to submit ratings for stores. Built with React, Node.js, Express, and MySQL.

## 🎯 Features

### System Administrator
-  Add/Delete users and stores
-  View dashboard with statistics (total users, stores, ratings)
-  Filter users by name, email, and role
-  Sort and manage all data
-  View user details including ratings for store owners

### Normal User
-  Sign up and login
-  View all registered stores
-  Search stores by name and address
-  Submit ratings (1-5 stars)
-  Update existing ratings
-  Change password
-  View overall and personal ratings

### Store Owner
-  Login to the platform
-  View dashboard with average rating and total rating count
-  View list of users who submitted ratings
-  Change password

## 🛠️ Tech Stack

**Frontend:**
- React 18
- React Router v6
- Formik & Yup (Form validation)
- Axios (API calls)
- CSS3 with animations

**Backend:**
- Node.js & Express.js
- MySQL 8.0
- JWT Authentication
- bcryptjs (Password hashing)
- CORS enabled

**Database:**
- MySQL with proper schema
- Foreign key relationships
- Indexes for performance


### Prerequisites
- Node.js (v14 or higher)
- MySQL 8.0
- npm or yarn

### Backend Setup

```bash
cd backend
npm install

# Create .env file
cat > .env << EOF
PORT=3001
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=store_rating_db
DB_PORT=3306
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
EOF

# Run database setup
mysql -u root -p store_rating_db < database/setup.sql

# Start backend
npm start
