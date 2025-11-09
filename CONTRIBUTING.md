# Contributing to Scope

Thank you for your interest in contributing to Scope! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect differing viewpoints and experiences

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/scope.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test thoroughly
6. Commit with clear messages
7. Push to your fork
8. Open a Pull Request

## Development Setup

See [QUICKSTART.md](QUICKSTART.md) for detailed setup instructions.

## Project Structure

```
Scope/
├── backend/          # Node.js API
├── frontend/         # Flutter mobile app
├── README.md         # Main documentation
├── QUICKSTART.md     # Quick setup guide
└── DEPLOYMENT.md     # Deployment instructions
```

## Backend Development

### Running Tests

```bash
cd backend
npm test
```

### Code Style

- Use ES6+ features
- Follow Airbnb JavaScript style guide
- Use meaningful variable names
- Add comments for complex logic
- Keep functions small and focused

### API Conventions

- RESTful endpoints
- Use proper HTTP methods (GET, POST, PUT, DELETE)
- Return appropriate status codes
- Include error messages in responses
- Validate input data

## Frontend Development

### Running Tests

```bash
cd frontend
flutter test
```

### Code Style

- Follow Flutter style guide
- Use meaningful widget names
- Extract reusable widgets
- Keep state management simple
- Add comments for complex UI logic

### UI/UX Guidelines

- Maintain consistent spacing
- Use theme colors
- Provide loading states
- Show error messages clearly
- Add pull-to-refresh where appropriate

## Submitting Changes

### Pull Request Process

1. Update README.md with any new features
2. Update CHANGELOG.md with your changes
3. Ensure all tests pass
4. Update documentation if needed
5. Request review from maintainers

### Commit Message Format

```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting)
- **refactor**: Code refactoring
- **test**: Adding or updating tests
- **chore**: Maintenance tasks

Examples:
```
feat(api): add course filtering endpoint
fix(ui): resolve login redirect issue
docs(readme): update installation steps
```

## Feature Requests

1. Check existing issues first
2. Create new issue with "Feature Request" label
3. Describe the problem it solves
4. Provide use cases
5. Suggest implementation if possible

## Bug Reports

Include:
- **Description**: Clear description of the bug
- **Steps to Reproduce**: Detailed steps
- **Expected Behavior**: What should happen
- **Actual Behavior**: What actually happens
- **Environment**: OS, versions, device
- **Screenshots**: If applicable

## Areas for Contribution

### High Priority

- Blackboard LMS integration
- Google Classroom integration
- Voice assistant integration
- Offline mode
- Widget support
- Dark mode

### Documentation

- Improve API documentation
- Add code examples
- Create video tutorials
- Translate to other languages

### Testing

- Increase test coverage
- Add integration tests
- Perform load testing
- Test on various devices

### Performance

- Optimize API response times
- Reduce app bundle size
- Improve database queries
- Add caching strategies

## Questions?

- Open an issue with the "question" label
- Join our community discussions
- Check existing documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Thank You!

Your contributions help make Scope better for students everywhere. We appreciate your time and effort!

