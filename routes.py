from flask import render_template, request, redirect, url_for, flash, session, jsonify, make_response
from app import app, db
from models import User, Transaction, Badge, Goal
from datetime import datetime, timedelta
from sqlalchemy import func, extract
import csv
import io

@app.route('/')
def index():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return render_template('index.html')

@app.route('/register', methods=['POST'])
def register():
    name = request.form.get('name')
    email = request.form.get('email')
    password = request.form.get('password')
    
    if not name or not email or not password:
        flash('All fields are required', 'error')
        return redirect(url_for('index'))
    
    if len(password) < 6:
        flash('Password must be at least 6 characters long', 'error')
        return redirect(url_for('index'))
    
    # Check if user already exists
    if User.query.filter_by(email=email).first():
        flash('Email already registered', 'error')
        return redirect(url_for('index'))
    
    # Create new user
    user = User(name=name, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    
    session['user_id'] = user.id
    flash(f'Welcome, {name}! Your account is ready.', 'success')
    return redirect(url_for('dashboard'))

@app.route('/login', methods=['POST'])
def login():
    email = request.form.get('email')
    password = request.form.get('password')
    
    if not email or not password:
        flash('Email and password are required', 'error')
        return redirect(url_for('index'))
    
    user = User.query.filter_by(email=email).first()
    
    if user and user.check_password(password):
        session['user_id'] = user.id
        return redirect(url_for('dashboard'))
    else:
        flash('Incorrect email or password', 'error')
        return redirect(url_for('index'))

@app.route('/logout')
def logout():
    session.pop('user_id', None)
    flash('You have been logged out', 'info')
    return redirect(url_for('index'))

@app.route('/dashboard')
def dashboard():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    user = User.query.get(session['user_id'])
    if not user:
        return redirect(url_for('index'))
    
    # Get current month data
    current_year = datetime.now().year
    current_month = datetime.now().month
    
    monthly_income = user.get_monthly_income(current_year, current_month)
    monthly_expenses = user.get_monthly_expenses(current_year, current_month)
    monthly_balance = user.get_monthly_balance(current_year, current_month)
    
    # Get top category
    top_category = db.session.query(
        Transaction.category,
        func.sum(Transaction.amount).label('total')
    ).filter(
        Transaction.user_id == user.id,
        Transaction.transaction_type == 'expense',
        extract('year', Transaction.date) == current_year,
        extract('month', Transaction.date) == current_month
    ).group_by(Transaction.category).order_by(func.sum(Transaction.amount).desc()).first()
    
    # Get largest expense
    largest_expense = db.session.query(Transaction).filter(
        Transaction.user_id == user.id,
        Transaction.transaction_type == 'expense',
        extract('year', Transaction.date) == current_year,
        extract('month', Transaction.date) == current_month
    ).order_by(Transaction.amount.desc()).first()
    
    # Get user's active savings goal or use default
    user_goal = Goal.query.filter_by(user_id=user.id, is_active=True, goal_type='monthly').first()
    savings_goal = user_goal.target_amount if user_goal else 10000
    savings_progress = min((monthly_balance / savings_goal) * 100, 100) if savings_goal > 0 else 0
    
    # Recent transactions
    recent_transactions = Transaction.query.filter_by(user_id=user.id).order_by(Transaction.created_at.desc()).limit(5).all()
    
    # Check for new badges
    check_and_award_badges(user)
    
    return render_template('dashboard.html', 
                         user=user,
                         monthly_income=monthly_income,
                         monthly_expenses=monthly_expenses,
                         monthly_balance=monthly_balance,
                         top_category=top_category,
                         largest_expense=largest_expense,
                         savings_progress=savings_progress,
                         savings_goal=savings_goal,
                         recent_transactions=recent_transactions)

@app.route('/add_transaction', methods=['POST'])
def add_transaction():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    amount = float(request.form.get('amount', 0))
    category = request.form.get('category')
    description = request.form.get('description', '')
    date_str = request.form.get('date')
    transaction_type = request.form.get('type')
    
    if amount <= 0 or not category or not date_str or not transaction_type:
        flash('Please fill in all required fields', 'error')
        return redirect(url_for('dashboard'))
    
    try:
        date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        flash('Invalid date format', 'error')
        return redirect(url_for('dashboard'))
    
    transaction = Transaction(
        user_id=session['user_id'],
        amount=amount,
        category=category,
        description=description,
        date=date,
        transaction_type=transaction_type
    )
    
    db.session.add(transaction)
    db.session.commit()
    
    flash('Transaction added successfully ✅', 'success')
    return redirect(url_for('dashboard'))

@app.route('/transactions')
def transactions():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    user = User.query.get(session['user_id'])
    page = request.args.get('page', 1, type=int)
    category_filter = request.args.get('category', '')
    type_filter = request.args.get('type', '')
    
    query = Transaction.query.filter_by(user_id=user.id)
    
    if category_filter:
        query = query.filter(Transaction.category.ilike(f'%{category_filter}%'))
    if type_filter:
        query = query.filter_by(transaction_type=type_filter)
    
    transactions_paginated = query.order_by(Transaction.date.desc()).paginate(
        page=page, per_page=20, error_out=False
    )
    
    # Get all categories for filter dropdown
    categories = db.session.query(Transaction.category).filter_by(user_id=user.id).distinct().all()
    categories = [cat[0] for cat in categories]
    
    return render_template('transactions.html', 
                         transactions=transactions_paginated,
                         categories=categories,
                         current_category=category_filter,
                         current_type=type_filter)

@app.route('/edit_transaction/<int:transaction_id>', methods=['POST'])
def edit_transaction(transaction_id):
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    transaction = Transaction.query.filter_by(id=transaction_id, user_id=session['user_id']).first()
    if not transaction:
        flash('Transaction not found', 'error')
        return redirect(url_for('transactions'))
    
    transaction.amount = float(request.form.get('amount', transaction.amount))
    transaction.category = request.form.get('category', transaction.category)
    transaction.description = request.form.get('description', transaction.description)
    transaction.transaction_type = request.form.get('type', transaction.transaction_type)
    
    date_str = request.form.get('date')
    if date_str:
        try:
            transaction.date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            flash('Invalid date format', 'error')
            return redirect(url_for('transactions'))
    
    db.session.commit()
    flash('Transaction updated successfully', 'success')
    return redirect(url_for('transactions'))

@app.route('/delete_transaction/<int:transaction_id>', methods=['POST'])
def delete_transaction(transaction_id):
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    transaction = Transaction.query.filter_by(id=transaction_id, user_id=session['user_id']).first()
    if not transaction:
        flash('Transaction not found', 'error')
        return redirect(url_for('transactions'))
    
    db.session.delete(transaction)
    db.session.commit()
    flash('Transaction deleted successfully', 'success')
    return redirect(url_for('transactions'))

@app.route('/insights')
def insights():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    user = User.query.get(session['user_id'])
    current_year = datetime.now().year
    current_month = datetime.now().month
    
    # Category spending data
    category_data = db.session.query(
        Transaction.category,
        func.sum(Transaction.amount).label('total')
    ).filter(
        Transaction.user_id == user.id,
        Transaction.transaction_type == 'expense',
        extract('year', Transaction.date) == current_year,
        extract('month', Transaction.date) == current_month
    ).group_by(Transaction.category).all()
    
    # Convert to serializable format
    category_data = [(row.category, float(row.total)) for row in category_data]
    
    # Monthly trend data (last 6 months)
    monthly_data = []
    for i in range(6):
        date = datetime.now() - timedelta(days=30*i)
        month_expenses = user.get_monthly_expenses(date.year, date.month)
        monthly_data.append({
            'month': date.strftime('%B'),
            'expenses': float(month_expenses)
        })
    monthly_data.reverse()
    
    return render_template('insights.html', 
                         category_data=category_data,
                         monthly_data=monthly_data)

@app.route('/export_csv')
def export_csv():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    user = User.query.get(session['user_id'])
    transactions = Transaction.query.filter_by(user_id=user.id).order_by(Transaction.date.desc()).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow(['Date', 'Type', 'Category', 'Amount', 'Description'])
    
    # Write data
    for transaction in transactions:
        writer.writerow([
            transaction.date.strftime('%Y-%m-%d'),
            transaction.transaction_type,
            transaction.category,
            transaction.amount,
            transaction.description or ''
        ])
    
    output.seek(0)
    
    response = make_response(output.getvalue())
    response.headers['Content-Type'] = 'text/csv'
    response.headers['Content-Disposition'] = f'attachment; filename=transactions_{datetime.now().strftime("%Y%m%d")}.csv'
    
    return response

@app.route('/goals')
def goals():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    user = User.query.get(session['user_id'])
    user_goals = Goal.query.filter_by(user_id=user.id, is_active=True).all()
    
    return render_template('goals.html', goals=user_goals)

@app.route('/add_goal', methods=['POST'])
def add_goal():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    name = request.form.get('name')
    target_amount = float(request.form.get('target_amount', 0))
    category = request.form.get('category', '')
    goal_type = request.form.get('goal_type', 'monthly')
    
    if not name or target_amount <= 0:
        flash('Please provide valid goal details', 'error')
        return redirect(url_for('goals'))
    
    goal = Goal(
        user_id=session['user_id'],
        name=name,
        target_amount=target_amount,
        category=category if category else None,
        goal_type=goal_type
    )
    
    db.session.add(goal)
    db.session.commit()
    
    flash('Goal added successfully!', 'success')
    return redirect(url_for('goals'))

@app.route('/weekly_report')
def weekly_report():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    user = User.query.get(session['user_id'])
    
    # Get current week data
    today = datetime.now().date()
    week_start = today - timedelta(days=today.weekday())
    week_end = week_start + timedelta(days=6)
    
    weekly_transactions = Transaction.query.filter(
        Transaction.user_id == user.id,
        Transaction.date >= week_start,
        Transaction.date <= week_end
    ).all()
    
    weekly_income = sum(t.amount for t in weekly_transactions if t.transaction_type == 'income')
    weekly_expenses = sum(t.amount for t in weekly_transactions if t.transaction_type == 'expense')
    weekly_balance = weekly_income - weekly_expenses
    
    # Weekly goals
    weekly_goals = Goal.query.filter_by(user_id=user.id, goal_type='weekly', is_active=True).all()
    
    return render_template('weekly_report.html',
                         weekly_income=weekly_income,
                         weekly_expenses=weekly_expenses,
                         weekly_balance=weekly_balance,
                         weekly_transactions=weekly_transactions,
                         weekly_goals=weekly_goals,
                         week_start=week_start,
                         week_end=week_end)

def check_and_award_badges(user):
    """Check if user qualifies for new badges and award them"""
    current_year = datetime.now().year
    current_month = datetime.now().month
    
    # Check if user already has badges to avoid duplicates
    existing_badges = [badge.name for badge in user.badges]
    
    # Under budget badge
    monthly_balance = user.get_monthly_balance(current_year, current_month)
    if monthly_balance > 0 and 'Budget Hero' not in existing_badges:
        badge = Badge(
            user_id=user.id,
            name='Budget Hero',
            description='Stayed under budget this month',
            icon='target'
        )
        db.session.add(badge)
    
    # Big saver badge
    if monthly_balance > 500 and 'Big Saver' not in existing_badges:
        badge = Badge(
            user_id=user.id,
            name='Big Saver',
            description='Saved over ₹500 this month',
            icon='money'
        )
        db.session.add(badge)
    
    # Goal achievement badge
    user_goal = Goal.query.filter_by(user_id=user.id, is_active=True, goal_type='monthly').first()
    if user_goal and monthly_balance >= user_goal.target_amount and 'Goal Achiever' not in existing_badges:
        badge = Badge(
            user_id=user.id,
            name='Goal Achiever',
            description='Reached your monthly savings goal!',
            icon='trophy'
        )
        db.session.add(badge)
    
    # Transaction tracker badge
    transaction_count = Transaction.query.filter(
        Transaction.user_id == user.id,
        extract('year', Transaction.date) == current_year,
        extract('month', Transaction.date) == current_month
    ).count()
    
    if transaction_count >= 20 and 'Transaction Tracker' not in existing_badges:
        badge = Badge(
            user_id=user.id,
            name='Transaction Tracker',
            description='Logged 20+ transactions this month',
            icon='chart'
        )
        db.session.add(badge)
    
    db.session.commit()
