# FinSight-AI

An AI-powered personal finance and wealth planning platform that helps users track their finances, set financial goals, receive personalized recommendations, and make smarter financial decisions.

---

## Features

### User Authentication
- Secure user registration and login
- JWT-based authentication
- Protected routes

### Income Management
- Add income from multiple sources
- Update and delete income records
- View total monthly income

### Expense Tracking
- Record daily expenses
- Categorize expenses
- Edit and delete expenses
- Analyze spending habits

### Savings Management
- Track current savings
- Update savings balance
- Monitor financial progress

### Purchase Goals
- Set financial goals for future purchases
- Track goal progress
- Estimate time required to achieve goals

### AI Recommendations
- Personalized financial recommendations
- Budget optimization suggestions
- Spending insights

### Dashboard
- Financial overview
- Income vs Expenses
- Savings summary
- Goal tracking
- Personalized insights

---

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js
- TypeScript

### Database
- MongoDB
- Mongoose

### Authentication
- JSON Web Token (JWT)
- bcrypt

---

## Project Structure

```
FinSight-AI
│
├── client
│   ├── src
│   ├── public
│   └── package.json
│
├── server
│   ├── src
│   │   ├── config
│   │   ├── controllers
│   │   ├── middleware
│   │   ├── models
│   │   ├── routes
│   │   └── utils
│   └── package.json
│
└── README.md
```

---

## Installation

### Clone the repository

```bash
git clone https://github.com/kritika-jain006/FinSight-AI.git
```

### Navigate to the project

```bash
cd FinSight-AI
```

---

## Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
```

Start the backend server.

```bash
npm run dev
```

---

## Frontend Setup

Open a new terminal.

```bash
cd client
npm install
npm run dev
```

---

## API Modules

- Authentication
- Income Management
- Expense Management
- Savings Management
- Purchase Goals
- Dashboard Analytics
- AI Recommendations

---

## Future Enhancements

- AI financial advisor chatbot
- Investment suggestions
- Credit score prediction
- Bill payment reminders
- Expense forecasting
- PDF financial reports
- Bank account integration
- Voice-enabled finance assistant

---

## Screenshots

_Add screenshots of the dashboard, login page, and analytics here._

---

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to your branch
5. Open a Pull Request

---

## License

This project is licensed under the MIT License.

---

## Author

**Kritika Jain**

GitHub: https://github.com/kritika-jain006