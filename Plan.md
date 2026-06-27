# FinSight AI

## Problem Statement

People do not know where their money goes and whether they can afford future purchases.

## Core Features

### Authentication
- Register
- Login

### Income Management
- Add income
- View income history

### Expense Management
- Add expense
- Delete expense
- Categorize expense

### Dashboard
- Total Income
- Total Expense
- Savings

### Goals
- Create goal
- Track goal progress

## Future Features

- Financial Health Score
- Expense Prediction
- Affordability Engine
- What-if Simulator
- AI Recommendations

## Tech Stack

Frontend:
- React
- TypeScript
- Tailwind

Backend:
- Node.js
- Express
- TypeScript

Database:
- MongoDB

ML:
- Python
- Scikit-learn


# Database Design

## User Collection

{
    _id,
    name,
    email,
    password,
    createdAt
}

## Income Collection

{
    _id,
    userId,
    amount,
    source,
    date
}

## Expense Collection

{
    _id,
    userId,
    amount,
    category,
    description,
    date
}

## Goal Collection

{
    _id,
    userId,
    goalName,
    targetAmount,
    currentAmount,
    deadline
}

## Expense Categories

- Food
- Rent
- Travel
- Shopping
- Entertainment
- Healthcare
- Education
- Bills
- Subscription
- Other