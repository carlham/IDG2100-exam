[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/LuQTzoBc)
# idg2100-group-exam
The description (paper copy) was shared with all the groups last Thursday, May 8, 2025 and it is available on Blackboard.
You can find a pdf copy of the draft shared on Blackboard in the root folder of this repository.

After Monday, May 12, the pdf on Blackboard will not be updated anymore.


# AI Literacy Quiz/Quiz management system
Welcome to our quiz management system! This system is built on the MERN stack. 

# Contributors
[Carl Kristian Hammerich](https://github.com/carlham),
[Jakub Olszewski](https://github.com/Jakubo0451), 
[Sander Vinkler Bach](https://github.com/SanderK2)


## How to use the system

First you want to make sure you have everything installed. This includes, node.js, npm and have mongodb running locally. 

1. Clone this git repository

2. Go into the directory using ``cd IDG2100 exam``.

3. Create a ``.env`` file in the backend directory containing the following:
    - APP_PORT = port
    - APP_PORT = 8082
    - MONGO_HOSTNAME = localhost
    - MONGO_PROTOCOL = mongodb
    - MONGO_PORT = 27017
    - MONGO_DB_NAME = exam
    - JWT_SECRET = reallySecureSecret
    - EMAIL_USER = email for the email service, specified in report
    - EMAIL_PASSWORD = email app password, specified in report
    - FRONTEND_URL = http://localhost:5173
    - JWT_REFRESH_SECRET = STRONGREFRESHTOKEN
    - JWT_ACCESS_SECRET = STRONACCESSTOKEN
    - NODE_ENV = development

4. Install local packages for frontend and backend
    - ``cd backend``
    - ``npm i``
    - ``cd ../frontend``
    - ``npm i``

5. After you have installed the local packages for both the frontend and the backed, you can run the application!
    - To run the frontend, navigate to the frontend using ``cd frontend`` from the root of the project, and run ``npm run dev``
    - You need to run the backend as well, so open a new terminal in the root of the project and navigate to the backend with ``cd backend``and run ``npm run start``

Now all the systems are running! You're free to use the service as you like, make account, publish quizzes, take the quizzes etc. 

### Documentation 
Swagger API documentation is available at [http://localhost:8082/api-docs/#/](http://localhost:8082/api-docs/#/) when the backend is live. This covers all our endpoints.

Storybook needs to run, so open a new terminal in the root and navigate to the frontent using ``cd frontend`` and running ``npm run storybook`` to use it. Storybook is available at [http://localhost:6006/](http://localhost:6006/)