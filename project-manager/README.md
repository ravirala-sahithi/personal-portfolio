# DevProject Manager

A comprehensive project management platform with AI assistance for developers. This application provides a complete solution for managing development projects, tracking tasks, collaborating with teams, and getting AI-powered assistance for coding challenges.

## 🚀 Features

### Core Functionality
- **Project Management**: Create, manage, and track development projects
- **Task Management**: Break down projects into manageable tasks with priorities and assignments
- **Team Collaboration**: Invite team members and manage project roles
- **User Authentication**: Secure JWT-based authentication system
- **Real-time Updates**: Live project and task updates
- **Progress Tracking**: Visual progress indicators and project analytics

### AI-Powered Features
- **AI Development Assistant**: Get help with coding, debugging, and architecture decisions
- **Code Review**: AI-powered code analysis and recommendations
- **Task Planning**: Intelligent task breakdown and estimation
- **Debug Assistance**: Step-by-step debugging guidance
- **Code Generation**: Generate code snippets based on requirements

### Modern UI/UX
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Material-UI Components**: Modern, professional interface
- **Dark/Light Theme**: User preference-based theming
- **Intuitive Navigation**: Easy-to-use sidebar and navigation system

## 🏗️ Architecture

### Backend (Node.js/Express)
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database for flexible data storage
- **JWT**: JSON Web Tokens for authentication
- **OpenAI Integration**: AI-powered development assistance
- **RESTful API**: Clean, well-documented API endpoints

### Frontend (React/TypeScript)
- **React 19**: Latest React with TypeScript for type safety
- **Material-UI (MUI)**: Modern React UI framework
- **React Router**: Client-side routing
- **React Query**: Server state management
- **Context API**: Global state management
- **React Hook Form**: Form handling with validation

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **OpenAI API Key** (for AI features)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd project-manager
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install --legacy-peer-deps
```

### 3. Environment Configuration

#### Server Environment Variables

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/project-manager
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
OPENAI_API_KEY=your-openai-api-key-here
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

#### Client Environment Variables

Create a `.env` file in the `client` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Database Setup

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. The application will automatically create the database and collections

#### Option B: MongoDB Atlas
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get the connection string
4. Update `MONGODB_URI` in your server `.env` file

### 5. OpenAI API Setup

1. Create an account at [OpenAI](https://platform.openai.com/)
2. Generate an API key
3. Add the API key to your server `.env` file as `OPENAI_API_KEY`

## 🚀 Running the Application

### Development Mode

From the root directory:

```bash
# Start both server and client concurrently
npm run dev
```

Or start them separately:

```bash
# Terminal 1 - Start the server
cd server
npm run dev

# Terminal 2 - Start the client
cd client
npm start
```

### Production Mode

```bash
# Build the client
cd client
npm run build

# Start the server
cd ../server
npm start
```

## 📱 Application URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 🔑 Default Test Account

For testing purposes, you can register a new account or use the registration form to create an account with the following roles:
- Developer
- Project Manager
- Admin

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Projects
- `GET /api/projects` - Get user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/tasks` - Add task to project
- `PUT /api/projects/:id/tasks/:taskId` - Update task

### AI Assistant
- `POST /api/ai/chat` - General AI chat
- `POST /api/ai/code-review` - Code review assistance
- `POST /api/ai/debug-help` - Debugging help
- `POST /api/ai/suggest-tasks` - Task suggestions
- `POST /api/ai/generate-code` - Code generation

### Users
- `GET /api/users/search` - Search users
- `GET /api/users/:id` - Get user profile
- `GET /api/users` - Get all users (admin)

## 🎨 UI Components

The application uses Material-UI components with custom theming:

- **Colors**: Primary blue (#1976d2), Secondary red (#dc004e)
- **Typography**: Roboto font family
- **Layout**: Responsive grid system
- **Navigation**: Sidebar with collapsible menu
- **Forms**: React Hook Form with Yup validation

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for password security
- **Input Validation**: Joi validation on the backend
- **CORS Protection**: Configured for security
- **Rate Limiting**: API rate limiting to prevent abuse
- **Helmet**: Security headers middleware

## 📈 Performance Optimizations

- **Code Splitting**: React lazy loading for routes
- **Memoization**: React.memo for component optimization
- **Query Caching**: React Query for efficient data fetching
- **Bundle Optimization**: Webpack optimizations

## 🧪 Testing

### Running Tests

```bash
# Client tests
cd client
npm test

# Server tests (when implemented)
cd server
npm test
```

## 🚀 Deployment

### Frontend Deployment (Netlify/Vercel)

1. Build the client:
```bash
cd client
npm run build
```

2. Deploy the `build` folder to your hosting service

### Backend Deployment (Heroku/Railway/DigitalOcean)

1. Set environment variables on your hosting platform
2. Deploy the `server` directory
3. Ensure MongoDB connection is properly configured

### Environment Variables for Production

Make sure to set these environment variables in production:

- `NODE_ENV=production`
- `MONGODB_URI` (your production database URL)
- `JWT_SECRET` (strong secret key)
- `OPENAI_API_KEY` (your OpenAI API key)
- `CLIENT_URL` (your frontend URL)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the connection string in `.env`
   - Verify network access for MongoDB Atlas

2. **OpenAI API Errors**
   - Verify API key is correct
   - Check API quota and billing
   - Ensure proper environment variable setup

3. **CORS Issues**
   - Check `CLIENT_URL` in server `.env`
   - Verify CORS configuration in server

4. **Build Errors**
   - Clear node_modules and reinstall dependencies
   - Use `--legacy-peer-deps` flag for npm install

### Getting Help

If you encounter issues:
1. Check the console logs for error messages
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check the API endpoints are responding correctly

## 🔮 Future Enhancements

- Real-time collaboration features
- Advanced project analytics and reporting
- Integration with version control systems (Git)
- Mobile app development
- Advanced AI features (code completion, architecture suggestions)
- Project templates and boilerplates
- Time tracking and billing features
- Advanced team management and permissions

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the troubleshooting section

---

Built with ❤️ for developers by developers.