export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Company Portal API',
    version: '1.0.0',
    description: 'REST API for Company Portal auth, RBAC, CMS, jobs, and inquiries.',
  },
  servers: [{ url: 'http://localhost:5000/api' }],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'jwt',
      },
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Not authorized, invalid or expired token' },
        },
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string' },
          role: { type: 'string', enum: ['admin', 'editor', 'hr'] },
          isActive: { type: 'boolean' },
        },
      },
      PageInput: {
        type: 'object',
        required: ['title', 'slug', 'content'],
        properties: {
          title: { type: 'string' },
          slug: { type: 'string' },
          content: { type: 'string' },
          status: { type: 'string', enum: ['draft', 'published'] },
        },
      },
      JobInput: {
        type: 'object',
        required: ['title', 'department'],
        properties: {
          title: { type: 'string' },
          department: { type: 'string' },
          location: { type: 'string' },
          isOpen: { type: 'boolean' },
        },
      },
    },
  },
  paths: {
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login and set HttpOnly jwt cookie',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@companyportal.com' },
                  password: { type: 'string', example: 'Admin123!' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Logged in',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/User' } },
            },
          },
          401: {
            description: 'Invalid email or password',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Clear jwt cookie',
        responses: { 200: { description: 'Logged out' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current user',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: {
          200: {
            description: 'Current user',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/User' } },
            },
          },
          401: {
            description: 'Unauthorized',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/settings': {
      get: {
        tags: ['Settings'],
        summary: 'Get site settings (public)',
        responses: { 200: { description: 'OK' } },
      },
      put: {
        tags: ['Settings'],
        summary: 'Update site settings (admin)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' } } },
        },
        responses: {
          200: { description: 'Updated' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
        },
      },
    },
    '/pages': {
      get: {
        tags: ['CMS'],
        summary: 'List pages (published by default; ?all=true for drafts)',
        parameters: [
          {
            name: 'all',
            in: 'query',
            required: false,
            schema: { type: 'boolean' },
          },
        ],
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['CMS'],
        summary: 'Create page (admin/editor)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/PageInput' } },
          },
        },
        responses: {
          201: { description: 'Created' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
        },
      },
    },
    '/pages/{slug}': {
      get: {
        tags: ['CMS'],
        summary: 'Get page by slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
    },
    '/pages/{id}': {
      put: {
        tags: ['CMS'],
        summary: 'Update page by ID (admin/editor)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/PageInput' } },
          },
        },
        responses: {
          200: { description: 'Updated' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
          404: { description: 'Not found' },
        },
      },
      delete: {
        tags: ['CMS'],
        summary: 'Delete page by ID (admin/editor)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Deleted' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
          404: { description: 'Not found' },
        },
      },
    },
    '/jobs': {
      get: {
        tags: ['Jobs'],
        summary: 'List jobs',
        parameters: [
          {
            name: 'all',
            in: 'query',
            required: false,
            schema: { type: 'boolean' },
          },
        ],
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Jobs'],
        summary: 'Create job (admin/hr)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/JobInput' } },
          },
        },
        responses: {
          201: { description: 'Created' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
        },
      },
    },
    '/applications': {
      post: {
        tags: ['Jobs'],
        summary: 'Submit job application (public)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' } } },
        },
        responses: { 201: { description: 'Submitted' } },
      },
    },
    '/applications/{id}/status': {
      patch: {
        tags: ['Jobs'],
        summary: 'Update application status (admin/hr)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', enum: ['pending', 'reviewed', 'shortlisted', 'rejected'] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Updated' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
          404: { description: 'Not found' },
        },
      },
    },
    '/inquiries': {
      get: {
        tags: ['Inquiries'],
        summary: 'List contact inquiries (admin/editor)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: {
          200: { description: 'OK' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
        },
      },
      post: {
        tags: ['Inquiries'],
        summary: 'Submit contact inquiry (public)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' } } },
        },
        responses: { 201: { description: 'Submitted' } },
      },
    },
  },
};