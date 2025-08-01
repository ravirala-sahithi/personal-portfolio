const express = require('express');
const Joi = require('joi');
const Project = require('../models/Project');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Validation schemas
const projectSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  status: Joi.string().valid('planning', 'active', 'on_hold', 'completed', 'cancelled').optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  estimatedBudget: Joi.number().min(0).optional(),
  technologies: Joi.array().items(Joi.string()).optional(),
  repository: Joi.object({
    url: Joi.string().optional(),
    branch: Joi.string().optional()
  }).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  isPublic: Joi.boolean().optional()
});

const taskSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().optional(),
  status: Joi.string().valid('todo', 'in_progress', 'review', 'done').optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
  assignedTo: Joi.string().optional(),
  estimatedHours: Joi.number().min(0).optional(),
  actualHours: Joi.number().min(0).optional(),
  dueDate: Joi.date().optional(),
  tags: Joi.array().items(Joi.string()).optional()
});

// @route   GET /api/projects
// @desc    Get all projects for the authenticated user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, priority, search } = req.query;
    const query = {
      $or: [
        { owner: req.user._id },
        { 'team.user': req.user._id },
        { isPublic: true }
      ]
    };

    // Add filters
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (search) {
      query.$and = [
        query.$and || {},
        {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { tags: { $in: [new RegExp(search, 'i')] } }
          ]
        }
      ];
    }

    const projects = await Project.find(query)
      .populate('owner', 'username firstName lastName avatar')
      .populate('team.user', 'username firstName lastName avatar')
      .sort({ updatedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Project.countDocuments(query);

    res.json({
      projects,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/projects/:id
// @desc    Get a specific project
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'username firstName lastName avatar')
      .populate('team.user', 'username firstName lastName avatar')
      .populate('tasks.assignedTo', 'username firstName lastName avatar')
      .populate('tasks.comments.user', 'username firstName lastName avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user has access to this project
    const hasAccess = project.owner._id.toString() === req.user._id.toString() ||
                     project.team.some(member => member.user._id.toString() === req.user._id.toString()) ||
                     project.isPublic;

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      project,
      stats: project.getStats()
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { error } = projectSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const project = new Project({
      ...req.body,
      owner: req.user._id,
      team: [{ user: req.user._id, role: 'owner' }]
    });

    await project.save();
    await project.populate('owner', 'username firstName lastName avatar');

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update a project
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const { error } = projectSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or admin
    const userRole = project.owner.toString() === req.user._id.toString() ? 'owner' :
                    project.team.find(member => member.user.toString() === req.user._id.toString())?.role;

    if (!userRole || !['owner', 'admin'].includes(userRole)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    Object.assign(project, req.body);
    await project.save();
    await project.populate('owner', 'username firstName lastName avatar');

    res.json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete a project
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only owner can delete project
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/projects/:id/tasks
// @desc    Add a task to a project
// @access  Private
router.post('/:id/tasks', auth, async (req, res) => {
  try {
    const { error } = taskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user has access
    const hasAccess = project.owner.toString() === req.user._id.toString() ||
                     project.team.some(member => member.user.toString() === req.user._id.toString());

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    project.tasks.push(req.body);
    await project.save();

    res.status(201).json({
      message: 'Task added successfully',
      task: project.tasks[project.tasks.length - 1]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/projects/:id/tasks/:taskId
// @desc    Update a task
// @access  Private
router.put('/:id/tasks/:taskId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const task = project.tasks.id(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has access
    const hasAccess = project.owner.toString() === req.user._id.toString() ||
                     project.team.some(member => member.user.toString() === req.user._id.toString()) ||
                     task.assignedTo?.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    Object.assign(task, req.body);
    await project.save();

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/projects/:id/team
// @desc    Add a team member to a project
// @access  Private
router.post('/:id/team', auth, async (req, res) => {
  try {
    const { userId, role = 'developer' } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only owner or admin can add team members
    const userRole = project.owner.toString() === req.user._id.toString() ? 'owner' :
                    project.team.find(member => member.user.toString() === req.user._id.toString())?.role;

    if (!userRole || !['owner', 'admin'].includes(userRole)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if user is already in team
    if (project.team.some(member => member.user.toString() === userId)) {
      return res.status(400).json({ message: 'User is already a team member' });
    }

    project.team.push({ user: userId, role });
    await project.save();
    await project.populate('team.user', 'username firstName lastName avatar');

    res.json({
      message: 'Team member added successfully',
      team: project.team
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;