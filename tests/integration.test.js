const request = require('supertest');
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Mock Prisma Client for integration tests
const mockPrismaClient = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
  post: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  comment: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

// Mock validation schemas
const mockUserSchema = { safeParse: jest.fn() };
const mockSigninSchema = { safeParse: jest.fn() };
const mockCreatePostSchema = { safeParse: jest.fn() };
const mockUpdatePostSchema = { safeParse: jest.fn() };
const mockCommentSchema = { safeParse: jest.fn() };

const JWT_SECRET = 'test-secret-key';

// Create integrated app with all routes
function createIntegratedApp() {
  const app = express();
  app.use(express.json());

  // Middleware
  const middleware = (req, res, next) => {
    const token = req.headers['authorization'] || '';
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.userId = decoded.userId;
      next();
    } catch (e) {
      res.status(404).json({ message: 'Not Authorized' });
    }
  };

  // Authentication routes
  app.post('/register', async (req, res) => {
    const parsedData = mockUserSchema.safeParse(req.body);
    if (!parsedData.success) {
      return res.status(422).json({ message: 'Incorrect input' });
    }
    try {
      const hashedPassword = await bcrypt.hash(parsedData.data.password, 10);
      const user = await mockPrismaClient.user.create({
        data: {
          username: parsedData.data.username,
          password: hashedPassword,
          email: parsedData.data.email,
        },
      });
      res.json({ message: 'Registration successfull', userId: user.id });
    } catch (e) {
      res.status(409).json({ message: 'User Already exists' });
    }
  });

  app.post('/login', async (req, res) => {
    const parsedData = mockSigninSchema.safeParse(req.body);
    if (!parsedData.success) {
      return res.status(422).json({ message: 'Invalid Input' });
    }

    let user;
    if (parsedData.data.username) {
      user = await mockPrismaClient.user.findUnique({
        where: { username: parsedData.data.username },
      });
    } else if (parsedData.data.email) {
      user = await mockPrismaClient.user.findUnique({
        where: { email: parsedData.data.email },
      });
    }

    if (!user) {
      return res.status(404).json({ message: 'Not Authorized' });
    }

    const isPassword = await bcrypt.compare(parsedData.data.password, user.password);
    if (!isPassword) {
      return res.status(401).json({ message: 'Not correct password' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token: token });
  });

  // Posts routes
  app.post('/posts', middleware, async (req, res) => {
    const parsedData = mockCreatePostSchema.safeParse(req.body);
    if (!parsedData.success) {
      return res.status(400).json({ message: 'Validationn Failed' });
    }
    try {
      const createPost = await mockPrismaClient.post.create({
        data: {
          author_id: req.userId,
          title: parsedData.data.title,
          content: parsedData.data.content,
        },
      });
      res.json({ message: 'Post Created', postId: createPost.id });
    } catch (e) {
      res.status(500).json({ message: 'Unable to create Post' });
    }
  });

  app.get('/posts', middleware, async (req, res) => {
    try {
      const allPosts = await mockPrismaClient.post.findMany({
        include: {
          author: { select: { id: true, username: true, email: true } },
          comments: {
            include: {
              author: { select: { id: true, username: true, email: true } },
            },
          },
        },
        orderBy: { created_at: 'desc' },
      });
      res.status(200).json({ message: 'Got all posts', allPosts: allPosts });
    } catch (e) {
      res.status(500).json({ message: 'Error from server, not able to get post' });
    }
  });

  app.get('/posts/:postId', middleware, async (req, res) => {
    const postId = req.params.postId;
    try {
      const post = await mockPrismaClient.post.findUnique({
        where: { id: postId },
        include: {
          author: { select: { id: true, username: true, email: true } },
          comments: {
            include: {
              author: { select: { id: true, username: true, email: true } },
            },
            orderBy: { created_at: 'desc' },
          },
        },
      });
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }
      res.status(200).json({ message: 'Got the single post', post });
    } catch (e) {
      res.status(500).json({ message: 'Error from server, not able to get the single post' });
    }
  });

  // Comments routes
  app.post('/comments', middleware, async (req, res) => {
    const parsedData = mockCommentSchema.safeParse(req.body);
    if (!parsedData.success) {
      return res.status(400).json({ message: 'Invalid input' });
    }
    const postId = req.body.post_id;
    if (!postId) {
      return res.status(400).json({ message: 'postId is required' });
    }
    try {
      const comment = await mockPrismaClient.comment.create({
        data: {
          post_id: postId,
          content: parsedData.data.content,
          author_id: req.userId,
        },
        include: { author: true },
      });
      res.status(201).json({ message: 'Comment created', commentId: comment.id });
    } catch (e) {
      res.status(500).json({ message: 'Unable to create comment' });
    }
  });

  app.get('/comments/post/:postId', middleware, async (req, res) => {
    try {
      const comments = await mockPrismaClient.comment.findMany({
        where: { post_id: req.params.postId },
        include: {
          author: { select: { id: true, username: true, email: true } },
        },
        orderBy: { created_at: 'desc' },
      });
      res.json({ message: 'Got comments', comments });
    } catch (e) {
      res.status(500).json({ message: 'Unable to fetch comments' });
    }
  });

  return app;
}

