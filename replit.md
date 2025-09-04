# Spending Tracker

## Overview

Spending Tracker is a personal finance management web application built with Flask that allows users to track their income, expenses, and financial trends through an intuitive dashboard. The application provides monthly financial overviews, transaction management, spending insights with visualizations, and a gamification system with badges to encourage good financial habits.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Architecture
- **Framework**: Flask web framework with Python
- **Database ORM**: SQLAlchemy with Flask-SQLAlchemy extension
- **Database**: SQLite for development (configurable via DATABASE_URL environment variable)
- **Authentication**: Session-based authentication using Flask sessions with password hashing via Werkzeug
- **Application Structure**: Modular design with separate files for models, routes, and main application logic

### Frontend Architecture
- **Template Engine**: Jinja2 templating with Flask
- **CSS Framework**: Bootstrap 5 for responsive design
- **JavaScript Libraries**: Chart.js for data visualizations, vanilla JavaScript for interactions
- **Design System**: Custom CSS with CSS variables, modern animations, and a professional color scheme
- **UI Components**: Modular card-based layout with fade-in animations and hover effects

### Data Model
- **User Model**: Stores user credentials, profile information, and relationship to transactions
- **Transaction Model**: Tracks income/expense entries with categories, amounts, dates, and descriptions
- **Badge Model**: Gamification system for rewarding financial milestones and behaviors
- **Goal Model**: User-configurable financial goals with target amounts, categories, and time periods

### Key Features
- **Dashboard**: Monthly financial overview with income, expenses, balance, and recent transactions
- **Transaction Management**: Add, view, filter, and export financial transactions
- **Insights & Analytics**: Visual spending breakdown by categories using pie charts
- **Goal Management**: User-configurable monthly and weekly savings goals with progress tracking
- **Weekly Reports**: Comprehensive weekly spending analysis and goal progress
- **Badge System**: Gamification with achievements for reaching financial milestones
- **Data Export**: CSV export functionality for transaction data
- **Responsive Design**: Mobile-friendly interface with Bootstrap grid system

### Security & Configuration
- **Password Security**: Werkzeug password hashing for secure credential storage
- **Session Management**: Flask session handling with configurable secret keys
- **Environment Configuration**: Environment variable support for database URLs and secrets
- **Production Ready**: ProxyFix middleware for deployment behind reverse proxies

## External Dependencies

### Frontend Libraries
- **Bootstrap 5**: CSS framework for responsive design and components
- **Font Awesome 6**: Icon library for UI elements
- **Google Fonts (Inter)**: Typography and font rendering
- **Chart.js**: JavaScript charting library for financial data visualization

### Backend Dependencies
- **Flask**: Core web framework
- **Flask-SQLAlchemy**: Database ORM integration
- **Werkzeug**: Security utilities for password hashing and WSGI utilities
- **SQLAlchemy**: Database abstraction layer with support for multiple database engines

### Database Configuration
- **Development**: SQLite database (spending_tracker.db)
- **Production**: Configurable via DATABASE_URL environment variable (supports PostgreSQL, MySQL, etc.)
- **Connection Pool**: Configured with connection recycling and pre-ping for reliability