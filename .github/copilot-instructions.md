<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Payroll Management System - Copilot Instructions

This is a complete MERN stack payroll management system with the following architecture:

## Tech Stack
- **Backend**: Node.js, Express.js, MongoDB with Mongoose
- **Frontend**: React 18, React Router, Tailwind CSS, Framer Motion, Heroicons
- **Authentication**: JWT-based authentication
- **UI/UX**: Modern dark theme with glassmorphism effects and animations

## Project Structure
- `/backend` - Express.js API server
- `/frontend` - React application with modern UI

## Key Features
- Admin authentication system
- Employee management (CRUD operations)
- Payroll generation and management
- PDF payslip generation
- Dashboard with statistics and charts
- Modern responsive UI with dark theme

## Code Guidelines
- Use functional components with React hooks
- Implement proper error handling with try-catch blocks
- Use Tailwind CSS classes for styling
- Add Framer Motion animations for smooth transitions
- Follow REST API conventions for backend routes
- Use proper TypeScript-style JSDoc comments
- Implement proper validation on both frontend and backend

## Database Models
- User (for admin authentication)
- Employee (employee data)
- Payroll (payroll records)

## API Endpoints
- `/api/auth/*` - Authentication routes
- `/api/employees/*` - Employee management
- `/api/payroll/*` - Payroll operations
- `/api/dashboard/*` - Dashboard statistics

When generating code for this project, ensure it follows the established patterns and maintains consistency with the existing codebase.
