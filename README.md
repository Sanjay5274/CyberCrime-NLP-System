# CyberCrime-NLP-System

## Overview

CyberCrime-NLP-System is an AI-powered cybercrime reporting and assistance platform developed to help citizens identify, classify, and report cybercrime complaints efficiently. The system uses Natural Language Processing (NLP) to analyze user complaints, identify crime patterns, and provide guidance for further action.

## Features

### Citizen Portal

* User Registration and Login
* Submit Cybercrime Complaints
* Complaint Validation
* AI-based Crime Classification
* Prevention and Awareness Suggestions

### Police Dashboard

* View Submitted Complaints
* Analyze Complaint Categories
* Track Investigation Status
* Manage Reported Cases

### Admin Dashboard

* Manage Users
* Manage Police Accounts
* Monitor System Activities
* View Analytics and Reports

### AI/NLP Module

* Complaint Text Processing
* Cybercrime Classification
* Crime Pattern Detection
* Automated Guidance Generation

## Project Architecture

CyberCrime-NLP-System/
├── admin-dashboard/
├── police-dashboard/
├── cyber-frontend/
├── Cyberthon_Backend/
└── START_PROJECT.bat

## Technology Stack

### Frontend

* React.js
* JavaScript
* HTML5
* CSS3

### Backend

* Python
* Flask
* Flask-CORS
* Flask-JWT-Extended
* Flask-Bcrypt

### Database

* MongoDB

### Machine Learning

* Scikit-Learn
* Pandas
* Joblib

## Installation

### Clone Repository

```bash
git clone https://github.com/Sanjay5274/CyberCrime-NLP-System.git
cd CyberCrime-NLP-System
```

### Backend Setup

```bash
cd Cyberthon_Backend/backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt
```

### Frontend Setup

```bash
cd cyber-frontend/frontend

npm install
npm start
```

### Admin Dashboard

```bash
cd admin-dashboard

npm install
npm start
```

### Police Dashboard

```bash
cd police-dashboard

npm install
npm start
```

## Running the Project

Start MongoDB and then run:

```bash
python app.py
```

Run the frontend applications:

```bash
npm start
```

## Future Enhancements

* Real-time Complaint Tracking
* Multilingual Support
* AI Chat Assistant
* Automated Risk Assessment
* Advanced Analytics Dashboard

## Authors

Sanjay D

## License

This project was developed for academic and research purposes.
