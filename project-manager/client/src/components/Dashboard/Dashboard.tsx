import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Avatar,
  Button,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Work as ProjectIcon,
  People as TeamIcon,
  Assignment as TaskIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Mock data - in a real app, this would come from API calls
  const stats = {
    totalProjects: 8,
    activeProjects: 5,
    completedTasks: 24,
    totalTasks: 32,
    teamMembers: 12,
  };

  const recentProjects = [
    {
      id: '1',
      name: 'E-commerce Platform',
      progress: 75,
      status: 'active',
      dueDate: '2024-02-15',
      team: 4,
    },
    {
      id: '2',
      name: 'Mobile App Redesign',
      progress: 45,
      status: 'active',
      dueDate: '2024-03-01',
      team: 3,
    },
    {
      id: '3',
      name: 'API Integration',
      progress: 90,
      status: 'review',
      dueDate: '2024-01-30',
      team: 2,
    },
  ];

  const StatCard: React.FC<{
    title: string;
    value: number;
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
  }> = ({ title, value, icon, color, subtitle }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Avatar sx={{ bgcolor: color, mr: 2 }}>
            {icon}
          </Avatar>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      {/* Welcome Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          Welcome back, {user?.firstName}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's what's happening with your projects today.
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Projects"
            value={stats.totalProjects}
            icon={<ProjectIcon />}
            color="primary.main"
            subtitle={`${stats.activeProjects} active`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tasks Completed"
            value={stats.completedTasks}
            icon={<TaskIcon />}
            color="success.main"
            subtitle={`${stats.totalTasks - stats.completedTasks} remaining`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Team Members"
            value={stats.teamMembers}
            icon={<TeamIcon />}
            color="info.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Productivity"
            value={85}
            icon={<TrendingUpIcon />}
            color="warning.main"
            subtitle="This week"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Projects */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Recent Projects
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/projects')}
              >
                New Project
              </Button>
            </Box>

            {recentProjects.map((project) => (
              <Box key={project.id} sx={{ mb: 3, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {project.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Due: {new Date(project.dueDate).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {project.team} team members
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        bgcolor: project.status === 'active' ? 'success.light' : 'warning.light',
                        color: project.status === 'active' ? 'success.dark' : 'warning.dark',
                      }}
                    >
                      {project.status}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <LinearProgress
                    variant="determinate"
                    value={project.progress}
                    sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                  />
                  <Typography variant="body2" sx={{ minWidth: 35 }}>
                    {project.progress}%
                  </Typography>
                </Box>
              </Box>
            ))}

            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate('/projects')}
              sx={{ mt: 2 }}
            >
              View All Projects
            </Button>
          </Paper>
        </Grid>

        {/* Quick Actions & AI Assistant */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            {/* Quick Actions */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/projects')}
                    fullWidth
                  >
                    Create Project
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<TaskIcon />}
                    fullWidth
                  >
                    Add Task
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<TeamIcon />}
                    fullWidth
                  >
                    Invite Team Member
                  </Button>
                </Box>
              </Paper>
            </Grid>

            {/* AI Assistant Preview */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  AI Assistant
                </Typography>
                <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
                  Need help with your projects? Ask our AI assistant for code reviews, task suggestions, or debugging help.
                </Typography>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate('/ai-assistant')}
                  fullWidth
                >
                  Start Chat
                </Button>
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;