describe('Integration Tests', () => {
  let app;
  let authToken;
  let userId;

  beforeEach(() => {
    app = createIntegratedApp();
    jest.clearAllMocks();
    authToken = null;
    userId = null;
  });

  describe('Complete User Flow: Register -> Login -> Create Post -> Comment', () => {
    it('should complete full user journey successfully', async () => {
      // Step 1: Register a new user
      const mockUser = {
        id: 'user-123',
        username: 'testuser',
        email: 'test@example.com',
        password: 'hashed-password',
      };

      mockUserSchema.safeParse.mockReturnValue({
        success: true,
        data: {
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123',
        },
      });

      bcrypt.hash = jest.fn().mockResolvedValue('hashed-password');
      mockPrismaClient.user.create.mockResolvedValue(mockUser);

      const registerResponse = await request(app)
        .post('/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123',
        });

      expect(registerResponse.status).toBe(200);
      expect(registerResponse.body.userId).toBe('user-123');

      // Step 2: Login with the registered user
      mockSigninSchema.safeParse.mockReturnValue({
        success: true,
        data: {
          username: 'testuser',
          password: 'password123',
        },
      });

      mockPrismaClient.user.findUnique.mockResolvedValue(mockUser);
      bcrypt.compare = jest.fn().mockResolvedValue(true);
      jwt.sign = jest.fn().mockReturnValue('valid-jwt-token');

      const loginResponse = await request(app)
        .post('/login')
        .send({
          username: 'testuser',
          password: 'password123',
        });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.token).toBe('valid-jwt-token');
      authToken = loginResponse.body.token;

      // Step 3: Create a post with authenticated user
      const mockPost = {
        id: 'post-456',
        title: 'My First Post',
        content: 'This is my first post content',
        author_id: 'user-123',
        created_at: new Date(),
      };

      mockCreatePostSchema.safeParse.mockReturnValue({
        success: true,
        data: {
          title: 'My First Post',
          content: 'This is my first post content',
        },
      });

      jwt.verify = jest.fn().mockReturnValue({ userId: 'user-123' });
      mockPrismaClient.post.create.mockResolvedValue(mockPost);

      const createPostResponse = await request(app)
        .post('/posts')
        .set('Authorization', authToken)
        .send({
          title: 'My First Post',
          content: 'This is my first post content',
        });

      expect(createPostResponse.status).toBe(200);
      expect(createPostResponse.body.postId).toBe('post-456');

      // Step 4: Add a comment to the post
      const mockComment = {
        id: 'comment-789',
        post_id: 'post-456',
        content: 'Great post!',
        author_id: 'user-123',
        author: { id: 'user-123', username: 'testuser', email: 'test@example.com' },
      };

      mockCommentSchema.safeParse.mockReturnValue({
        success: true,
        data: { content: 'Great post!' },
      });

      mockPrismaClient.comment.create.mockResolvedValue(mockComment);

      const createCommentResponse = await request(app)
        .post('/comments')
        .set('Authorization', authToken)
        .send({
          content: 'Great post!',
          post_id: 'post-456',
        });

      expect(createCommentResponse.status).toBe(201);
      expect(createCommentResponse.body.commentId).toBe('comment-789');

      // Verify all interactions happened in order
      expect(mockPrismaClient.user.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaClient.user.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaClient.post.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaClient.comment.create).toHaveBeenCalledTimes(1);
    });

    it('should retrieve post with comments after creation', async () => {
      // Setup authenticated user
      jwt.verify = jest.fn().mockReturnValue({ userId: 'user-123' });
      authToken = 'valid-jwt-token';

      const mockPostWithComments = {
        id: 'post-456',
        title: 'Test Post',
        content: 'Test content',
        author_id: 'user-123',
        author: {
          id: 'user-123',
          username: 'testuser',
          email: 'test@example.com',
        },
        comments: [
          {
            id: 'comment-1',
            content: 'First comment',
            author: {
              id: 'user-123',
              username: 'testuser',
              email: 'test@example.com',
            },
          },
          {
            id: 'comment-2',
            content: 'Second comment',
            author: {
              id: 'user-456',
              username: 'anotheruser',
              email: 'another@example.com',
            },
          },
        ],
      };

      mockPrismaClient.post.findUnique.mockResolvedValue(mockPostWithComments);

      const response = await request(app)
        .get('/posts/post-456')
        .set('Authorization', authToken);

      expect(response.status).toBe(200);
      expect(response.body.post.comments).toHaveLength(2);
      expect(response.body.post.comments[0].content).toBe('First comment');
    });
  });

  describe('Multi-User Interaction Flow', () => {
    it('should handle multiple users creating posts and commenting', async () => {
      jwt.verify = jest.fn();

      // User 1 creates a post
      jwt.verify.mockReturnValue({ userId: 'user-1' });
      mockCreatePostSchema.safeParse.mockReturnValue({
        success: true,
        data: { title: 'User 1 Post', content: 'Content by user 1' },
      });

      const mockPost1 = {
        id: 'post-1',
        title: 'User 1 Post',
        content: 'Content by user 1',
        author_id: 'user-1',
      };

      mockPrismaClient.post.create.mockResolvedValue(mockPost1);

      const post1Response = await request(app)
        .post('/posts')
        .set('Authorization', 'user1-token')
        .send({
          title: 'User 1 Post',
          content: 'Content by user 1',
        });

      expect(post1Response.status).toBe(200);

      // User 2 creates a post
      jwt.verify.mockReturnValue({ userId: 'user-2' });
      mockCreatePostSchema.safeParse.mockReturnValue({
        success: true,
        data: { title: 'User 2 Post', content: 'Content by user 2' },
      });

      const mockPost2 = {
        id: 'post-2',
        title: 'User 2 Post',
        content: 'Content by user 2',
        author_id: 'user-2',
      };

      mockPrismaClient.post.create.mockResolvedValue(mockPost2);

      const post2Response = await request(app)
        .post('/posts')
        .set('Authorization', 'user2-token')
        .send({
          title: 'User 2 Post',
          content: 'Content by user 2',
        });

      expect(post2Response.status).toBe(200);

      // User 2 comments on User 1's post
      jwt.verify.mockReturnValue({ userId: 'user-2' });
      mockCommentSchema.safeParse.mockReturnValue({
        success: true,
        data: { content: 'Nice post from user 1!' },
      });

      const mockComment = {
        id: 'comment-1',
        post_id: 'post-1',
        content: 'Nice post from user 1!',
        author_id: 'user-2',
        author: { id: 'user-2', username: 'user2', email: 'user2@example.com' },
      };

      mockPrismaClient.comment.create.mockResolvedValue(mockComment);

      const commentResponse = await request(app)
        .post('/comments')
        .set('Authorization', 'user2-token')
        .send({
          content: 'Nice post from user 1!',
          post_id: 'post-1',
        });

      expect(commentResponse.status).toBe(201);
      expect(mockPrismaClient.post.create).toHaveBeenCalledTimes(2);
      expect(mockPrismaClient.comment.create).toHaveBeenCalledTimes(1);
    });

    it('should retrieve all posts with nested comments and authors', async () => {
      jwt.verify = jest.fn().mockReturnValue({ userId: 'user-1' });

      const mockAllPosts = [
        {
          id: 'post-1',
          title: 'First Post',
          content: 'Content 1',
          author: { id: 'user-1', username: 'user1', email: 'user1@example.com' },
          comments: [
            {
              id: 'comment-1',
              content: 'Comment on post 1',
              author: { id: 'user-2', username: 'user2', email: 'user2@example.com' },
            },
          ],
        },
        {
          id: 'post-2',
          title: 'Second Post',
          content: 'Content 2',
          author: { id: 'user-2', username: 'user2', email: 'user2@example.com' },
          comments: [],
        },
      ];

      mockPrismaClient.post.findMany.mockResolvedValue(mockAllPosts);

      const response = await request(app)
        .get('/posts')
        .set('Authorization', 'user1-token');

      expect(response.status).toBe(200);
      expect(response.body.allPosts).toHaveLength(2);
      expect(response.body.allPosts[0].comments).toHaveLength(1);
      expect(response.body.allPosts[0].author.username).toBe('user1');
    });
  });

  describe('Authentication and Authorization Flow', () => {
    it('should reject requests without authentication token', async () => {
      jwt.verify = jest.fn().mockImplementation(() => {
        throw new Error('jwt must be provided');
      });

      const response = await request(app)
        .post('/posts')
        .send({
          title: 'Test Post',
          content: 'Test content',
        });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Not Authorized');
    });

    it('should reject requests with invalid token', async () => {
      jwt.verify = jest.fn().mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const response = await request(app)
        .post('/posts')
        .set('Authorization', 'invalid-token')
        .send({
          title: 'Test Post',
          content: 'Test content',
        });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Not Authorized');
    });

    it('should successfully process requests with valid token', async () => {
      jwt.verify = jest.fn().mockReturnValue({ userId: 'user-123' });
      mockCreatePostSchema.safeParse.mockReturnValue({
        success: true,
        data: { title: 'Test Post', content: 'Test content' },
      });

      const mockPost = {
        id: 'post-123',
        title: 'Test Post',
        content: 'Test content',
        author_id: 'user-123',
      };

      mockPrismaClient.post.create.mockResolvedValue(mockPost);

      const response = await request(app)
        .post('/posts')
        .set('Authorization', 'valid-token')
        .send({
          title: 'Test Post',
          content: 'Test content',
        });

      expect(response.status).toBe(200);
      expect(jwt.verify).toHaveBeenCalledWith('valid-token', JWT_SECRET);
    });
  });

  describe('Error Propagation Across Components', () => {
    it('should handle database errors during post creation after successful login', async () => {
      // Successful login
      mockSigninSchema.safeParse.mockReturnValue({
        success: true,
        data: { username: 'testuser', password: 'password123' },
      });

      const mockUser = {
        id: 'user-123',
        username: 'testuser',
        password: 'hashed-password',
      };

      mockPrismaClient.user.findUnique.mockResolvedValue(mockUser);
      bcrypt.compare = jest.fn().mockResolvedValue(true);
      jwt.sign = jest.fn().mockReturnValue('valid-token');

      const loginResponse = await request(app)
        .post('/login')
        .send({ username: 'testuser', password: 'password123' });

      expect(loginResponse.status).toBe(200);

      // Database error during post creation
      jwt.verify = jest.fn().mockReturnValue({ userId: 'user-123' });
      mockCreatePostSchema.safeParse.mockReturnValue({
        success: true,
        data: { title: 'Test Post', content: 'Test content' },
      });

      mockPrismaClient.post.create.mockRejectedValue(new Error('Database connection failed'));

      const postResponse = await request(app)
        .post('/posts')
        .set('Authorization', 'valid-token')
        .send({
          title: 'Test Post',
          content: 'Test content',
        });

      expect(postResponse.status).toBe(500);
      expect(postResponse.body.message).toBe('Unable to create Post');
    });

    it('should handle comment creation failure on existing post', async () => {
      jwt.verify = jest.fn().mockReturnValue({ userId: 'user-123' });
      mockCommentSchema.safeParse.mockReturnValue({
        success: true,
        data: { content: 'Test comment' },
      });

      mockPrismaClient.comment.create.mockRejectedValue(
        new Error('Foreign key constraint failed')
      );

      const response = await request(app)
        .post('/comments')
        .set('Authorization', 'valid-token')
        .send({
          content: 'Test comment',
          post_id: 'non-existent-post',
        });

      expect(response.status).toBe(500);
      expect(response.body.message).toBe('Unable to create comment');
    });
  });
});
