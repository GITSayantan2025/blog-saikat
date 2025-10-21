import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Blog Application API',
            version: '1.0.0',
            description: `
A comprehensive REST API for a blog application with user authentication, posts, and comments management.

## Features
- User registration and authentication (JWT)
- Blog post creation, reading, updating, and deletion
- Comment management on posts
- Author information with posts and comments
- Input validation using Zod

## Authentication
Most endpoints require JWT authentication. After logging in, include the token in the Authorization header.
      `,
            contact: {
                name: 'API Support',
                email: 'support@blogapp.com',
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Development server',
            },
            {
                url: 'http://localhost:8080',
                description: 'Production server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter JWT token obtained from the /login endpoint',
                },
            },
            schemas: {
                User: {
                    type: 'object',
                    required: ['username', 'email', 'password'],
                    properties: {
                        id: {
                            type: 'string',
                            description: 'Auto-generated user ID',
                            example: 'clm1234567890',
                        },
                        username: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 20,
                            description: 'Unique username (3-20 characters)',
                            example: 'johndoe',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'User email address',
                            example: 'john@example.com',
                        },
                        password: {
                            type: 'string',
                            minLength: 8,
                            maxLength: 30,
                            format: 'password',
                            description: 'User password (8-30 characters, will be hashed)',
                            example: 'SecurePass123',
                        },
                    },
                },
                Post: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            example: 'clm9876543210',
                        },
                        title: {
                            type: 'string',
                            example: 'My First Blog Post',
                        },
                        content: {
                            type: 'string',
                            example: 'This is the content of my first blog post...',
                        },
                        author_id: {
                            type: 'string',
                            example: 'clm1234567890',
                        },
                        created_at: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00Z',
                        },
                        updated_at: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T10:30:00Z',
                        },
                        author: {
                            $ref: '#/components/schemas/UserInfo',
                        },
                        comments: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/Comment',
                            },
                        },
                    },
                },
                Comment: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            example: 'clm5555555555',
                        },
                        content: {
                            type: 'string',
                            example: 'Great post! Thanks for sharing.',
                        },
                        post_id: {
                            type: 'string',
                            example: 'clm9876543210',
                        },
                        author_id: {
                            type: 'string',
                            example: 'clm1234567890',
                        },
                        created_at: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T11:00:00Z',
                        },
                        updated_at: {
                            type: 'string',
                            format: 'date-time',
                            example: '2024-01-15T11:00:00Z',
                        },
                        author: {
                            $ref: '#/components/schemas/UserInfo',
                        },
                    },
                },
                UserInfo: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            example: 'clm1234567890',
                        },
                        username: {
                            type: 'string',
                            example: 'johndoe',
                        },
                        email: {
                            type: 'string',
                            example: 'john@example.com',
                        },
                    },
                },
                RegisterRequest: {
                    type: 'object',
                    required: ['username', 'email', 'password'],
                    properties: {
                        username: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 20,
                            example: 'johndoe',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'john@example.com',
                        },
                        password: {
                            type: 'string',
                            minLength: 8,
                            maxLength: 30,
                            format: 'password',
                            example: 'SecurePass123',
                        },
                    },
                },
                RegisterResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Registration successfull',
                        },
                        userId: {
                            type: 'string',
                            example: 'clm1234567890',
                        },
                    },
                },
                LoginRequest: {
                    type: 'object',
                    required: ['password'],
                    properties: {
                        username: {
                            type: 'string',
                            description: 'Username (provide either username or email)',
                            example: 'johndoe',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'Email (provide either username or email)',
                            example: 'john@example.com',
                        },
                        password: {
                            type: 'string',
                            format: 'password',
                            example: 'SecurePass123',
                        },
                    },
                },
                LoginResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Login successful',
                        },
                        token: {
                            type: 'string',
                            description: 'JWT token (valid for 1 hour)',
                            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbG0xMjM0NTY3ODkwIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
                        },
                    },
                },
                CreatePostRequest: {
                    type: 'object',
                    required: ['title', 'content'],
                    properties: {
                        title: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 20,
                            example: 'My Blog Post',
                        },
                        content: {
                            type: 'string',
                            minLength: 3,
                            example: 'This is the content of my blog post. It can be as long as needed to express the ideas and thoughts.',
                        },
                    },
                },
                CreatePostResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Post Created',
                        },
                        postId: {
                            type: 'string',
                            example: 'clm9876543210',
                        },
                    },
                },
                UpdatePostRequest: {
                    type: 'object',
                    properties: {
                        title: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 20,
                            example: 'Updated Title',
                        },
                        content: {
                            type: 'string',
                            minLength: 3,
                            example: 'Updated content for the blog post...',
                        },
                    },
                    description: 'At least one field (title or content) must be provided',
                },
                UpdatePostResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Post updated',
                        },
                        post: {
                            $ref: '#/components/schemas/Post',
                        },
                    },
                },
                GetAllPostsResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Got all posts',
                        },
                        allPosts: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/Post',
                            },
                        },
                    },
                },
                GetPostResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Got the single post',
                        },
                        post: {
                            $ref: '#/components/schemas/Post',
                        },
                    },
                },
                CreateCommentRequest: {
                    type: 'object',
                    required: ['content', 'post_id'],
                    properties: {
                        content: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 500,
                            example: 'Great post! Really insightful.',
                        },
                        post_id: {
                            type: 'string',
                            example: 'clm9876543210',
                        },
                    },
                },
                CreateCommentResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Comment created',
                        },
                        commentId: {
                            type: 'string',
                            example: 'clm5555555555',
                        },
                    },
                },
                UpdateCommentRequest: {
                    type: 'object',
                    required: ['content'],
                    properties: {
                        content: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 500,
                            example: 'Updated comment text',
                        },
                    },
                },
                UpdateCommentResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Comment updated',
                        },
                        comment: {
                            $ref: '#/components/schemas/Comment',
                        },
                    },
                },
                GetAllCommentsResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Get all comments',
                        },
                        allComments: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/Comment',
                            },
                        },
                    },
                },
                GetCommentsForPostResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Got comments',
                        },
                        comments: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/Comment',
                            },
                        },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Error message',
                        },
                    },
                },
            },
        },
        tags: [
            {
                name: 'Authentication',
                description: 'User registration and login endpoints',
            },
            {
                name: 'Posts',
                description: 'Blog post management endpoints (CRUD operations)',
            },
            {
                name: 'Comments',
                description: 'Comment management endpoints (CRUD operations)',
            },
        ],
    },
    apis: ['./src/backend.ts', './src/routes/*.ts'],
};
const swaggerSpec = swaggerJsdoc(options);
export function setupSwagger(app) {
    // Swagger UI
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'Blog API Documentation',
    }));
    // Swagger JSON
    app.get('/api-docs.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.send(swaggerSpec);
    });
}
export default swaggerSpec;
//# sourceMappingURL=swagger.js.map