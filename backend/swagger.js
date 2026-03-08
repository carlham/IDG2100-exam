import swaggerJSDoc from "swagger-jsdoc";
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Quiz Platform API",
      version: "1.0.0",
      description: "API documentation for the Quiz Platform - A comprehensive quiz management system with user authentication, quiz creation, session management, and stimuli handling.",
    },
    servers: [
      {
        url: "http://localhost:8082",
        description: "Development server",
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "JWT authorization header using the Bearer scheme. Example: 'Authorization: Bearer {token}'"
        },
      },
    },
    tags: [
      {
        name: "Authentication",
        description: "User authentication and authorization endpoints"
      },
      {
        name: "Users", 
        description: "User management and profile endpoints"
      },
      {
        name: "Admin",
        description: "Administrative endpoints (admin access required)"
      },
      {
        name: "Quizzes",
        description: "Quiz management endpoints"
      },
      {
        name: "Questions",
        description: "Question management within quizzes"
      },
      {
        name: "Sessions",
        description: "Quiz session management and tracking"
      },
      {
        name: "Stimuli",
        description: "Media and text stimuli management"
      }
    ]
  },
  apis: ["./routers/*.js"],
};
const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;
