import React from 'react';
import { Typography, Box } from '@mui/material';

const ProjectDetail: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
        Project Details
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Detailed project view will be implemented here.
      </Typography>
    </Box>
  );
};

export default ProjectDetail;