const express = require('express');
const OpenAI = require('openai');
const Joi = require('joi');
const { auth } = require('../middleware/auth');
const Project = require('../models/Project');

const router = express.Router();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Validation schemas
const chatSchema = Joi.object({
  message: Joi.string().required(),
  context: Joi.object({
    projectId: Joi.string().optional(),
    codeSnippet: Joi.string().optional(),
    language: Joi.string().optional(),
    errorMessage: Joi.string().optional()
  }).optional()
});

const codeReviewSchema = Joi.object({
  code: Joi.string().required(),
  language: Joi.string().required(),
  projectId: Joi.string().optional()
});

const taskSuggestionSchema = Joi.object({
  projectDescription: Joi.string().required(),
  technologies: Joi.array().items(Joi.string()).optional(),
  projectType: Joi.string().optional()
});

// @route   POST /api/ai/chat
// @desc    General AI chat for development assistance
// @access  Private
router.post('/chat', auth, async (req, res) => {
  try {
    const { error } = chatSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { message, context } = req.body;
    let systemPrompt = `You are an AI assistant specialized in helping software developers with their projects. 
    You have expertise in various programming languages, frameworks, best practices, debugging, code review, 
    project management, and software architecture. Provide helpful, accurate, and practical advice.`;

    let userMessage = message;

    // Add context if provided
    if (context) {
      if (context.projectId) {
        try {
          const project = await Project.findById(context.projectId);
          if (project && (project.owner.toString() === req.user._id.toString() || 
                         project.team.some(member => member.user.toString() === req.user._id.toString()))) {
            systemPrompt += `\n\nProject Context: ${project.name} - ${project.description}`;
            if (project.technologies.length > 0) {
              systemPrompt += `\nTechnologies: ${project.technologies.join(', ')}`;
            }
          }
        } catch (err) {
          console.log('Error fetching project context:', err.message);
        }
      }

      if (context.codeSnippet) {
        userMessage += `\n\nCode snippet:\n\`\`\`${context.language || 'javascript'}\n${context.codeSnippet}\n\`\`\``;
      }

      if (context.errorMessage) {
        userMessage += `\n\nError message: ${context.errorMessage}`;
      }
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    res.json({
      message: completion.choices[0].message.content,
      usage: completion.usage
    });
  } catch (error) {
    console.error('AI Chat Error:', error);
    if (error.code === 'insufficient_quota') {
      return res.status(429).json({ message: 'AI service quota exceeded. Please try again later.' });
    }
    res.status(500).json({ message: 'AI service error. Please try again later.' });
  }
});

// @route   POST /api/ai/code-review
// @desc    AI-powered code review
// @access  Private
router.post('/code-review', auth, async (req, res) => {
  try {
    const { error } = codeReviewSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { code, language, projectId } = req.body;

    let systemPrompt = `You are an expert code reviewer. Analyze the provided code and provide:
    1. Code quality assessment
    2. Potential bugs or issues
    3. Performance improvements
    4. Best practices recommendations
    5. Security considerations
    6. Readability and maintainability suggestions
    
    Be constructive and specific in your feedback.`;

    let projectContext = '';
    if (projectId) {
      try {
        const project = await Project.findById(projectId);
        if (project && (project.owner.toString() === req.user._id.toString() || 
                       project.team.some(member => member.user.toString() === req.user._id.toString()))) {
          projectContext = `\n\nProject: ${project.name}\nTechnologies: ${project.technologies.join(', ')}`;
        }
      } catch (err) {
        console.log('Error fetching project context:', err.message);
      }
    }

    const userMessage = `Please review this ${language} code:${projectContext}\n\n\`\`\`${language}\n${code}\n\`\`\``;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      max_tokens: 1200,
      temperature: 0.3,
    });

    res.json({
      review: completion.choices[0].message.content,
      language,
      usage: completion.usage
    });
  } catch (error) {
    console.error('Code Review Error:', error);
    if (error.code === 'insufficient_quota') {
      return res.status(429).json({ message: 'AI service quota exceeded. Please try again later.' });
    }
    res.status(500).json({ message: 'AI service error. Please try again later.' });
  }
});

