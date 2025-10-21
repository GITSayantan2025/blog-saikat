# Blog Application Unit Tests

## Overview
This test suite provides comprehensive unit and integration tests for the Blog Application:

### Unit Tests
- **Backend Authentication** (`src/backend.ts`) - 12 tests
- **Posts API** (`src/routes/posts.ts`) - 19 tests
- **Comments API** (`src/routes/comments.ts`) - 17 tests

### Integration Tests
- **Component Interactions** (`tests/integration.test.js`) - 9 tests

## Test Coverage

### Backend Authentication (12 tests)

#### POST /register
- ✅ Successfully registers a user with valid credentials
- ✅ Hashes password before storing in database
- ✅ Returns 422 for invalid input (validation failure)
- ✅ Returns 409 when user already exists

#### POST /login
- ✅ Successfully logs in with username
- ✅ Successfully logs in with email
- ✅ Returns 422 for invalid input
- ✅ Returns 404 when user is not found
- ✅ Returns 401 for incorrect password
- ✅ Generates JWT token with correct payload and expiration
- ✅ Handles login with username when email not provided
- ✅ Handles login with email when username not provided

### Posts API (19 tests)

#### POST /api/posts
- ✅ Successfully creates a post with valid input
- ✅ Returns 400 for invalid input (validation failure)
- ✅ Returns 500 when database error occurs

#### GET /api/posts
- ✅ Successfully retrieves all posts with authors and comments
- ✅ Returns 500 when database error occurs

#### GET /api/posts/:postId
- ✅ Successfully retrieves a single post with details
- ✅ Returns 404 when post is not found
- ✅ Returns 500 when database error occurs

#### PUT /api/posts/:postId
- ✅ Successfully updates a post with title and content
- ✅ Successfully updates a post with only title
- ✅ Successfully updates a post with only content
- ✅ Returns 400 for invalid input
- ✅ Returns 404 when post is not found
- ✅ Returns 403 when user is not the author
- ✅ Returns 500 when database error occurs

#### DELETE /api/posts/:postId
- ✅ Successfully deletes a post
- ✅ Returns 404 when post is not found
- ✅ Returns 403 when user is not the author
- ✅ Returns 500 when database error occurs

### Comments API (17 tests)

#### POST /api/comments
- ✅ Successfully creates a comment with valid input
- ✅ Returns 400 for invalid input (validation failure)
- ✅ Returns 400 when postId is missing
- ✅ Returns 500 when database error occurs

#### GET /api/comments
- ✅ Successfully retrieves all comments
- ✅ Returns 500 when database error occurs

#### GET /api/post/:postId
- ✅ Successfully retrieves comments for a specific post
- ✅ Returns 500 when database error occurs

#### PUT /api/comments/:commentId
- ✅ Successfully updates a comment
- ✅ Returns 400 for invalid input
- ✅ Returns 404 when comment is not found
- ✅ Returns 403 when user is not the author
- ✅ Returns 500 when database error occurs

#### DELETE /api/comments/:commentId
- ✅ Successfully deletes a comment
- ✅ Returns 404 when comment is not found
- ✅ Returns 403 when user is not the author
- ✅ Returns 500 when database error occurs

### Integration Tests (9 tests)

#### Complete User Flow: Register -> Login -> Create Post -> Comment
- ✅ Completes full user journey successfully (register, login, create post, add comment)
- ✅ Retrieves post with nested comments after creation

#### Multi-User Interaction Flow
- ✅ Handles multiple users creating posts and commenting
- ✅ Retrieves all posts with nested comments and authors

#### Authentication and Authorization Flow
- ✅ Rejects requests without authentication token
- ✅ Rejects requests with invalid token
- ✅ Successfully processes requests with valid token

#### Error Propagation Across Components
- ✅ Handles database errors during post creation after successful login
- ✅ Handles comment creation failure on existing post

## Running Tests

```bash
# Run all tests (unit + integration)
npm test

# Run with verbose output
npx jest --verbose

# Run specific test suites
npx jest tests/comments.test.js
npx jest tests/posts.test.js
npx jest tests/backend.test.js
npx jest tests/integration.test.js

# Run with coverage
npm run test:coverage
```

## Test Structure

The tests use:
- **Jest** - Testing framework
- **Supertest** - HTTP assertions
- **Mock implementations** - For Prisma Client, middleware, and validation

## Key Features

### Unit Tests
1. **Proper Mocking**: All external dependencies (Prisma, middleware, validation) are mocked
2. **Comprehensive Coverage**: Tests all endpoints and error scenarios
3. **Correct Typo Fixes**: Uses `author` (not `athor`) throughout
4. **Authorization Testing**: Validates user ownership before update/delete operations
5. **Error Handling**: Tests all error scenarios (404, 403, 500)

### Integration Tests
1. **End-to-End Flows**: Tests complete user journeys from registration to commenting
2. **Multi-User Scenarios**: Validates interactions between different users
3. **Component Integration**: Verifies authentication flows into post and comment creation
4. **Error Propagation**: Tests how errors cascade across different components
5. **Token Management**: Validates JWT token generation and verification across requests

## Test Results

```
Test Suites: 4 passed, 4 total
Tests:       57 passed, 57 total
  - Unit Tests: 48 (Backend: 12, Posts: 19, Comments: 17)
  - Integration Tests: 9
Snapshots:   0 total
Time:        ~1.0s
```

All tests are passing successfully! ✅

## Notes

- **Typos in Source Code**: Some typos in the source code are preserved in tests to match the actual implementation:
  - `Validationn Failed` instead of `Validation Failed` (posts.ts)
  - `Registration successfull` instead of `Registration successful` (backend.ts)
