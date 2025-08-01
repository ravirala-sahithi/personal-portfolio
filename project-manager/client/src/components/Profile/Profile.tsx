import React from 'react';
import { Typography, Box } from '@mui/material';

const Profile: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
        Profile
      </Typography>
      <Typography variant="body1" color="text.secondary">
        User profile management will be implemented here.
      </Typography>
    </Box>
  );
};

export default Profile;