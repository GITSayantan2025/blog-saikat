import swaggerJsdoc from 'swagger-jsdoc';
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Blog Application API',
            version: '1.0.0',
            description: 'A comprehensive REST API for a blog application with user authentication, posts, and comments management.',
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
                    description: 'Enter JWT token obtained from login endpoint',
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
                            example: 'user-123',
                        },
                        username: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 20,
                            description: 'Unique username',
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
                            description: 'User password (will be hashed)',
                            example: 'password123',
                        },
                    },
                },
                Post: {
                    type: 'object',
                    required: ['title', 'content'],
                    properties: {
                        id: {
                            type: 'string',
                            description: 'Auto-generated post ID',
                            example: 'post-456',
                        },
                        title: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 20,
                            description: 'Post title',
                            example: 'My First Blog Post',
                        },
                        content: {
                            type: 'string',
                            minLength: 3,
                            description: 'Post content',
                            example: 'This is the content of my first blog post...',
                        },
                        author_id: {
                            type: 'string',
                            description: 'ID of the post author',
                            example: 'user-123',
                        },
                        created_at: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Post creation timestamp',
                        },
                        updated_at: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Post last update timestamp',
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
                    required: ['content', 'post_id'],
                    properties: {
                        id: {
                            type: 'string',
                            description: 'Auto-generated comment ID',
                            example: 'comment-789',
                        },
                        content: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 500,
                            description: 'Comment content',
                            example: 'Great post! Thanks for sharing.',
                        },
                        post_id: {
                            type: 'string',
                            description: 'ID of the post being commented on',
                            example: 'post-456',
                        },
                        author_id: {
                            type: 'string',
                            description: 'ID of the comment author',
                            example: 'user-123',
                        },
                        created_at: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Comment creation timestamp',
                        },
                        updated_at: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Comment last update timestamp',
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
                            example: 'user-123',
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
                            example: 'password123',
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
                            example: 'password123',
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
                            example: 'This is the content of my blog post...',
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
                            example: 'Updated content...',
                        },
                    },
                    description: 'At least one field (title or content) must be provided',
                },
                CreateCommentRequest: {
                    type: 'object',
                    required: ['content', 'post_id'],
                    properties: {
                        content: {
                            type: 'string',
                            minLength: 3,
                            maxLength: 500,
                            example: 'Great post!',
                        },
                        post_id: {
                            type: 'string',
                            example: 'post-456',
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
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            example: 'Operation successful',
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
                description: 'Blog post management endpoints',
            },
            {
                name: 'Comments',
                description: 'Comment management endpoints',
            },
        ],
    },
    apis: ['./src/**/*.ts'], // Path to the API routes
};
const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;
//# sourceMappingURL=swagger.config.js.map