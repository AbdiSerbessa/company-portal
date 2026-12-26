export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Company Portal API',
    version: '1.0.0',
  },
  servers: [{ url: 'http://localhost:5000/api' }],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'jwt',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: { message: { type: 'string' } },
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string' },
          role: { type: 'string', enum: ['admin', 'editor', 'hr'] },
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
          200: { description: 'Logged in' },
          401: { description: 'Invalid email or password' },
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
        security: [{ cookieAuth: [] }],
        responses: { 200: { description: 'Current user' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/settings': {
      get: { tags: ['Settings'], summary: 'Get site settings (public)', responses: { 200: { description: 'OK' } } },
      put: {
        tags: ['Settings'],
        summary: 'Update site settings (admin)',
        security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object' } } } },
        responses: { 200: { description: 'Updated' }, 403: { description: 'Forbidden' } },
      },
    },
    '/pages': {
      get: { tags: ['CMS'], summary: 'List published pages', responses: { 200: { description: 'OK' } } },
      post: {
        tags: ['CMS'],
        summary: 'Create page (admin/editor)',
        security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PageInput' } } } },
        responses: { 201: { description: 'Created' }, 403: { description: 'Forbidden' } },
      },
    },
    '/pages/{id}': {
      put: {
        tags: ['CMS'],
        summary: 'Update page by ID (admin/editor)',
        security: [{ cookieAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated' }, 404: { description: 'Not found' } },
      },
      delete: {
        tags: ['CMS'],
        summary: 'Delete page by ID (admin/editor)',
        security: [{ cookieAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' }, 404: { description: 'Not found' } },
      },
    },
    '/jobs': {
      get: { tags: ['Jobs'], summary: 'List jobs', responses: { 200: { description: 'OK' } } },
      post: {
        tags: ['Jobs'],
        summary: 'Create job (admin/hr)',
        security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/JobInput' } } } },
        responses: { 201: { description: 'Created' }, 403: { description: 'Forbidden' } },
      },
    },
    '/applications': {
      post: {
        tags: ['Jobs'],
        summary: 'Submit job application (public)',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object' } } } },
        responses: { 201: { description: 'Submitted' } },
      },
    },
    '/inquiries': {
      get: { tags: ['Inquiries'], summary: 'List contact inquiries', security: [{ cookieAuth: [] }], responses: { 200: { description: 'OK' } } },
      post: { tags: ['Inquiries'], summary: 'Submit contact inquiry (public)', responses: { 201: { description: 'Submitted' } } },
    },
  },
};