// @route   POST /api/ai/suggest-tasks
// @desc    AI-powered task suggestions for projects
// @access  Private
router.post('/suggest-tasks', auth, async (req, res) => {
  try {
    const { error } = taskSuggestionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { projectDescription, technologies, projectType } = req.body;

    const systemPrompt = `You are a project management expert specializing in software development. 
    Based on the project description, suggest a comprehensive list of tasks that would be needed 
    to complete the project. Include tasks for planning, development, testing, deployment, and maintenance.
    
    Format your response as a JSON array of task objects with the following structure:
    {
      "title": "Task title",
      "description": "Detailed description",
      "priority": "high|medium|low",
      "estimatedHours": number,
      "category": "planning|development|testing|deployment|maintenance",
      "dependencies": ["list of task titles this depends on"]
    }`;

    let userMessage = `Project Description: ${projectDescription}`;
    if (technologies && technologies.length > 0) {
      userMessage += `\nTechnologies: ${technologies.join(', ')}`;
    }
    if (projectType) {
      userMessage += `\nProject Type: ${projectType}`;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      max_tokens: 1500,
      temperature: 0.5,
    });

    let suggestions;
    try {
      suggestions = JSON.parse(completion.choices[0].message.content);
    } catch (parseError) {
      // If JSON parsing fails, return the raw content
      suggestions = completion.choices[0].message.content;
    }

    res.json({
      suggestions,
      usage: completion.usage
    });
  } catch (error) {
    console.error('Task Suggestion Error:', error);
    if (error.code === 'insufficient_quota') {
      return res.status(429).json({ message: 'AI service quota exceeded. Please try again later.' });
    }
    res.status(500).json({ message: 'AI service error. Please try again later.' });
  }
});

// @route   POST /api/ai/debug-help
// @desc    AI assistance for debugging
// @access  Private
router.post('/debug-help', auth, async (req, res) => {
  try {
    const debugSchema = Joi.object({
      error: Joi.string().required(),
      code: Joi.string().optional(),
      language: Joi.string().optional(),
      steps: Joi.string().optional()
    });

    const { error: validationError } = debugSchema.validate(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError.details[0].message });
    }

    const { error, code, language, steps } = req.body;

    const systemPrompt = `You are a debugging expert. Help developers understand and fix errors. 
    Provide:
    1. Explanation of what the error means
    2. Common causes of this error
    3. Step-by-step debugging approach
    4. Potential solutions
    5. Prevention tips for the future`;

    let userMessage = `I'm getting this error: ${error}`;
    
    if (code) {
      userMessage += `\n\nRelevant code:\n\`\`\`${language || 'javascript'}\n${code}\n\`\`\``;
    }
    
    if (steps) {
      userMessage += `\n\nSteps that led to the error: ${steps}`;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      max_tokens: 1000,
      temperature: 0.3,
    });

    res.json({
      debugHelp: completion.choices[0].message.content,
      usage: completion.usage
    });
  } catch (error) {
    console.error('Debug Help Error:', error);
    if (error.code === 'insufficient_quota') {
      return res.status(429).json({ message: 'AI service quota exceeded. Please try again later.' });
    }
    res.status(500).json({ message: 'AI service error. Please try again later.' });
  }
});

// @route   POST /api/ai/generate-code
// @desc    AI code generation assistance
// @access  Private
router.post('/generate-code', auth, async (req, res) => {
  try {
    const generateSchema = Joi.object({
      description: Joi.string().required(),
      language: Joi.string().required(),
      framework: Joi.string().optional(),
      requirements: Joi.array().items(Joi.string()).optional()
    });

    const { error } = generateSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { description, language, framework, requirements } = req.body;

    let systemPrompt = `You are a code generation assistant. Generate clean, well-documented, 
    and production-ready code based on the user's requirements. Include comments explaining 
    the logic and follow best practices for the specified language and framework.`;

    let userMessage = `Generate ${language} code for: ${description}`;
    
    if (framework) {
      userMessage += `\nFramework: ${framework}`;
    }
    
    if (requirements && requirements.length > 0) {
      userMessage += `\nRequirements:\n${requirements.map(req => `- ${req}`).join('\n')}`;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      max_tokens: 1500,
      temperature: 0.3,
    });

    res.json({
      code: completion.choices[0].message.content,
      language,
      framework,
      usage: completion.usage
    });
  } catch (error) {
    console.error('Code Generation Error:', error);
    if (error.code === 'insufficient_quota') {
      return res.status(429).json({ message: 'AI service quota exceeded. Please try again later.' });
    }
    res.status(500).json({ message: 'AI service error. Please try again later.' });
  }
});

module.exports = router;